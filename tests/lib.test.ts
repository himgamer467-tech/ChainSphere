import { describe, expect, it } from "vitest";
import { reputationScore } from "@/lib/reputation";
import { isValidAddress, isValidAmount, paymentLink } from "@/lib/validation";

const addr = "0x000000000000000000000000000000000000dEaD";
describe("validation", () => {
  it("checks addresses", () => { expect(isValidAddress(addr)).toBe(true); expect(isValidAddress("0x123")).toBe(false); });
  it("checks amounts", () => {
    for (const ok of ["1", "0.001", "10.5"]) expect(isValidAmount(ok)).toBe(true);
    for (const bad of ["", "0", "0.0", "-1", "1e5", "abc", "01", "1.0000000000000000001"]) expect(isValidAmount(bad)).toBe(false);
  });
  it("builds payment links", () => {
    expect(paymentLink("https://x.app", addr, "2")).toBe(`https://x.app/payments/send?to=${addr}&amount=2`);
    expect(() => paymentLink("https://x.app", "bad")).toThrow();
  });
});
describe("reputation", () => {
  it("is bounded to 0-1000", () => {
    expect(reputationScore({ verifiedTx: 0, activeWeeks: 0, counterparties: 0, walletAgeDays: 0 })).toBe(0);
    expect(reputationScore({ verifiedTx: 9999, activeWeeks: 999, counterparties: 999, walletAgeDays: 9999 })).toBe(1000);
    expect(reputationScore({ verifiedTx: -5, activeWeeks: NaN, counterparties: 0, walletAgeDays: 0 })).toBe(0);
  });
});
