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
