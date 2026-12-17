import { z } from "zod";
import { normalizePhoneCL } from "@/lib/format";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export const enrollSchema = z.object({
  name: z.string().trim().min(1, "Ingresa tu nombre.").max(80, "Máximo 80 caracteres."),
  phone: z.string().transform((v, ctx) => {
    const e164 = normalizePhoneCL(v);
    if (!e164)
      ctx.addIssue({
        code: "custom",
        message: "Ingresa un celular chileno válido (+56 9 XXXX XXXX).",
      });
    return e164 ?? "";
  }),
  birthday: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida.")
      .refine((d) => d >= "1900-01-01" && d <= today(), "Fecha inválida.")
      .optional(),
  ),
  consent: z.literal("on", { error: "Debes aceptar para poder inscribirte." }),
});

/** Traduce los errores de `enroll_customer` a mensajes para el cliente final. */
export function enrollErrorMessage(code: string | undefined): string {
  switch (code) {
    case "telefono_registrado":
      return "Ese celular ya está inscrito. Pídele a quien te atiende que te ayude a recuperar tu tarjeta.";
    case "limite_clientes":
      // No se menciona el plan: el cliente final no tiene nada que hacer con esa información.
      return "Este negocio no puede recibir más inscripciones por ahora. Avísale a quien te atiende.";
    case "prueba_vencida":
      // Tampoco se explica el motivo: es un asunto del negocio, no del cliente.
      return "Este negocio no puede recibir más inscripciones por ahora. Avísale a quien te atiende.";
    case "negocio_no_disponible":
      return "Este programa no está disponible por ahora.";
    case "consentimiento_requerido":
      return "Debes aceptar para poder inscribirte.";
    case "telefono_invalido":
      return "Ingresa un celular chileno válido (+56 9 XXXX XXXX).";
    case "nombre_invalido":
      return "Revisa tu nombre.";
    case "cumpleanos_invalido":
      return "Revisa tu fecha de cumpleaños.";
    default:
      return "No pudimos crear tu tarjeta. Inténtalo de nuevo.";
  }
}
