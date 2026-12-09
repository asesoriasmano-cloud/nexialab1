import { expect, test } from "@playwright/test";
import { MOCK, signInAsOwner } from "./helpers";

test.describe.configure({ mode: "serial" });

test.beforeEach(async ({ context, request }) => {
  await request.post(`${MOCK}/__mock/reset-team`);
  await signInAsOwner(context);
});

test("la dueña define su PIN de caja", async ({ page }) => {
  await page.goto("/app/equipo");
  await expect(page.getByText("Aún no defines tu PIN")).toBeVisible();
  await page.getByLabel("PIN (4 números)").fill("1234");
  await page.getByLabel("Repite el PIN").fill("1234");
  await page.getByRole("button", { name: "Guardar PIN" }).click();
  await expect(page.getByRole("status")).toHaveText("Guardado ✔");
  await expect(page.getByText("Aún no defines tu PIN")).toBeHidden();
});

test("un PIN que no coincide muestra el error", async ({ page }) => {
  await page.goto("/app/equipo");
  await page.getByLabel("PIN (4 números)").fill("1234");
  await page.getByLabel("Repite el PIN").fill("4321");
  await page.getByRole("button", { name: "Guardar PIN" }).click();
  await expect(page.getByText("Los dos PIN deben ser iguales.")).toBeVisible();
});

test("invita a un cajero, ve la invitación y la cancela", async ({ page }) => {
  await page.goto("/app/equipo");
  await page.getByLabel("Correo de la persona").fill("Cajera@MiNegocio.cl");
  await page.getByRole("button", { name: "Invitar cajero" }).click();
  await expect(page.getByText("cajera@minegocio.cl")).toBeVisible();
  await page.getByLabel("Correo de la persona").fill("cajera@minegocio.cl");
  await page.getByRole("button", { name: "Invitar cajero" }).click();
  await expect(page.getByText("Ya hay una invitación pendiente para ese correo.")).toBeVisible();
  await page.getByRole("button", { name: "Cancelar invitación de cajera@minegocio.cl" }).click();
  await expect(page.getByText("Invitaciones pendientes")).toBeHidden();
});
