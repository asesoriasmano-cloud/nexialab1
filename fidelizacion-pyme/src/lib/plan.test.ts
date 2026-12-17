import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PLAN_CATALOG, planNotices, type PlanUsage } from "./plan";

const base: PlanUsage = {
  plan: "pro",
  customers: 10,
  max_customers: 50,
  members: 1,
  max_members: 5,
  campaigns_enabled: true,
  active: true,
  trial_days_left: null,
};
const trial: PlanUsage = { ...base, plan: "trial", max_customers: 1000, trial_days_left: 14 };

describe("planNotices", () => {
  it("no avisa nada si hay holgura en clientes y equipo", () => {
    expect(planNotices(base)).toEqual([]);
  });
  it("avisa del equipo lleno, en singular o plural", () => {
    const uno = planNotices({ ...base, members: 1, max_members: 1 });
    expect(uno[0].text).toMatch(/1 persona en el equipo/);
    expect(planNotices({ ...base, members: 5, max_members: 5 })[0].text).toMatch(/5 personas/);
  });
  it("avisa desde el 80 % y advierte al llegar al tope", () => {
    expect(
      planNotices({ ...base, customers: 39 }).some((n) => /clientes del plan/.test(n.text)),
    ).toBe(false);
    const near = planNotices({ ...base, customers: 40 });
    expect(near[0]).toMatchObject({ level: "info" });
    expect(near[0].text).toMatch(/40 de 50/);
    const full = planNotices({ ...base, customers: 50 });
    expect(full[0]).toMatchObject({ level: "warning" });
    expect(full[0].text).toMatch(/límite de 50 clientes/);
  });
  it("en Plus no avisa del equipo lleno", () => {
    const u: PlanUsage = {
      plan: "plus",
      customers: 1,
      max_customers: 5000,
      members: 15,
      max_members: 15,
      campaigns_enabled: true,
      active: true,
      trial_days_left: null,
    };
    expect(planNotices(u)).toEqual([]);
  });
  it("en la prueba cuenta los días que quedan y avisa con urgencia al final", () => {
    const early = planNotices(trial);
    expect(early[0]).toMatchObject({ level: "info" });
    expect(early[0].text).toMatch(/Te quedan 14 días de prueba gratis/);
    expect(planNotices({ ...trial, trial_days_left: 3 })[0]).toMatchObject({ level: "warning" });
    expect(planNotices({ ...trial, trial_days_left: 1 })[0].text).toMatch(/termina hoy/);
  });
  it("con la prueba vencida explica la pausa y que se puede canjear", () => {
    const n = planNotices({ ...trial, active: false, trial_days_left: 0 });
    expect(n[0]).toMatchObject({ level: "warning" });
    expect(n[0].text).toMatch(/en pausa/);
    expect(n[0].text).toMatch(/canjear/);
  });
  it("no habla de la prueba cuando ya hay un plan de pago", () => {
    expect(planNotices({ ...base, customers: 40 }).some((n) => /prueba/.test(n.text))).toBe(false);
  });
});

describe("PLAN_CATALOG", () => {
  const read = (f: string) => readFileSync(join(process.cwd(), "supabase/migrations", f), "utf8");
  const ROW = /\('(trial|pro|plus)',\s*(\d+),\s*(\d+),\s*(true|false)\)/g;

  it("coincide con los topes sembrados en las migraciones de planes", () => {
    const rows = [...read("20260108000000_h6_planes.sql").matchAll(ROW)].filter(
      (r) => r[1] !== "trial",
    );
    expect(rows).toHaveLength(PLAN_CATALOG.length);
    for (const [, plan, customers, members, campaigns] of rows) {
      const p = PLAN_CATALOG.find((c) => c.plan === plan)!;
      expect(p.maxCustomers).toBe(Number(customers));
      expect(p.maxMembers).toBe(Number(members));
      expect(p.campaigns).toBe(campaigns === "true");
    }
  });
  it("la prueba tiene los topes del plan de entrada y no hay plan gratis", () => {
    const [, , customers, members, campaigns] = [
      ...read("20260112000000_h10_prueba_14_dias.sql").matchAll(ROW),
    ].find((r) => r[1] === "trial")!;
    const entry = PLAN_CATALOG[0];
    expect(entry.priceClp).toBe(24990);
    expect([Number(customers), Number(members), campaigns === "true"]).toEqual([
      entry.maxCustomers,
      entry.maxMembers,
      entry.campaigns,
    ]);
    expect(PLAN_CATALOG.every((p) => p.priceClp > 0)).toBe(true);
  });
  it("cada plan siguiente cuesta más y trae más clientes", () => {
    for (let i = 1; i < PLAN_CATALOG.length; i++) {
      expect(PLAN_CATALOG[i].priceClp).toBeGreaterThan(PLAN_CATALOG[i - 1].priceClp);
      expect(PLAN_CATALOG[i].maxCustomers).toBeGreaterThan(PLAN_CATALOG[i - 1].maxCustomers);
    }
  });
});
