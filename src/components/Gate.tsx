"use client";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useApp } from "./Providers";

/** Shows children only to signed-in users. Data itself is protected by RLS. */
export default function Gate({ children, what }: { children: React.ReactNode; what: string }) {
  const { session, loading } = useApp();
  if (!supabase) return <section className="card text-sm text-slate-600">{what} needs the backend. Add the Supabase variables from <code>.env.example</code>.</section>;
  if (loading) return <section className="card" aria-busy>Loading…</section>;
  if (!session) return <section className="card"><p className="text-sm text-slate-600">Sign in to use {what.toLowerCase()}.</p><Link href="/login" className="btn mt-3">Sign in</Link></section>;
  return <>{children}</>;
}
