import { formatCLP } from "@/lib/format";

/** Forma de `caja_card_json` (ver migración H4). */
export type CajaCard = {
  card_id: string;
  customer: string;
  phone: string;
  balance: number;
  lifetime: number;
  program: {
    name: string;
    type: "stamps" | "points";
    stamps_goal: number | null;
    min_amount_per_stamp: number | null;
    points_per_1000: number | null;
    cooldown_minutes: number;
  };
  cooldown_remaining_seconds: number;
  rewards: { id: string; name: string; cost: number; affordable: boolean }[];
  last_transaction: {
    id: string;
    kind: "earn" | "redeem" | "void" | "adjust";
    delta: number;
    created_at: string;
    voidable: boolean;
  } | null;
};

export type CajaResult = {
  card?: CajaCard;
  notFound?: boolean;
  /** La sesión de caja expiró: hay que volver a pedir el PIN. */
  locked?: boolean;
  error?: string;
};

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** "28 min", "45 s". Redondea hacia arriba los minutos para no prometer de menos. */
export function formatWait(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} s`;
  return `${Math.ceil(s / 60)} min`;
}

/** Traduce los errores de las RPC de caja (mensaje + detalle) a un texto para el cajero. */
export function cajaErrorMessage(code: string | undefined, details?: string | null): string {
  switch (code) {
    case "cooldown": {
      const secs = Number(details);
      return Number.isFinite(secs) && secs > 0
        ? `Ya sumó hace poco. Podrá sumar de nuevo en ${formatWait(secs)}.`
        : "Ya sumó hace poco. Inténtalo más tarde.";
    }
    case "prueba_vencida":
      return "La prueba gratis de este negocio terminó. Para sumar de nuevo, el dueño debe elegir un plan (canjear sigue funcionando).";
    case "monto_minimo":
      return "El monto está bajo el mínimo para dar un sello.";
    case "monto_invalido":
      return "Ingresa un monto válido en pesos.";
    case "saldo_insuficiente":
      return "Saldo insuficiente para ese premio.";
    case "premio_invalido":
      return "Ese premio ya no está disponible.";
    case "programa_inactivo":
      return "El programa está desactivado.";
    case "tarjeta_no_encontrada":
      return "No encontramos esa tarjeta.";
    case "motivo_requerido":
      return "Escribe el motivo (mínimo 3 letras).";
    case "solo_ultima_operacion":
      return "Solo puedes anular la última operación de este cliente.";
    case "ya_anulada":
      return "Esa operación ya fue anulada.";
    case "no_anulable":
      return "Esa operación no se puede anular.";
    case "saldo_insuficiente_para_anular":
      return "No se puede anular: el cliente ya usó ese saldo.";
    case "transaccion_no_encontrada":
      return "No encontramos esa operación.";
    case "sesion_caja_invalida":
      return "Tu sesión de caja expiró. Ingresa tu PIN de nuevo.";
    default:
      return "Algo salió mal. Inténtalo de nuevo.";
  }
}

/** Resultado de `unlock_caja` -> mensaje para el formulario de PIN. */
export function unlockErrorMessage(r: {
  error?: string;
  attempts_left?: number;
  retry_after_seconds?: number;
}): string {
  switch (r.error) {
    case "pin_incorrecto":
      return r.attempts_left === 1
        ? "PIN incorrecto. Te queda 1 intento."
        : `PIN incorrecto. Te quedan ${r.attempts_left ?? 0} intentos.`;
    case "pin_bloqueado":
      return `Caja bloqueada por intentos fallidos. Prueba de nuevo en ${formatWait(r.retry_after_seconds ?? 900)}.`;
    case "pin_no_configurado":
      return "Aún no tienes un PIN. Defínelo en «Equipo» desde el panel.";
    default:
      return "No pudimos abrir la caja. Inténtalo de nuevo.";
  }
}

/** ¿La compra necesita monto? Puntos siempre; sellos solo si hay mínimo. */
export function amountRequired(
  p: Pick<CajaCard["program"], "type" | "min_amount_per_stamp">,
): boolean {
  return p.type === "points" || (p.min_amount_per_stamp ?? 0) > 0;
}

/** Texto de la acción principal. */
export function earnLabel(p: Pick<CajaCard["program"], "type">): string {
  return p.type === "stamps" ? "+1 sello" : "Sumar puntos";
}

/** Mensaje de éxito tras sumar o canjear, a partir de la última transacción devuelta. */
export function successMessage(after: CajaCard): string {
  const t = after.last_transaction;
  const { program, balance } = after;
  const progress =
    program.type === "stamps" && program.stamps_goal
      ? `${balance}/${program.stamps_goal}`
      : `${balance}`;
  if (!t) return "Listo ✔";
  if (t.kind === "earn")
    return program.type === "stamps"
      ? `+1 sello · ahora ${progress} ✔`
      : `+${t.delta} ${t.delta === 1 ? "punto" : "puntos"} · ahora ${progress} ✔`;
  if (t.kind === "redeem") return `Premio canjeado · saldo ${progress} ✔`;
  if (t.kind === "void") return `Operación anulada · saldo ${progress} ✔`;
  return "Listo ✔";
}

export function minAmountHint(p: CajaCard["program"]): string | undefined {
  return (p.min_amount_per_stamp ?? 0) > 0
    ? `Mínimo ${formatCLP(p.min_amount_per_stamp!)} por sello`
    : undefined;
}

/** Motivos frecuentes al anular. */
export const VOID_REASONS = [
  "Error de digitación",
  "Cliente equivocado",
  "Cliente se arrepintió",
] as const;

/** Respuesta de `card_recovery_link` (ver migración H9). */
export type CardRecovery = { token: string; customer: string; phone: string; business: string };

/** Enlace de la tarjeta del cliente. */
export function recoveryUrl(siteUrl: string, token: string): string {
  return `${siteUrl.replace(/\/+$/, "")}/t/${token}`;
}

/** Mensaje que la caja envía por WhatsApp al celular registrado del cliente. */
export function recoveryMessage(customer: string, business: string, url: string): string {
  const first = customer.trim().split(/\s+/)[0] || "";
  return `Hola ${first}, esta es tu tarjeta de ${business}: ${url}\nÁbrela y guárdala en la pantalla de inicio de tu celular. Es personal: no la compartas.`;
}

/** Resultado de pedir el enlace de recuperación desde la caja. */
export type RecoveryResult = {
  /** Enlace de WhatsApp al celular registrado, con el mensaje listo. */
  whatsapp?: string;
  /** Enlace de la tarjeta, por si no hay WhatsApp. */
  url?: string;
  /** Celular registrado al que se enviará (E.164). */
  phone?: string;
  locked?: boolean;
  error?: string;
};
