import { PageHeader } from "@/components/ui";

const GROUPS = { Daily: ["Play one game", "Visit your reputation page"], Weekly: ["Play on 3 different days", "Complete a verified testnet payment"] };

export default function Missions() {
  return (<>
    <PageHeader title="Missions" sub="Planned missions. Tracking and XP start in Phase 5." />
    <div className="grid gap-4 sm:grid-cols-2">{Object.entries(GROUPS).map(([name, list]) => <section key={name} className="card"><h2 className="font-semibold">{name}</h2><ul className="mt-3 space-y-2">{list.map((m) => <li key={m} className="rounded-xl bg-violet-50 p-3 text-sm">{m}<span className="block text-xs text-slate-400">Not tracked yet</span></li>)}</ul></section>)}</div>
  </>);
}
