import { Empty, Stat } from "./ui";

export type Profile = { username: string; joined: string; wallet: string | null; badges: string[]; stats: { score: number; xp: number; level: number; verifiedTx: number; activeWeeks: number; counterparties: number; walletAgeDays: number } };

export default function ProfileView({ p }: { p: Profile }) {
  return (<div className="space-y-4">
    <section className="card"><h2 className="font-semibold">@{p.username}</h2><p className="text-sm break-all text-slate-500">{p.wallet ?? "No verified wallet"}</p></section>
    <div className="grid grid-cols-3 gap-3"><Stat label="Score" value={String(p.stats.score)} note="On-chain" /><Stat label="XP" value={String(p.stats.xp)} note="Off-chain" /><Stat label="Level" value={String(p.stats.level)} note="Off-chain" /></div>
    <Empty title="Verified activity" text={`${p.stats.verifiedTx} payments, ${p.stats.activeWeeks} active weeks, ${p.stats.counterparties} recipients.`} />
    <Empty title="Badges" text={p.badges.length ? p.badges.join(" · ") : "None yet."} />
  </div>);
}
