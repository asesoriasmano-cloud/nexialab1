import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PLAN_CATALOG, planNotices, type PlanUsage } from "./plan";

const base: PlanUsage = {
  plan: "free",
  customers: 10,
  max_customers: 50,
  members: 1,
  max_members: 1,
  campaigns_enabled: false,
};

describe("planNotices", () => {
  it("no avisa de clientes lejos del tope (el equipo lleno en gratis sí avisa)", () => {
    const n = planNotices(base);
    expect(n).toHaveLength(1);
    expect(n[0].text).toMatch(/1 persona en el equipo/);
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
    };
    expect(planNotices(u)).toEqual([]);
  });
  it("usa plural para el equipo de Pro", () => {
    const u: PlanUsage = {
      plan: "pro",
      customers: 1,
      max_customers: 1000,
      members: 5,
      max_members: 5,
      campaigns_enabled: true,
    };
    expect(planNotices(u)[0].text).toMatch(/5 personas/);
  });
});

describe("PLAN_CATALOG", () => {
  it("coincide con los topes sembrados en la migración de planes", () => {
    const sql = readFileSync(
      join(process.cwd(), "supabase/migrations/20260108000000_h6_planes.sql"),
      "utf8",
    );
    const rows = [...sql.matchAll(/\('(free|pro|plus)',\s*(\d+),\s*(\d+),\s*(true|false)\)/g)];
    expect(rows).toHaveLength(PLAN_CATALOG.length);
    for (const [, plan, customers, members, campaigns] of rows) {
      const p = PLAN_CATALOG.find((c) => c.plan === plan)!;
      expect(p.maxCustomers).toBe(Number(customers));
      expect(p.maxMembers).toBe(Number(members));
      expect(p.campaigns).toBe(campaigns === "true");
    }
  });
});
