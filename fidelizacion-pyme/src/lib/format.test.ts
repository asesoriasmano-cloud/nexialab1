import { describe, expect, it } from "vitest";
import { formatCLP, formatPhoneCL, normalizePhoneCL } from "./format";

describe("formatCLP", () => {
  it("usa separador de miles y sin decimales", () => {
    expect(formatCLP(14990).replace(/\s/g, "")).toBe("$14.990");
    expect(formatCLP(0).replace(/\s/g, "")).toBe("$0");
  });
});

describe("normalizePhoneCL", () => {
  it.each([
    ["+56 9 8765 4321", "+56987654321"],
    ["56987654321", "+56987654321"],
    ["9 8765 4321", "+56987654321"],
    ["8765 4321", "+56987654321"],
  ])("normaliza %s", (input, expected) => {
    expect(normalizePhoneCL(input)).toBe(expected);
  });

  it.each(["", "123", "+1 415 555 0100", "+56 2 2345 6789"])("rechaza %s", (input) => {
    expect(normalizePhoneCL(input)).toBeNull();
  });
});

describe("formatPhoneCL", () => {
  it("formatea E.164 como +56 9 XXXX XXXX", () => {
    expect(formatPhoneCL("+56987654321")).toBe("+56 9 8765 4321");
  });
});
