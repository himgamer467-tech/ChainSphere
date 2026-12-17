-- ChainSphere schema. Clients read through RLS; all rewards are written only by the functions below.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-zA-Z0-9_]{3,20}$'),
  created_at timestamptz not null default now()
);
create table public.wallets (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  address text not null unique check (address ~ '^0x[0-9a-f]{40}$'),
  verified_at timestamptz not null default now()
);
create table public.wallet_nonces (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  address text not null, message text not null, expires_at timestamptz not null
);
create table public.payments (
  tx_hash text primary key check (tx_hash ~ '^0x[0-9a-f]{64}$'),
  user_id uuid not null references public.profiles(id) on delete cascade,
  from_address text not null, to_address text not null,
  amount_wei numeric(78,0) not null check (amount_wei > 0),
  block_time timestamptz not null
);
create table public.xp_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  source text not null, ref text not null, amount int not null check (amount > 0),
  created_at timestamptz not null default now(),
  unique (user_id, source, ref)
);
create table public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  deck int[] not null, matched int[] not null default '{}', first_pick int,
  moves int not null default 0,
  created_at timestamptz not null default now(), completed_at timestamptz
);
create table public.rate_limits (
  user_id uuid not null, action text not null, window_start timestamptz not null, hits int not null,
  primary key (user_id, action)
);

alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.wallet_nonces enable row level security;
alter table public.payments enable row level security;
alter table public.xp_events enable row level security;
alter table public.game_sessions enable row level security;
alter table public.rate_limits enable row level security;

revoke all on public.profiles, public.wallets, public.wallet_nonces, public.payments, public.xp_events, public.game_sessions, public.rate_limits from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant update (username) on public.profiles to authenticated;
grant select on public.wallets, public.payments, public.xp_events to authenticated;
grant all on public.profiles, public.wallets, public.wallet_nonces, public.payments, public.xp_events, public.game_sessions, public.rate_limits to service_role;

create policy "profiles are public" on public.profiles for select using (true);
create policy "rename own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "own wallet" on public.wallets for select to authenticated using (user_id = auth.uid());
create policy "own payments" on public.payments for select to authenticated using (
  user_id = auth.uid() or to_address = (select address from public.wallets where user_id = auth.uid()));
