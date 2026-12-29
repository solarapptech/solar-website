import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import brandUrl from "@/assets/solar-brand.png";
export function SolarHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" aria-label="Solar — inicio" className="brand">
          <img src={brandUrl} alt="Solar" fetchPriority="high" />
          <span className="brand-by">by SolarTech</span>
        </Link>
        <button
          className="menu-button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav
          aria-label="Navegación principal"
          className={open ? "navigation open" : "navigation"}
          onClick={() => setOpen(false)}
        >
          <Link to="/" activeOptions={{ exact: true }}>
            Calculadora
          </Link>
          <Link to="/conoce-la-app">Conoce la App</Link>
          <Link to="/publicidad">Publicidad</Link>
          <Link to="/terminos">Términos y Condiciones</Link>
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
          Solar<span>®</span>
        </span>
        <p>contacto: solartech4756@gmail.com</p>
        <p>Politicas y privacidad</p>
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
