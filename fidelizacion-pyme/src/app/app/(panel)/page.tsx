import { getCurrentBusiness } from "@/lib/session";

export const metadata = { title: "Panel — PuntoFiel" };

// TODO(H5): dashboard con KPIs. Placeholder de H1.
export default async function PanelHome() {
  const business = await getCurrentBusiness();
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight">¡Bienvenida, {business?.name}!</h1>
      <p className="text-muted-foreground">
        Tu negocio está creado. Lo siguiente es configurar tu programa de sellos o puntos.
      </p>
    </section>
  );
}