create policy "own xp" on public.xp_events for select to authenticated using (user_id = auth.uid());

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username) values (new.id, 'user_' || substr(replace(new.id::text, '-', ''), 1, 15));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create function public.hit_rate_limit(p_user uuid, p_action text, p_max int, p_seconds int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  insert into public.rate_limits as r values (p_user, p_action, now(), 1)
  on conflict (user_id, action) do update set
    hits = case when r.window_start < now() - make_interval(secs => p_seconds) then 1 else r.hits + 1 end,
    window_start = case when r.window_start < now() - make_interval(secs => p_seconds) then now() else r.window_start end
  returning hits into n;
  return n <= p_max;
end $$;

-- Same weights as src/lib/reputation.ts. Only server-verified payments of at least 0.001 POL count.
create function public.user_stats(p_user uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  with p as (select * from public.payments where user_id = p_user and amount_wei >= 1000000000000000),
  s as (select count(*)::int tx, count(distinct date_trunc('week', block_time, 'UTC'))::int weeks,
          count(distinct to_address)::int peers,
          coalesce(floor(extract(epoch from now() - min(block_time)) / 86400), 0)::int age from p),
  x as (select coalesce(sum(amount), 0)::int xp from public.xp_events where user_id = p_user)
  select jsonb_build_object(
    'verifiedTx', s.tx, 'activeWeeks', s.weeks, 'counterparties', s.peers, 'walletAgeDays', greatest(s.age, 0),
    'score', floor(least(s.tx,100)*300/100.0 + least(s.weeks,26)*350/26.0 + least(s.peers,25)*200/25.0 + least(greatest(s.age,0),365)*150/365.0)::int,
    'xp', x.xp, 'level', floor(sqrt(x.xp / 100.0))::int + 1)
  from s, x
$$;

create function public.badges(p_user uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(name), '[]') from (
    select 'First game' name where exists (select 1 from public.xp_events where user_id = p_user and source = 'game')
    union all select 'First verified payment' where exists (select 1 from public.payments where user_id = p_user)
    union all select 'Level 5' where (select coalesce(sum(amount),0) from public.xp_events where user_id = p_user) >= 1600
  ) b
$$;

create function public.get_profile(p_username text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('username', p.username, 'joined', p.created_at, 'wallet', w.address,
    'stats', public.user_stats(p.id), 'badges', public.badges(p.id))
  from public.profiles p left join public.wallets w on w.user_id = p.id where p.username = p_username
$$;

create function public.leaderboard(p_kind text) returns table(username text, value int)
language sql stable security definer set search_path = '' as $$
  select p.username, (public.user_stats(p.id) ->> case when p_kind = 'reputation' then 'score' else 'xp' end)::int v
  from public.profiles p
  where exists (select 1 from public.xp_events e where e.user_id = p.id) or exists (select 1 from public.payments q where q.user_id = p.id)
  order by v desc, p.created_at limit 50
$$;

create function public.start_game() returns uuid language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); sid uuid;
begin
  if u is null then raise exception 'Sign in first'; end if;
  if not public.hit_rate_limit(u, 'start_game', 30, 3600) then raise exception 'Too many games. Try again later.'; end if;
  insert into public.game_sessions (user_id, deck)
  select u, array_agg((g - 1) % 6 order by random()) from generate_series(1, 12) g returning id into sid;
  return sid;
end $$;

-- The deck never leaves the database; only the flipped card is revealed.
create function public.flip_card(p_session uuid, p_index int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); s public.game_sessions; hit boolean := false; xp int := 0; today text := to_char(now() at time zone 'UTC', 'YYYY-MM-DD');
begin
  select * into s from public.game_sessions where id = p_session and user_id = u for update;
  if not found then raise exception 'Game not found'; end if;
  if s.completed_at is not null or s.created_at < now() - interval '30 minutes' then raise exception 'Game is over. Start a new one.'; end if;
  if p_index is null or p_index < 0 or p_index > 11 or p_index = any(s.matched) or p_index is not distinct from s.first_pick then raise exception 'Invalid card'; end if;
  if s.first_pick is null then
    update public.game_sessions set first_pick = p_index where id = s.id;
    return jsonb_build_object('symbol', s.deck[p_index + 1], 'first', true, 'moves', s.moves);
  end if;
  hit := s.deck[s.first_pick + 1] = s.deck[p_index + 1];
  if hit then s.matched := s.matched || array[s.first_pick, p_index]; end if;
  update public.game_sessions set first_pick = null, matched = s.matched, moves = s.moves + 1,
    completed_at = case when cardinality(s.matched) = 12 then now() end where id = s.id;
  if cardinality(s.matched) = 12 then
    perform pg_advisory_xact_lock(hashtext(u::text));
    if (select count(*) from public.xp_events where user_id = u and source = 'game' and (created_at at time zone 'UTC')::date = today::date) < 5 then
      insert into public.xp_events (user_id, source, ref, amount) values (u, 'game', s.id::text, 25);
      xp := 25;
    end if;
  end if;
  return jsonb_build_object('symbol', s.deck[p_index + 1], 'first', false, 'match', hit, 'moves', s.moves + 1, 'done', cardinality(s.matched) = 12, 'xp', xp);
end $$;

create function public.missions() returns table(id text, period text, title text, xp int, ready boolean, claimed boolean)
language sql stable security definer set search_path = '' as $$
  with t as (select auth.uid() u, date_trunc('day', now(), 'UTC') d, date_trunc('week', now(), 'UTC') w),
  m as (
    select 'check_in' id, 'daily' period, 'Daily check-in' title, 10 xp, true ready, t.d p from t
    union all select 'play', 'daily', 'Finish one game today', 20,
      exists (select 1 from public.game_sessions g where g.user_id = t.u and g.completed_at >= t.d), t.d from t
    union all select 'three_days', 'weekly', 'Finish games on 3 days this week', 100,
      (select count(distinct (g.completed_at at time zone 'UTC')::date) from public.game_sessions g where g.user_id = t.u and g.completed_at >= t.w) >= 3, t.w from t
    union all select 'payment', 'weekly', 'Make a verified testnet payment', 100,
      exists (select 1 from public.payments q where q.user_id = t.u and q.block_time >= t.w and q.amount_wei >= 1000000000000000), t.w from t
  )
  select m.id, m.period, m.title, m.xp, m.ready,
    exists (select 1 from public.xp_events e, t where e.user_id = t.u and e.source = 'mission' and e.ref = m.id || ':' || (m.p at time zone 'UTC')::date)
  from m, t where t.u is not null
$$;

create function public.claim_mission(p_id text) returns int language plpgsql security definer set search_path = '' as $$
declare m record; start timestamptz;
begin
  select * into m from public.missions() x where x.id = p_id;
  if not found or not m.ready then raise exception 'Mission is not complete'; end if;
  start := date_trunc(case m.period when 'daily' then 'day' else 'week' end, now(), 'UTC');
  insert into public.xp_events (user_id, source, ref, amount)
  values (auth.uid(), 'mission', m.id || ':' || (start at time zone 'UTC')::date, m.xp) on conflict do nothing;
  if not found then raise exception 'Already claimed'; end if;
  return m.xp;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.get_profile(text), public.leaderboard(text) to anon, authenticated;
grant execute on function public.start_game(), public.flip_card(uuid, int), public.missions(), public.claim_mission(text) to authenticated;
grant execute on all functions in schema public to service_role;
