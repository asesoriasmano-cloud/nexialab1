import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { CajaConsole } from "@/components/caja-console";
import { PinForm } from "@/components/pin-form";
import { getPublicEnv } from "@/lib/env";
import { UUID_RE } from "@/lib/caja";
import { cajaCookie } from "@/lib/caja-session";
import { getCurrentBusiness, requireUser } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Caja — PuntoFiel", robots: { index: false } };

export default async function CajaPage() {
  await requireUser();
  const business = await getCurrentBusiness();
  if (!business) redirect("/app/nuevo");

  // ¿Hay una sesión de caja vigente? Una consulta vacía la valida sin tocar datos.
  const session = (await cookies()).get(cajaCookie(business.id))?.value;
  let unlocked = false;
  if (session && UUID_RE.test(session)) {
    const supabase = await createClient();
    const { error } = await supabase.rpc("find_card", {
      p_session: session,
      p_business: business.id,
      p_query: "",
    });
    unlocked = !error;
  }
  if (!unlocked) return <PinForm businessName={business.name} />;

  const signupUrl = `${getPublicEnv().NEXT_PUBLIC_SITE_URL}/u/${business.slug}`;
  const signupQrSvg = await QRCode.toString(signupUrl, { type: "svg", margin: 1, width: 200 });
  return (
    <CajaConsole businessName={business.name} signupUrl={signupUrl} signupQrSvg={signupQrSvg} />
  );
}
