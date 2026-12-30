import { describe, expect, it } from "vitest";
import { parseRate, parseBinanceSides, convertAmount, parseServerDate } from "@/lib/rates";
describe("Live rate parsing", () => {
  it("reads the BCV SSE value", () => expect(parseRate("950.04840000 Bs.")).toBe(950.0484));
  it("averages Binance market quotes", () =>
    expect(parseRate("(1116, 1114, 1112) Bs.")).toBe(1114));
  it("rejects missing and zero rates", () => {
    expect(parseRate("unavailable")).toBeNull();
    expect(parseRate("0 Bs.")).toBeNull();
  });
});
describe("Binance buy/sell sides", () => {
  it("averages the first 7 values as compra and the last 7 as venta", () => {
    const raw = `(${Array(7).fill("100").join(", ")}, ${Array(7).fill("200").join(", ")}) Bs.`;
    expect(parseBinanceSides(raw)).toEqual({ compra: 100, venta: 200 });
  });
  it("rejects tuples with fewer than 14 values", () => {
    expect(parseBinanceSides("(1, 2, 3) Bs.")).toBeNull();
    expect(parseBinanceSides("unavailable")).toBeNull();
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
describe("Server update timestamp", () => {
  it("parses the backend es-VE datetime", () => {
    const date = parseServerDate('"martes, 29 dic. 2026, 09:07 PM"');
    expect(date).not.toBeNull();
    expect(date!.getFullYear()).toBe(2026);
    expect(date!.getMonth()).toBe(11);
    expect(date!.getDate()).toBe(29);
    expect(date!.getHours()).toBe(21);
    expect(date!.getMinutes()).toBe(7);
  });
  it("handles AM times and rejects garbage", () => {
    expect(parseServerDate('"lunes, 1 ene. 2026, 12:30 AM"')!.getHours()).toBe(0);
    expect(parseServerDate('"basura"')).toBeNull();
    expect(parseServerDate("not json")).toBeNull();
  });
});
