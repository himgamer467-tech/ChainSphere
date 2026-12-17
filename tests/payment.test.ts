import { describe, expect, it } from "vitest";
import { paymentProblem } from "@/lib/verify-payment";

const tx = { from: "0xAA", to: "0xbb", value: BigInt(1), input: "0x" };
describe("payment verification", () => {
  it("accepts a plain successful transfer", () => expect(paymentProblem(tx, "success", "0xaa")).toBeNull());
  it("rejects failed, foreign, contract and self transfers", () => {
    expect(paymentProblem(tx, "reverted", "0xaa")).toBeTruthy();
    expect(paymentProblem(tx, "success", "0xcc")).toBeTruthy();
    expect(paymentProblem({ ...tx, input: "0x12" }, "success", "0xaa")).toBeTruthy();
    expect(paymentProblem({ ...tx, to: null }, "success", "0xaa")).toBeTruthy();
    expect(paymentProblem({ ...tx, to: "0xaa" }, "success", "0xaa")).toBeTruthy();
  });
});
