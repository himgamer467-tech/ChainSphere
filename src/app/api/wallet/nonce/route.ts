import { randomBytes } from "node:crypto";
import { isAddress } from "viem";
import { handler, HttpError } from "@/lib/server";

export const POST = handler("nonce", async ({ db, userId, body, req }) => {
  const address = String(body.address ?? "");
  if (!isAddress(address)) throw new HttpError(400, "Invalid address");
  const host = req.headers.get("host");
  const message = `Link this wallet to your ChainSphere account on ${host}.\n\nAddress: ${address}\nAccount: ${userId}\nNonce: ${randomBytes(16).toString("hex")}\n\nThis signature is free and moves no funds.`;
  const { error } = await db.from("wallet_nonces").upsert({ user_id: userId, address: address.toLowerCase(), message, expires_at: new Date(Date.now() + 5 * 60_000).toISOString() });
  if (error) throw error;
  return { message };
});
