import { describe, expect, it } from "vitest";
import {
  movementAmount,
  movementDate,
  movementDelta,
  movementLabel,
  nextReward,
  progressPercent,
  rewardStatus,
  stampGrid,
  TOKEN_RE,
  unitName,
  type Movement,
} from "./card";

const rewards = [
  { name: "Postre del día", cost: 12 },
  { name: "Café grande gratis", cost: 8 },
  { name: "Desayuno para 2", cost: 20 },
];

describe("stampGrid", () => {
  it("5 de 8: faltan 3", () =>
    expect(stampGrid(5, 8)).toEqual({ goal: 8, filled: 5, missing: 3, complete: false }));
  it("el saldo sobre la meta no desborda la cuadrícula", () =>
    expect(stampGrid(11, 8)).toEqual({ goal: 8, filled: 8, missing: 0, complete: true }));
});

describe("nextReward", () => {
  it("elige el más barato que aún no alcanza", () =>
    expect(nextReward(10, rewards)).toEqual({ name: "Postre del día", cost: 12, missing: 2 }));
  it("null cuando alcanza para todo", () => expect(nextReward(25, rewards)).toBeNull());
  it("sin premios: null", () => expect(nextReward(3, [])).toBeNull());
});

describe("rewardStatus / progressPercent / unitName", () => {
  it("status", () => {
    expect(rewardStatus(8, 8)).toEqual({ ready: true, missing: 0 });
    expect(rewardStatus(5, 8)).toEqual({ ready: false, missing: 3 });
  });
  it("progreso hacia el siguiente premio", () => {
    expect(progressPercent(4, rewards)).toBe(50);
    expect(progressPercent(30, rewards)).toBe(100);
    expect(progressPercent(0, [])).toBe(100);
  });
  it("singular y plural", () => {
    expect(unitName("stamps", 1)).toBe("sello");
    expect(unitName("points", 3)).toBe("puntos");
  });
});

describe("TOKEN_RE", () => {
  it("acepta 24 hex y rechaza el resto", () => {
    expect(TOKEN_RE.test("a1b2c3d4e5f6a1b2c3d4e5f6")).toBe(true);
    expect(TOKEN_RE.test("../etc/passwd")).toBe(false);
    expect(TOKEN_RE.test("A1B2C3D4E5F6A1B2C3D4E5F6")).toBe(false);
  });
});

describe("Mis movimientos", () => {
  const mv = (o: Partial<Movement>): Movement => ({
    kind: "earn",
    delta: 1,
    reward: null,
    created_at: "2026-12-15T18:30:00Z",
    ...o,
  });

  it("texto de cada tipo de operación", () => {
    expect(movementLabel(mv({}), "stamps")).toBe("Sumaste 1 sello");
    expect(movementLabel(mv({ delta: 3 }), "stamps")).toBe("Sumaste 3 sellos");
    expect(movementLabel(mv({ delta: 25 }), "points")).toBe("Sumaste 25 puntos");
    expect(
      movementLabel(mv({ kind: "redeem", delta: -8, reward: "Café grande gratis" }), "stamps"),
    ).toBe("Canjeaste «Café grande gratis»");
    expect(movementLabel(mv({ kind: "redeem", delta: -8 }), "stamps")).toBe("Canjeaste un premio");
    expect(movementLabel(mv({ kind: "void", delta: -1 }), "stamps")).toBe("Corrección");
    expect(movementLabel(mv({ kind: "adjust", delta: 2 }), "stamps")).toBe("Ajuste");
  });

  it("cantidad con signo", () => {
    expect(movementDelta(mv({ delta: 1 }))).toBe("+1");
    expect(movementDelta(mv({ delta: -8 }))).toBe("−8");
    expect(movementDelta(mv({ delta: 0 }))).toBe("0");
  });

  it("el monto solo se muestra si el dueño lo activó (viene en el movimiento)", () => {
    expect(movementAmount(mv({}))).toBeNull();
    expect(movementAmount(mv({ amount_clp: null }))).toBeNull();
    expect(movementAmount(mv({ amount_clp: 25000 }))).toBe("$25.000");
    expect(movementAmount(mv({ kind: "void", delta: -25, amount_clp: 25000 }))).toBe("−$25.000");
  });

  it("la fecha se muestra en hora de Chile, sea cual sea la zona del equipo", () => {
    // 18:30 UTC en diciembre = 15:30 en Chile (UTC-3, horario de verano)
    expect(movementDate("2026-12-15T18:30:00Z")).toMatch(/15 dic\.?,? 15:30/);
  });
});
