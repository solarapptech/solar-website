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
    label: "Binance",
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
export function convertAmount(amount: number, rate: number, reverse = false): number {
  if (!Number.isFinite(amount) || !Number.isFinite(rate) || rate <= 0) return 0;
  return reverse ? amount / rate : amount * rate;
}
export const formatRate = (value: number) =>
  value.toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
