import { describe, it, expect } from "vitest";
import { formatVND } from "../src/utils/money";

describe("formatVND", () => {
  it("formats 190000 as '190.000 ₫'", () => {
    expect(formatVND(190_000)).toBe("190.000 ₫");
  });

  it("formats 1000000 as '1.000.000 ₫'", () => {
    expect(formatVND(1_000_000)).toBe("1.000.000 ₫");
  });

  it("formats 0 as '0 ₫'", () => {
    expect(formatVND(0)).toBe("0 ₫");
  });

  it("formats 14900000 correctly", () => {
    expect(formatVND(14_900_000)).toBe("14.900.000 ₫");
  });
});
