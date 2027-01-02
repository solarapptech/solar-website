import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/components/solar-layout";
export const Route = createFileRoute("/terminos")({
  head: () =>
    pageHead(
      "Términos y Condiciones",
      "Términos de uso del sitio web y de la aplicación Solar de SolarTech.",
    ),
  component: Terms,
});
function Terms() {
  return (
    <main className="content-page policy-page">
      <div className="eyebrow">SOLARTECH</div>
      <h1>
        Términos y<br />
        Condiciones.
      </h1>
      <p className="page-lead">Términos de uso del sitio web y de la aplicación Solar.</p>
      <div className="policy-content">
        <section>
          <h2>1. Aceptación y alcance</h2>
          <p>
            Al usar este sitio web o la aplicación móvil Solar aceptas estos términos. Si no estás
            de acuerdo con ellos, te pedimos que no uses el servicio.
          </p>
        </section>
        <section>
          <h2>2. El servicio</h2>
          <p>
            Solar ofrece una calculadora de tasas de cambio de referencia (dólar, euro, reales,
            Binance/USDT, PayPal, Zinli y tasa personalizada) con fines informativos. Los valores
            mostrados son referenciales, provienen de fuentes externas y pueden variar o tener
            retraso; no constituyen asesoría financiera ni una cotización oficial.
          </p>
        </section>
        <section>
          <h2>3. Uso aceptable</h2>
          <p>
            Te comprometes a no interferir con el funcionamiento del servicio, no intentar acceder a
            sistemas o datos ajenos, no hacer un uso comercial no autorizado del contenido y no
            realizar scraping masivo o automatizado de forma abusiva.
          </p>
        </section>
        <section>
          <h2>4. Propiedad intelectual</h2>
          <p>
            La marca Solar, el diseño, los textos y el contenido de este sitio y de la aplicación
            son propiedad de SolarTech. No está permitida su reproducción o uso comercial sin
            autorización.
          </p>
        </section>
        <section>
          <h2>5. Limitación de responsabilidad</h2>
          <p>
            El servicio se ofrece "tal cual". No garantizamos la exactitud continua de las tasas, la
            disponibilidad ininterrumpida del servicio ni resultados específicos derivados del uso
            de la calculadora.
          </p>
        </section>
        <section>
          <h2>6. Enlaces de terceros</h2>
          <p>
            Este sitio y la app enlazan a servicios de terceros como Google Play y fuentes de tasas
            públicas (por ejemplo, el BCV). SolarTech no es responsable del contenido, las políticas
            o la disponibilidad de esos servicios externos.
          </p>
        </section>
        <section>
          <h2>7. Cambios y contacto</h2>
          <p>
            Podemos actualizar estos términos en cualquier momento; el uso continuado del servicio
            implica la aceptación de la versión vigente. Consultas: solartech4756@gmail.com.
          </p>
        </section>
      </div>
      <p className="policy-crosslink">
        Consulta también nuestra <Link to="/policy">Política de Privacidad</Link>.
      </p>
    </main>
  );
}
