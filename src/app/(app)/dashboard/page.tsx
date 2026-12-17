import { Empty, PageHeader, Stat, Tile } from "@/components/ui";

export default function Dashboard() {
  return (<>
    <PageHeader title="Dashboard" sub="Your activity across ChainSphere." />
    <section className="card mb-4"><h2 className="font-semibold">Guest profile</h2><p className="text-sm text-slate-500">Wallet: not connected. Accounts arrive in Phase 2.</p></section>
    <div className="grid grid-cols-2 gap-3"><Stat label="Total XP" value="—" note="Needs an account" /><Stat label="Reputation" value="—" note="Needs verified activity" /></div>
    <h2 className="mt-6 mb-3 font-semibold">Quick actions</h2>
    <div className="grid gap-3 sm:grid-cols-3">
      <Tile href="/payments/receive" title="Receive" text="Make a QR code or link" />
      <Tile href="/gamefi/games" title="Play" text="Try the memory game" />
      <Tile href="/reputation" title="Score" text="See how it is calculated" />
    </div>
    <div className="mt-4 grid gap-4 sm:grid-cols-3">
      <Empty title="Recent transactions" text="None to show. No wallet is connected." />
      <Empty title="Achievements" text="None to show yet." />
      <Empty title="Activity" text="None to show yet." />
    </div>
  </>);
}
