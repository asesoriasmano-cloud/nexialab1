import { NextResponse, type NextRequest } from "next/server";
import { getPublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/validation/auth";

// Recibe el código del enlace mágico / Google y lo cambia por una sesión.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));
  const base = getPublicEnv().NEXT_PUBLIC_SITE_URL;

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Convierte en membresías las invitaciones pendientes de este correo. Si falla, el ingreso sigue igual.
      await supabase.rpc("accept_invitations");
      return NextResponse.redirect(new URL(next, base));
    }
  }
  return NextResponse.redirect(new URL("/login?error=enlace", base));
}
