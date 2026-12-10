import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { formatCLP } from "@/lib/format";
import { PLAN_CATALOG, PLAN_NAMES } from "@/lib/plan";
import { cn } from "@/lib/utils";

const steps = [
  {
    title: "Imprimes tu QR",
    text: "Defines tu programa de sellos o puntos, agregas tus premios y descargas el QR de tu local.",
  },
  {
    title: "Tu cliente se inscribe",
    text: "Escanea el QR, deja su nombre y celular, acepta el uso de sus datos y recibe su tarjeta. Sin descargar nada.",
  },
  {
    title: "Sumas desde tu celular",
    text: "En la caja buscas por celular o QR, sumas el sello o los puntos y canjeas premios, con un PIN que protege cada operación.",
  },
];

const features = [
  [
    "Sellos o puntos",
    "Elige «junta 8 cafés y el 9.º va por la casa» o puntos por cada $1.000 de compra.",
  ],
  [
    "Sin app ni hardware",
    "La tarjeta del cliente es una página que se instala en su celular. Tu caja es tu propio teléfono.",
  ],
  [
    "Antifraude",
    "PIN con bloqueo, tiempo mínimo entre sumas y anulaciones con motivo que quedan en el historial.",
  ],
  [
    "Números claros",
    "Clientes activos, visitas por semana, tasa de retorno y quiénes están cerca de su premio.",
  ],
  [
    "Campañas por WhatsApp",
    "Escríbeles a los que hace tiempo no vienen o están por ganar su premio, un mensaje a la vez desde tu WhatsApp.",
  ],
  [
    "Datos bajo control",
    "Consentimiento explícito al inscribirse, y cada cliente puede pedir una copia de sus datos o que se borren.",
  ],
];

export default function Home() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
        <span className="text-lg font-semibold text-primary">PuntoFiel</span>
        <nav aria-label="Principal" className="flex items-center gap-2 text-sm">
          <Link href="/login" className="rounded-full px-3 py-1.5 hover:bg-muted">
            Ingresar
          </Link>
          <Link href="/registro" className={cn(buttonVariants({ size: "sm" }))}>
            Crear mi programa
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto max-w-5xl px-4 pb-14 pt-10 text-center md:pt-16">
          <h1 className="mx-auto max-w-2xl text-4xl font-semibold tracking-tight md:text-5xl">
            Que tus clientes vuelvan, sin tarjetas de cartón
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
            Programa de fidelización con sellos o puntos para tu café, panadería, peluquería o
            tienda de barrio. Se arma en minutos y funciona desde el celular.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/registro" className={cn(buttonVariants({ size: "lg" }))}>
              Empezar gratis
            </Link>
            <a
              href="#como-funciona"
              className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
            >
              Ver cómo funciona
            </a>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Plan gratis para hasta 50 clientes. Sin tarjeta de crédito.
          </p>
        </section>

        <section id="como-funciona" aria-labelledby="h-como" className="border-y bg-muted/40 py-14">
          <div className="mx-auto max-w-5xl px-4">
            <h2 id="h-como" className="text-center text-2xl font-semibold tracking-tight">
              Cómo funciona
            </h2>
            <ol className="mt-8 grid gap-4 md:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} className="rounded-xl border bg-background p-5">
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <h3 className="mt-3 font-semibold">{s.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="h-incluye" className="mx-auto max-w-5xl px-4 py-14">
          <h2 id="h-incluye" className="text-center text-2xl font-semibold tracking-tight">
            Lo que incluye
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {features.map(([title, text]) => (
              <li key={title} className="rounded-xl border p-5">
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="planes" aria-labelledby="h-planes" className="border-t bg-muted/40 py-14">
          <div className="mx-auto max-w-5xl px-4">
            <h2 id="h-planes" className="text-center text-2xl font-semibold tracking-tight">
              Planes
            </h2>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Parte gratis y cambia de plan cuando tu negocio lo necesite. Precios en pesos
              chilenos, por mes.
            </p>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {PLAN_CATALOG.map((p) => (
                <li
                  key={p.plan}
                  aria-label={`Plan ${PLAN_NAMES[p.plan]}`}
                  className="flex flex-col rounded-xl border bg-background p-5"
                >
                  <h3 className="font-semibold">{PLAN_NAMES[p.plan]}</h3>
                  <p className="mt-1 text-3xl font-semibold tracking-tight">
                    {p.priceClp === 0 ? "$0" : formatCLP(p.priceClp)}
                    <span className="text-sm font-normal text-muted-foreground"> /mes</span>
                  </p>
                  <ul className="mt-4 flex-1 space-y-1.5 text-sm">
                    <li>Hasta {new Intl.NumberFormat("es-CL").format(p.maxCustomers)} clientes</li>
                    <li>
                      {p.maxMembers === 1
                        ? "1 persona en el equipo"
                        : `${p.maxMembers} personas en el equipo`}
                    </li>
                    <li>Sellos o puntos, caja con PIN y panel</li>
                    <li className={p.campaigns ? "" : "text-muted-foreground"}>
                      {p.campaigns ? "Campañas por WhatsApp" : "Sin campañas por WhatsApp"}
                    </li>
                  </ul>
                  <Link
                    href="/registro"
                    className={cn(
                      buttonVariants({ variant: p.plan === "free" ? "default" : "outline" }),
                      "mt-5",
                    )}
                  >
                    {p.plan === "free" ? "Empezar gratis" : "Empezar y cambiar después"}
                  </Link>
                </li>
              ))}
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
