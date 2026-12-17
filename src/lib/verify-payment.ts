export type TxLike = { from: string; to: string | null; value: bigint; input: string };

/** Returns why a mined transaction cannot be recorded, or null if it can. */
export function paymentProblem(tx: TxLike, status: "success" | "reverted", wallet: string): string | null {
  if (status !== "success") return "The transaction failed on-chain";
  if (tx.from.toLowerCase() !== wallet.toLowerCase()) return "It was not sent from your verified wallet";
  if (!tx.to || tx.input !== "0x" || tx.value <= BigInt(0)) return "Only plain POL transfers are supported";
  if (tx.to.toLowerCase() === tx.from.toLowerCase()) return "Transfers to yourself do not count";
  return null;
}
