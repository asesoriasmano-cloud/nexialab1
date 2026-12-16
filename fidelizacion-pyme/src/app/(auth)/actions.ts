"use server";

import { redirect } from "next/navigation";
import { getPublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import {
  emailSchema,
  otpErrorMessage,
  passwordSchema,
  safeNext,
  signInErrorMessage,
  signUpErrorMessage,
} from "@/lib/validation/auth";

export type AuthState = { error?: string; sent?: string } | undefined;

function callbackUrl(next: string) {
  const { NEXT_PUBLIC_SITE_URL } = getPublicEnv();
  return `${NEXT_PUBLIC_SITE_URL}/auth/callback?next=${encodeURIComponent(next)}`;
}

/** Envía el enlace mágico. Funciona igual para ingresar y para registrarse. */
export async function signInWithEmail(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Correo inválido." };

  const next = safeNext(String(formData.get("next") ?? ""));
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data,
    options: { emailRedirectTo: callbackUrl(next), shouldCreateUser: true },
  });
  if (error) return { error: otpErrorMessage(error) };
  return { sent: parsed.data };
}

/** Ingreso directo con correo y contraseña: no envía correos ni depende del navegador. */
export async function signInWithPassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = emailSchema.safeParse(formData.get("email"));
  if (!email.success) return { error: email.error.issues[0]?.message ?? "Correo inválido." };
  const password = String(formData.get("password") ?? "");
  if (!password) return { error: "Ingresa tu contraseña." };

  const next = safeNext(String(formData.get("next") ?? ""));
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: email.data, password });
  if (error) return { error: signInErrorMessage(error) };
  // Convierte en membresías las invitaciones pendientes; si falla, el ingreso sigue igual.
  await supabase.rpc("accept_invitations");
  redirect(next);
}

/** Alta con correo y contraseña. Supabase pide confirmar el correo antes del primer ingreso. */
export async function signUpWithPassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = emailSchema.safeParse(formData.get("email"));
  if (!email.success) return { error: email.error.issues[0]?.message ?? "Correo inválido." };
  const password = passwordSchema.safeParse(String(formData.get("password") ?? ""));
  if (!password.success)
    return { error: password.error.issues[0]?.message ?? "Contraseña inválida." };

  const next = safeNext(String(formData.get("next") ?? ""));
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: email.data,
    password: password.data,
    options: { emailRedirectTo: callbackUrl(next) },
  });
  if (error) return { error: signUpErrorMessage(error) };
  // Con el correo ya registrado, Supabase responde sin error pero sin identidades (y sin enviar nada).
  if (data.user && data.user.identities?.length === 0)
    return { error: signUpErrorMessage({ code: "user_already_exists" }) };
  if (data.session) {
    await supabase.rpc("accept_invitations");
    redirect(next);
  }
  return { sent: email.data };
}

export async function signInWithGoogle(formData: FormData) {
  const next = safeNext(String(formData.get("next") ?? ""));
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callbackUrl(next) },
  });
  if (error || !data.url) redirect("/login?error=google");
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
