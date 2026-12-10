import { z } from "zod";
import { emailSchema } from "@/lib/validation/auth";

/** Debe coincidir con `set_pin` en SQL: exactamente 4 dígitos. */
export const pinSchema = z
  .object({
    pin: z.string().regex(/^[0-9]{4}$/, "El PIN son 4 números."),
    pin_confirm: z.string(),
  })
  .refine((v) => v.pin === v.pin_confirm, {
    path: ["pin_confirm"],
    message: "Los dos PIN deben ser iguales.",
  });

export const inviteSchema = z.object({ email: emailSchema });

/** Traduce los códigos que lanzan `invite_staff` / `set_pin`. */
export function teamErrorMessage(message: string | undefined): string {
  const m = message ?? "";
  if (m.includes("correo_invalido")) return "Ese correo no parece válido.";
  if (m.includes("ya_es_miembro")) return "Esa persona ya es parte del equipo.";
  if (m.includes("invitacion_pendiente")) return "Ya hay una invitación pendiente para ese correo.";
  if (m.includes("limite_equipo"))
    return "Tu plan ya llegó al máximo de personas en el equipo. Cambia de plan para invitar a más.";
  if (m.includes("pin_invalido")) return "El PIN son 4 números.";
  if (m.includes("forbidden")) return "Solo el dueño puede hacer esto.";
  return "No pudimos completar la acción. Inténtalo de nuevo.";
}
