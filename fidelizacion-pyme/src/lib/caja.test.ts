import { describe, expect, it } from "vitest";
import {
  amountRequired,
  cajaErrorMessage,
  formatWait,
  recoveryMessage,
  recoveryUrl,
  successMessage,
  unlockErrorMessage,
  type CajaCard,
} from "./caja";

const card = (over: Partial<CajaCard> = {}): CajaCard => ({
  card_id: "c1",
  customer: "Camila Rojas",
  phone: "+56987654321",
  balance: 6,
  lifetime: 6,
  program: {
    name: "Club",
    type: "stamps",
    stamps_goal: 8,
    min_amount_per_stamp: 0,
    points_per_1000: null,
    cooldown_minutes: 30,
  },
  cooldown_remaining_seconds: 0,
  rewards: [],
  last_transaction: {
    id: "t1",
    kind: "earn",
    delta: 1,
    created_at: "2026-01-01T00:00:00Z",
    voidable: true,
  },
  ...over,
});

describe("formatWait", () => {
  it.each([
    [0, "0 s"],
    [45, "45 s"],
    [60, "1 min"],
    [61, "2 min"],
    [1800, "30 min"],
  ])("%i s -> %s", (s, out) => expect(formatWait(s)).toBe(out));
});

describe("cajaErrorMessage", () => {
  it("cooldown incluye el tiempo restante", () => {
    expect(cajaErrorMessage("cooldown", "1620")).toBe(
      "Ya sumó hace poco. Podrá sumar de nuevo en 27 min.",
    );
  });
  it("cooldown sin detalle usa un texto genérico", () => {
    expect(cajaErrorMessage("cooldown", null)).toMatch(/Inténtalo más tarde/);
  });
  it.each([
    "monto_minimo",
    "monto_invalido",
    "saldo_insuficiente",
    "premio_invalido",
    "programa_inactivo",
    "tarjeta_no_encontrada",
    "motivo_requerido",
    "solo_ultima_operacion",
    "ya_anulada",
    "no_anulable",
    "saldo_insuficiente_para_anular",
    "transaccion_no_encontrada",
    "sesion_caja_invalida",
    "prueba_vencida",
  ])("traduce %s", (code) => {
    const msg = cajaErrorMessage(code);
    expect(msg).not.toMatch(/Algo salió mal/);
    expect(msg).not.toContain("_");
  });
  it("código desconocido: mensaje genérico y no filtra el código interno", () => {
    expect(cajaErrorMessage("ERROR_RARO_42")).toBe("Algo salió mal. Inténtalo de nuevo.");
  });
});

describe("unlockErrorMessage", () => {
  it("cuenta intentos con singular y plural", () => {
    expect(unlockErrorMessage({ error: "pin_incorrecto", attempts_left: 4 })).toBe(
      "PIN incorrecto. Te quedan 4 intentos.",
    );
    expect(unlockErrorMessage({ error: "pin_incorrecto", attempts_left: 1 })).toBe(
      "PIN incorrecto. Te queda 1 intento.",
    );
  });
  it("bloqueo y PIN no configurado", () => {
    expect(unlockErrorMessage({ error: "pin_bloqueado", retry_after_seconds: 900 })).toMatch(
      /15 min/,
    );
    expect(unlockErrorMessage({ error: "pin_no_configurado" })).toMatch(/Equipo/);
  });
});

describe("amountRequired", () => {
  it("puntos siempre; sellos solo con mínimo", () => {
    expect(amountRequired({ type: "points", min_amount_per_stamp: null })).toBe(true);
    expect(amountRequired({ type: "stamps", min_amount_per_stamp: 0 })).toBe(false);
    expect(amountRequired({ type: "stamps", min_amount_per_stamp: 1000 })).toBe(true);
  });
});

describe("successMessage", () => {
  it("sello", () => expect(successMessage(card())).toBe("+1 sello · ahora 6/8 ✔"));
  it("puntos", () => {
    const p = card({
      balance: 12,
      program: { ...card().program, type: "points", stamps_goal: null, points_per_1000: 3 },
      last_transaction: { ...card().last_transaction!, delta: 7 },
    });
    expect(successMessage(p)).toBe("+7 puntos · ahora 12 ✔");
  });
  it("canje y anulación", () => {
    expect(
      successMessage(card({ last_transaction: { ...card().last_transaction!, kind: "redeem" } })),
    ).toMatch(/Premio canjeado/);
    expect(
      successMessage(card({ last_transaction: { ...card().last_transaction!, kind: "void" } })),
    ).toMatch(/anulada/);
  });
});

describe("recuperar la tarjeta", () => {
  it("arma el enlace sin barras duplicadas", () => {
    expect(recoveryUrl("https://soyfiel.cl", "abc123")).toBe("https://soyfiel.cl/t/abc123");
    expect(recoveryUrl("https://soyfiel.cl/", "abc123")).toBe("https://soyfiel.cl/t/abc123");
  });
  it("el mensaje usa el primer nombre, el negocio y el enlace", () => {
    const m = recoveryMessage("Camila Rojas", "Café Peñuelas", "https://x.cl/t/abc");
    expect(m).toContain("Hola Camila,");
    expect(m).toContain("Café Peñuelas");
    expect(m).toContain("https://x.cl/t/abc");
    expect(m).not.toContain("Rojas");
  });
});
