import { NextResponse } from "next/server";
import { getCardByToken } from "@/lib/public";

// La tarjeta abierta consulta este endpoint cada pocos segundos para reflejar sellos nuevos.
// TODO(decisión): reemplazar el sondeo por Supabase Realtime (broadcast) cuando se defina el canal.
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const card = await getCardByToken((await params).token);
  if (!card) return NextResponse.json({ error: "no_encontrada" }, { status: 404 });
  return NextResponse.json(card, { headers: { "Cache-Control": "no-store" } });
}
