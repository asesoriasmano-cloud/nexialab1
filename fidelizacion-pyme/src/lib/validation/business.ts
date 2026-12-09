import { z } from "zod";

/** Debe coincidir con las reglas de `create_business` en SQL. */
export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** "Café Peñuelas" -> "cafe-penuelas" */
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
}

export const createBusinessSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Ingresa el nombre de tu negocio.")
    .max(80, "El nombre puede tener hasta 80 caracteres."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "El enlace debe tener al menos 3 caracteres.")
    .max(40, "El enlace puede tener hasta 40 caracteres.")
    .regex(SLUG_RE, "Usa solo letras minúsculas, números y guiones."),
});

/** Traduce los errores de la RPC `create_business` a mensajes para el dueño. */
export function businessErrorMessage(code: string | undefined): string {
  switch (code) {
    case "slug_en_uso":
      return "Ese enlace ya está en uso. Prueba con otro.";
    case "slug_invalido":
      return "El enlace solo puede tener letras minúsculas, números y guiones.";
    case "nombre_invalido":
      return "Revisa el nombre de tu negocio.";
    case "no_autenticado":
      return "Tu sesión expiró. Ingresa de nuevo.";
    default:
      return "No pudimos crear tu negocio. Inténtalo de nuevo.";
  }
}
