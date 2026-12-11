import {
  ArrowRight,
  ChartColumn,
  Check,
  Coffee,
  Gift,
  Lock,
  MessageCircle,
  QrCode,
  ScanLine,
  ShieldCheck,
  Smartphone,
  Stamp,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { formatCLP } from "@/lib/format";
import { PLAN_CATALOG, PLAN_NAMES } from "@/lib/plan";
import { cn } from "@/lib/utils";

const steps: { title: string; text: string; icon: LucideIcon }[] = [
  {
    title: "Imprimes tu QR",
    text: "Defines tu programa de sellos o puntos, agregas tus premios y descargas el QR de tu local.",
    icon: QrCode,
  },
  {
    title: "Tu cliente se inscribe",
    text: "Escanea el QR, deja su nombre y celular, acepta el uso de sus datos y recibe su tarjeta. Sin descargar nada.",
    icon: Smartphone,
  },
  {
    title: "Sumas desde tu celular",
    text: "En la caja buscas por celular o QR, sumas el sello o los puntos y canjeas premios, con un PIN que protege cada operación.",
    icon: ScanLine,
  },
];

const features: [string, string, LucideIcon][] = [
  [
    "Sellos o puntos",
    "Elige «junta 8 cafés y el 9.º va por la casa» o puntos por cada $1.000 de compra.",
    Stamp,
  ],
  [
    "Sin app ni hardware",
    "La tarjeta del cliente es una página que se instala en su celular. Tu caja es tu propio teléfono.",
    Smartphone,
  ],
  [
    "Antifraude",
    "PIN con bloqueo, tiempo mínimo entre sumas y anulaciones con motivo que quedan en el historial.",
    Lock,
  ],
  [
    "Números claros",
    "Clientes activos, visitas por semana, tasa de retorno y quiénes están cerca de su premio.",
    ChartColumn,
  ],
  [
    "Campañas por WhatsApp",
    "Escríbeles a los que hace tiempo no vienen o están por ganar su premio, un mensaje a la vez desde tu WhatsApp.",
    MessageCircle,
  ],
  [
    "Datos bajo control",
    "Consentimiento explícito al inscribirse, y cada cliente puede pedir una copia de sus datos o que se borren.",
    ShieldCheck,
  ],
];

// Tarjeta de ejemplo del hero: puramente decorativa.
function CardMockup() {
  const filled = 6;
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-[19rem] select-none">
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-primary/20 via-warm/30 to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-[1.75rem] bg-card shadow-2xl shadow-primary/20 ring-1 ring-foreground/10">
        <div className="bg-primary px-5 pb-5 pt-6 text-primary-foreground">
          <p className="text-xs opacity-90">Hola, Camila 👋</p>
          <p className="text-xl font-semibold">Café Peñuelas</p>
          <p className="text-xs opacity-90">Club Peñuelas</p>
        </div>
        <div className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{filled} sellos</p>
            <span className="rounded-full bg-warm px-2.5 py-0.5 text-xs font-medium text-warm-foreground">
              Te faltan 2
            </span>
          </div>
          <ul className="grid grid-cols-4 gap-2">
            {Array.from({ length: 8 }, (_, i) => (
              <li
                key={i}
                className={cn(
                  "grid aspect-square place-items-center rounded-full border-2",
                  i < filled
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-dashed border-muted-foreground/40 text-xs text-muted-foreground",
                )}
              >
                {i < filled ? <Coffee className="size-4" /> : i + 1}
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2 rounded-xl bg-accent px-3 py-2 text-xs text-accent-foreground">
            <Gift className="size-4 shrink-0" />
            Café grande gratis al completar
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <span className="flex items-center gap-2 text-lg font-semibold tracking-tight text-primary">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Stamp className="size-4" />
            </span>
            PuntoFiel
          </span>
          <nav aria-label="Principal" className="flex items-center gap-1.5 text-sm">
            <Link href="/login" className="rounded-full px-3 py-2 font-medium hover:bg-muted">
              Ingresar
            </Link>
            <Link href="/registro" className={cn(buttonVariants({ size: "sm" }))}>
              Crear mi programa
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_50%_-10%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent)]"
          />
          <div className="mx-auto grid max-w-5xl items-center gap-12 px-4 pb-16 pt-12 md:grid-cols-[1.1fr_0.9fr] md:pb-24 md:pt-20">
            <div className="text-center md:text-left">
              <p className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground md:mx-0">
                <Check className="size-3.5" /> Sin app para tus clientes
              </p>
              <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight md:text-6xl">
                Que tus clientes vuelvan, una y otra vez
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted-foreground md:text-xl">
                Programa de fidelización con sellos o puntos para tu café, panadería, peluquería o
                tienda de barrio. Se arma en minutos y funciona desde el celular.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
                <Link href="/registro" className={cn(buttonVariants({ size: "lg" }))}>
                  Empezar gratis
                  <ArrowRight data-icon="inline-end" className="size-4" />
                </Link>
                <a
                  href="#como-funciona"
                  className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
                >
                  Ver cómo funciona
                </a>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Plan gratis para hasta 50 clientes. Sin tarjeta de crédito.
              </p>
            </div>
            <CardMockup />
          </div>
        </section>

        <section id="como-funciona" aria-labelledby="h-como" className="border-y bg-muted/60 py-16">
          <div className="mx-auto max-w-5xl px-4">
            <h2
              id="h-como"
              className="text-center text-2xl font-semibold tracking-tight md:text-3xl"
            >
              Cómo funciona
            </h2>
            <ol className="mt-10 grid gap-4 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} className="relative rounded-2xl border bg-card p-6 shadow-sm">
                  <span className="absolute right-5 top-4 text-5xl font-semibold text-primary/10">
                    {i + 1}
                  </span>
                  <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                    <s.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="h-incluye" className="mx-auto max-w-5xl px-4 py-16">
          <h2
            id="h-incluye"
            className="text-center text-2xl font-semibold tracking-tight md:text-3xl"
          >
            Lo que incluye
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {features.map(([title, text, Icon]) => (
              <li key={title} className="rounded-2xl border bg-card p-6">
                <Icon className="size-6 text-primary" aria-hidden />
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="planes" aria-labelledby="h-planes" className="border-t bg-muted/60 py-16">
          <div className="mx-auto max-w-5xl px-4">
            <h2
              id="h-planes"
              className="text-center text-2xl font-semibold tracking-tight md:text-3xl"
            >
              Planes
            </h2>
            <p className="mx-auto mt-2 max-w-md text-center text-sm text-muted-foreground">
              Parte gratis y cambia de plan cuando tu negocio lo necesite. Precios en pesos
              chilenos, por mes.
            </p>
            <ul className="mt-10 grid gap-4 md:grid-cols-3">
              {PLAN_CATALOG.map((p) => {
                const featured = p.plan === "pro";
                return (
                  <li
                    key={p.plan}
                    aria-label={`Plan ${PLAN_NAMES[p.plan]}`}
                    className={cn(
                      "relative flex flex-col rounded-2xl border bg-card p-6 shadow-sm",
                      featured && "border-primary shadow-lg shadow-primary/15 ring-2 ring-primary",
                    )}
                  >
                    {featured && (
                      <span className="absolute -top-3 left-6 rounded-full bg-warm px-3 py-0.5 text-xs font-semibold text-warm-foreground">
                        Más elegido
                      </span>
                    )}
                    <h3 className="font-semibold">{PLAN_NAMES[p.plan]}</h3>
                    <p className="mt-1 text-4xl font-semibold tracking-tight">
                      {p.priceClp === 0 ? "$0" : formatCLP(p.priceClp)}
                      <span className="text-sm font-normal text-muted-foreground"> /mes</span>
                    </p>
                    <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                      {[
                        `Hasta ${new Intl.NumberFormat("es-CL").format(p.maxCustomers)} clientes`,
                        p.maxMembers === 1
                          ? "1 persona en el equipo"
                          : `${p.maxMembers} personas en el equipo`,
                        "Sellos o puntos, caja con PIN y panel",
                      ].map((t) => (
                        <li key={t} className="flex gap-2">
                          <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                          {t}
                        </li>
                      ))}
                      <li className={cn("flex gap-2", !p.campaigns && "text-muted-foreground")}>
                        <Check
                          className={cn(
                            "mt-0.5 size-4 shrink-0",
                            p.campaigns ? "text-primary" : "text-muted-foreground/40",
                          )}
                          aria-hidden
                        />
                        {p.campaigns ? "Campañas por WhatsApp" : "Sin campañas por WhatsApp"}
                      </li>
                    </ul>
                    <Link
                      href="/registro"
                      className={cn(
                        buttonVariants({
                          variant: p.plan === "free" || featured ? "default" : "outline",
                        }),
                        "mt-6",
                      )}
                    >
                      {p.plan === "free" ? "Empezar gratis" : "Empezar y cambiar después"}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground">
        <span>© PuntoFiel — hecho para negocios de barrio en Chile</span>
        <Link href="/privacidad" className="underline">
          Privacidad
        </Link>
      </footer>
    </div>
  );
}
