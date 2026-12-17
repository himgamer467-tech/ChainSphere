"use client";
import { useEffect, useState } from "react";
import { message, supabase } from "@/lib/supabase";

const ICONS = ["🔗", "💎", "🚀", "🛡️", "⚡", "🌐"];
type Flip = { symbol: number; first: boolean; match?: boolean; moves: number; done?: boolean; xp?: number };

/** The deck lives in the database; the browser only learns cards it flips. */
export default function Ranked() {
  const [id, setId] = useState("");
  const [shown, setShown] = useState<Record<number, string>>({});
  const [found, setFound] = useState<number[]>([]);
  const [first, setFirst] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(true);
  const [note, setNote] = useState("");

  async function start() {
    setBusy(true); setNote("");
    const { data, error } = await supabase!.rpc("start_game");
    if (error) setNote(error.message);
    else { setId(data); setShown({}); setFound([]); setFirst(null); setMoves(0); }
    setBusy(false);
  }
  useEffect(() => { start(); }, []);

  async function flip(i: number) {
    if (busy || !id || found.includes(i) || first === i) return;
    setBusy(true);
    try {
      const { data, error } = await supabase!.rpc("flip_card", { p_session: id, p_index: i });
      if (error) throw error;
      const r = data as Flip;
      setShown((s) => ({ ...s, [i]: ICONS[r.symbol] }));
      setMoves(r.moves);
      if (r.first) { setFirst(i); setBusy(false); return; }
      const a = first!;
      setFirst(null);
      if (r.match) setFound((f) => [...f, a, i]);
      else await new Promise((res) => setTimeout(res, 700));
      if (!r.match) setShown((s) => { const n = { ...s }; delete n[a]; delete n[i]; return n; });
      if (r.done) setNote(r.xp ? `Done! +${r.xp} XP` : "Done! Daily XP limit reached.");
    } catch (e) { setNote(message(e)); }
    setBusy(false);
  }

  return (<div className="card mx-auto max-w-sm">
    <div className="mb-3 flex items-center justify-between"><p className="font-semibold">Moves: {moves}</p><button className="btn-ghost" onClick={start}>Restart</button></div>
    <div className="grid grid-cols-3 gap-2">{Array.from({ length: 12 }, (_, i) => <button key={i} onClick={() => flip(i)} aria-label={shown[i] ?? `Hidden card ${i + 1}`} className={`aspect-square rounded-xl text-3xl transition ${shown[i] ? "bg-violet-100" : "bg-violet-600"}`}>{shown[i]}</button>)}</div>
    <p role="status" className="mt-3 text-center font-semibold text-violet-700">{note}</p>
    <p className="text-center text-xs text-slate-400">25 XP per finished game, up to 5 a day.</p>
  </div>);
}
