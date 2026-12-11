import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { kpiTiles, type Kpis } from "@/lib/dashboard";
import { planNotices, PLAN_NAMES, type PlanUsage } from "@/lib/plan";
import { getActiveProgram, getRewards } from "@/lib/queries";
import { getCurrentBusiness } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Panel — PuntoFiel" };

export default async function PanelHome() {
  const business = (await getCurrentBusiness())!;
  const isOwner = business.role === "owner";
  const program = await getActiveProgram();
  const rewards = program ? await getRewards(program.id) : [];

  const steps = [
    { done: true, label: "Crear tu negocio", href: "/app" },
    { done: !!program, label: "Configurar tu programa de sellos o puntos", href: "/app/programa" },
    { done: rewards.length > 0, label: "Agregar al menos un premio", href: "/app/premios" },
  ];
  const pending = steps.filter((s) => !s.done).length;

  let usage: PlanUsage | null = null;
  if (isOwner) {
    const supabase = await createClient();
    const { data } = await supabase.rpc("plan_usage", { p_business: business.id });
    usage = (data as PlanUsage | null) ?? null;
  }

  let kpis: Kpis | null = null;
  if (isOwner && program) {
    const supabase = await createClient();
    const { data } = await supabase.rpc("dashboard_kpis", { p_business: business.id });
    kpis = (data as Kpis | null) ?? null;
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Hola, {business.name}</h1>

      {!isOwner && (
        <Card>
          <CardContent className="pt-6 text-sm">
            Eres parte del equipo. Abre la{" "}
            <Link href="/caja" className="underline">
              caja
            </Link>{" "}
            para sumar y canjear, y define tu PIN en{" "}
            <Link href="/app/equipo" className="underline">
              Equipo
            </Link>
            .
          </CardContent>
        </Card>
      )}

      {usage && (
        <div aria-label="Tu plan" className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Plan {PLAN_NAMES[usage.plan]} · {usage.customers} de {usage.max_customers} clientes
          </p>
          {planNotices(usage).map((n) => (
            <p
              key={n.text}
              role="status"
              className={
                n.level === "warning"
                  ? "rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm"
                  : "rounded-lg border bg-muted px-3 py-2 text-sm"
              }
            >
              {n.text}
            </p>
          ))}
        </div>
      )}

      {kpis && program && (
        <div aria-label="Indicadores" className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {kpiTiles(kpis, program.type).map((t) => (
            <Card key={t.key}>
              <CardContent className="space-y-1 pt-5">
                <p className="text-sm text-muted-foreground">{t.label}</p>
                <p className="text-3xl font-semibold tracking-tight text-primary">{t.value}</p>
                <p className="text-xs text-muted-foreground">{t.hint}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {isOwner && (
        <Card>
          <CardHeader>
            <CardTitle>
              {pending === 0 ? "Tu programa está al aire" : "Deja tu programa listo"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-2">
              {steps.map((s) => (
                <li key={s.label} className="flex items-center gap-2 text-sm">
                  <span aria-hidden className={s.done ? "text-primary" : "text-muted-foreground"}>
                    {s.done ? "✔" : "○"}
                  </span>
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
      )}
    </section>
  );
}
