import { Empty, PageHeader, Stat } from "@/components/ui";
import { WEIGHTS } from "@/lib/reputation";

export default function Reputation() {
  return (<>
    <PageHeader title="Reputation" sub="Score from 0 to 1000, based only on verified on-chain activity." />
    <Stat label="Your score" value="—" note="No verified activity yet" />
    <section className="card mt-4"><h2 className="font-semibold">How it is calculated</h2>
      <ul className="mt-3 divide-y divide-violet-50 text-sm">{WEIGHTS.map((w) => <li key={w.key} className="flex justify-between gap-3 py-2"><span>{w.label}<span className="block text-xs text-slate-400">Full marks at {w.cap}</span></span><b className="text-violet-700">{w.points}</b></li>)}</ul>
      <p className="mt-2 text-xs text-slate-500">Game XP is off-chain and never counts towards this score.</p>
    </section>
    <div className="mt-4 grid gap-4 sm:grid-cols-2"><Empty title="Badges" text="None yet." /><Empty title="Leaderboard" text="Opens in Phase 4 with real users." /></div>
  </>);
}
