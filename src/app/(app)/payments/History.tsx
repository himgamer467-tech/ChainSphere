"use client";
import Gate from "@/components/Gate";
import { supabase } from "@/lib/supabase";
import { useData } from "@/lib/useData";
import { useApp } from "@/components/Providers";
import { formatEther } from "viem";

type Row = { tx_hash: string; user_id: string; to_address: string; from_address: string; amount_wei: string; block_time: string };

function List() {
  const uid = useApp().session!.user.id;
  // Cast to text so large wei values keep full precision.
  const { data, error, loading } = useData<Row[]>(() => supabase!.from("payments").select("tx_hash,user_id,to_address,from_address,amount_wei::text,block_time").order("block_time", { ascending: false }).limit(20), [uid]);
  return (<section className="card"><h2 className="font-semibold">Verified transactions</h2>
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    {loading ? <p className="text-sm">Loading…</p> : !data?.length ? <p className="mt-2 text-sm text-slate-500">No verified transactions yet.</p> :
      <ul className="mt-2 divide-y divide-violet-50 text-sm">{data.map((r) => <li key={r.tx_hash} className="flex justify-between gap-2 py-2">
        <span>{r.user_id === uid ? `Sent to ${r.to_address.slice(0, 8)}…` : `Received from ${r.from_address.slice(0, 8)}…`}<span className="block text-xs text-slate-400">{new Date(r.block_time).toLocaleString()}</span></span>
        <a className="text-right font-semibold text-violet-700 underline" href={`https://amoy.polygonscan.com/tx/${r.tx_hash}`} target="_blank" rel="noreferrer">{formatEther(BigInt(r.amount_wei))} POL</a></li>)}</ul>}
  </section>);
}
export default function History() { return <Gate what="Transaction history"><List /></Gate>; }
