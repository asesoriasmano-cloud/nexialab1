/** Forma de `plan_usage` (ver migración H6). */
export type PlanUsage = {
  plan: "free" | "pro" | "plus";
  customers: number;
  max_customers: number;
  members: number;
  max_members: number;
  campaigns_enabled: boolean;
};

export const PLAN_NAMES: Record<PlanUsage["plan"], string> = {
  free: "Gratis",
  pro: "Pro",
  plus: "Plus",
};

export type PlanNotice = { level: "info" | "warning"; text: string };

/**
 * Aviso de upgrade del panel: nada hasta el 80 % del tope, advertencia desde ahí y bloqueo al llegar.
 * TODO(decisión): enlace de pago cuando se elija la pasarela; por ahora se pide el cambio al equipo de PuntoFiel.
 */
export function planNotices(u: PlanUsage): PlanNotice[] {
  const out: PlanNotice[] = [];
  if (u.customers >= u.max_customers)
    out.push({
      level: "warning",
      text: `Llegaste al límite de ${u.max_customers} clientes del plan ${PLAN_NAMES[u.plan]}: nadie más puede inscribirse hasta que cambies de plan.`,
    });
  else if (u.customers >= Math.ceil(u.max_customers * 0.8))
    out.push({
      level: "info",
      text: `Llevas ${u.customers} de ${u.max_customers} clientes del plan ${PLAN_NAMES[u.plan]}. Cambia de plan antes de llegar al tope.`,
    });
  if (u.members >= u.max_members && u.plan !== "plus")
    out.push({
      level: "info",
      text: `Tu plan ${PLAN_NAMES[u.plan]} permite ${u.max_members} ${u.max_members === 1 ? "persona" : "personas"} en el equipo. Cambia de plan para sumar cajeros.`,
    });
  return out;
}

/**
 * Catálogo para la landing. Los topes deben coincidir con `plan_limits` (lo verifica plan.test.ts).
 * TODO(decisión): precios definitivos y pasarela de pago; son los valores de referencia de SPEC §9.
 */
export const PLAN_CATALOG: {
  plan: PlanUsage["plan"];
  priceClp: number;
  maxCustomers: number;
  maxMembers: number;
  campaigns: boolean;
}[] = [
  { plan: "free", priceClp: 0, maxCustomers: 50, maxMembers: 1, campaigns: false },
  { plan: "pro", priceClp: 14990, maxCustomers: 1000, maxMembers: 5, campaigns: true },
  { plan: "plus", priceClp: 29990, maxCustomers: 5000, maxMembers: 15, campaigns: true },
];
