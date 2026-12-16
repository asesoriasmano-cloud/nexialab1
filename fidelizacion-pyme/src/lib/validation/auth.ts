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

export const passwordSchema = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres.")
  .max(72, "La contraseña puede tener hasta 72 caracteres.");

type PasswordError = { status?: number; code?: string } | null | undefined;

/** Mensaje en español para un fallo al ingresar con correo y contraseña. */
export function signInErrorMessage(error: PasswordError): string {
  if (error?.code === "email_not_confirmed")
    return "Primero confirma tu correo con el enlace que te enviamos.";
  if (error?.status === 429) return otpErrorMessage(error);
  return "Correo o contraseña incorrectos. Si antes entrabas con enlace, aún no tienes contraseña: pide un enlace y créala en «Cuenta».";
}

/** Mensaje en español para un fallo al crear la cuenta o cambiar la contraseña. */
export function signUpErrorMessage(error: PasswordError): string {
  if (error?.code === "weak_password")
    return "Esa contraseña es muy débil. Usa al menos 8 caracteres y mezcla letras y números.";
  if (error?.code === "user_already_exists")
    return "Ese correo ya tiene cuenta. Ingresa con tu contraseña o pide un enlace.";
  if (error?.status === 429) return otpErrorMessage(error);
  return "No pudimos completar el registro. Inténtalo de nuevo en un momento.";
}
