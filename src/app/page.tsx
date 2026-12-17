import Link from "next/link";

const MODULES = [
  ["Polygon Payments", "Testnet POL payment links and QR codes. Sending arrives in Phase 3.", "/payments"],
  ["On-chain Reputation", "An open 0–1000 scoring formula based on verifiable activity.", "/reputation"],
  ["GameFi", "Missions, levels and mini-games. No token, no financial promises.", "/gamefi"],
];

export default function Landing() {
  return (
    <main className="fade-in min-h-screen bg-gradient-to-b from-violet-100 via-white to-white">
      <nav className="mx-auto flex max-w-5xl items-center justify-between p-4">
        <span className="text-xl font-bold text-violet-700">ChainSphere</span>
        <Link href="/login" className="btn-ghost">Sign in</Link>
      </nav>
      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">One Chain. <span className="text-violet-600">Endless Possibilities.</span></h1>
        <p className="mt-5 text-lg text-slate-600">Payments, reputation and games on Polygon, in one account.</p>
        <Link href="/dashboard" className="btn mt-8">Explore the app</Link>
        <p className="mt-3 text-sm text-slate-400">Early preview · Polygon Amoy testnet only</p>
      </section>
      <section className="mx-auto grid max-w-5xl gap-4 p-4 pb-16 md:grid-cols-3">
        {MODULES.map(([t, d, h]) => <Link key={t} href={h} className="card transition hover:-translate-y-1"><h2 className="font-semibold text-violet-700">{t} →</h2><p className="mt-2 text-sm text-slate-500">{d}</p></Link>)}
      </section>
    </main>
  );
}
