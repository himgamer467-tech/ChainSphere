import Leaderboard from "@/components/Leaderboard";
import MyProfile from "@/components/MyProfile";
import { PageHeader } from "@/components/ui";
import { WEIGHTS } from "@/lib/reputation";

export default function Reputation() {
  return (<>
    <PageHeader title="Reputation" sub="Score from 0 to 1000, from payments verified on Amoy." />
    <div className="space-y-4"><MyProfile />
      <section className="card"><h2 className="font-semibold">How it is calculated</h2>
        <ul className="mt-3 divide-y divide-violet-50 text-sm">{WEIGHTS.map((w) => <li key={w.key} className="flex justify-between gap-3 py-2"><span>{w.label}<span className="block text-xs text-slate-400">Full marks at {w.cap}</span></span><b className="text-violet-700">{w.points}</b></li>)}</ul>
        <p className="mt-2 text-xs text-slate-500">Counts only payments of 0.001 POL or more sent through ChainSphere and verified by receipt. &quot;Wallet age&quot; is days since your first such payment, not the wallet&apos;s true age. Testnet activity can be farmed, so do not treat this as proof of trust. Game XP never counts.</p>
      </section>
      <Leaderboard kind="reputation" />
    </div>
  </>);
}
