/** Días de prueba sin costo que recibe todo negocio nuevo (migración H10). */
export const TRIAL_DAYS = 14;

/** Forma de `plan_usage` (migraciones H6 y H10). */
export type PlanUsage = {
  plan: "trial" | "pro" | "plus";
  customers: number;
  max_customers: number;
  members: number;
  max_members: number;
  campaigns_enabled: boolean;
  /** false cuando la prueba venció: el negocio queda en pausa hasta pasar a un plan de pago. */
  active: boolean;
  /** Días que le quedan a la prueba; null si ya tiene un plan de pago. */
  trial_days_left: number | null;
};

export const PLAN_NAMES: Record<PlanUsage["plan"], string> = {
  trial: "Prueba",
  pro: "Pro",
  plus: "Plus",
};

export type PlanNotice = { level: "info" | "warning"; text: string };

/**
 * Avisos del plan en el panel: estado de la prueba y, desde el 80 % del tope de clientes, el upgrade.
 * TODO(decisión): enlace de pago cuando se elija la pasarela; por ahora se pide el cambio al equipo de Soy Fiel.
 */
export function planNotices(u: PlanUsage): PlanNotice[] {
  const out: PlanNotice[] = [];
  const de = u.plan === "trial" ? "de tu prueba" : `del plan ${PLAN_NAMES[u.plan]}`;
  if (!u.active)
    out.push({
      level: "warning",
      text: "Tu prueba gratis terminó y tu negocio está en pausa: no se pueden sumar sellos o puntos, inscribir clientes nuevos ni guardar campañas. Tus clientes todavía pueden canjear lo que ya ganaron. Elige un plan para reactivarlo.",
    });
  else if (u.plan === "trial" && u.trial_days_left !== null)
    out.push({
      level: u.trial_days_left <= 3 ? "warning" : "info",
      text:
        u.trial_days_left <= 1
          ? "Tu prueba gratis termina hoy. Elige un plan para seguir sin pausas."
          : `Te quedan ${u.trial_days_left} días de prueba gratis. Elige un plan antes de que termine para seguir sin pausas.`,
    });
  if (u.customers >= u.max_customers)
    out.push({
      level: "warning",
      text: `Llegaste al límite de ${u.max_customers} clientes ${de}: nadie más puede inscribirse hasta que cambies de plan.`,
    });
  else if (u.customers >= Math.ceil(u.max_customers * 0.8))
    out.push({
      level: "info",
      text: `Llevas ${u.customers} de ${u.max_customers} clientes ${de}. Cambia de plan antes de llegar al tope.`,
    });
  if (u.members >= u.max_members && u.plan !== "plus")
    out.push({
      level: "info",
      text: `Tu plan ${PLAN_NAMES[u.plan]} permite ${u.max_members} ${u.max_members === 1 ? "persona" : "personas"} en el equipo. Cambia de plan para sumar cajeros.`,
    });
  return out;
}

/**
 * Planes de pago para la landing (no hay plan gratis permanente: se parte con la prueba de 14 días).
 * Los topes deben coincidir con `plan_limits` (lo verifica plan.test.ts). La prueba tiene los topes de Pro.
 * TODO(decisión): precio de Plus (39.990 es una propuesta) y pasarela de pago; Pro $24.990 lo definió el dueño.
 */
export const PLAN_CATALOG: {
  plan: Exclude<PlanUsage["plan"], "trial">;
  priceClp: number;
  maxCustomers: number;
  maxMembers: number;
  campaigns: boolean;
}[] = [
  { plan: "pro", priceClp: 24990, maxCustomers: 1000, maxMembers: 5, campaigns: true },
  { plan: "plus", priceClp: 39990, maxCustomers: 5000, maxMembers: 15, campaigns: true },
];
