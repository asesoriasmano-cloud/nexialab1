import { NextResponse } from "next/server";
import { UUID_RE } from "@/lib/caja";
import { getCurrentBusiness } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

/** Derecho de acceso: todo lo que el negocio guarda de un cliente, en JSON. Solo dueño. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const business = await getCurrentBusiness();
  if (!business || business.role !== "owner" || !UUID_RE.test(id))
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });

  const supabase = await createClient();
  const { data: customer } = await supabase
    .from("customers")
    .select(
      "name, phone, birthday, consent_at, created_at, cards(id, balance, lifetime, last_earn_at)",
    )
    .eq("id", id)
    .eq("business_id", business.id)
    .maybeSingle();
  if (!customer) return NextResponse.json({ error: "No encontrado" }, { status: 404 });

  const cardIds = ((customer.cards as { id: string }[] | null) ?? []).map((c) => c.id);
  const { data: transactions } = cardIds.length
    ? await supabase
        .from("transactions")
        .select("kind, delta, amount_clp, reason, created_at")
        .in("card_id", cardIds)
        .order("created_at", { ascending: true })
    : { data: [] };

  const body = JSON.stringify(
    {
      negocio: business.name,
      exportado_el: new Date().toISOString(),
      cliente: customer,
      operaciones: transactions,
    },
    null,
    2,
  );
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="cliente-${id.slice(0, 8)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
