import { createServerFn } from "@tanstack/react-start";

const PLAY_URL = "https://play.google.com/store/apps/details?id=es.solartech&hl=es&gl=VE";
const FALLBACK = { rating: 4.8, count: 18 };
const TTL_MS = 12 * 60 * 60 * 1000;

let cache: { data: PlayRating; fetchedAt: number } | null = null;

type PlayRating = { rating: number; count: number };

function parsePlayRating(html: string): PlayRating | null {
  const marker = html.indexOf('"AggregateRating"');
  if (marker === -1) return null;
  const window = html.slice(marker, marker + 400);
  const rating = /"ratingValue"\s*:\s*"([\d.]+)"/.exec(window)?.[1];
  const count = /"ratingCount"\s*:\s*"?(\d+)"?/.exec(window)?.[1];
  if (!rating || !count) return null;
  const ratingValue = Number(rating);
  const ratingCount = Number(count);
  if (!Number.isFinite(ratingValue) || ratingValue <= 0 || ratingValue > 5) return null;
  if (!Number.isFinite(ratingCount) || ratingCount < 0) return null;
  return { rating: ratingValue, count: ratingCount };
}

export const getPlayStoreRating = createServerFn({ method: "GET" }).handler(
  async (): Promise<PlayRating> => {
    if (cache && Date.now() - cache.fetchedAt < TTL_MS) return cache.data;
    try {
      const res = await fetch(PLAY_URL, {
        headers: { "user-agent": "SolarWeb/1.0 (+https://solartech.onrender.com)" },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`Play Store responded ${res.status}`);
      const parsed = parsePlayRating(await res.text());
      if (parsed) {
        cache = { data: parsed, fetchedAt: Date.now() };
        return parsed;
      }
    } catch (error) {
      console.warn("[play-store-rating] fetch failed, using fallback:", error);
    }
    return cache?.data ?? FALLBACK;
  },
);
