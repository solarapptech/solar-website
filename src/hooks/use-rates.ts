import { useEffect, useState } from "react";
import { rateSources, parseRate } from "@/lib/rates";
type RateData = { value: number; updated: Date; stale: boolean };
export function useRates() {
  const [rates, setRates] = useState<Record<string, RateData>>({});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    const cleanups = rateSources
      .filter((s) => s.endpoints.length)
      .map((source) => {
        let connection: EventSource | null = null;
        let timer: ReturnType<typeof setTimeout> | undefined;
        let disposed = false;
        let index = 0;
        const connect = () => {
          if (disposed) return;
          const endpoint = source.endpoints[index];
          if (!endpoint) return;
          connection = new EventSource(`https://solartech.onrender.com${endpoint}`);
          const fallback = () => {
            connection?.close();
            clearTimeout(timer);
            setRates((prev) =>
              prev[source.id]
                ? { ...prev, [source.id]: { ...prev[source.id]!, stale: true } }
                : prev,
            );
            index = (index + 1) % source.endpoints.length;
            timer = setTimeout(connect, 5000);
          };
          timer = setTimeout(fallback, 18000);
          connection.onmessage = (event) => {
            const value = parseRate(event.data);
            if (value === null) {
              fallback();
              return;
            }
            clearTimeout(timer);
            setRates((prev) => ({
              ...prev,
              [source.id]: { value, updated: new Date(), stale: index > 0 },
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
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);
  return { rates, ready };
}
