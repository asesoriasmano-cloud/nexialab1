/** Moneda CLP sin decimales: 14990 -> "$14.990". */
export function formatCLP(amount: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Normaliza un celular chileno a E.164 (+569XXXXXXXX), el formato que guarda
 * `customers.phone`. Devuelve null si no es un celular válido.
 */
export function normalizePhoneCL(input: string): string | null {
  const digits = input.replace(/[^\d]/g, "");
  let national: string;
  if (digits.length === 11 && digits.startsWith("569")) national = digits.slice(2);
  else if (digits.length === 9 && digits.startsWith("9")) national = digits;
  else if (digits.length === 8) national = `9${digits}`;
  else return null;
  return `+56${national}`;
}

/** Muestra un E.164 chileno como "+56 9 1234 5678". */
export function formatPhoneCL(e164: string): string {
  const m = /^\+56(9)(\d{4})(\d{4})$/.exec(e164);
  return m ? `+56 ${m[1]} ${m[2]} ${m[3]}` : e164;
}
