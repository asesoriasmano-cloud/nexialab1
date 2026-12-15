import { describe, expect, it } from "vitest";
import { brandingSchema, fieldErrors, programSchema, rewardSchema } from "./program";

describe("programSchema", () => {
  it("acepta un programa de sellos (valores de formulario como texto)", () => {
    const r = programSchema.parse({
      type: "stamps",
      name: " Club Peñuelas ",
      stamps_goal: "8",
      min_amount_per_stamp: "0",
      cooldown_minutes: "30",
    });
    expect(r).toMatchObject({
      type: "stamps",
      name: "Club Peñuelas",
      stamps_goal: 8,
      cooldown_minutes: 30,
    });
  });

  it("la casilla «mostrar monto al cliente» llega como on y por defecto es falsa", () => {
    const base = {
      type: "stamps",
      name: "A",
      stamps_goal: "8",
      min_amount_per_stamp: "0",
      cooldown_minutes: "30",
    };
    expect(programSchema.parse(base).show_amounts).toBe(false);
    expect(programSchema.parse({ ...base, show_amounts: "on" }).show_amounts).toBe(true);
  });

  it("acepta puntos con expiración opcional vacía", () => {
    const r = programSchema.parse({
      type: "points",
      name: "Puntos",
      points_per_1000: "1",
      points_expire_months: "",
      cooldown_minutes: "0",
    });
    expect(r.type === "points" && r.points_expire_months).toBeUndefined();
  });

  it.each([
    [
      {
        type: "stamps",
        name: "A",
        stamps_goal: "",
        min_amount_per_stamp: "0",
        cooldown_minutes: "30",
      },
      "stamps_goal",
    ],
    [
      {
        type: "stamps",
        name: "A",
        stamps_goal: "0",
        min_amount_per_stamp: "0",
        cooldown_minutes: "30",
      },
      "stamps_goal",
    ],
    [
      {
        type: "stamps",
        name: "A",
        stamps_goal: "8",
        min_amount_per_stamp: "-1",
        cooldown_minutes: "30",
      },
      "min_amount_per_stamp",
    ],
    [
      {
        type: "stamps",
        name: "A",
        stamps_goal: "8",
        min_amount_per_stamp: "0",
        cooldown_minutes: "9999",
      },
      "cooldown_minutes",
    ],
    [
      {
        type: "stamps",
        name: "  ",
        stamps_goal: "8",
        min_amount_per_stamp: "0",
        cooldown_minutes: "30",
      },
      "name",
    ],
    [
      { type: "points", name: "A", points_per_1000: "0", cooldown_minutes: "30" },
      "points_per_1000",
    ],
    [
      {
        type: "points",
        name: "A",
        points_per_1000: "1",
        points_expire_months: "100",
        cooldown_minutes: "30",
      },
      "points_expire_months",
    ],
    [
      {
        type: "stamps",
        name: "A",
        stamps_goal: "1.5",
        min_amount_per_stamp: "0",
        cooldown_minutes: "30",
      },
      "stamps_goal",
    ],
  ])("rechaza %j", (input, field) => {
    const r = programSchema.safeParse(input);
    expect(r.success).toBe(false);
    if (!r.success) expect(Object.keys(fieldErrors(r.error))).toContain(field);
  });
});

describe("brandingSchema", () => {
  it("acepta color hex y logo https; el logo vacío es null", () => {
    expect(
      brandingSchema.parse({ business_name: "Café", brand_color: "#0F766E", logo_url: "" })
        .logo_url,
    ).toBeNull();
    expect(
      brandingSchema.parse({
        business_name: "Café",
        brand_color: "#0f766e",
        logo_url: "https://x.cl/l.png",
      }).logo_url,
    ).toBe("https://x.cl/l.png");
  });
  it.each([
    [{ business_name: "Café", brand_color: "rojo", logo_url: "" }],
    [{ business_name: "Café", brand_color: "#0F766E", logo_url: "javascript:alert(1)" }],
    [{ business_name: "Café", brand_color: "#0F766E", logo_url: "http://inseguro.cl/l.png" }],
    [{ business_name: "", brand_color: "#0F766E", logo_url: "" }],
  ])("rechaza %j", (input) => expect(brandingSchema.safeParse(input).success).toBe(false));
});

describe("rewardSchema", () => {
  it("valida nombre y costo", () => {
    expect(rewardSchema.parse({ name: " Café grande ", cost: "8" })).toEqual({
      name: "Café grande",
      cost: 8,
    });
    expect(rewardSchema.safeParse({ name: "", cost: "8" }).success).toBe(false);
    expect(rewardSchema.safeParse({ name: "Postre", cost: "0" }).success).toBe(false);
    expect(rewardSchema.safeParse({ name: "Postre", cost: "" }).success).toBe(false);
  });
});
