"use client";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useData } from "@/lib/useData";

export default function Leaderboard({ kind }: { kind: "xp" | "reputation" }) {
  const { data, error, loading } = useData<{ username: string; value: number }[]>(() => supabase!.rpc("leaderboard", { p_kind: kind }), [kind]);
  return (<section className="card"><h2 className="font-semibold">{kind === "xp" ? "XP leaderboard" : "Reputation leaderboard"}</h2>
    {!supabase ? <p className="mt-2 text-sm text-slate-500">Needs the backend to be configured.</p> : error ? <p role="alert" className="text-sm text-red-600">{error}</p> : loading ? <p className="text-sm">Loading…</p> : !data?.length ? <p className="mt-2 text-sm text-slate-500">No players yet.</p> :
      <ol className="mt-2 divide-y divide-violet-50 text-sm">{data.map((r, i) => <li key={r.username} className="flex justify-between py-2"><Link href={`/profile/${r.username}`} className="text-violet-700">{i + 1}. @{r.username}</Link><b>{r.value}</b></li>)}</ol>}
  </section>);
}
