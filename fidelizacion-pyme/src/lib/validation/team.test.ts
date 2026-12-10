import { describe, expect, it } from "vitest";
import { inviteSchema, pinSchema, teamErrorMessage } from "./team";

describe("pinSchema", () => {
  it("acepta 4 dígitos iguales en ambos campos", () => {
    expect(pinSchema.safeParse({ pin: "0427", pin_confirm: "0427" }).success).toBe(true);
  });
  it("rechaza largos distintos de 4 y letras", () => {
    for (const pin of ["123", "12345", "12a4", ""])
      expect(pinSchema.safeParse({ pin, pin_confirm: pin }).success).toBe(false);
  });
  it("rechaza confirmación distinta", () => {
    const r = pinSchema.safeParse({ pin: "1234", pin_confirm: "1235" });
    expect(r.success).toBe(false);
  });
});

describe("inviteSchema", () => {
  it("normaliza el correo", () => {
    expect(inviteSchema.parse({ email: "  Nueva@Correo.CL " }).email).toBe("nueva@correo.cl");
  });
  it("rechaza correos inválidos", () => {
    expect(inviteSchema.safeParse({ email: "nope" }).success).toBe(false);
  });
});

describe("teamErrorMessage", () => {
  it("traduce códigos conocidos", () => {
    expect(teamErrorMessage("ya_es_miembro")).toMatch(/ya es parte/);
    expect(teamErrorMessage("invitacion_pendiente")).toMatch(/pendiente/);
    expect(teamErrorMessage("forbidden")).toMatch(/dueño/);
    expect(teamErrorMessage("limite_equipo")).toMatch(/máximo de personas/);
  });
  it("tiene mensaje genérico", () => {
    expect(teamErrorMessage("boom")).toMatch(/Inténtalo/);
    expect(teamErrorMessage(undefined)).toMatch(/Inténtalo/);
  });
});
