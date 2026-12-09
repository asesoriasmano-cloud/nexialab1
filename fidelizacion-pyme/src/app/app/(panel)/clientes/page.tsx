import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { searchTerm } from "@/lib/dashboard";
import { formatPhoneCL } from "@/lib/format";
import { getCurrentBusiness } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Clientes — PuntoFiel" };

type Row = {
  id: string;
  name: string;
  phone: string;
  created_at: string;
  cards: { balance: number }[];
};
const LIMIT = 100;

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const business = (await getCurrentBusiness())!;
  if (business.role !== "owner")
    return <p className="text-muted-foreground">Solo el dueño puede ver la lista de clientes.</p>;

  const q = searchTerm((await searchParams).q);
  const supabase = await createClient();
  let query = supabase
    .from("customers")
    .select("id, name, phone, created_at, cards(balance)")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false })
    .limit(LIMIT);
  if (q) {
    const digits = q.replace(/\D/g, "");
    query = query.or(`name.ilike.%${q}%${digits.length >= 3 ? `,phone.ilike.%${digits}%` : ""}`);
  }
  const { data } = await query;
  const rows = (data as Row[] | null) ?? [];

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Clientes</h1>
      <form role="search" className="flex gap-2">
        <Input
          name="q"
          defaultValue={q}
          aria-label="Buscar cliente"
          placeholder="Nombre o celular"
          className="max-w-sm"
        />
        <Button type="submit" variant="outline">
          Buscar
        </Button>
      </form>

      {rows.length === 0 ? (
        <p className="text-muted-foreground">
          {q ? "No encontramos clientes con esa búsqueda." : "Aún no tienes clientes inscritos."}
        </p>
      ) : (
        <Card>
          <CardContent className="p-0">
            <ul className="divide-y">
              {rows.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/app/clientes/${c.id}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-muted"
                  >
                    <span>
                      <span className="font-medium">{c.name}</span>
                      <span className="ml-2 text-muted-foreground">{formatPhoneCL(c.phone)}</span>
                    </span>
                    <span className="text-muted-foreground">
                      Saldo {c.cards?.[0]?.balance ?? 0}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
      {rows.length === LIMIT && (
        <p className="text-xs text-muted-foreground">
          Mostrando los últimos {LIMIT}. Usa el buscador para encontrar a alguien más antiguo.
        </p>
      )}
    </section>
  );
}
