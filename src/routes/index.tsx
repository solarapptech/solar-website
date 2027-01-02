import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  X,
} from "lucide-react";
import iconUrl from "@/assets/solar-icon.png";
import backEffectUrl from "@/assets/Solar_back_effect.png";
import bcvUrl from "@/assets/bcv.png";
import brazilUrl from "@/assets/brazil.png";
import paypalUrl from "@/assets/paypal.png";
import zinliUrl from "@/assets/zinli.png";
import showcaseUrl from "@/assets/solar-showcase.webm";
import posterUrl from "@/assets/solar-preview.png";
import { rateSources, convertAmount, formatRate, precise } from "@/lib/rates";
import { useRates } from "@/hooks/use-rates";
import { pageHead } from "@/components/solar-layout";
import { getPlayStoreRating } from "@/lib/play-store-rating";
const STAR_PATH =
  "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z";
function PlayStars({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const frac = rating - full;
  return (
    <span className="play-stars" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => {
        const fill = i < full ? 1 : i === full ? frac : 0;
        return (
          <span className="ps-star" key={i}>
            <svg viewBox="0 0 24 24">
              <path
                d={STAR_PATH}
                fill="none"
                style={{ stroke: "var(--star-line)" }}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
            {fill > 0 && (
              <span className="ps-star-fill" style={{ width: `${fill * 100}%` }}>
                <svg viewBox="0 0 24 24">
                  <path d={STAR_PATH} style={{ fill: "var(--star-fill)" }} strokeLinejoin="round" />
                </svg>
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { rate?: string } =>
    typeof search["rate"] === "string" ? { rate: search["rate"] } : {},
  loader: () => getPlayStoreRating(),
  head: () =>
    pageHead(
      "Calculadora",
      "Convierte dólares, euros y más a bolívares. Tu día a día, un poco más simple con Solar.",
    ),
  component: Calculator,
});
function RateIcon({ id }: { id: string }) {
  if (id === "dolar" || id === "euro")
    return (
      <div className="rate-art">
        <img src={bcvUrl} alt="" />
        {id === "euro" && <span className="euro-mark">€</span>}
      </div>
    );
  if (id === "paypal") return <img className="rate-art" src={paypalUrl} alt="" />;
  if (id === "zinli") return <img className="rate-art" src={zinliUrl} alt="" />;
  if (id === "reales") return <img className="rate-art" src={brazilUrl} alt="" />;
  if (id === "personalizado") return <img className="rate-art" src={iconUrl} alt="" />;
  return (
    <svg className="rate-art binance" viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M32 4 48 20 41 27 32 18 23 27 16 20ZM4 32 13 23 22 32 13 41ZM60 32 51 23 42 32 51 41ZM32 60 16 44 23 37 32 46 41 37 48 44ZM32 23 41 32 32 41 23 32Z"
        fill="currentColor"
      />
    </svg>
  );
}
function sanitizeDecimal(raw: string): string {
  let value = raw.replace(/[^\d.,]/g, "").replace(/,/g, ".");
  const dot = value.indexOf(".");
  if (dot !== -1) value = value.slice(0, dot + 1) + value.slice(dot + 1).replace(/\./g, "");
  return value;
}
function Calculator() {
  const { rate: selectedId } = Route.useSearch();
  const navigate = Route.useNavigate();
  const playRating = Route.useLoaderData();
  const selected = rateSources.find((s) => s.id === selectedId) ?? rateSources[0];
  const { rates, ready, status, serverUpdated } = useRates();
  const [amount, setAmount] = useState("1");
  const [bs, setBs] = useState<string | null>(null);
  const [custom, setCustom] = useState(() => {
    if (typeof window === "undefined") return "1000";
    const saved = window.localStorage.getItem("solar-custom-rate");
    if (saved && /^\d*\.?\d+$/.test(saved) && Number(saved) > 0) return saved;
    return "1000";
  });
  const [copied, setCopied] = useState("");
  const [copyNonce, setCopyNonce] = useState(0);
  const [copyError, setCopyError] = useState("");
  const [showcaseVisible, setShowcaseVisible] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [copyVisible, setCopyVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isDark, setIsDark] = useState(false);
  const [binanceSide, setBinanceSide] = useState<"compra" | "venta">("compra");
  const [restorePoint, setRestorePoint] = useState<{
    amount: string;
    bs: string | null;
    amountGhost: string;
    bsGhost: string;
  } | null>(null);
  const [pageSize, setPageSize] = useState(14);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [stageProgress, setStageProgress] = useState(0);
  const showcaseRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const calcRef = useRef<HTMLElement>(null);
  const selectorRef = useRef<HTMLDivElement>(null);
  const stagePinRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const solarRef = useRef<HTMLDivElement>(null);
  const oLetterRef = useRef<HTMLSpanElement>(null);
  const amountInputRef = useRef<HTMLInputElement>(null);
  const bsInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const rateKey = selected.id === "binance" ? `binance-${binanceSide}` : selected.id;
  const rateData = rates[rateKey];
  const ratePending = selected.id !== "personalizado" && !rateData?.value;
  const updatedAt = serverUpdated ?? rateData?.updated;
  const rate = selected.id === "personalizado" ? Number(custom) : rateData?.value;
  const foreign = Number(amount);
  const bsDisplay =
    bs ??
    (rate && amount !== "" && Number.isFinite(foreign)
      ? String(precise(convertAmount(foreign, rate)))
      : "");
  useEffect(() => {
    const scroll = () => {
      const scrollY = window.scrollY;
      const pin = pinRef.current;
      const calc = calcRef.current;
      const run = pin && calc ? pin.offsetHeight - calc.offsetHeight : 0;
      if (run > 0) {
        const pinTop = pin!.getBoundingClientRect().top + scrollY;
        const headerH = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0;
        const animRun = Math.max(run - headerH, 1);
        setProgress(Math.min(1, Math.max(0, (scrollY - pinTop - headerH) / animRun)));
        setIsDark(scrollY > pinTop + run + Math.round(window.innerHeight * 0.12));
      } else {
        const distance = Math.min(
          340,
          Math.max(120, (document.documentElement.scrollHeight - window.innerHeight) * 0.7),
        );
        setProgress(Math.min(1, Math.max(0, scrollY / distance)));
        const top = showcaseRef.current?.getBoundingClientRect().top;
        if (top !== undefined) setIsDark(top < window.innerHeight * 0.7);
      }
      const stagePin = stagePinRef.current;
      const stage = stageRef.current;
      const stageRun = stagePin && stage ? stagePin.offsetHeight - stage.offsetHeight : 0;
      if (stageRun > 0) {
        const stageTop = stagePin!.getBoundingClientRect().top + scrollY;
        const tailVar = getComputedStyle(stagePin!).getPropertyValue("--stage-tail").trim();
        const tailPx = tailVar.endsWith("vh")
          ? (parseFloat(tailVar) / 100) * window.innerHeight
          : parseFloat(tailVar) || 0;
        const animRun = Math.max(stageRun - (Number.isFinite(tailPx) ? tailPx : 0), 1);
        setStageProgress(Math.min(1, Math.max(0, (scrollY - stageTop) / animRun)));
      } else {
        setStageProgress(1);
      }
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);
  useEffect(() => {
    const measure = () => {
      const stage = stageRef.current;
      const word = solarRef.current;
      const oLetter = oLetterRef.current;
      if (!stage || !word || !oLetter) return;
      const s = stage.getBoundingClientRect();
      const w = word.getBoundingClientRect();
      const or = oLetter.getBoundingClientRect();
      const iconSize = or.height * 0.62;
      const stageCenterX = s.left + s.width / 2;
      const targetCenterX = or.left + or.width / 2 + 12;
      const midY = or.top + or.height / 2 - s.top + 6;
      const wordPadX =
        (parseFloat(getComputedStyle(word).paddingLeft) || 0) +
        (parseFloat(getComputedStyle(word).paddingRight) || 0);
      stage.style.setProperty("--word-w", `${w.width - wordPadX}px`);
      stage.style.setProperty("--line-y", `${or.bottom - s.top + 10}px`);
      stage.style.setProperty("--icon-y", `${midY}px`);
      stage.style.setProperty("--icon-size", `${iconSize}px`);
      stage.style.setProperty("--icon-shift", `${targetCenterX - stageCenterX}px`);
      stage.style.setProperty("--icon-rise", `${or.height / 2 + 10 + iconSize / 2 + 20}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (stageRef.current) observer.observe(stageRef.current);
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  useEffect(() => {
    setBs(null);
  }, [rate, selected.id]);
  useEffect(() => {
    const section = showcaseRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShowcaseVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const copy = copyRef.current;
    if (!copy) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setCopyVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(copy);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    document.querySelectorAll<HTMLElement>(".rate-label").forEach((label) => {
      let size = parseFloat(getComputedStyle(label).fontSize);
      while (label.scrollWidth > label.clientWidth && size > 7) {
        size -= 0.25;
        label.style.fontSize = `${size}px`;
      }
    });
  }, []);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const update = () => setPageSize(media.matches ? 6 : 14);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const updateRateArrows = () => {
    const el = selectorRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };
  useEffect(() => {
    updateRateArrows();
    window.addEventListener("resize", updateRateArrows);
    return () => window.removeEventListener("resize", updateRateArrows);
  }, [pageSize]);
  const scrollRates = (direction: 1 | -1) => {
    const el = selectorRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth, behavior: "smooth" });
  };
  const copy = async (value: string, field: string) => {
    let success = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        success = true;
      }
    } catch {
      success = false;
    }
    if (!success) {
      try {
        const area = document.createElement("textarea");
        area.value = value;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        success = document.execCommand("copy");
        area.remove();
      } catch {
        success = false;
      }
    }
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    setCopied(success ? field : "error");
    setCopyError(success ? "" : field);
    setCopyNonce((n) => n + 1);
    if (success) {
      copyTimerRef.current = window.setTimeout(() => setCopied(""), 1300);
    }
  };
  const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
  const sp = stageProgress;
  const lineP = clamp01(sp / 0.22);
  const iconP = clamp01((sp - 0.18) / 0.22);
  const revealP = clamp01((sp - 0.68) / 0.32);
  const iconOpacity = clamp01((sp - 0.18) / 0.16) * (videoReady ? 1 : 1 - revealP);
  const moveP = clamp01((sp - 0.4) / 0.28);
  const strokeOn = revealP >= 0.99;
  const lineOpacity = 1 - revealP;
  return (
    <main className={isDark ? "home is-dark" : "home"}>
      <div className="hero-pin" ref={pinRef}>
        <section className="calculator-section" ref={calcRef}>
          <div className="hero-icon-wrap">
            <img
              className="hero-icon"
              src={iconUrl}
              alt="Icono de Solar"
              fetchPriority="high"
              style={{
                transform: `translateY(${progress * 100}%)`,
                opacity: 1 - progress,
                clipPath: `inset(0 0 ${progress * 100}% 0)`,
              }}
            />
            <div
              className="hero-line"
              style={{ transform: `translateX(-50%) scaleX(${progress})` }}
              aria-hidden="true"
            />
          </div>
          <div
            className="converter"
            data-testid={ready ? "calculator-ready" : "calculator-loading"}
          >
            <div className="converter-caption">
              <span>{selected.label} a Bolívares</span>
            </div>
            <div className="conversion-row">
              <span className="currency-symbol">{selected.symbol}</span>
              <input
                ref={amountInputRef}
                aria-label="Monto a convertir"
                type="text"
                inputMode="decimal"
                value={restorePoint ? "" : amount}
                placeholder={restorePoint ? restorePoint.amountGhost : undefined}
                onChange={(e) => {
                  setRestorePoint(null);
                  setAmount(sanitizeDecimal(e.target.value));
                  setBs(null);
                  setCopied("");
                }}
                onBlur={() => {
                  if (restorePoint) {
                    setAmount(restorePoint.amount);
                    setBs(restorePoint.bs);
                    setRestorePoint(null);
                  }
                }}
              />
              <button
                className="clear-button"
                aria-label="Limpiar monto"
                onClick={() => {
                  setRestorePoint({
                    amount,
                    bs,
                    amountGhost: amount,
                    bsGhost: bsDisplay,
                  });
                  setAmount("");
                  setBs(null);
                  setCopied("");
                  amountInputRef.current?.focus();
                }}
              >
                <X size={17} />
              </button>
              <button aria-label="Copiar monto" onClick={() => copy(amount, "amount")}>
                <span className={`copy-swap${copied === "amount" ? " copied" : ""}`}>
                  <Copy size={18} className="icon-copy" />
                  <Check size={18} className="icon-check" />
                </span>
              </button>
              {copied === "amount" && (
                <span key={copyNonce} className="copied-toast">
                  ¡Copiado!
                </span>
              )}
              {copyError === "amount" && (
                <span key={copyNonce} className="copied-toast copied-toast-error">
                  Error al copiar
                </span>
              )}
            </div>
            <div className="conversion-row">
              <span className="currency-symbol">Bs</span>
              {ratePending ? (
                <span className="skeleton-bar bs-skeleton" />
              ) : (
                <input
                  ref={bsInputRef}
                  aria-label="Monto en bolívares"
                  type="text"
                  inputMode="decimal"
                  value={restorePoint ? "" : bsDisplay}
                  placeholder={restorePoint ? restorePoint.bsGhost : undefined}
                  onChange={(e) => {
                    setRestorePoint(null);
                    const value = sanitizeDecimal(e.target.value);
                    setBs(value);
                    const bolivares = Number(value);
                    if (rate && Number.isFinite(bolivares)) {
                      setAmount(String(precise(bolivares / rate)));
                    } else if (value === "") {
                      setAmount("");
                    }
                    setCopied("");
                  }}
                  onBlur={() => {
                    if (restorePoint) {
                      setBs(restorePoint.bs);
                      setAmount(restorePoint.amount);
                      setRestorePoint(null);
                    }
                  }}
                />
              )}
              <button
                className="clear-button"
                aria-label="Limpiar bolívares"
                disabled={ratePending}
                onClick={() => {
                  setRestorePoint({
                    amount,
                    bs,
                    amountGhost: amount,
                    bsGhost: bsDisplay,
                  });
                  setBs("");
                  setAmount("");
                  setCopied("");
                  bsInputRef.current?.focus();
                }}
              >
                <X size={17} />
              </button>
              <button
                aria-label="Copiar resultado"
                disabled={ratePending}
                onClick={() => copy(bsDisplay, "result")}
              >
                <span className={`copy-swap${copied === "result" ? " copied" : ""}`}>
                  <Copy size={18} className="icon-copy" />
                  <Check size={18} className="icon-check" />
                </span>
              </button>
              {copied === "result" && (
                <span key={copyNonce} className="copied-toast">
                  ¡Copiado!
                </span>
              )}
              {copyError === "result" && (
                <span key={copyNonce} className="copied-toast copied-toast-error">
                  Error al copiar
                </span>
              )}
            </div>
            <div className="source-caption">
              <span>
                {selected.id === "binance"
                  ? `Binance · USDT (Promedio de ${binanceSide === "compra" ? "Compra" : "Venta"})`
                  : selected.name}
              </span>
            </div>
            <span className="sr-only" aria-live="polite">
              {copied === "error"
                ? "No se pudo copiar. Selecciona el monto para copiarlo."
                : copied
                  ? "Monto copiado"
                  : ""}
            </span>
          </div>
          {(() => {
            const pages: (typeof rateSources)[number][][] = [];
            const sources = [...rateSources];
            for (let i = 0; i < sources.length; i += pageSize) {
              pages.push(sources.slice(i, i + pageSize));
            }
            const renderRateCard = (source: (typeof rateSources)[number]) =>
              source.id === "binance" ? (
                <div
                  key={source.id}
                  className={`rate-card ${selected.id === source.id ? "selected" : ""}`}
                >
                  <button
                    className="rate-side-toggle"
                    aria-label={`Cambiar a promedio de ${binanceSide === "compra" ? "venta" : "compra"}`}
                    onClick={() =>
                      setBinanceSide((side) => (side === "compra" ? "venta" : "compra"))
                    }
                  >
                    <ArrowLeftRight size={8} strokeWidth={2.5} aria-hidden="true" />
                    {binanceSide === "compra" ? "Compra" : "Venta"}
                  </button>
                  <button
                    className="rate-card-select"
                    aria-label={`Seleccionar ${source.label}`}
                    aria-pressed={selected.id === source.id}
                    onClick={() => {
                      navigate({ to: ".", search: { rate: source.id }, resetScroll: false });
                      setCopied("");
                    }}
                  >
                    <span className="selected-dot" />
                    <RateIcon id={source.id} />
                    <span className="rate-label">{source.label}</span>
                    <span className="rate-price">
                      {rates[`binance-${binanceSide}`] ? (
                        <>
                          {formatRate(rates[`binance-${binanceSide}`]!.value)}
                          <small> Bs</small>
                        </>
                      ) : (
                        <span className="skeleton-bar rate-skeleton" />
                      )}
                    </span>
                  </button>
                </div>
              ) : source.id === "personalizado" ? (
                <div
                  key={source.id}
                  className={`rate-card ${selected.id === source.id ? "selected" : ""}`}
                >
                  <button
                    className="rate-card-select"
                    aria-label={`Seleccionar ${source.label}`}
                    aria-pressed={selected.id === source.id}
                    onClick={() => {
                      navigate({ to: ".", search: { rate: source.id }, resetScroll: false });
                      setCopied("");
                    }}
                  >
                    <span className="selected-dot" />
                    <RateIcon id={source.id} />
                    <span className="rate-label">{source.label}</span>
                  </button>
                  <span className="rate-price rate-price-edit">
                    <input
                      aria-label="Tasa personalizada en bolívares"
                      type="text"
                      inputMode="decimal"
                      value={custom}
                      onChange={(e) => {
                        const value = sanitizeDecimal(e.target.value);
                        setCustom(value);
                        if (typeof window !== "undefined") {
                          window.localStorage.setItem("solar-custom-rate", value);
                        }
                      }}
                      onFocus={() => {
                        if (selected.id !== "personalizado") {
                          navigate({
                            to: ".",
                            search: { rate: "personalizado" },
                            resetScroll: false,
                          });
                        }
                      }}
                    />
                    <small> Bs</small>
                  </span>
                </div>
              ) : (
                <button
                  key={source.id}
                  className={`rate-card ${selected.id === source.id ? "selected" : ""}`}
                  aria-label={`Seleccionar ${source.label}`}
                  aria-pressed={selected.id === source.id}
                  onClick={() => {
                    navigate({ to: ".", search: { rate: source.id }, resetScroll: false });
                    setCopied("");
                  }}
                >
                  <span className="selected-dot" />
                  <RateIcon id={source.id} />
                  <span className="rate-label">{source.label}</span>
                  <span className="rate-price">
                    {rates[source.id] ? (
                      <>
                        {formatRate(rates[source.id]!.value)}
                        <small> Bs</small>
                      </>
                    ) : (
                      <span className="skeleton-bar rate-skeleton" />
                    )}
                  </span>
                </button>
              );
            return (
              <div className="rate-selector-wrap">
                {canScrollLeft && (
                  <button
                    className="rate-scroll-btn rate-scroll-left"
                    aria-label="Ver tasas anteriores"
                    onClick={() => scrollRates(-1)}
                  >
                    <ChevronLeft size={22} aria-hidden="true" />
                  </button>
                )}
                <div
                  className="rate-selector"
                  ref={selectorRef}
                  onScroll={updateRateArrows}
                  aria-label="Selecciona una tasa"
                >
                  {pages.map((page, pageIndex) => (
                    <div
                      key={pageIndex}
                      className={`rate-page${page.length === 1 ? " rate-page-single" : ""}`}
                    >
                      {page.map((source) => renderRateCard(source))}
                    </div>
                  ))}
                </div>
                {canScrollRight && (
                  <button
                    className="rate-scroll-btn rate-scroll-right"
                    aria-label="Ver más tasas"
                    onClick={() => scrollRates(1)}
                  >
                    <ChevronRight size={22} aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })()}
          <div className="rates-note">
            <span className="tiny-dot" />{" "}
            {updatedAt && (
              <>
                Actualizado:{" "}
                {updatedAt.toLocaleDateString("es-VE", { day: "numeric", month: "short" })} ·{" "}
                {updatedAt.toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" })}
                <span className="note-divider">·</span>{" "}
              </>
            )}
            <span className={status === "error" ? "rates-error" : undefined}>
              {status === "live"
                ? "Sin complicaciones."
                : status === "loading"
                  ? "Cargando..."
                  : status === "reconnecting"
                    ? "Reconectando..."
                    : "Hubo un error, por favor inténtalo más tarde."}
            </span>
          </div>
          <a
            className="scroll-cue"
            href="#descubre"
            onClick={(e) => {
              e.preventDefault();
              const stagePin = stagePinRef.current;
              const stage = stageRef.current;
              if (!stagePin || !stage) return;
              const stageTop = stagePin.getBoundingClientRect().top + window.scrollY;
              const stageRun = stagePin.offsetHeight - stage.offsetHeight;
              const tailVar = getComputedStyle(stagePin).getPropertyValue("--stage-tail").trim();
              const tailPx = tailVar.endsWith("vh")
                ? (parseFloat(tailVar) / 100) * window.innerHeight
                : parseFloat(tailVar) || 0;
              const animRun = Math.max(stageRun - (Number.isFinite(tailPx) ? tailPx : 0), 1);
              window.scrollTo({ top: stageTop + animRun, behavior: "smooth" });
            }}
          >
            Descubre Solar <ArrowDown size={15} />
          </a>
        </section>
      </div>
      <section
        id="descubre"
        className="showcase-section"
        ref={showcaseRef}
        aria-labelledby="showcase-title"
      >
        <div className="transition-line" style={{ width: `${22 + progress * 78}%` }} />
        <div className="stage-pin" ref={stagePinRef}>
          <div className="showcase-stage" ref={stageRef}>
            <div
              className="stage-line"
              style={{
                transform: `translateX(-50%) scaleX(${lineP})`,
                opacity: lineOpacity,
              }}
              aria-hidden="true"
            />
            <img
              className="stage-back-effect"
              src={backEffectUrl}
              alt=""
              aria-hidden="true"
              style={
                {
                  opacity: revealP,
                  transform: `translate(-50%, -50%) translateX(var(--icon-shift, 0px)) rotate(${((1 - revealP) * -22).toFixed(3)}deg)`,
                } as React.CSSProperties
              }
            />
            <div
              className={`solar-word solar-word-stroke${strokeOn ? " stroke-on" : ""}`}
              style={
                {
                  "--reveal": progress,
                  opacity: strokeOn ? 1 : 0,
                } as React.CSSProperties
              }
              aria-hidden="true"
            >
              <span>$</span>
              <span style={{ visibility: "hidden" }}>O</span>
              <span>L</span>
              <span>A</span>
              <span>R</span>
            </div>
            <div
              className="solar-word"
              ref={solarRef}
              style={{ "--reveal": progress, opacity: revealP } as React.CSSProperties}
              aria-hidden="true"
            >
              <span>$</span>
              <span ref={oLetterRef} style={{ visibility: "hidden" }}>
                O
              </span>
              <span>L</span>
              <span>A</span>
              <span>R</span>
            </div>
            <div className="stage-icon-clip">
              <img
                className="stage-icon"
                src={iconUrl}
                alt=""
                aria-hidden="true"
                style={
                  {
                    opacity: iconOpacity,
                    transform: `translate(-50%, -50%) translateY(calc(${1 - iconP} * var(--icon-rise, 55px))) translateX(calc(var(--icon-shift, 0px) * ${moveP})) rotate(calc(-360deg * ${moveP}))`,
                  } as React.CSSProperties
                }
              />
            </div>
            <div
              className="phone-showcase"
              style={
                {
                  opacity: revealP,
                  transform: `translateY(${(1 - revealP) * 24}px)`,
                } as React.CSSProperties
              }
            >
              {showcaseVisible ? (
                <video
                  src={showcaseUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  onLoadedData={() => setVideoReady(true)}
                  style={{ opacity: videoReady ? 1 : 0 }}
                  aria-label="Video de Solar"
                />
              ) : (
                <img src={posterUrl} alt="Solar en un teléfono Android" loading="lazy" />
              )}
            </div>
            <span className="stage-caption" style={{ opacity: revealP }}>
              MUCHO MÁS QUE UNA CALCULADORA
            </span>
          </div>
        </div>
        <div className={`showcase-copy${copyVisible ? " copy-in" : ""}`} ref={copyRef}>
          <div className="eyebrow">LLEVA A SOLAR CONTIGO</div>
          <h2 id="showcase-title">
            Todo el día.
            <br />
            En tu bolsillo.
          </h2>
          <p>
            Prueba la app en Playstore
            <span
              className="play-rating"
              role="img"
              aria-label={`${playRating.rating.toFixed(1)} de 5 estrellas, ${playRating.count} reseñas`}
            >
              <PlayStars rating={playRating.rating} />
              <span className="play-rating-score">{playRating.rating.toFixed(1)}</span>
              <span className="play-rating-count">({playRating.count} reseñas)</span>
            </span>
          </p>
          <a
            className="download-button"
            href="https://play.google.com/store/apps/details?id=es.solartech"
            target="_blank"
            rel="noopener noreferrer"
          >
            Descarga la App{" "}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 0 0-.83.22l-1.88 3.24a11.43 11.43 0 0 0-8.94 0L5.65 5.67a.643.643 0 0 0-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
            </svg>
            <ArrowUpRight size={18} />
          </a>
          <span className="android-note">Disponible para Android</span>
          <a
            className="scroll-cue back-top"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Volver arriba <ArrowUp size={15} />
          </a>
        </div>
      </section>
    </main>
  );
}
