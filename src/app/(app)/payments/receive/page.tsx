"use client";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui";
import { isValidAddress, isValidAmount, paymentLink } from "@/lib/validation";

export default function Receive() {
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [qr, setQr] = useState("");
  const [link, setLink] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let live = true;
    setStatus("");
    setQr("");
    if (!isValidAddress(to) || (amount && !isValidAmount(amount))) { setLink(""); return; }
    const url = paymentLink(window.location.origin, to, amount);
    setLink(url);
    QRCode.toDataURL(url, { width: 480, margin: 2 })
      .then((d) => { if (live) setQr(d); })
      .catch(() => { if (live) setStatus("Could not create the QR code."); });
    return () => { live = false; };
  }, [to, amount]);

  const copy = () => navigator.clipboard.writeText(link).then(() => setStatus("Link copied."), () => setStatus("Copy failed. Select the link and copy it."));

  return (<>
    <PageHeader title="Receive tokens" sub="Make a payment link and QR code for your public address." />
    <div className="card space-y-4">
      <label className="block text-sm font-medium">Your public wallet address
        <input className="input mt-1" value={to} onChange={(e) => setTo(e.target.value.trim())} placeholder="0x…" autoCapitalize="off" spellCheck={false} />
      </label>
      <p className="text-xs text-slate-500">Never enter a private key or seed phrase.</p>
      {to && !isValidAddress(to) && <p role="alert" className="text-sm text-red-600">That is not a valid wallet address.</p>}
      <label className="block text-sm font-medium">Amount (optional)
        <input className="input mt-1" value={amount} onChange={(e) => setAmount(e.target.value.trim())} inputMode="decimal" placeholder="0.01" />
      </label>
      {amount && !isValidAmount(amount) && <p role="alert" className="text-sm text-red-600">Enter an amount above zero.</p>}
      {link && <div className="space-y-3 text-center">
        {qr && <img src={qr} alt="QR code for your payment link" className="mx-auto w-60" />}
        <p className="rounded-xl bg-violet-50 p-3 text-xs break-all">{link}</p>
        <button type="button" className="btn w-full" onClick={copy}>Copy payment link</button>
      </div>}
      <p aria-live="polite" className="text-sm text-violet-700">{status}</p>
    </div>
  </>);
}
