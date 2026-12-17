"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useApp } from "@/components/Providers";
import { message, supabase } from "@/lib/supabase";

export default function Login() {
  const router = useRouter();
  const { session } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [google, setGoogle] = useState(false);
  const [noWallet, setNoWallet] = useState("");
  useEffect(() => {
    // Ask Supabase which providers are on, so we never send people to a raw error page.
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL, apikey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !apikey) return;
    fetch(`${url}/auth/v1/settings`, { headers: { apikey } }).then((r) => r.json()).then((j) => setGoogle(!!j.external?.google), () => {});
  }, []);
  useEffect(() => { if (session) router.replace("/dashboard"); }, [session, router]);

  const run = async (fn: () => Promise<{ error: unknown }>, ok = "") => {
    setBusy(true); setNote("");
    try { const { error } = await fn(); if (error) throw error; setNote(ok); }
    catch (e) { setNote(message(e)); }
    finally { setBusy(false); }
  };
  const redirect = () => `${window.location.origin}/dashboard`;

  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-b from-violet-100 to-white p-4">
      <div className="card fade-in w-full max-w-sm">
        <h1 className="text-2xl font-bold">Sign in</h1>
        {!supabase && <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Sign-in is off until the Supabase variables are set.</p>}
        <fieldset disabled={!supabase || busy} className="mt-4 space-y-3">
          <button className="btn w-full" disabled={!google} onClick={() => run(() => supabase!.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirect() } }))}>{google ? "Continue with Google" : "Google sign-in not set up yet"}</button>
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run(() => supabase!.auth.signInWithPassword({ email, password })); }}>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" aria-label="Email" autoComplete="email" />
            <input className="input" type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (8+ characters)" aria-label="Password" autoComplete="current-password" />
            <button className="btn w-full">Sign in with email</button>
            <button type="button" className="btn-ghost w-full" onClick={(e) => { if (e.currentTarget.form!.reportValidity()) run(() => supabase!.auth.signUp({ email, password, options: { emailRedirectTo: redirect() } }), "Check your email to confirm your account."); }}>Create account</button>
          </form>
          <button className="btn w-full" onClick={() => {
            if (!("ethereum" in window)) return setNoWallet(`https://metamask.app.link/dapp/${window.location.host}/login`);
            run(() => supabase!.auth.signInWithWeb3({ chain: "ethereum", statement: "Sign in to ChainSphere" }));
          }}>Sign in with wallet</button>
        </fieldset>
        <p aria-live="polite" className="mt-3 text-sm text-violet-700">{note}</p>
        {noWallet && <div role="alert" className="mb-2 text-sm text-slate-600"><p>No wallet found in this browser.</p><a className="btn-ghost mt-2 w-full" href={noWallet}>Open in MetaMask app</a></div>}
        <Link href="/dashboard" className="btn-ghost mt-2 w-full">Back to app</Link>
      </div>
    </main>
  );
}
