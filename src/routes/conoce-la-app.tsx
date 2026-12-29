import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Calculator,
  Bell,
  ReceiptText,
  ChartNoAxesCombined,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react";
import { pageHead } from "@/components/solar-layout";
import iconUrl from "@/assets/solar-icon.png";
export const Route = createFileRoute("/conoce-la-app")({
  head: () =>
    pageHead(
      "Conoce la App",
      "Solar para Android: tasas, calculadora, facturas, estadísticas y listas de compras.",
    ),
  component: About,
});
function About() {
  return (
    <main className="content-page">
      <div className="eyebrow">HECHA PARA VENEZUELA</div>
      <img src={iconUrl} className="about-icon" alt="Solar" />
      <h1>
        Un pequeño Sol.
        <br />
        Muchas posibilidades.
      </h1>
      <p className="page-lead">
        Tu dinero merece menos complicaciones. Conoce Solar, tu compañero de todos los días.
      </p>
      <div className="about-intro">
        <h2>
          Todo lo que necesitas,
          <br />
          en una sola app.
        </h2>
        <p>
          Solar es una app para Android, creada con NodeJS y desarrollada en Apache Cordova.
          Consulta diferentes valores del dólar en Venezuela y convierte a la moneda local de una
          manera sencilla. Las tasas de la app se actualizan cada 30 minutos, las 24 horas del día.
        </p>
      </div>
      <div className="feature-grid">
        {[
          {
            Icon: Calculator,
            title: "Calcula al instante",
            text: "Dólares, euros y más. Elige tu tasa y convierte a bolívares.",
          },
          {
            Icon: ReceiptText,
            title: "Tus facturas, en orden",
            text: "Un sistema de facturas para organizar tus cuentas.",
          },
          {
            Icon: ChartNoAxesCombined,
            title: "Mira el panorama",
            text: "Estadísticas y porcentajes diferenciales para entender cada cambio.",
          },
          {
            Icon: Bell,
            title: "Siempre al día",
            text: "Notificaciones push y actualización de tasas durante todo el día.",
          },
          {
            Icon: ShoppingBag,
            title: "Compra con claridad",
            text: "Crea tu lista de compras, planifica tus gastos y ahorra dinero.",
          },
        ].map(({ Icon, title, text }) => (
          <article key={title}>
            <Icon size={28} />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <Link className="light-button" to="/">
        Prueba la calculadora <ArrowUpRight size={18} />
      </Link>
    </main>
  );
}
