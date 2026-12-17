import { describe, expect, it } from "vitest";
import { enrollErrorMessage, enrollSchema } from "./customer";

const ok = {
  name: " Camila Rojas ",
  phone: "+56 9 8765 4321",
  birthday: "1990-05-17",
  consent: "on",
};

describe("enrollSchema", () => {
  it("normaliza nombre y celular a E.164", () => {
    expect(enrollSchema.parse(ok)).toEqual({
      name: "Camila Rojas",
      phone: "+56987654321",
      birthday: "1990-05-17",
      consent: "on",
    });
  });
  it("el cumpleaños es opcional", () => {
    expect(enrollSchema.parse({ ...ok, birthday: "" }).birthday).toBeUndefined();
  });
  it("sin consentimiento no pasa (casilla desmarcada no envía el campo)", () => {
    const { consent: _omit, ...sin } = ok;
    void _omit;
    const r = enrollSchema.safeParse(sin);
    expect(r.success).toBe(false);
  });
  it.each([
    [{ ...ok, phone: "12345" }, "phone"],
    [{ ...ok, name: "  " }, "name"],
    [{ ...ok, birthday: "2999-01-01" }, "birthday"],
    [{ ...ok, birthday: "17/05/1990" }, "birthday"],
  ])("rechaza %j", (input, field) => {
    const r = enrollSchema.safeParse(input);
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues.map((i) => i.path[0])).toContain(field);
  });
});

describe("enrollErrorMessage", () => {
  it("mensajes en español y respaldo genérico", () => {
    expect(enrollErrorMessage("telefono_registrado")).toMatch(/ya está inscrito/);
    expect(enrollErrorMessage("limite_clientes")).toMatch(/no puede recibir más inscripciones/);
    expect(enrollErrorMessage("limite_clientes")).not.toMatch(/plan/i);
    // Prueba vencida: el cliente final no debe enterarse de planes ni de pagos del negocio.
    expect(enrollErrorMessage("prueba_vencida")).toMatch(/no puede recibir más inscripciones/);
    expect(enrollErrorMessage("prueba_vencida")).not.toMatch(/plan|prueba|pago/i);
    expect(enrollErrorMessage("otra_cosa")).toMatch(/Inténtalo de nuevo/);
  });
});
