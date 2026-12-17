import { Empty, PageHeader, Stat, Tile } from "@/components/ui";

export default function GameFi() {
  return (<>
    <PageHeader title="GameFi" sub="Play for fun and progress. No token, no financial rewards." />
    <div className="grid grid-cols-2 gap-3"><Stat label="Level" value="—" note="Needs an account" /><Stat label="XP" value="—" note="Server-validated, Phase 5" /></div>
    <div className="mt-4 grid gap-3 sm:grid-cols-3">
      <Tile href="/gamefi/games" title="Mini-games" text="Memory match" />
      <Tile href="/gamefi/missions" title="Missions" text="Daily and weekly" />
      <Tile href="/gamefi/leaderboard" title="Leaderboard" text="Global ranks" />
    </div>
    <div className="mt-4 grid gap-4 sm:grid-cols-2"><Empty title="NFT characters" text="Planned for Amoy testnet." /><Empty title="Reward history" text="No rewards yet." /></div>
  </>);
}
