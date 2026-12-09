import Link from "next/link";
import QRCode from "qrcode";
import { NewRewardForm, RewardRow } from "@/components/reward-forms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublicEnv } from "@/lib/env";
import { getActiveProgram, getRewards } from "@/lib/queries";
import { getCurrentBusiness } from "@/lib/session";

export const metadata = { title: "Premios y QR — PuntoFiel" };

export default async function PremiosPage() {
  const business = (await getCurrentBusiness())!;
  const program = await getActiveProgram();

  if (!program)
    return (
      <p className="text-muted-foreground">
        Primero{" "}
        <Link href="/app/programa" className="underline">
          configura tu programa
        </Link>{" "}
        para poder agregar premios y generar tu QR.
      </p>
    );

  const unit = program.type === "stamps" ? "sellos" : "puntos";
  const rewards = await getRewards(program.id);
  const signupUrl = `${getPublicEnv().NEXT_PUBLIC_SITE_URL}/u/${business.slug}`;
  // El SVG lo genera la librería a partir de una URL nuestra (slug validado: a-z, 0-9, guiones).
  const qrSvg = await QRCode.toString(signupUrl, { type: "svg", margin: 1, width: 280 });
  const qrDownload = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Catálogo de premios</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {rewards.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Aún no tienes premios. Agrega el primero abajo.
            </p>
          )}
          {business.role === "owner" ? (
            <>
              {rewards.map((r) => (
                <RewardRow key={r.id} reward={r} unit={unit} />
              ))}
              <NewRewardForm unit={unit} />
            </>
          ) : (
            rewards.map((r) => (
              <div key={r.id} className="flex justify-between border-b py-2 text-sm">
                <span>{r.name}</span>
                <span>
                  {r.cost} {unit}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>QR del local</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-center">
          <div
            role="img"
            aria-label={`Código QR que lleva a ${signupUrl}`}
            className="mx-auto w-56 rounded-lg border bg-white p-2"
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <p className="break-all text-sm text-muted-foreground">{signupUrl}</p>
          <a
            href={qrDownload}
            download={`qr-${business.slug}.svg`}
            className="inline-flex h-8 w-full items-center justify-center rounded-lg border text-sm font-medium hover:bg-muted"
          >
            Descargar QR para imprimir (SVG)
          </a>
          {/* TODO(decisión): PDF imprimible con el diseño del local (maqueta §5). */}
        </CardContent>
      </Card>
    </div>
  );
}
