"use client";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui";
import { shuffle } from "@/lib/shuffle";

const ICONS = ["🔗", "💎", "🚀", "🛡️", "⚡", "🌐"];
const DECK = [...ICONS, ...ICONS];

export default function Games() {
  const [cards, setCards] = useState<string[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);

  const reset = () => { setCards(shuffle(DECK)); setOpen([]); setFound([]); setMoves(0); };
  useEffect(reset, []);

  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open;
    const t = setTimeout(() => {
      if (cards[a] === cards[b]) setFound((f) => [...f, cards[a]]);
      setOpen([]);
    }, 600);
    return () => clearTimeout(t);
  }, [open, cards]);

  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || found.includes(cards[i])) return;
    if (open.length === 1) setMoves((m) => m + 1);
    setOpen([...open, i]);
  };

  return (<>
    <PageHeader title="Chain Match" sub="Find all the pairs. This preview awards no XP." />
    <div className="card mx-auto max-w-sm">
      <div className="mb-3 flex items-center justify-between"><p className="font-semibold">Moves: {moves}</p><button className="btn-ghost" onClick={reset}>Restart</button></div>
      <div className="grid grid-cols-3 gap-2">{cards.map((c, i) => {
        const shown = open.includes(i) || found.includes(c);
        return <button key={i} onClick={() => flip(i)} aria-label={shown ? c : `Hidden card ${i + 1}`} className={`aspect-square rounded-xl text-3xl transition ${shown ? "bg-violet-100" : "bg-violet-600 hover:bg-violet-700"}`}>{shown ? c : ""}</button>;
      })}</div>
      {found.length === ICONS.length && <p role="status" className="mt-4 text-center font-semibold text-violet-700">Done in {moves} moves!</p>}
    </div>
  </>);
}
