import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { CardView } from "@/components/card-view";
import { getPublicEnv } from "@/lib/env";
import { getCardByToken } from "@/lib/public";

type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const card = await getCardByToken(token);
  if (!card) return { title: "Tarjeta no encontrada" };
  return {
    title: `${card.business.name} — Mi tarjeta`,
    manifest: `/t/${token}/manifest.webmanifest`,
    robots: { index: false, follow: false }, // es una tarjeta personal
    icons: { apple: "/icons/apple-touch-icon.png" },
    appleWebApp: { capable: true, title: card.business.name, statusBarStyle: "default" },
  };
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  const card = await getCardByToken((await params).token);
  return { themeColor: card?.business.color ?? "#0F766E", width: "device-width", initialScale: 1 };
}

export default async function TarjetaPage({ params }: Props) {
  const { token } = await params;
  const card = await getCardByToken(token);
  if (!card) notFound();

  // El QR lleva la URL de la tarjeta: la caja lo escanea (H4) y cualquier cámara también la abre.
  const qrSvg = await QRCode.toString(`${getPublicEnv().NEXT_PUBLIC_SITE_URL}/t/${token}`, {
    type: "svg",
    margin: 1,
    width: 220,
  });

  return (
    <div className="min-h-dvh bg-muted/30">
      <main className="mx-auto min-h-dvh max-w-sm bg-background shadow-sm">
        <CardView token={token} initial={card} qrSvg={qrSvg} />
      </main>
    </div>
  );
}
