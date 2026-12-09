export const metadata = { title: "Privacidad — PuntoFiel" };

// TODO(decisión): este texto es un borrador en lenguaje simple. Debe revisarlo una persona con
// criterio legal (Ley 19.628 y Ley 21.719) antes de vender el servicio.
export default function PrivacidadPage() {
  return (
    <main className="mx-auto max-w-prose space-y-4 p-6 text-sm leading-relaxed">
      <h1 className="text-2xl font-semibold tracking-tight">Cómo cuidamos tus datos</h1>
      <p>
        Cuando te inscribes en el programa de un negocio, ese negocio guarda tu nombre, tu celular
        y, si quieres, tu cumpleaños. Los usa para llevar tus sellos o puntos, avisarte de tus
        premios y escribirte por WhatsApp. PuntoFiel solo provee la plataforma.
      </p>
      <h2 className="font-semibold">Tus derechos</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <strong>Ver tus datos:</strong> en tu tarjeta, botón «Descargar mis datos».
        </li>
        <li>
          <strong>Borrarlos:</strong> en tu tarjeta, botón «Borrar mis datos». Se eliminan tu
          perfil, tu saldo y tu historial en ese negocio.
        </li>
        <li>
          <strong>Dejar de recibir mensajes:</strong> pídeselo al negocio o borra tus datos.
        </li>
      </ul>
      <h2 className="font-semibold">Qué no hacemos</h2>
      <p>No vendemos tus datos ni los compartimos con otros negocios.</p>
    </main>
  );
}
