import { expect, test } from "@playwright/test";
import { signInAsOwner } from "./helpers";

test.describe.configure({ mode: "serial" });

test.beforeEach(async ({ context }) => {
  await signInAsOwner(context);
});

test("el dashboard muestra los indicadores del programa", async ({ page }) => {
  await page.goto("/app");
  const kpis = page.getByLabel("Indicadores");
  await expect(kpis.getByText("Clientes activos")).toBeVisible();
  await expect(kpis.getByText("7,5")).toBeVisible();
  await expect(kpis.getByText("55%")).toBeVisible();
  await expect(kpis.getByText("Ticket promedio")).toBeHidden(); // programa de sellos
  await expect(page.getByLabel("Tu plan")).toContainText("Plan Pro · 42 de 50 clientes");
  await expect(page.getByRole("status")).toContainText("Llevas 42 de 50 clientes");
});

test("lista y busca clientes y abre su ficha con historial", async ({ page }) => {
  await page.goto("/app/clientes");
  await expect(page.getByRole("link", { name: /Camila Rojas/ })).toBeVisible();
  await page.getByLabel("Buscar cliente").fill("zzz");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.getByText("No encontramos clientes con esa búsqueda.")).toBeVisible();

  await page.goto("/app/clientes?q=camila");
  await page.getByRole("link", { name: /Camila Rojas/ }).click();
  await expect(page.getByRole("heading", { name: "Camila Rojas" })).toBeVisible();
  await expect(page.getByText("+56 9 8765 4321")).toBeVisible();
  await expect(page.getByText("Canje")).toBeVisible();
  await expect(page.getByText("−5 sellos")).toBeVisible();
  await expect(page.getByText("+1 sello")).toBeVisible();
});

test("exporta los datos de un cliente en JSON", async ({ page }) => {
  await page.goto("/app/clientes/66666666-6666-4666-8666-666666666666");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Descargar sus datos (JSON)" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("cliente-66666666.json");
});

test("borrar un cliente pide confirmación y vuelve a la lista", async ({ page }) => {
  await page.goto("/app/clientes/66666666-6666-4666-8666-666666666666");
  await page.getByRole("button", { name: "Borrar sus datos" }).click();
  await expect(page.getByText("No se puede deshacer.")).toBeVisible();
  await page.getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByRole("button", { name: "Borrar sus datos" })).toBeVisible();
  await page.getByRole("button", { name: "Borrar sus datos" }).click();
  await page.getByRole("button", { name: "Sí, borrar" }).click();
  await expect(page).toHaveURL(/\/app\/clientes$/);
  await expect(page.getByRole("heading", { name: "Clientes" })).toBeVisible();
});

test("la lista de transacciones enlaza a la ficha del cliente", async ({ page }) => {
  await page.goto("/app/transacciones");
  await expect(page.getByText("Suma").first()).toBeVisible();
  await expect(page.getByText("$4.500")).toBeVisible();
  await page.getByRole("link", { name: "Camila Rojas" }).first().click();
  await expect(page).toHaveURL(/\/app\/clientes\/66666666/);
});

test("una id inválida de cliente da 404", async ({ page }) => {
  const res = await page.goto("/app/clientes/no-es-un-uuid");
  expect(res?.status()).toBe(404);
});
