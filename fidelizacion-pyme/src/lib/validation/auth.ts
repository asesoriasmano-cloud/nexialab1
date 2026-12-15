import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Ingresa un correo válido."));

/** Solo rutas internas: evita open-redirect desde `?next=`. */
export function safeNext(next: string | null | undefined, fallback = "/app"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\"))
    return fallback;
  return next;
}

type OtpError = { status?: number; code?: string } | null | undefined;

/** Traduce el error de Supabase al enviar el enlace; el límite de correos es el caso más común. */
export function otpErrorMessage(error: OtpError): string {
  if (error?.status === 429 || error?.code === "over_email_send_rate_limit")
    return "Se enviaron demasiados correos en poco tiempo. Espera unos minutos y pide el enlace de nuevo (si ya te llegó uno, úsalo).";
  return "No pudimos enviar el enlace. Inténtalo de nuevo en un momento.";
}

/** Tipos de enlace de correo que aceptamos en /auth/confirm. */
export const EMAIL_OTP_TYPES = ["email", "magiclink", "signup", "invite", "recovery"] as const;
export type EmailOtpType = (typeof EMAIL_OTP_TYPES)[number];
export function parseEmailOtpType(value: string | null): EmailOtpType | null {
  return (EMAIL_OTP_TYPES as readonly string[]).includes(value ?? "")
    ? (value as EmailOtpType)
    : null;
}
