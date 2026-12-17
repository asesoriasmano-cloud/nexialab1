import { ArrowRight, Check, Coffee, Gift } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Glow } from "@/components/ui/glow";
import { Mockup } from "@/components/ui/mockup";
import { formatCLP } from "@/lib/format";
import { PLAN_CATALOG, TRIAL_DAYS } from "@/lib/plan";
import { cn } from "@/lib/utils";

// Estructura y animaciones adaptadas de «Hero with Mockup» (21st.dev, @serafimcloud),
// con los colores y textos de Soy Fiel y una maqueta del producto real en lugar de una captura.
const appear = "motion-safe:animate-appear motion-safe:opacity-0";

function CardPreview() {
  const filled = 6;
  return (
    <div className="bg-background">
      <div className="bg-primary px-5 pb-6 pt-7 text-primary-foreground">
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
  );
}

const demoKpis = [
  ["Clientes activos", "128", "últimos 30 días"],
  ["Visitas por semana", "86", "sellos sumados"],
  ["Tasa de retorno", "64 %", "volvieron al menos 1 vez"],
  ["Cerca del premio", "17", "les falta poco"],
];

function PanelPreview() {
  return (
    <div className="hidden h-full flex-col gap-3 bg-muted/50 p-5 md:flex">
      <div>
        <p className="text-xs text-muted-foreground">Panel del dueño</p>
        <p className="font-semibold">Hola, Café Peñuelas</p>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-3">
        {demoKpis.map(([label, value, hint]) => (
          <div key={label} className="rounded-xl bg-card p-3 shadow-sm ring-1 ring-foreground/10">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold tracking-tight text-primary">{value}</p>
            <p className="text-xs text-muted-foreground">{hint}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-12 md:pb-24 md:pt-20">
      <Glow className={cn(appear, "motion-safe:animate-appear-zoom [animation-delay:600ms]")} />
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 text-center">
        <p
          className={cn(
            appear,
            "inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground",
          )}
        >
          <Check className="size-3.5" /> Sin app para tus clientes
        </p>
        <h1
          className={cn(
            appear,
            "max-w-4xl bg-gradient-to-b from-foreground via-foreground/90 to-muted-foreground bg-clip-text pb-1 text-transparent",
            "text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl",
          )}
        >
          Que tus clientes vuelvan, una y otra vez
        </h1>
        <p
          className={cn(
            appear,
            "max-w-xl text-base font-medium text-muted-foreground [animation-delay:150ms] sm:text-lg md:text-xl",
          )}
        >
          Programa de fidelización con sellos o puntos para tu café, panadería, peluquería o tienda
          de barrio. Se arma en minutos y funciona desde el celular.
        </p>
        <div
          className={cn(
            appear,
            "flex w-full flex-col justify-center gap-3 [animation-delay:300ms] sm:w-auto sm:flex-row",
          )}
        >
          <Link
            href="/registro"
            className={cn(
              buttonVariants({ size: "lg" }),
              "bg-gradient-to-b from-primary to-primary/85 shadow-lg shadow-primary/30 transition-[color,background-color,border-color,box-shadow,transform] duration-300",
            )}
          >
            Probar {TRIAL_DAYS} días gratis
            <ArrowRight data-icon="inline-end" className="size-4" />
          </Link>
          <a
            href="#como-funciona"
            className={cn(buttonVariants({ size: "lg", variant: "ghost" }), "text-foreground/80")}
          >
            Ver cómo funciona
          </a>
        </div>
        <p className="text-sm text-muted-foreground">
          {TRIAL_DAYS} días de prueba sin costo y sin tarjeta de crédito. Después, desde{" "}
          {formatCLP(Math.min(...PLAN_CATALOG.map((p) => p.priceClp)))} al mes.
        </p>

        <div
          aria-hidden
          className={cn(
            appear,
            "w-full max-w-3xl px-1 pt-6 text-left [animation-delay:700ms] sm:px-6",
          )}
        >
          <Mockup>
            <div className="grid md:grid-cols-[18rem_1fr]">
              <CardPreview />
              <PanelPreview />
            </div>
          </Mockup>
        </div>
      </div>
    </section>
  );
}
