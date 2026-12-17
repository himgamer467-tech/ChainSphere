"use client";
import Link from "next/link";
import { useState } from "react";
import Gate from "@/components/Gate";
import { useApp } from "@/components/Providers";
import { PageHeader } from "@/components/ui";
import WalletPanel from "@/components/WalletPanel";
import { supabase } from "@/lib/supabase";

function Account() {
  const uid = useApp().session!.user.id;
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase!.from("profiles").update({ username: name }).eq("id", uid);
    setNote(error ? (error.code === "23505" ? "That username is taken." : error.message) : "Saved.");
  };
  return (<section className="card space-y-3"><h2 className="font-semibold">Account</h2>
    <form className="space-y-2" onSubmit={save}><input className="input" value={name} onChange={(e) => setName(e.target.value)} pattern="[a-zA-Z0-9_]{3,20}" required placeholder="New username (3-20 characters)" aria-label="Username" autoCapitalize="off" /><button className="btn">Change username</button></form>
    <p aria-live="polite" className="text-sm text-violet-700">{note}</p>
    <button className="btn-ghost" onClick={() => supabase!.auth.signOut()}>Sign out</button>
  </section>);
}
export default function Settings() {
  return (<><PageHeader title="Settings" sub="Account and wallet." /><div className="space-y-4"><Gate what="Account settings"><Account /></Gate><WalletPanel /><Link href="/login" className="btn-ghost">Sign-in page</Link></div></>);
}
