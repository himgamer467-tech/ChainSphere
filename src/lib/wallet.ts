"use client";
import { createPublicClient, createWalletClient, custom, getAddress, http, type Address, type EIP1193Provider } from "viem";
import { polygonAmoy } from "viem/chains";

export type WalletKind = "injected" | "walletconnect";
export const wcProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;
export const publicClient = createPublicClient({ chain: polygonAmoy, transport: http(process.env.NEXT_PUBLIC_AMOY_RPC_URL || undefined) });

let provider: EIP1193Provider | null = null;

export async function connect(kind: WalletKind): Promise<{ address: Address; provider: EIP1193Provider }> {
  if (kind === "injected") {
    const injected = (window as unknown as { ethereum?: EIP1193Provider }).ethereum;
    if (!injected) throw new Error("No browser wallet found. On a phone, open this site inside the MetaMask app or use WalletConnect.");
    provider = injected;
  } else {
    if (!wcProjectId) throw new Error("WalletConnect is not configured");
    const { EthereumProvider } = await import("@walletconnect/ethereum-provider");
    const wc = await EthereumProvider.init({ projectId: wcProjectId, optionalChains: [polygonAmoy.id], showQrModal: true });
    await wc.connect();
    provider = wc as unknown as EIP1193Provider;
  }
  const [a] = (await provider.request({ method: "eth_requestAccounts" })) as string[];
  if (!a) throw new Error("No account selected");
  return { address: getAddress(a), provider };
}

export const client = (p: EIP1193Provider, account: Address) => createWalletClient({ account, chain: polygonAmoy, transport: custom(p) });

export async function ensureAmoy(p: EIP1193Provider, account: Address) {
  const w = client(p, account);
  if ((await w.getChainId()) === polygonAmoy.id) return;
  try { await w.switchChain({ id: polygonAmoy.id }); }
  catch { await w.addChain({ chain: polygonAmoy }); await w.switchChain({ id: polygonAmoy.id }); }
  if ((await w.getChainId()) !== polygonAmoy.id) throw new Error("Switch your wallet to Polygon Amoy");
}
