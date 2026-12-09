import { describe, expect, it } from "vitest";
import { kpiTiles, searchTerm, signedDelta, txLabel, type Kpis } from "./dashboard";

const k: Kpis = {
  customers: 40,
  active_30d: 12,
  visits_per_week: 7.5,
  return_rate: 55,
  redeemed_30d: 3,
  near_reward: 4,
  avg_ticket_clp: 5000,
};

describe("kpiTiles", () => {
  it("muestra 5 tarjetas en sellos y agrega el ticket en puntos", () => {
    expect(kpiTiles(k, "stamps")).toHaveLength(5);
    const points = kpiTiles(k, "points");
    expect(points).toHaveLength(6);
    expect(points.at(-1)?.value).toBe("$5.000");
  });
  it("usa guion cuando no hay datos todavía", () => {
    const tiles = kpiTiles({ ...k, return_rate: null, avg_ticket_clp: null }, "points");
    expect(tiles.find((t) => t.key === "return")?.value).toBe("—");
    expect(tiles.find((t) => t.key === "ticket")?.value).toBe("—");
  });
  it("formatea porcentaje y decimales en español", () => {
    const tiles = kpiTiles(k, "stamps");
    expect(tiles.find((t) => t.key === "return")?.value).toBe("55%");
    expect(tiles.find((t) => t.key === "visits")?.value).toBe("7,5");
  });
});

describe("signedDelta / txLabel", () => {
  it("pone signo y unidad en singular o plural", () => {
    expect(signedDelta(1, "stamps")).toBe("+1 sello");
    expect(signedDelta(-5, "stamps")).toBe("−5 sellos");
    expect(signedDelta(120, "points")).toBe("+120 puntos");
  });
  it("traduce los tipos de operación", () => {
    expect(txLabel("void")).toBe("Anulación");
    expect(txLabel("otro")).toBe("otro");
  });
});

describe("searchTerm", () => {
  it("quita comodines y separadores de filtro", () => {
    expect(searchTerm("  ana%,phone.eq.1 (x) ")).toBe("ana phone eq 1 x");
  });
  it("tolera vacío y recorta largo", () => {
    expect(searchTerm(undefined)).toBe("");
    expect(searchTerm("a".repeat(100))).toHaveLength(60);
  });
});
