import { describe, expect, it } from "vitest";
import {
  emailSchema,
  otpErrorMessage,
  parseEmailOtpType,
  passwordSchema,
  safeNext,
  signInErrorMessage,
  signUpErrorMessage,
} from "./auth";
import { businessErrorMessage, createBusinessSchema, slugify } from "./business";

describe("slugify", () => {
  it.each([
    ["Café Peñuelas", "cafe-penuelas"],
    ["  Peluquería   Sol!! ", "peluqueria-sol"],
    ["Ñandú & Hijos", "nandu-hijos"],
  ])("%s -> %s", (input, expected) => expect(slugify(input)).toBe(expected));

  it("recorta a 40 sin dejar guion final", () => {
    const s = slugify("a".repeat(39) + " bbbb");
    expect(s.length).toBeLessThanOrEqual(40);
    expect(s.endsWith("-")).toBe(false);
  });
});

describe("createBusinessSchema", () => {
  it("acepta datos válidos y normaliza", () => {
    const r = createBusinessSchema.parse({ name: "  Café Peñuelas ", slug: "Cafe-Penuelas" });
    expect(r).toEqual({ name: "Café Peñuelas", slug: "cafe-penuelas" });
  });

  it.each([
    [{ name: "", slug: "cafe" }, "nombre"],
    [{ name: "x".repeat(81), slug: "cafe" }, "nombre largo"],
    [{ name: "Café", slug: "ca" }, "slug corto"],
    [{ name: "Café", slug: "mal slug!" }, "slug inválido"],
    [{ name: "Café", slug: "-cafe" }, "guion inicial"],
    [{ name: "Café", slug: "cafe--sol" }, "doble guion"],
  ])("rechaza %j (%s)", (input) => {
    expect(createBusinessSchema.safeParse(input).success).toBe(false);
  });
});

describe("businessErrorMessage", () => {
  it("traduce códigos conocidos y tiene mensaje por defecto", () => {
    expect(businessErrorMessage("slug_en_uso")).toMatch(/ya está en uso/);
    expect(businessErrorMessage("algo_raro")).toMatch(/Inténtalo de nuevo/);
    expect(businessErrorMessage(undefined)).toMatch(/Inténtalo de nuevo/);
  });
});

describe("emailSchema", () => {
  it("normaliza y valida", () => {
    expect(emailSchema.parse("  Camila@Correo.CL ")).toBe("camila@correo.cl");
    expect(emailSchema.safeParse("no-es-correo").success).toBe(false);
  });
});

describe("safeNext", () => {
  it.each([
    ["/app/premios", "/app/premios"],
    [null, "/app"],
    ["https://malo.com", "/app"],
    ["//malo.com", "/app"],
    ["/\\malo.com", "/app"],
    ["app", "/app"],
  ])("%s -> %s", (input, expected) => expect(safeNext(input)).toBe(expected));
});

describe("otpErrorMessage / parseEmailOtpType", () => {
  it("distingue el límite de correos del error genérico", () => {
    expect(otpErrorMessage({ status: 429 })).toMatch(/demasiados correos/);
    expect(otpErrorMessage({ code: "over_email_send_rate_limit" })).toMatch(/demasiados correos/);
    expect(otpErrorMessage({ status: 500 })).toMatch(/No pudimos enviar el enlace/);
    expect(otpErrorMessage(null)).toMatch(/No pudimos enviar el enlace/);
  });
  it("solo acepta tipos de enlace conocidos", () => {
    expect(parseEmailOtpType("email")).toBe("email");
    expect(parseEmailOtpType("signup")).toBe("signup");
    expect(parseEmailOtpType("otra-cosa")).toBeNull();
    expect(parseEmailOtpType(null)).toBeNull();
  });
});

describe("contraseña", () => {
  it("exige entre 8 y 72 caracteres", () => {
    expect(passwordSchema.safeParse("corta").success).toBe(false);
    expect(passwordSchema.safeParse("suficiente1").success).toBe(true);
    expect(passwordSchema.safeParse("x".repeat(73)).success).toBe(false);
  });
  it("traduce los errores de ingreso y alta", () => {
    expect(signInErrorMessage({ code: "invalid_credentials" })).toMatch(/incorrectos/);
    expect(signInErrorMessage({ code: "email_not_confirmed" })).toMatch(/confirma tu correo/);
    expect(signInErrorMessage({ status: 429 })).toMatch(/demasiados correos/);
    expect(signUpErrorMessage({ code: "weak_password" })).toMatch(/muy débil/);
    expect(signUpErrorMessage({ code: "user_already_exists" })).toMatch(/ya tiene cuenta/);
    expect(signUpErrorMessage(null)).toMatch(/No pudimos completar/);
  });
});
