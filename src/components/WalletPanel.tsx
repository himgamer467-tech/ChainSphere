"use client";
import { useState } from "react";
import { message } from "@/lib/supabase";
import { wcProjectId } from "@/lib/wallet";
import { useApp } from "./Providers";

export default function WalletPanel() {
  const { session, address, linked, connect, linkWallet } = useApp();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async (fn: () => Promise<void>) => { setBusy(true); setErr(""); try { await fn(); } catch (e) { setErr(message(e)); } finally { setBusy(false); } };
  const isLinked = !!address && linked === address.toLowerCase();
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Wallet</h2>
      {address ? <p className="text-sm break-all">Connected: {address}</p> : <p className="text-sm text-slate-500">Not connected. ChainSphere never asks for your seed phrase.</p>}
      {linked && <p className="text-xs break-all text-slate-500">Verified on your account: {linked}</p>}
      <div className="flex flex-wrap gap-2">
        {!address && <button className="btn" disabled={busy} onClick={() => run(() => connect("injected"))}>Browser wallet</button>}
        {!address && wcProjectId && <button className="btn-ghost" disabled={busy} onClick={() => run(() => connect("walletconnect"))}>WalletConnect</button>}
        {address && session && !isLinked && <button className="btn" disabled={busy} onClick={() => run(linkWallet)}>Verify wallet (free signature)</button>}
      </div>
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
      {err.startsWith("No browser wallet") && <a className="btn-ghost" href={`https://metamask.app.link/dapp/${window.location.host}${window.location.pathname}`}>Open in MetaMask app</a>}
    </section>
  );
}
