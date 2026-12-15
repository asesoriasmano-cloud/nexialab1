import { z } from "zod";

/** Entero opcional desde un <input>: "" -> undefined. */
const optionalInt = (min: number, max: number, msg: string) =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number({ error: msg }).int(msg).min(min, msg).max(max, msg).optional(),
  );
const requiredInt = (min: number, max: number, msg: string) =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? NaN : Number(v)),
    z.number({ error: msg }).int(msg).min(min, msg).max(max, msg),
  );

const base = {
  name: z.string().trim().min(1, "Ponle un nombre a tu programa.").max(60, "Máximo 60 caracteres."),
  cooldown_minutes: requiredInt(0, 1440, "Entre 0 y 1.440 minutos."),
  /** Casilla del formulario: llega como "on" si está marcada y no llega si no. */
  show_amounts: z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean()),
};

/** Reglas de SPEC §3 y §7. Debe coincidir con `programs_config_check` en SQL. */
export const programSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("stamps"),
    ...base,
    stamps_goal: requiredInt(1, 100, "Entre 1 y 100 sellos."),
    min_amount_per_stamp: requiredInt(
      0,
      10_000_000,
      "Ingresa un monto en pesos (0 si no hay mínimo).",
    ),
  }),
  z.object({
    type: z.literal("points"),
    ...base,
    points_per_1000: requiredInt(1, 1000, "Entre 1 y 1.000 puntos."),
    points_expire_months: optionalInt(1, 60, "Entre 1 y 60 meses, o déjalo vacío."),
  }),
]);
export type ProgramInput = z.infer<typeof programSchema>;

export const brandingSchema = z.object({
  business_name: z
    .string()
    .trim()
    .min(1, "Ingresa el nombre del negocio.")
    .max(80, "Máximo 80 caracteres."),
  brand_color: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Elige un color válido."),
  logo_url: z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z
      .string()
      .trim()
      .regex(/^https:\/\/\S+$/, "El logo debe ser un enlace https://.")
      .nullable(),
  ),
});

export const rewardSchema = z.object({
  name: z.string().trim().min(1, "Ponle un nombre al premio.").max(80, "Máximo 80 caracteres."),
  cost: requiredInt(1, 100_000, "El costo debe ser al menos 1."),
});

/** Primer mensaje de error por campo, para mostrar bajo cada input. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0] ?? "_")] ??= issue.message;
  return out;
}

export function programErrorMessage(code: string | undefined, fallback: string): string {
  switch (code) {
    case "tipo_bloqueado":
      return "No puedes cambiar entre sellos y puntos cuando ya hay tarjetas emitidas.";
    default:
      return fallback;
  }
}
