// Cuenta RUT válidos en el texto visible. Solo devuelve un número: nunca los guarda.
export const MIN_RUTS = 3; // uno o dos suelen ser de la propia empresa

const valido = (cuerpo, dv) => {
  let suma = 0, mult = 2;
  for (const c of [...cuerpo].reverse()) { suma += +c * mult; mult = mult === 7 ? 2 : mult + 1; }
  const r = 11 - (suma % 11);
  return dv.toUpperCase() === (r === 11 ? '0' : r === 10 ? 'K' : String(r));
};

export function contarRuts(html) {
  const texto = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ');
  const vistos = new Set();
  for (const [, cuerpo, dv] of texto.matchAll(/(?<![\w.-])(\d{1,2}\.?\d{3}\.?\d{3})\s?-\s?([\dkK])(?![\w-])/g)) {
    const limpio = cuerpo.replace(/\./g, '');
    if (valido(limpio, dv)) vistos.add(limpio);
  }
  return vistos.size;
}
