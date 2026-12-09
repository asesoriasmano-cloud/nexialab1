import { describe, expect, it } from "vitest";
import { nextReward, progressPercent, rewardStatus, stampGrid, TOKEN_RE, unitName } from "./card";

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
