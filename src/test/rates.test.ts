import { describe, expect, it } from "vitest";
import { parseRate, convertAmount } from "@/lib/rates";
describe("Live rate parsing", () => {
  it("reads the BCV SSE value", () => expect(parseRate("950.04840000 Bs.")).toBe(950.0484));
  it("averages Binance market quotes", () =>
    expect(parseRate("(1116, 1114, 1112) Bs.")).toBe(1114));
  it("rejects missing and zero rates", () => {
    expect(parseRate("unavailable")).toBeNull();
    expect(parseRate("0 Bs.")).toBeNull();
  });
});
describe("Converter", () => {
  it("converts a selected currency to bolívares", () =>
    expect(convertAmount(2, 950.05)).toBe(1900.1));
  it("converts bolívares back to the selected currency", () =>
    expect(convertAmount(1900.1, 950.05, true)).toBe(2));
  it("uses the chosen custom rate", () => expect(convertAmount(3, 1000)).toBe(3000));
  it("does not divide by an invalid rate", () => expect(convertAmount(10, 0, true)).toBe(0));
});
