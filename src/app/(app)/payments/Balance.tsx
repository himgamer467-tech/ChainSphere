"use client";
import { useEffect, useState } from "react";
import { formatEther } from "viem";
import { useApp } from "@/components/Providers";
import { publicClient } from "@/lib/wallet";

export default function Balance() {
  const { address } = useApp();
  const [text, setText] = useState("Connect a wallet to see it.");
  useEffect(() => {
    if (!address) return setText("Connect a wallet to see it.");
    let live = true;
    setText("Loading…");
    publicClient.getBalance({ address }).then((b) => live && setText(`${formatEther(b)} POL`), () => live && setText("Could not reach the Amoy network. Try again."));
    return () => { live = false; };
  }, [address]);
  return <section className="card"><h2 className="font-semibold">Balance (Amoy)</h2><p className="mt-2 text-xl font-bold break-all text-violet-700">{text}</p></section>;
}
