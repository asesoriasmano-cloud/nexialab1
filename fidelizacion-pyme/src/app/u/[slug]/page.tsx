import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { CSSProperties } from "react";
import { EnrollForm } from "@/components/enroll-form";
import { getCardByToken, getPublicBusiness, programPitch } from "@/lib/public";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const business = await getPublicBusiness((await params).slug);
  return {
    title: business ? `${business.name} — Programa de fidelidad` : "Programa no disponible",
  };
}

export default async function InscripcionPage({ params }: Props) {
  const { slug } = await params;
  const business = await getPublicBusiness(slug);
  if (!business) notFound();

  // ¿Ya se inscribió desde este celular? Entra directo a su tarjeta (si sigue existiendo).
  const saved = (await cookies()).get(`pf_t_${business.slug}`)?.value;
  if (saved && (await getCardByToken(saved))) redirect(`/t/${saved}`);

  return (
    <div
      style={{ "--primary": business.brand_color } as CSSProperties}
      className="min-h-dvh bg-muted/30"
    >
      <main className="mx-auto min-h-dvh max-w-sm bg-background shadow-sm">
        <header className="rounded-b-[2rem] bg-primary px-5 pb-9 pt-9 text-primary-foreground shadow-lg shadow-primary/20">
          {business.logo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={business.logo_url}
              alt=""
              className="mb-3 size-12 rounded-lg bg-white object-contain p-1"
            />
          )}
          <p className="text-xs opacity-80">Programa de fidelidad</p>
          <h1 className="text-3xl font-semibold tracking-tight">{business.name}</h1>
          <p className="mt-1 text-sm opacity-90">{programPitch(business.program)} 🎁</p>
        </header>
        <div className="p-5 pt-6">
          <EnrollForm slug={business.slug} businessName={business.name} />
        </div>
      </main>
    </div>
  );
}
