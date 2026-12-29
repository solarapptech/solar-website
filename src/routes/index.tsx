import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowDownUp, ArrowUpRight, Check, Copy, Play, X } from "lucide-react";
import iconUrl from "@/assets/solar-icon.png";
import bcvUrl from "@/assets/bcv.png";
import paypalUrl from "@/assets/paypal.png";
import zinliUrl from "@/assets/zinli.png";
import showcaseUrl from "@/assets/solar-showcase.webm";
import posterUrl from "@/assets/solar-preview.png";
import { rateSources, convertAmount, formatRate } from "@/lib/rates";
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
  if (id === "personalizado") return <img className="rate-art" src={iconUrl} alt="" />;
  if (id === "reales")
    return (
      <span className="rate-art brazil" aria-hidden="true">
        <span>
          <i>★</i>
        </span>
      </span>
    );
  return (
    <svg className="rate-art binance" viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M32 4 48 20 41 27 32 18 23 27 16 20ZM4 32 13 23 22 32 13 41ZM60 32 51 23 42 32 51 41ZM32 60 16 44 23 37 32 46 41 37 48 44ZM32 23 41 32 32 41 23 32Z"
        fill="currentColor"
      />
    </svg>
  );
}
function Calculator() {
  const { rate: selectedId } = Route.useSearch();
  const navigate = Route.useNavigate();
  const selected = rateSources.find((s) => s.id === selectedId) ?? rateSources[0];
  const { rates, ready } = useRates();
  const [amount, setAmount] = useState("1");
  const [custom, setCustom] = useState("1000");
  const [reverse, setReverse] = useState(false);
  const [copied, setCopied] = useState("");
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const reveal = useRef<HTMLElement>(null);
  const rateData = rates[selected.id];
  const rate = selected.id === "personalizado" ? Number(custom) : rateData?.value;
  const result = rate ? convertAmount(Number(amount), rate, reverse) : null;
  useEffect(() => {
    const scroll = () => {
      const distance = Math.min(
        340,
        Math.max(120, (document.documentElement.scrollHeight - window.innerHeight) * 0.7),
      );
      setProgress(Math.min(1, Math.max(0, window.scrollY / distance)));
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);
  const copy = async (value: string, field: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(field);
    } catch {
      setCopied("error");
    }
  };
  return (
    <main className={progress > 0.65 ? "home is-dark" : "home"}>
      <section className="calculator-section" aria-labelledby="calculator-title">
        <div className="eyebrow intro-eyebrow">
          <span /> TU DINERO, MÁS CLARO
        </div>
        <div className="hero-icon-wrap">
          <img
            className="hero-icon"
            src={iconUrl}
            alt="Icono de Solar"
            fetchPriority="high"
            style={{
              transform: `rotate(${progress * 160}deg)`,
              opacity: 1 - progress,
              clipPath: `inset(0 0 ${progress * 100}% 0)`,
            }}
          />
        </div>
        <h1 id="calculator-title">
          Cada cambio.
          <br />
          <span>Más simple.</span>
        </h1>
        <p className="hero-description">Todas tus tasas. Una sola calculadora.</p>
        <div className="converter" data-testid={ready ? "calculator-ready" : "calculator-loading"}>
          <div className="converter-caption">
            <span>
              {reverse ? "Bolívares" : selected.label} a {reverse ? selected.label : "Bolívares"}
            </span>
            <button onClick={() => setReverse(!reverse)} aria-label="Invertir conversión">
              <ArrowDownUp size={15} />
            </button>
          </div>
          <div className="conversion-row">
            <span className="currency-symbol">{reverse ? "Bs" : selected.symbol}</span>
            <input
              aria-label="Monto a convertir"
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setCopied("");
              }}
            />
            <button aria-label="Limpiar monto" onClick={() => setAmount("")}>
              <X size={17} />
            </button>
            <button aria-label="Copiar monto" onClick={() => copy(amount, "amount")}>
              {copied === "amount" ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
          <div className="conversion-row output-row">
            <span className="currency-symbol">{reverse ? selected.symbol : "Bs"}</span>
            <output aria-label="Resultado de conversión">
              {result === null ? "—" : formatRate(result)}
            </output>
            <button
              aria-label="Copiar resultado"
              disabled={result === null}
              onClick={() => copy(String(result?.toFixed(2)), "result")}
            >
              {copied === "result" ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
          <div className="source-caption">
            <span>{selected.name}</span>
            <span className={rateData && !rateData.stale ? "status live" : "status"}>
              {selected.id === "personalizado"
                ? "Manual"
                : rateData
                  ? rateData.stale
                    ? "Última tasa"
                    : "En vivo"
                  : ready
                    ? "Conectando"
                    : "En espera"}
            </span>
          </div>
          {selected.id === "personalizado" && (
            <label className="custom-input">
              Tu tasa (Bs)
              <input
                aria-label="Tasa personalizada"
                type="number"
                min="0.01"
                step="any"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
              />
            </label>
          )}
          <span className="sr-only" aria-live="polite">
            {copied === "error"
              ? "No se pudo copiar. Selecciona el monto para copiarlo."
              : copied
                ? "Monto copiado"
                : ""}
          </span>
        </div>
        <div className="rate-selector" aria-label="Selecciona una tasa">
          {rateSources.map((source) => (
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
                {source.id === "personalizado"
                  ? formatRate(Number(custom) || 0)
                  : rates[source.id]
                    ? formatRate(rates[source.id]!.value)
                    : "—"}
                <small> Bs</small>
              </span>
            </button>
          ))}
        </div>
        <div className="rates-note">
          <span className="tiny-dot" />{" "}
          {rateData
            ? `Actualizado a las ${rateData.updated.toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" })}`
            : "Las tasas se actualizan automáticamente"}
          <span className="note-divider">·</span> Sin complicaciones.
        </div>
        <a className="scroll-cue" href="#descubre">
          Descubre Solar <ArrowDown size={15} />
        </a>
      </section>
      <section
        id="descubre"
        className="showcase-section"
        ref={reveal}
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
            {playing ? (
              <video
                src={showcaseUrl}
                controls
                autoPlay
                playsInline
                aria-label="Video de Solar"
                onEnded={() => setPlaying(false)}
              />
            ) : (
              <button
                className="video-preview"
                aria-label="Reproducir video de Solar"
                onClick={() => setPlaying(true)}
              >
                <img src={posterUrl} alt="Solar en un teléfono Android" loading="lazy" />
                <span className="play-control">
                  <Play size={18} fill="currentColor" /> Conoce Solar
                </span>
              </button>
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
