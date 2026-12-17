import { isAddress } from "viem";

export const isValidAddress = (v: string) => isAddress(v.trim());

/** Positive decimal with at most 18 places (POL precision). */
export const isValidAmount = (v: string) => /^(0|[1-9]\d{0,11})(\.\d{1,18})?$/.test(v) && /[1-9]/.test(v);

export function paymentLink(origin: string, to: string, amount?: string) {
  if (!isValidAddress(to)) throw new Error("Invalid address");
  const q = new URLSearchParams({ to: to.trim() });
  if (amount && isValidAmount(amount)) q.set("amount", amount);
  return `${origin}/payments/send?${q}`;
}
