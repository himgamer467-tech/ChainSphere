"use client";
import { useState } from "react";
import Gate from "@/components/Gate";
import { PageHeader } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import { useData } from "@/lib/useData";

type M = { id: string; period: string; title: string; xp: number; ready: boolean; claimed: boolean };

function List() {
  const { data, error, loading, reload } = useData<M[]>(() => supabase!.rpc("missions"), []);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState("");
  const claim = async (id: string) => {
    setBusy(id);
    const { data, error } = await supabase!.rpc("claim_mission", { p_id: id });
    setNote(error ? error.message : `+${data} XP`); setBusy(""); reload();
  };
  if (error) return <p role="alert" className="card text-red-600">{error}</p>;
  if (loading && !data) return <section className="card">Loading…</section>;
  return (<div className="space-y-3"><p aria-live="polite" className="text-sm text-violet-700">{note}</p>{data?.map((m) => <section key={m.id} className="card flex items-center justify-between gap-3">
    <div><h2 className="font-semibold">{m.title}</h2><p className="text-xs text-slate-400">{m.period} · {m.xp} XP · resets UTC</p></div>
    <button className="btn" disabled={!m.ready || m.claimed || busy === m.id} onClick={() => claim(m.id)}>{m.claimed ? "Claimed" : m.ready ? "Claim" : "Locked"}</button></section>)}</div>);
}
export default function Missions() { return (<><PageHeader title="Missions" sub="Checked and rewarded by the database." /><Gate what="Missions"><List /></Gate></>); }
