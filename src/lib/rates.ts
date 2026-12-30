export const rateSources = [
  {
    id: "dolar",
    label: "Dólar",
    name: "Banco Central de Venezuela",
    symbol: "$",
    endpoints: ["/info1", "/info8"],
  },
  {
    id: "euro",
    label: "Euro",
    name: "Euro · Banco Central de Venezuela",
    symbol: "€",
    endpoints: ["/info4"],
  },
  {
    id: "binance",
    label: "Binance (USDT)",
    name: "Binance · USDT (promedio)",
    symbol: "₮",
    endpoints: ["/info13"],
  },
  {
    id: "reales",
    label: "Reales",
    name: "Real brasileño",
    symbol: "R$",
    endpoints: ["/info15", "/info11"],
  },
  { id: "paypal", label: "PayPal", name: "PayPal", symbol: "$", endpoints: ["/info6", "/info10"] },
  { id: "zinli", label: "Zinli", name: "Zinli", symbol: "$", endpoints: ["/info14"] },
  {
    id: "personalizado",
    label: "Personalizado",
    name: "Tu tasa personalizada",
    symbol: "$",
    endpoints: [],
  },
] as const;
export function parseRate(raw: string): number | null {
  const matches = raw.match(/\d+(?:\.\d+)?/g);
  if (!matches) return null;
  const numbers = matches.map(Number).filter((n) => Number.isFinite(n) && n > 0);
  if (!numbers.length) return null;
  return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
}
export function parseBinanceSides(raw: string): { compra: number; venta: number } | null {
  const matches = raw.match(/\d+(?:\.\d+)?/g);
  if (!matches || matches.length < 14) return null;
  const numbers = matches
    .slice(0, 14)
    .map(Number)
    .filter((n) => Number.isFinite(n) && n > 0);
  if (numbers.length < 14) return null;
  const average = (values: number[]) => values.reduce((sum, n) => sum + n, 0) / values.length;
  return { compra: average(numbers.slice(0, 7)), venta: average(numbers.slice(7, 14)) };
}
export function convertAmount(amount: number, rate: number, reverse = false): number {
  if (!Number.isFinite(amount) || !Number.isFinite(rate) || rate <= 0) return 0;
  return reverse ? amount / rate : amount * rate;
}
export const formatRate = (value: number) =>
  value.toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const precise = (value: number) => Number(value.toPrecision(12));
const SERVER_MONTHS: Record<string, number> = {
  ene: 0,
  feb: 1,
  mar: 2,
  abr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  ago: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dic: 11,
};
export function parseServerDate(raw: string): Date | null {
  try {
    const text: unknown = JSON.parse(raw);
    if (typeof text !== "string") return null;
    const match = text.match(
      /(\d{1,2})\s+([a-záéíóúñ]+)\.?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})\s*(a\.?m\.?|p\.?m\.?)/i,
    );
    if (!match) return null;
    const [, day, monthRaw, year, hourRaw, minute, meridiem] = match;
    if (!day || !monthRaw || !year || !hourRaw || !minute || !meridiem) return null;
    const month = SERVER_MONTHS[monthRaw.slice(0, 3).toLowerCase()];
    if (month === undefined) return null;
    let hour = Number(hourRaw);
    const mer = meridiem.toLowerCase().replace(/\./g, "");
    if (mer === "pm" && hour !== 12) hour += 12;
    if (mer === "am" && hour === 12) hour = 0;
    const date = new Date(Number(year), month, Number(day), hour, Number(minute));
    return Number.isNaN(date.getTime()) ? null : date;
  } catch {
    return null;
  }
}
