import {
  ChartColumn,
  Check,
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
import { Hero } from "@/components/landing/hero";
import { buttonVariants } from "@/components/ui/button";
import { formatCLP } from "@/lib/format";
import { PLAN_CATALOG, PLAN_NAMES } from "@/lib/plan";
import { cn } from "@/lib/utils";

const PLAN_TAGLINES = {
  free: "Para probar con tu local",
  pro: "Para negocios que ya tienen clientela",
  plus: "Para varios locales o equipos grandes",
} as const;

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
        <Hero />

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
            <ul className="mt-12 grid items-stretch gap-4 lg:grid-cols-3">
              {PLAN_CATALOG.map((p) => {
                const featured = p.plan === "pro";
                const soft = featured ? "text-background/60" : "text-muted-foreground";
                return (
                  <li
                    key={p.plan}
                    aria-label={`Plan ${PLAN_NAMES[p.plan]}`}
                    className={cn(
                      "relative flex flex-col rounded-2xl border p-7 transition-[color,background-color,border-color,box-shadow,transform]",
                      featured
                        ? "z-10 border-transparent bg-foreground text-background shadow-2xl lg:scale-105"
                        : "bg-card shadow-sm",
                    )}
                  >
                    {featured && (
                      <span className="absolute -top-3 left-7 rounded-full bg-warm px-3 py-0.5 text-xs font-semibold text-warm-foreground">
                        Más elegido
                      </span>
                    )}
                    <h3 className="text-lg font-bold">{PLAN_NAMES[p.plan]}</h3>
                    <p className={cn("text-sm", soft)}>{PLAN_TAGLINES[p.plan]}</p>
                    <p className="mt-6 flex items-baseline gap-1">
                      <span className="text-5xl font-bold tracking-tight">
                        {p.priceClp === 0 ? "$0" : formatCLP(p.priceClp)}
                      </span>
                      <span className={cn("text-sm", soft)}>/mes</span>
                    </p>
                    <Link
                      href="/registro"
                      className={cn(
                        buttonVariants({
                          size: "lg",
                          variant: featured ? "ghost" : p.plan === "free" ? "default" : "outline",
                        }),
                        "mt-7 w-full",
                        featured &&
                          "border-background/20 bg-background/10 text-background hover:bg-background/20 hover:text-background",
                      )}
                    >
                      {p.plan === "free" ? "Empezar gratis" : "Empezar y cambiar después"}
                    </Link>
                    <ul
                      className={cn(
                        "mt-7 flex-1 space-y-3.5 border-t pt-7 text-sm",
                        featured
                          ? "border-background/20 text-background/85"
                          : "text-muted-foreground",
                      )}
                    >
                      {[
                        `Hasta ${new Intl.NumberFormat("es-CL").format(p.maxCustomers)} clientes`,
                        p.maxMembers === 1
                          ? "1 persona en el equipo"
                          : `${p.maxMembers} personas en el equipo`,
                        "Sellos o puntos, caja con PIN y panel",
                      ].map((t) => (
                        <li key={t} className="flex gap-2.5">
                          <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
                          {t}
                        </li>
                      ))}
                      <li className={cn("flex gap-2.5", !p.campaigns && "opacity-60")}>
                        <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
                        {p.campaigns ? "Campañas por WhatsApp" : "Sin campañas por WhatsApp"}
                      </li>
                    </ul>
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
