import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/solar-layout";
export const Route = createFileRoute("/terminos")({
  head: () =>
    pageHead(
      "Términos y Condiciones",
      "Política de privacidad y términos de uso de la aplicación Solar de SolarTech.",
    ),
  component: Terms,
});
function Terms() {
  return (
    <main className="content-page policy-page">
      <div className="eyebrow">SOLARTECH · TU PRIVACIDAD</div>
      <h1>
        Términos y<br />
        Condiciones.
      </h1>
      <p className="page-lead">Política de privacidad de la aplicación móvil Solar.</p>
      <div className="policy-content">
        <section>
          <h2>1. Alcance y actualizaciones</h2>
          <p>
            Esta política establece los términos bajo los cuales SolarTech utiliza y protege la
            información de los usuarios de su aplicación móvil Solar. Esta política puede cambiar
            con el tiempo; recomendamos revisarla periódicamente para conocer las actualizaciones.
          </p>
        </section>
        <section>
          <h2>2. Información personal</h2>
          <p>
            La aplicación móvil Solar no recopila nombres, información de contacto como correo
            electrónico, datos demográficos ni información sobre pedidos, entregas o facturación.
          </p>
        </section>
        <section>
          <h2>3. Almacenamiento local</h2>
          <p>
            La aplicación almacena archivos propios en directorios específicos de almacenamiento
            interno o externo. Los datos guardados en el almacenamiento interno son exclusivos de la
            aplicación y no son accesibles por otras aplicaciones.
          </p>
        </section>
        <section>
          <h2>4. Cookies</h2>
          <p>
            Las cookies se utilizan únicamente para fines estadísticos relacionados con las visitas
            y la frecuencia de acceso a páginas, y posteriormente se eliminan de forma permanente.
            Los usuarios pueden gestionar o eliminar las cookies mediante las opciones de su
            navegador o dispositivo.
          </p>
        </section>
        <section>
          <h2>5. Control de la información</h2>
          <p>
            SolarTech no venderá, transferirá ni distribuirá información personal recopilada sin el
            consentimiento del usuario, salvo cuando sea requerido por una orden judicial. SolarTech
            se reserva el derecho de modificar estos términos en cualquier momento.
          </p>
        </section>
        <section>
          <h2>6. Contacto</h2>
          <p>Para consultas sobre esta política: solartech4756@gmail.com.</p>
        </section>
      </div>
    </main>
  );
}
