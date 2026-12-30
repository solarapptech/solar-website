import { useEffect, useState } from "react";
import { rateSources, parseRate, parseBinanceSides, parseServerDate } from "@/lib/rates";
type RateData = { value: number; updated: Date; stale: boolean };
export type RatesStatus = "loading" | "reconnecting" | "error" | "live";
const CACHE_KEY = "solar-rates-v1";
const FALLBACK_MS = 2000;
const RECONNECT_MS = 6000;
const ERROR_MS = 60000;
function readCache(): Record<string, RateData> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const rates: Record<string, RateData> = {};
    for (const [id, entry] of Object.entries(parsed)) {
      if (typeof entry !== "object" || entry === null) return null;
      const { value, updated, stale } = entry as Record<string, unknown>;
      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value <= 0 ||
        typeof updated !== "string" ||
        typeof stale !== "boolean"
      )
        return null;
      const date = new Date(updated);
      if (Number.isNaN(date.getTime())) return null;
      rates[id] = { value, updated: date, stale };
    }
    return rates;
  } catch {
    return null;
  }
}
function writeCache(rates: Record<string, RateData>) {
  try {
    const stored = Object.fromEntries(
      Object.entries(rates).map(([id, r]) => [
        id,
        { value: r.value, updated: r.updated.toISOString(), stale: r.stale },
      ]),
    );
    localStorage.setItem(CACHE_KEY, JSON.stringify(stored));
  } catch {}
}
export function useRates() {
  const [rates, setRates] = useState<Record<string, RateData>>({});
  const [cached] = useState(readCache);
  const [useCache, setUseCache] = useState(false);
  const [degraded, setDegraded] = useState<Exclude<RatesStatus, "live">>("loading");
  const [serverUpdated, setServerUpdated] = useState<Date | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    const fallbackTimer = setTimeout(() => setUseCache(true), FALLBACK_MS);
    const reconnectTimer = setTimeout(() => setDegraded("reconnecting"), RECONNECT_MS);
    const errorTimer = setTimeout(() => setDegraded("error"), ERROR_MS);
    const serverConnection = new EventSource("https://solartech.onrender.com/info3");
    serverConnection.onmessage = (event) => {
      const parsed = parseServerDate(event.data);
      if (parsed) setServerUpdated(parsed);
    };
    const cleanups = rateSources
      .filter((s) => s.endpoints.length)
      .map((source) => {
        let connection: EventSource | null = null;
        let timer: ReturnType<typeof setTimeout> | undefined;
        let disposed = false;
        let index = 0;
        const keys = source.id === "binance" ? ["binance-compra", "binance-venta"] : [source.id];
        const connect = () => {
          if (disposed) return;
          const endpoint = source.endpoints[index];
          if (!endpoint) return;
          connection = new EventSource(`https://solartech.onrender.com${endpoint}`);
          const fallback = () => {
            connection?.close();
            clearTimeout(timer);
            setRates((prev) => {
              const next = { ...prev };
              for (const key of keys) {
                if (next[key]) next[key] = { ...next[key]!, stale: true };
              }
              return next;
            });
            index = (index + 1) % source.endpoints.length;
            timer = setTimeout(connect, 5000);
          };
          timer = setTimeout(fallback, 18000);
          connection.onmessage = (event) => {
            const updated = new Date();
            const stale = index > 0;
            if (source.id === "binance") {
              const sides = parseBinanceSides(event.data);
              if (sides === null) {
                fallback();
                return;
              }
              clearTimeout(timer);
              setRates((prev) => ({
                ...prev,
                "binance-compra": { value: sides.compra, updated, stale },
                "binance-venta": { value: sides.venta, updated, stale },
              }));
              return;
            }
            const value = parseRate(event.data);
            if (value === null) {
              fallback();
              return;
            }
            clearTimeout(timer);
            setRates((prev) => ({
              ...prev,
              [source.id]: { value, updated, stale },
            }));
          };
          connection.onerror = fallback;
        };
        connect();
        return () => {
          disposed = true;
          connection?.close();
          clearTimeout(timer);
        };
      });
    return () => {
      clearTimeout(fallbackTimer);
      clearTimeout(reconnectTimer);
      clearTimeout(errorTimer);
      serverConnection.close();
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);
  useEffect(() => {
    writeCache(rates);
  }, [rates]);
  const display = { ...(useCache ? (cached ?? {}) : {}), ...rates };
  const hasLive = Object.keys(rates).length > 0;
  const hasDisplay = Object.keys(display).length > 0;
  const status: RatesStatus = hasLive
    ? "live"
    : degraded === "loading" && hasDisplay
      ? "reconnecting"
      : degraded;
  return { rates: display, ready, status, serverUpdated };
}
