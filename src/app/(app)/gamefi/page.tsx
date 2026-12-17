import MyProfile from "@/components/MyProfile";
import { PageHeader, Tile } from "@/components/ui";
import Character from "./Character";

export default function GameFi() {
  return (<>
    <PageHeader title="GameFi" sub="Play for fun and progress. No token, no financial rewards." />
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3"><Tile href="/gamefi/games" title="Mini-games" text="Chain Match" /><Tile href="/gamefi/missions" title="Missions" text="Daily and weekly" /><Tile href="/gamefi/leaderboard" title="Leaderboard" text="Global ranks" /></div>
      <MyProfile /><Character />
    </div>
  </>);
}
