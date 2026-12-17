"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "./Providers";

const NAV = [
  ["/dashboard", "Home", "⌂"],
  ["/payments", "Pay", "⇄"],
  ["/reputation", "Reputation", "★"],
  ["/gamefi", "GameFi", "◆"],
  ["/settings", "Settings", "⚙"],
] as const;

export default function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { address } = useApp();
  const links = (cls: string) => NAV.map(([href, label, icon]) => {
    const on = path === href || path.startsWith(`${href}/`);
    return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`${cls} ${on ? "bg-violet-100 text-violet-700" : "text-slate-500"}`}><span aria-hidden className="text-lg">{icon}</span><span>{label}</span></Link>;
  });
  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 to-white md:flex">
      <aside className="hidden w-60 shrink-0 border-r border-violet-100 bg-white p-4 md:block">
        <Link href="/" className="mb-6 block text-xl font-bold text-violet-700">ChainSphere</Link>
        <nav className="space-y-1">{links("flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium")}</nav>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between border-b border-violet-100 bg-white px-4 py-3">
          <Link href="/" className="font-bold text-violet-700 md:invisible">ChainSphere</Link>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">Amoy testnet · {address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "no wallet"}</span>
        </div>
        <main className="fade-in mx-auto max-w-4xl p-4 pb-28 sm:p-8">{children}</main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 grid grid-cols-5 gap-1 border-t border-violet-100 bg-white px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] md:hidden">
        {links("flex flex-col items-center rounded-xl py-1.5 text-[11px] font-medium")}
      </nav>
    </div>
  );
}
