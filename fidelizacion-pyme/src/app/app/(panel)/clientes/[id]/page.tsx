import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteCustomerButton } from "@/components/delete-customer-button";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { signedDelta, txLabel } from "@/lib/dashboard";
import { formatCLP, formatPhoneCL } from "@/lib/format";
import { getCurrentBusiness } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { UUID_RE } from "@/lib/caja";

export const metadata = { title: "Cliente — PuntoFiel" };

type Tx = {
  id: string;
  kind: string;
  delta: number;
  amount_clp: number | null;
  reason: string | null;
  created_at: string;
};
type Customer = {
  id: string;
  name: string;
  phone: string;
  birthday: string | null;
  consent_at: string;
  created_at: string;
  cards: {
    id: string;
    balance: number;
    lifetime: number;
    programs:
      | { name: string; type: "stamps" | "points" }
      | { name: string; type: "stamps" | "points" }[]
      | null;
  }[];
};

const when = (iso: string) =>
  new Intl.DateTimeFormat("es-CL", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Santiago",
  }).format(new Date(iso));

export default async function ClienteFicha({ params }: { params: Promise<{ id: string }> }) {
  const business = (await getCurrentBusiness())!;
  if (business.role !== "owner")
    return <p className="text-muted-foreground">Solo el dueño puede ver la ficha de un cliente.</p>;
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from("customers")
    .select(
      "id, name, phone, birthday, consent_at, created_at, cards(id, balance, lifetime, programs(name, type))",
    )
    .eq("id", id)
    .eq("business_id", business.id)
    .maybeSingle();
  const customer = data as Customer | null;
  if (!customer) notFound();

  const card = customer.cards?.[0];
  const program = card ? (Array.isArray(card.programs) ? card.programs[0] : card.programs) : null;
  const type = program?.type ?? "stamps";

  const { data: txData } = card
    ? await supabase
        .from("transactions")
        .select("id, kind, delta, amount_clp, reason, created_at")
        .eq("card_id", card.id)
        .order("created_at", { ascending: false })
        .limit(50)
    : { data: [] };
  const txs = (txData as Tx[] | null) ?? [];

  return (
    <section className="space-y-4">
      <p className="text-sm">
        <Link href="/app/clientes" className="underline">
          ← Clientes
        </Link>
      </p>
      <h1 className="text-2xl font-semibold tracking-tight">{customer.name}</h1>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Datos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p>Celular: {formatPhoneCL(customer.phone)}</p>
            <p>
              Cumpleaños:{" "}
              {customer.birthday
                ? new Intl.DateTimeFormat("es-CL", {
                    day: "numeric",
                    month: "long",
                    timeZone: "UTC",
                  }).format(new Date(customer.birthday))
                : "no informado"}
            </p>
            <p>Inscrito el {when(customer.created_at)}</p>
            <p>Consentimiento dado el {when(customer.consent_at)}</p>
            {card && (
              <p className="pt-2 font-medium">
                Saldo: {signedDelta(card.balance, type).replace("+", "")} · acumulado histórico{" "}
                {card.lifetime}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sus datos (Ley 19.628 y 21.719)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              Si el cliente te pide una copia de sus datos o que los borres, puedes hacerlo aquí.
            </p>
            <a
              href={`/app/clientes/${customer.id}/export`}
              download
              className={cn(buttonVariants({ variant: "outline" }), "w-full")}
            >
              Descargar sus datos (JSON)
            </a>
            <DeleteCustomerButton id={customer.id} name={customer.name} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Historial</CardTitle>
        </CardHeader>
        <CardContent>
          {txs.length === 0 ? (
            <p className="text-sm text-muted-foreground">Todavía no tiene operaciones.</p>
          ) : (
            <ul className="divide-y">
              {txs.map((t) => (
                <li key={t.id} className="flex items-start justify-between gap-3 py-2 text-sm">
                  <span>
                    <span className="font-medium">{txLabel(t.kind)}</span>
                    {t.amount_clp !== null && (
                      <span className="ml-2 text-muted-foreground">{formatCLP(t.amount_clp)}</span>
                    )}
                    {t.reason && (
                      <span className="block text-xs text-muted-foreground">{t.reason}</span>
                    )}
                    <span className="block text-xs text-muted-foreground">
                      {when(t.created_at)}
                    </span>
                  </span>
                  <span>{signedDelta(t.delta, type)}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
