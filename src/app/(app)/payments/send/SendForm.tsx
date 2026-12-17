"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { parseEther } from "viem";
import { useApp } from "@/components/Providers";
import WalletPanel from "@/components/WalletPanel";
import { api, message, supabase } from "@/lib/supabase";
import { isValidAddress, isValidAmount } from "@/lib/validation";
import { client, ensureAmoy, publicClient } from "@/lib/wallet";

const PENDING = "chainsphere.pending";
const save = (h: string | null) => { try { h ? localStorage.setItem(PENDING, h) : localStorage.removeItem(PENDING); } catch {} };

export default function SendForm() {
  const q = useSearchParams();
  const { address, provider, session } = useApp();
  const [to, setTo] = useState(q.get("to") ?? "");
  const [amount, setAmount] = useState(q.get("amount") ?? "");
  const [hash, setHash] = useState<`0x${string}` | null>(null);
  const [status, setStatus] = useState<"idle" | "wallet" | "pending" | "success" | "failed" | "unknown">("idle");
  const [note, setNote] = useState("");
  const badTo = to !== "" && !isValidAddress(to);
  const badAmount = amount !== "" && !isValidAmount(amount);
  const busy = status === "wallet" || status === "pending";

  useEffect(() => { try { const h = localStorage.getItem(PENDING); if (h) { setHash(h as `0x${string}`); setStatus("unknown"); } } catch {} }, []);

  /** Success is shown only after the receipt says so. */
  async function confirm(h: `0x${string}`) {
    setStatus("pending"); setNote("");
    try {
      let changed = false;
      const receipt = await publicClient.waitForTransactionReceipt({ hash: h, timeout: 120_000, onReplaced: (r) => { setHash(r.transaction.hash); changed = r.reason !== "repriced"; } });
      // A cancelled or edited replacement is not this payment.
      if (changed || receipt.status !== "success") { setStatus("failed"); save(null); return; }
      setStatus("success"); save(null);
      if (supabase && session) {
        try { await api("/api/payments/verify", { hash: receipt.transactionHash }); setNote("Saved to your history."); }
        catch (e) { setNote(`Confirmed on-chain, but not saved: ${message(e)}`); save(receipt.transactionHash); }
      }
    } catch { setStatus("unknown"); }
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!address || !provider || !isValidAddress(to) || !isValidAmount(amount)) return;
    setStatus("wallet"); setNote("");
    try {
      await ensureAmoy(provider, address);
      const h = await client(provider, address).sendTransaction({ to: to as `0x${string}`, value: parseEther(amount) });
      setHash(h); save(h);
      await confirm(h);
    } catch (err) { setStatus("idle"); setNote(message(err)); }
  }

  return (<div className="space-y-4">
    <WalletPanel />
    <form className="card space-y-4" onSubmit={send}>
      <label className="block text-sm font-medium">Recipient address
        <input className="input mt-1" value={to} onChange={(e) => setTo(e.target.value.trim())} placeholder="0x…" autoCapitalize="off" spellCheck={false} disabled={busy} />
      </label>
      {badTo && <p role="alert" className="text-sm text-red-600">That is not a valid wallet address.</p>}
      <label className="block text-sm font-medium">Amount (test POL)
        <input className="input mt-1" value={amount} onChange={(e) => setAmount(e.target.value.trim())} inputMode="decimal" placeholder="0.01" disabled={busy} />
      </label>
      {badAmount && <p role="alert" className="text-sm text-red-600">Enter an amount above zero.</p>}
      <button className="btn w-full" disabled={busy || status === "unknown" || !address || !isValidAddress(to) || !isValidAmount(amount)}>
        {!address ? "Connect a wallet first" : status === "wallet" ? "Confirm in your wallet…" : status === "pending" ? "Waiting for confirmation…" : "Send"}
      </button>
    </form>
    <div aria-live="polite">{hash && status !== "idle" && status !== "wallet" && <section className="card space-y-2 text-sm">
      <p className="font-semibold">{status === "success" ? "✅ Payment confirmed" : status === "failed" ? "❌ Transaction failed" : status === "pending" ? "⏳ Pending" : "An earlier payment is not checked yet"}</p>
      <a className="block break-all text-violet-700 underline" href={`https://amoy.polygonscan.com/tx/${hash}`} target="_blank" rel="noreferrer">View on explorer: {hash}</a>
      {status === "unknown" && <div className="flex gap-2"><button className="btn" onClick={() => confirm(hash)}>Check status</button><button className="btn-ghost" onClick={() => { save(null); setStatus("idle"); }}>Dismiss</button></div>}
    </section>}{note && <p className="mt-2 text-sm text-violet-700">{note}</p>}</div>
  </div>);
}
