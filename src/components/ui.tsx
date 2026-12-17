import Link from "next/link";

export function PageHeader({ title, sub }: { title: string; sub: string }) {
  return <header className="mb-6"><h1 className="text-2xl font-bold sm:text-3xl">{title}</h1><p className="mt-1 text-slate-500">{sub}</p></header>;
}
export function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="card"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold text-violet-700">{value}</p><p className="mt-1 text-xs text-slate-400">{note}</p></div>;
}
export function Empty({ title, text }: { title: string; text: string }) {
  return <section className="card"><h2 className="font-semibold">{title}</h2><p className="mt-3 rounded-xl bg-violet-50 p-4 text-sm text-slate-600">{text}</p></section>;
}
export function Tile({ href, title, text }: { href: string; title: string; text: string }) {
  return <Link href={href} className="card block transition hover:-translate-y-0.5 hover:border-violet-300"><h3 className="font-semibold text-violet-700">{title} →</h3><p className="mt-1 text-sm text-slate-500">{text}</p></Link>;
}
