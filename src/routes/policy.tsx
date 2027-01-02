import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/components/solar-layout";
export const Route = createFileRoute("/policy")({
  head: () =>
    pageHead(
      "Política de Privacidad",
      "Cómo Solar y SolarTech manejan tu información: sin cuentas, sin datos personales, y control total en tus manos.",
    ),
  component: Policy,
});
function Policy() {
  return (
    <main className="content-page policy-page">
      <div className="eyebrow">SOLARTECH</div>
      <h1>
        Política de
        <br />
        Privacidad.
      </h1>
      <p className="page-lead">
        Cómo Solar y SolarTech manejan tu información, en la aplicación móvil y en este sitio web.
      </p>
      <div className="policy-content">
        <section>
          <h2>1. Responsable</h2>
          <p>
            SolarTech es responsable del tratamiento de los datos descritos en esta política. Para
            cualquier consulta: solartech4756@gmail.com.
          </p>
        </section>
        <section>
          <h2>2. Datos que recopilamos</h2>
          <p>
            Solar no requiere cuenta de usuario ni nos proporcionas datos personales como nombre,
            correo electrónico, teléfono ni información de facturación. No recopilamos datos
            demográficos ni historial de uso identificable.
          </p>
        </section>
        <section>
          <h2>3. Almacenamiento local</h2>
          <p>
            La tasa personalizada que ingresas se guarda únicamente en el almacenamiento local de tu
            dispositivo (localStorage en la web; almacenamiento interno exclusivo en la app
            Android), y puedes borrarla en cualquier momento desde la propia aplicación o los
            ajustes de tu navegador.
          </p>
        </section>
        <section>
          <h2>4. Servicios de terceros</h2>
          <p>
            Las tasas de cambio provienen de servicios externos, incluido el servidor propio de
            SolarTech (solartech.onrender.com) y fuentes públicas como el BCV. La app se distribuye
            a través de Google Play y puede mostrar anuncios; los proveedores de anuncios pueden
            usar identificadores de publicidad según sus propias políticas.
          </p>
        </section>
        <section>
          <h2>5. Cookies</h2>
          <p>
            Este sitio no usa cookies de rastreo propias. Tu navegador puede almacenar cookies
            técnicas necesarias para su funcionamiento, que puedes gestionar o eliminar desde las
            opciones del navegador o dispositivo.
          </p>
        </section>
        <section>
          <h2>6. Menores</h2>
          <p>
            Solar no está dirigida a recopilar datos de menores de edad y no recopilamos
            intencionalmente información de ellos.
          </p>
        </section>
        <section>
          <h2>7. Cambios y contacto</h2>
          <p>
            Esta política puede actualizarse con el tiempo; te recomendamos revisarla
            periódicamente. Para preguntas sobre privacidad: solartech4756@gmail.com.
          </p>
        </section>
      </div>
      <p className="policy-crosslink">
        Consulta también nuestros <Link to="/terminos">Términos y Condiciones</Link>.
      </p>
    </main>
  );
}
