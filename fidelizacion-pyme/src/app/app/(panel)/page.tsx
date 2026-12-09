import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getActiveProgram, getRewards } from "@/lib/queries";
import { getCurrentBusiness } from "@/lib/session";

export const metadata = { title: "Panel — PuntoFiel" };

// TODO(H5): dashboard con KPIs. Por ahora, checklist de puesta en marcha (H1–H2).
export default async function PanelHome() {
  const business = await getCurrentBusiness();
  const program = await getActiveProgram();
  const rewards = program ? await getRewards(program.id) : [];

  const steps = [
    { done: true, label: "Crear tu negocio", href: "/app" },
    { done: !!program, label: "Configurar tu programa de sellos o puntos", href: "/app/programa" },
    { done: rewards.length > 0, label: "Agregar al menos un premio", href: "/app/premios" },
  ];
  const pending = steps.filter((s) => !s.done).length;

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Hola, {business?.name}</h1>
      <Card>
        <CardHeader>
          <CardTitle>
            {pending === 0 ? "¡Listo para recibir clientes!" : "Deja tu programa listo"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-2">
            {steps.map((s) => (
              <li key={s.label} className="flex items-center gap-2 text-sm">
                <span aria-hidden>{s.done ? "✅" : "⬜"}</span>
                {s.done ? (
                  <span className="text-muted-foreground">{s.label}</span>
                ) : (
                  <Link href={s.href} className="underline">
                    {s.label}
                  </Link>
                )}
              </li>
            ))}
          </ol>
          {pending === 0 && (
            <p className="mt-4 text-sm">
              Descarga tu QR en{" "}
              <Link href="/app/premios" className="underline">
                Premios y QR
              </Link>{" "}
              e imprímelo para tu local.
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
