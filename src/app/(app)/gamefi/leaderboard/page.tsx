import Leaderboard from "@/components/Leaderboard";
import { PageHeader } from "@/components/ui";

export default function Page() { return (<><PageHeader title="Leaderboard" sub="Ranks by server-validated XP (off-chain)." /><Leaderboard kind="xp" /></>); }
