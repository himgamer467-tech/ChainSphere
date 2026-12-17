"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { isValidAddress, isValidAmount } from "@/lib/validation";

export default function SendForm() {
  const q = useSearchParams();
  const [to, setTo] = useState(q.get("to") ?? "");
  const [amount, setAmount] = useState(q.get("amount") ?? "");
  const badTo = to !== "" && !isValidAddress(to);
  const badAmount = amount !== "" && !isValidAmount(amount);
  return (
    <form className="card space-y-4" onSubmit={(e) => e.preventDefault()}>
      <label className="block text-sm font-medium">Recipient address
        <input className="input mt-1" value={to} onChange={(e) => setTo(e.target.value.trim())} placeholder="0x…" autoCapitalize="off" spellCheck={false} />
      </label>
      {badTo && <p role="alert" className="text-sm text-red-600">That is not a valid wallet address.</p>}
      <label className="block text-sm font-medium">Amount (test POL)
        <input className="input mt-1" value={amount} onChange={(e) => setAmount(e.target.value.trim())} inputMode="decimal" placeholder="0.01" />
      </label>
      {badAmount && <p role="alert" className="text-sm text-red-600">Enter an amount above zero.</p>}
      <button className="btn w-full" disabled>Sending arrives in Phase 3</button>
    </form>
  );
}
