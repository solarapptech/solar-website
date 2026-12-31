import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  X,
} from "lucide-react";
import iconUrl from "@/assets/solar-icon.png";
import bcvUrl from "@/assets/bcv.png";
import brazilUrl from "@/assets/brazil.png";
import paypalUrl from "@/assets/paypal.png";
import zinliUrl from "@/assets/zinli.png";
import showcaseUrl from "@/assets/solar-showcase.webm";
import posterUrl from "@/assets/solar-preview.png";
import { rateSources, convertAmount, formatRate, precise } from "@/lib/rates";
import { useRates } from "@/hooks/use-rates";
import { pageHead } from "@/components/solar-layout";
export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { rate?: string } =>
    typeof search["rate"] === "string" ? { rate: search["rate"] } : {},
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
  const [progress, setProgress] = useState(0);
  const [isDark, setIsDark] = useState(false);
  const [binanceSide, setBinanceSide] = useState<"compra" | "venta">("compra");
  const [pageSize, setPageSize] = useState(14);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const showcaseRef = useRef<HTMLElement>(null);
  const selectorRef = useRef<HTMLDivElement>(null);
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
      const distance = Math.min(
        340,
        Math.max(120, (document.documentElement.scrollHeight - window.innerHeight) * 0.7),
      );
      setProgress(Math.min(1, Math.max(0, window.scrollY / distance)));
      const top = showcaseRef.current?.getBoundingClientRect().top;
      if (top !== undefined) setIsDark(top < window.innerHeight * 0.7);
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
    setCopied(success ? field : "error");
    setCopyError(success ? "" : field);
    setCopyNonce((n) => n + 1);
  };
  return (
    <main className={isDark ? "home is-dark" : "home"}>
      <section className="calculator-section">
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
        <div className="converter" data-testid={ready ? "calculator-ready" : "calculator-loading"}>
          <div className="converter-caption">
            <span>{selected.label} a Bolívares</span>
          </div>
          <div className="conversion-row">
            <span className="currency-symbol">{selected.symbol}</span>
            <input
              aria-label="Monto a convertir"
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => {
                setAmount(sanitizeDecimal(e.target.value));
                setBs(null);
                setCopied("");
              }}
            />
            <button
              className="clear-button"
              aria-label="Limpiar monto"
              onClick={() => {
                setAmount("");
                setBs(null);
                setCopied("");
              }}
            >
              <X size={17} />
            </button>
            <button aria-label="Copiar monto" onClick={() => copy(amount, "amount")}>
              {copied === "amount" ? <Check size={18} /> : <Copy size={18} />}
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
                aria-label="Monto en bolívares"
                type="text"
                inputMode="decimal"
                value={bsDisplay}
                onChange={(e) => {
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
              />
            )}
            <button
              className="clear-button"
              aria-label="Limpiar bolívares"
              disabled={ratePending}
              onClick={() => {
                setBs("");
                setAmount("");
                setCopied("");
              }}
            >
              <X size={17} />
            </button>
            <button
              aria-label="Copiar resultado"
              disabled={ratePending}
              onClick={() => copy(bsDisplay, "result")}
            >
              {copied === "result" ? <Check size={18} /> : <Copy size={18} />}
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
                  onClick={() => setBinanceSide((side) => (side === "compra" ? "venta" : "compra"))}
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
        <a className="scroll-cue" href="#descubre">
          Descubre Solar <ArrowDown size={15} />
        </a>
      </section>
      <section
        id="descubre"
        className="showcase-section"
        ref={showcaseRef}
        aria-labelledby="showcase-title"
      >
        <div className="transition-line" style={{ width: `${22 + progress * 78}%` }} />
        <div className="showcase-stage">
          <div
            className="solar-word"
            style={{ "--reveal": progress } as React.CSSProperties}
            aria-hidden="true"
          >
            SOLAR
          </div>
          <div className="phone-showcase">
            {showcaseVisible ? (
              <video
                src={showcaseUrl}
                autoPlay
                muted
                loop
                playsInline
                poster={posterUrl}
                aria-label="Video de Solar"
              />
            ) : (
              <img src={posterUrl} alt="Solar en un teléfono Android" loading="lazy" />
            )}
          </div>
          <span className="stage-caption">MUCHO MÁS QUE UNA CALCULADORA</span>
        </div>
        <div className="showcase-copy">
          <div className="eyebrow">LLEVA SOLAR CONTIGO</div>
          <h2 id="showcase-title">
            Todo tu día.
            <br />
            En tu bolsillo.
          </h2>
          <p>Prueba la app en Playstore</p>
          <a
            className="download-button"
            href="https://play.google.com/store/apps/details?id=es.solartech"
            target="_blank"
            rel="noopener noreferrer"
          >
            Descarga la App <ArrowUpRight size={18} />
          </a>
          <span className="android-note">Disponible para Android</span>
        </div>
      </section>
    </main>
  );
}
