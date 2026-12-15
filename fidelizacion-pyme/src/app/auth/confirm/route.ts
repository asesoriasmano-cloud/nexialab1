import { NextResponse, type NextRequest } from "next/server";
import { getPublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { parseEmailOtpType, safeNext } from "@/lib/validation/auth";

// Confirma el enlace de correo con `token_hash`. A diferencia de /auth/callback (PKCE), no depende
// del navegador que pidió el enlace: sirve aunque se abra desde otro celular o desde la app del correo.
// Requiere que la plantilla de correo de Supabase apunte aquí (ver docs/DEPLOY.md).
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = parseEmailOtpType(searchParams.get("type"));
  const next = safeNext(searchParams.get("next"));
  const base = getPublicEnv().NEXT_PUBLIC_SITE_URL;

  if (tokenHash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) {
      await supabase.rpc("accept_invitations");
      return NextResponse.redirect(new URL(next, base));
    }
  }
  return NextResponse.redirect(new URL("/login?error=enlace", base));
}
