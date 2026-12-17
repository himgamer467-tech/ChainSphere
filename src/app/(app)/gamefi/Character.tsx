"use client";
import { useState } from "react";
import { isAddress, parseAbi } from "viem";
import { useApp } from "@/components/Providers";
import WalletPanel from "@/components/WalletPanel";
import { message } from "@/lib/supabase";
import { client, ensureAmoy, publicClient } from "@/lib/wallet";

const contract = process.env.NEXT_PUBLIC_CHARACTER_ADDRESS;
const abi = parseAbi(["function mint() returns (uint256)"]);

export default function Character() {
  const { address, provider } = useApp();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  if (!contract || !isAddress(contract)) return <section className="card text-sm text-slate-600"><h2 className="font-semibold">NFT character</h2><p className="mt-2">The Amoy contract is not deployed yet.</p></section>;

  async function mint() {
    setBusy(true); setNote("Confirm in your wallet…");
    try {
      await ensureAmoy(provider!, address!);
      const { request } = await publicClient.simulateContract({ address: contract as `0x${string}`, abi, functionName: "mint", account: address! });
      const hash = await client(provider!, address!).writeContract(request);
      setNote("Waiting for confirmation…");
      const r = await publicClient.waitForTransactionReceipt({ hash, timeout: 120_000 });
      setNote(r.status === "success" ? `Minted. Transaction: ${hash}` : "Mint failed on-chain.");
    } catch (e) { setNote(message(e)); } finally { setBusy(false); }
  }
  return (<div className="space-y-3"><WalletPanel /><section className="card"><h2 className="font-semibold">NFT character (Amoy)</h2><p className="text-sm text-slate-500">One free mint per wallet. You pay test gas only.</p><button className="btn mt-3" disabled={!address || busy} onClick={mint}>Mint character</button><p aria-live="polite" className="mt-2 text-sm break-all">{note}</p></section></div>);
}
