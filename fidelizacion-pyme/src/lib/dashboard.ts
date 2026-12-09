import { formatCLP } from "@/lib/format";

/** Forma de `dashboard_kpis` (ver migración H5). */
export type Kpis = {
  customers: number;
  active_30d: number;
  visits_per_week: number;
  return_rate: number | null;
  redeemed_30d: number;
  near_reward: number;
  avg_ticket_clp: number | null;
};

export type KpiTile = { key: string; label: string; value: string; hint: string };

const nf = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 1 });

/** Tarjetas del dashboard (SPEC §11). El ticket promedio solo aplica al modo puntos. */
export function kpiTiles(k: Kpis, programType: "stamps" | "points"): KpiTile[] {
  const tiles: KpiTile[] = [
    {
      key: "active",
      label: "Clientes activos",
      value: nf.format(k.active_30d),
      hint: `de ${nf.format(k.customers)} inscritos, últimos 30 días`,
    },
    {
      key: "visits",
      label: "Visitas por semana",
      value: nf.format(k.visits_per_week),
      hint: "promedio de las últimas 4 semanas",
    },
    {
      key: "return",
      label: "Tasa de retorno",
      value: k.return_rate === null ? "—" : `${k.return_rate}%`,
      hint: "clientes que han vuelto al menos una vez",
    },
    {
      key: "redeemed",
      label: "Premios canjeados",
      value: nf.format(k.redeemed_30d),
      hint: "últimos 30 días",
    },
    {
      key: "near",
      label: "Cerca del premio",
      value: nf.format(k.near_reward),
      hint: "les falta poco: buen momento para avisarles",
    },
  ];
  if (programType === "points")
    tiles.push({
      key: "ticket",
      label: "Ticket promedio",
      value: k.avg_ticket_clp === null ? "—" : formatCLP(k.avg_ticket_clp),
      hint: "por compra con puntos, últimos 30 días",
    });
  return tiles;
}

const TX_LABELS: Record<string, string> = {
  earn: "Suma",
  redeem: "Canje",
  void: "Anulación",
  adjust: "Ajuste",
};
export const txLabel = (kind: string) => TX_LABELS[kind] ?? kind;

/** "+1", "−5" (con signo menos tipográfico) y la unidad del programa. */
export function signedDelta(delta: number, programType: "stamps" | "points"): string {
  const n = Math.abs(delta);
  const unit =
    programType === "stamps" ? (n === 1 ? "sello" : "sellos") : n === 1 ? "punto" : "puntos";
  return `${delta < 0 ? "−" : "+"}${n} ${unit}`;
}

/**
 * Texto de búsqueda seguro para el filtro `or(... ilike ...)` de PostgREST: quita comodines
 * y los separadores que cambiarían la forma del filtro.
 */
export function searchTerm(raw: string | undefined): string {
  return (raw ?? "")
    .replace(/[%_*,()\\.]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}
