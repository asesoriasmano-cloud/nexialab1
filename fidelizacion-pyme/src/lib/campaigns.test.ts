import { describe, expect, it } from "vitest";
import {
  campaignSchema,
  isSegment,
  renderMessage,
  SEGMENT_INFO,
  SEGMENTS,
  waLink,
} from "./campaigns";

describe("renderMessage", () => {
  it("usa solo el primer nombre y el nombre del negocio", () => {
    expect(
      renderMessage("Hola {nombre} de {negocio}", "  Camila Andrea Rojas ", "Café Peñuelas"),
    ).toBe("Hola Camila de Café Peñuelas");
  });
  it("reemplaza todas las apariciones", () => {
    expect(renderMessage("{nombre}, {nombre}!", "Ana", "X")).toBe("Ana, Ana!");
  });
  it("todas las plantillas por defecto se renderizan sin llaves sueltas", () => {
    for (const s of SEGMENTS)
      expect(renderMessage(SEGMENT_INFO[s].message, "Ana Pérez", "Mi Local")).not.toMatch(/[{}]/);
  });
});

describe("waLink", () => {
  it("arma el enlace sin el + y con el texto codificado", () => {
    expect(waLink("+56987654321", "Hola Ana & Beto ñ")).toBe(
      "https://wa.me/56987654321?text=Hola%20Ana%20%26%20Beto%20%C3%B1",
    );
  });
  it("rechaza teléfonos que no son celular chileno E.164", () => {
    for (const p of ["987654321", "+5622345678", "+56 9 8765 4321", "", "+569876543210"])
      expect(waLink(p, "x")).toBeNull();
  });
});

describe("campaignSchema / isSegment", () => {
  it("acepta una campaña válida", () => {
    expect(
      campaignSchema.safeParse({ name: "Reactivación", segment: "all", message: "Hola {nombre}" })
        .success,
    ).toBe(true);
  });
  it("rechaza segmento desconocido, nombre vacío y mensaje largo", () => {
    expect(
      campaignSchema.safeParse({ name: "x", segment: "otro", message: "Hola hola" }).success,
    ).toBe(false);
    expect(
      campaignSchema.safeParse({ name: " ", segment: "all", message: "Hola hola" }).success,
    ).toBe(false);
    expect(
      campaignSchema.safeParse({ name: "x", segment: "all", message: "a".repeat(501) }).success,
    ).toBe(false);
  });
  it("isSegment distingue valores", () => {
    expect(isSegment("near_reward")).toBe(true);
    expect(isSegment("nope")).toBe(false);
    expect(isSegment(undefined)).toBe(false);
  });
});
