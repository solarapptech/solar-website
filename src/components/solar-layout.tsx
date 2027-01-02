import { Link, useLocation } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import brandUrl from "@/assets/solar-brand.png";
export function SolarHeader() {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const closeMenu = () => {
    if (!open) return;
    setClosing(true);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 200);
  };
  const toggleMenu = () => {
    if (open) {
      closeMenu();
    } else {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
      setClosing(false);
      setOpen(true);
    }
  };
  const navRef = useRef<HTMLElement>(null);
  const location = useLocation();
  useEffect(() => {
    const update = () => {
      const nav = navRef.current;
      const active = nav?.querySelector<HTMLElement>('a[data-status="active"]');
      if (!nav || !active) return;
      nav.style.setProperty("--u-left", `${active.offsetLeft}px`);
      nav.style.setProperty("--u-width", `${active.offsetWidth}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    if (navRef.current) observer.observe(navRef.current);
    window.addEventListener("resize", update);
    document.fonts?.ready.then(update).catch(() => {});
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [location.pathname, location.search]);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" aria-label="Solar — inicio" className="brand">
          <img src={brandUrl} alt="Solar" fetchPriority="high" />
        </Link>
        <button
          className="menu-button"
          onClick={toggleMenu}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav
          ref={navRef}
          aria-label="Navegación principal"
          className={open || closing ? `navigation open${closing ? " closing" : ""}` : "navigation"}
          onClick={closeMenu}
        >
          <span className="nav-underline" aria-hidden="true" />
          <Link to="/" activeOptions={{ exact: true, includeSearch: false }}>
            Calculadora
          </Link>
          <Link to="/conoce-la-app" activeOptions={{ includeSearch: false }}>
            Conoce la App
          </Link>
          <Link to="/publicidad" activeOptions={{ includeSearch: false }}>
            Publicidad
          </Link>
          <Link to="/terminos" activeOptions={{ includeSearch: false }}>
            Términos y Condiciones
          </Link>
        </nav>
      </div>
    </header>
  );
}
export function SolarFooter() {
  return (
    <footer className="site-footer">
      <div>
        <span className="footer-brand">
          Solar<span>®</span> <em>Mantente al Día</em>
        </span>
        <p>contacto: solartech4756@gmail.com</p>
        <p>
          <Link to="/policy">Politicas y privacidad</Link>
        </p>
      </div>
      <span className="footer-note">Hecho para hacer tu día más simple.</span>
    </footer>
  );
}
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} · Solar` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · Solar` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
