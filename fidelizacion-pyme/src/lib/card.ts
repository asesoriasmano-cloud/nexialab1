import { formatCLP } from "@/lib/format";

/** Forma de `get_card(token)` (ver migración H3). */
export type CardData = {
  business: { name: string; slug: string; color: string; logo_url: string | null };
  customer: string;
  balance: number;
  lifetime: number;
  program: {
    name: string;
    type: "stamps" | "points";
    stamps_goal: number | null;
    min_amount_per_stamp: number | null;
    points_per_1000: number | null;
  };
  rewards: { id: string; name: string; cost: number }[];
  /** Últimas operaciones, la más reciente primero (migración H7). Opcional por si la app se despliega antes que la migración. */
  movements?: Movement[];
};

/** Lo único que el cliente ve de cada operación: sin monto de la compra ni quién la registró. */
export type Movement = {
  kind: "earn" | "redeem" | "void" | "adjust";
  delta: number;
  reward: string | null;
  /** Solo viene si el dueño activó «mostrar monto» en el programa; en una corrección es el de la suma anulada. */
  amount_clp?: number | null;
  created_at: string;
};

export const TOKEN_RE = /^[0-9a-f]{24}$/;

export function unitName(type: "stamps" | "points", n: number): string {
  if (type === "stamps") return n === 1 ? "sello" : "sellos";
  return n === 1 ? "punto" : "puntos";
}

/** Sellos de la cuadrícula: llenos hasta la meta del programa (el saldo puede superarla). */
export function stampGrid(balance: number, goal: number) {
  const filled = Math.min(Math.max(balance, 0), goal);
  return { goal, filled, missing: Math.max(goal - balance, 0), complete: balance >= goal };
}

/** Primer premio (el más barato) que aún no alcanza con el saldo actual; null si alcanza para todos. */
export function nextReward(balance: number, rewards: { name: string; cost: number }[]) {
  const sorted = [...rewards].sort((a, b) => a.cost - b.cost);
  const next = sorted.find((r) => r.cost > balance);
  return next ? { ...next, missing: next.cost - balance } : null;
}

export function rewardStatus(balance: number, cost: number): { ready: boolean; missing: number } {
  return { ready: balance >= cost, missing: Math.max(cost - balance, 0) };
}

/** Porcentaje (0-100) hacia el siguiente premio, o 100 si ya alcanza para todos. */
export function progressPercent(balance: number, rewards: { cost: number }[]): number {
  const next = rewards
    .map((r) => r.cost)
    .sort((a, b) => a - b)
    .find((c) => c > balance);
  if (next === undefined) return 100;
  return Math.max(0, Math.min(100, Math.round((balance / next) * 100)));
}

/** Texto de una operación para «Mis movimientos». */
export function movementLabel(m: Movement, type: "stamps" | "points"): string {
  const n = Math.abs(m.delta);
  const qty = `${n} ${unitName(type, n)}`;
  switch (m.kind) {
    case "earn":
      return `Sumaste ${qty}`;
    case "redeem":
      return m.reward ? `Canjeaste «${m.reward}»` : "Canjeaste un premio";
    case "void":
      return "Corrección";
    default:
      return "Ajuste";
  }
}

/** Cantidad con signo para mostrar al lado: «+1», «−8». */
export function movementDelta(m: Movement): string {
  if (m.delta === 0) return "0";
  return `${m.delta > 0 ? "+" : "−"}${Math.abs(m.delta)}`;
}

/** Fecha corta en hora de Chile, igual en servidor y navegador (evita diferencias de hidratación). */
export function movementDate(iso: string): string {
  return new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

/** Monto de la compra para mostrar junto al movimiento («$25.000»), o null si el dueño no lo muestra. */
export function movementAmount(m: Movement): string | null {
  if (m.amount_clp == null) return null;
  const text = formatCLP(m.amount_clp);
  return m.kind === "void" ? `−${text}` : text;
}
