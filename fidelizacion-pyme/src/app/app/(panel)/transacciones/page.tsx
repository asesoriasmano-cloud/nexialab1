import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { signedDelta, txLabel } from "@/lib/dashboard";
import { formatCLP } from "@/lib/format";
import { getCurrentBusiness } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Transacciones — PuntoFiel" };

type One<T> = T | T[] | null;
type Row = {
  id: string;
  kind: string;
  delta: number;
  amount_clp: number | null;
  reason: string | null;
  created_at: string;
  cards: One<{
    customer_id: string;
    customers: One<{ name: string }>;
    programs: One<{ type: "stamps" | "points" }>;
  }>;
};
const first = <T,>(v: One<T>): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

export default async function TransaccionesPage() {
  const business = (await getCurrentBusiness())!;
  if (business.role !== "owner")
    return <p className="text-muted-foreground">Solo el dueño puede ver las transacciones.</p>;

  const supabase = await createClient();
  const { data } = await supabase
    .from("transactions")
    .select(
      "id, kind, delta, amount_clp, reason, created_at, cards(customer_id, customers(name), programs(type))",
    )
    .eq("business_id", business.id)
    .order("created_at", { ascending: false })
    .limit(100);
  const rows = (data as Row[] | null) ?? [];

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Transacciones</h1>
      {rows.length === 0 ? (
        <p className="text-muted-foreground">
          Aún no hay operaciones. Aparecerán cuando uses la caja.
        </p>
      ) : (
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y">
              {rows.map((t) => {
                const card = first(t.cards);
                const name = first(card?.customers ?? null)?.name ?? "Cliente";
                const type = first(card?.programs ?? null)?.type ?? "stamps";
                return (
                  <li
                    key={t.id}
                    className="flex items-start justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <span>
                      <span className="font-medium">{txLabel(t.kind)}</span> ·{" "}
                      {card ? (
                        <Link href={`/app/clientes/${card.customer_id}`} className="underline">
                          {name}
                        </Link>
                      ) : (
                        name
                      )}
                      {t.amount_clp !== null && (
                        <span className="ml-2 text-muted-foreground">
                          {formatCLP(t.amount_clp)}
                        </span>
                      )}
                      {t.reason && (
                        <span className="block text-xs text-muted-foreground">{t.reason}</span>
                      )}
                      <span className="block text-xs text-muted-foreground">
                        {new Intl.DateTimeFormat("es-CL", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "America/Santiago",
                        }).format(new Date(t.created_at))}
                      </span>
                    </span>
                    <span className="whitespace-nowrap">{signedDelta(t.delta, type)}</span>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}
      <p className="text-xs text-muted-foreground">
        Últimas 100 operaciones. Las anuladas se muestran como una operación inversa.
      </p>
    </section>
  );
}
