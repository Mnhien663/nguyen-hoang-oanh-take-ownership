import { describe, it, expect } from "vitest";
import { calcShipping, calcTotal, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "../src/utils/money";

describe("calcShipping", () => {
  it("charges 30.000 when subtotal is below threshold", () => {
    expect(calcShipping(499_999)).toBe(SHIPPING_FEE);
  });

  it("is free at exactly the threshold", () => {
    expect(calcShipping(FREE_SHIPPING_THRESHOLD)).toBe(0);
  });

  it("is free above the threshold", () => {
    expect(calcShipping(1_000_000)).toBe(0);
  });

  it("charges 30.000 for a small order", () => {
    expect(calcShipping(190_000)).toBe(30_000);
  });
});

describe("calcTotal", () => {
  it("adds shipping when below threshold", () => {
    const { shipping, total } = calcTotal(190_000);
    expect(shipping).toBe(30_000);
    expect(total).toBe(220_000);
  });

  it("free shipping when at or above threshold", () => {
    const { shipping, total } = calcTotal(500_000);
    expect(shipping).toBe(0);
    expect(total).toBe(500_000);
  });
});
