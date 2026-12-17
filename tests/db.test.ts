import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { reputationScore } from "@/lib/reputation";

const A = "aaaaaaaa-0000-4000-8000-00000000000a", B = "bbbbbbbb-0000-4000-8000-00000000000b";
const db = new PGlite();
const one = async <T = any>(sql: string) => (await db.query(sql)).rows[0] as T;
async function as<T>(user: string, fn: () => Promise<T>) {
  await db.exec(`set test.uid = '${user}'; set role authenticated`);
  try { return await fn(); } finally { await db.exec("reset role"); }
}

beforeAll(async () => {
  // Minimal stand-in for what Supabase provides.
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;`);
  await db.exec(readFileSync("supabase/migrations/0001_init.sql", "utf8"));
  await db.exec(`insert into auth.users values ('${A}'), ('${B}')`);
});

async function solve() {
  const { id } = await one(`select start_game() id`);
  await db.exec("reset role");
  const { deck } = await one(`select deck from game_sessions where id = '${id}'`);
  await db.exec("set role authenticated");
  let last: any;
  for (let s = 0; s < 6; s++) for (const i of deck.flatMap((v: number, i: number) => (v === s ? [i] : [])))
    last = (await one(`select flip_card('${id}', ${i}) r`)).r;
  return last;
}

describe("database security and rewards", () => {
  it("blocks direct XP writes, deck reads and server-only functions", () => as(A, async () => {
    await expect(db.query(`insert into xp_events (user_id, source, ref, amount) values ('${A}', 'x', 'y', 999)`)).rejects.toThrow(/permission denied/);
    await expect(db.query(`select * from game_sessions`)).rejects.toThrow(/permission denied/);
    await expect(db.query(`select hit_rate_limit('${A}', 'x', 1, 1)`)).rejects.toThrow(/permission denied/);
  }));
  it("cannot rename another user", async () => {
    await as(A, () => db.query(`update profiles set username = 'hacked' where id = '${B}'`));
    expect((await one(`select count(*)::int n from profiles where username = 'hacked'`)).n).toBe(0);
  });
  it("awards game XP with a daily cap of 5", () => as(A, async () => {
    for (let i = 0; i < 5; i++) expect((await solve()).xp).toBe(25);
    expect((await solve()).xp).toBe(0);
  }));
  it("gives each mission once per period", () => as(A, async () => {
    expect((await one(`select claim_mission('play') x`)).x).toBe(20);
    await expect(db.query(`select claim_mission('play')`)).rejects.toThrow(/Already claimed/);
    await expect(db.query(`select claim_mission('payment')`)).rejects.toThrow(/not complete/);
  }));
  it("matches the TypeScript reputation formula", async () => {
    for (let i = 0; i < 7; i++) await db.query(`insert into payments values ('0x${String(i).padStart(64, "0")}', '${B}', '0xa', '0x${i % 3}', 2000000000000000, now() - interval '${i * 9} days')`);
    const s = (await one(`select user_stats('${B}') s`)).s;
    expect(s.verifiedTx).toBe(7);
    expect(s.score).toBe(reputationScore(s));
  });
  it("hides other users' payments", () => as(A, async () => expect((await one(`select count(*)::int n from payments`)).n).toBe(0)));
});
