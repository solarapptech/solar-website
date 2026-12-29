import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, RectangleHorizontal, Smartphone, Play } from "lucide-react";
import { pageHead } from "@/components/solar-layout";
export const Route = createFileRoute("/publicidad")({
  head: () =>
    pageHead(
      "Publicidad",
      "Conecta tu marca con la comunidad Solar mediante banners, anuncios intersticiales y videos.",
    ),
  component: Advertising,
});
function Advertising() {
  return (
    <main className="content-page">
      <div className="eyebrow">TU MARCA, MÁS CERCA</div>
      <h1>
        Haz que te vean.
        <br />
        Crece con Solar.
      </h1>
      <p className="page-lead">
        Conecta con personas que consultan sus tasas y organizan su día a día en Venezuela.
      </p>
      <div className="placement-demo">
        <div className="mock-phone">
          <div className="mock-placement">
            TU MARCA AQUÍ <ArrowUpRight size={16} />
          </div>
          <span className="mock-logo">Solar.</span>
          <div className="mock-input">
            $ <strong>1</strong>
          </div>
          <div className="mock-input">
            Bs <strong>Tu próxima oportunidad</strong>
          </div>
        </div>
        <div>
          <span className="eyebrow">ESPACIOS QUE CONECTAN</span>
          <h2>
            El formato ideal
            <br />
            para tu mensaje.
          </h2>
          <p>
            De un banner a un video: encuentra una presencia que acompañe la experiencia de nuestros
            usuarios.
          </p>
        </div>
      </div>
      <div className="feature-grid advertising-grid">
        {[
          {
            Icon: RectangleHorizontal,
            title: "Banners",
            text: "Una presencia visual dentro de la app, junto a las consultas cotidianas.",
          },
          {
            Icon: Smartphone,
            title: "Intersticiales",
            text: "Anuncios de pantalla completa en momentos de transición.",
          },
          {
            Icon: Play,
            title: "Videos recompensados",
            text: "Contenido de video que el usuario puede elegir ver.",
          },
        ].map(({ Icon, title, text }) => (
          <article key={title}>
            <Icon size={28} />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <div className="contact-box">
        <h2>
          Tu próxima campaña
          <br />
          empieza con una conversación.
        </h2>
        <p>Consulta disponibilidad, formatos y condiciones con SolarTech.</p>
        <a
          className="light-button"
          href="mailto:solartech4756@gmail.com?subject=Publicidad%20en%20Solar"
        >
          Hablemos de tu marca <ArrowUpRight size={18} />
        </a>
      </div>
    </main>
  );
}
