"use client";
import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Address, EIP1193Provider } from "viem";
import { api, supabase } from "@/lib/supabase";
import * as wallet from "@/lib/wallet";

type Ctx = {
  session: Session | null; loading: boolean; linked: string | null;
  address: Address | null; provider: EIP1193Provider | null;
  connect: (k: wallet.WalletKind) => Promise<void>; linkWallet: () => Promise<void>;
};
const C = createContext<Ctx | null>(null);
export const useApp = () => useContext(C)!;

export default function Providers({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(!!supabase);
  const [linked, setLinked] = useState<string | null>(null);
  const [conn, setConn] = useState<{ address: Address; provider: EIP1193Provider } | null>(null);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_e, s) => { setSession(s); setLoading(false); });
    return () => data.subscription.unsubscribe();
  }, []);

  const uid = session?.user.id;
  useEffect(() => {
    setLinked(null);
    if (!supabase || !uid) return;
    let live = true;
    supabase.from("wallets").select("address").maybeSingle().then(({ data }) => { if (live) setLinked(data?.address ?? null); });
    return () => { live = false; };
  }, [uid]);

  useEffect(() => {
    const p = conn?.provider as unknown as { on?: Function; removeListener?: Function } | undefined;
    const changed = () => setConn(null);
    p?.on?.("accountsChanged", changed);
    return () => { p?.removeListener?.("accountsChanged", changed); };
  }, [conn]);

  const connect = useCallback(async (k: wallet.WalletKind) => setConn(await wallet.connect(k)), []);
  const linkWallet = useCallback(async () => {
    if (!conn) throw new Error("Connect a wallet first");
    const { message } = await api<{ message: string }>("/api/wallet/nonce", { address: conn.address });
    const signature = await wallet.client(conn.provider, conn.address).signMessage({ message });
    const { address } = await api<{ address: string }>("/api/wallet/verify", { signature });
    setLinked(address);
  }, [conn]);

  return <C.Provider value={{ session, loading, linked, address: conn?.address ?? null, provider: conn?.provider ?? null, connect, linkWallet }}>{children}</C.Provider>;
}
