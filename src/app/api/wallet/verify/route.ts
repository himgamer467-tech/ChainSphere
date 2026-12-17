import { isHex, verifyMessage } from "viem";
import { handler, HttpError } from "@/lib/server";

export const POST = handler("verify_wallet", async ({ db, userId, body }) => {
  const signature = body.signature;
  if (!isHex(signature)) throw new HttpError(400, "Invalid signature");
  // Delete first so each nonce works once.
  const { data: n } = await db.from("wallet_nonces").delete().eq("user_id", userId).select().maybeSingle();
  if (!n || Date.parse(n.expires_at) < Date.now()) throw new HttpError(400, "Request expired. Try again.");
  const ok = await verifyMessage({ address: n.address, message: n.message, signature }).catch(() => false);
  if (!ok) throw new HttpError(400, "Signature does not match");
  const { error } = await db.from("wallets").upsert({ user_id: userId, address: n.address });
  if (error) throw new HttpError(error.code === "23505" ? 409 : 500, error.code === "23505" ? "This wallet is linked to another account" : "Could not save wallet");
  return { address: n.address };
});
