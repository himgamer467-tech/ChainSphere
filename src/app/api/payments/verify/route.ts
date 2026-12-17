import { createPublicClient, formatEther, http, isHash } from "viem";
import { polygonAmoy } from "viem/chains";
import { handler, HttpError } from "@/lib/server";
import { paymentProblem } from "@/lib/verify-payment";

export const POST = handler("verify_payment", async ({ db, userId, body }) => {
  const hash = body.hash;
  if (typeof hash !== "string" || !isHash(hash)) throw new HttpError(400, "Invalid transaction hash");
  const { data: wallet } = await db.from("wallets").select("address").eq("user_id", userId).maybeSingle();
  if (!wallet) throw new HttpError(400, "Link your wallet first");
  const client = createPublicClient({ chain: polygonAmoy, transport: http(process.env.NEXT_PUBLIC_AMOY_RPC_URL || undefined) });
  const receipt = await client.getTransactionReceipt({ hash }).catch(() => null);
  if (!receipt) throw new HttpError(409, "Not confirmed yet. Retry in a moment.");
  const tx = await client.getTransaction({ hash });
  const problem = paymentProblem(tx, receipt.status, wallet.address);
  if (problem) throw new HttpError(400, problem);
  const block = await client.getBlock({ blockNumber: receipt.blockNumber });
  const { error } = await db.from("payments").upsert({
    tx_hash: hash.toLowerCase(), user_id: userId, from_address: tx.from.toLowerCase(), to_address: tx.to!.toLowerCase(),
    amount_wei: tx.value.toString(), block_time: new Date(Number(block.timestamp) * 1000).toISOString(),
  }, { onConflict: "tx_hash", ignoreDuplicates: true });
  if (error) throw error;
  return { verified: true, amount: formatEther(tx.value) };
});
