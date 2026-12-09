import { NextResponse } from "next/server";
import { getCardByToken } from "@/lib/public";

// Manifest por tarjeta: al instalarla, la app abre directo en /t/<token> con el color del negocio.
// TODO(decisión): ícono con la marca de cada negocio (hoy es el de PuntoFiel).
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const token = (await params).token;
  const card = await getCardByToken(token);
  if (!card) return NextResponse.json({ error: "no_encontrada" }, { status: 404 });

  const manifest = {
    name: `${card.business.name} · Fidelidad`,
    short_name: card.business.name.slice(0, 12),
    description: `Tu tarjeta de fidelidad de ${card.business.name}`,
    lang: "es-CL",
    start_url: `/t/${token}`,
    scope: `/t/${token}`,
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: card.business.color,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
  return new NextResponse(JSON.stringify(manifest), {
    headers: { "Content-Type": "application/manifest+json", "Cache-Control": "no-store" },
  });
}
