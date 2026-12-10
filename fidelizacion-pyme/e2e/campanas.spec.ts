import { expect, test } from "@playwright/test";
import { signInAsOwner } from "./helpers";

test.beforeEach(async ({ context }) => {
  await signInAsOwner(context);
});

test("arma enlaces de WhatsApp personalizados por cliente", async ({ page }) => {
  await page.goto("/app/campanas");
  await expect(page.getByRole("heading", { name: "Campañas por WhatsApp" })).toBeVisible();
  await expect(page.getByText("2 clientes en este segmento")).toBeVisible();

  const camila = page.getByRole("link", { name: "Enviar WhatsApp a Camila Rojas" });
  const href = (await camila.getAttribute("href"))!;
  expect(href).toContain("https://wa.me/56987654321?text=");
  expect(decodeURIComponent(href)).toContain("Hola Camila, te echamos de menos en Café Peñuelas");
  await expect(camila).toHaveAttribute("target", "_blank");
  await expect(camila).toHaveAttribute("rel", /noopener/);

  await page.getByLabel("Mensaje").fill("Promo {nombre}: 2x1 hoy en {negocio}");
  const beto = page.getByRole("link", { name: "Enviar WhatsApp a Beto Soto" });
  expect(decodeURIComponent((await beto.getAttribute("href"))!)).toContain(
    "Promo Beto: 2x1 hoy en Café Peñuelas",
  );
});

test("cambiar de segmento carga su plantilla y un segmento vacío lo avisa", async ({ page }) => {
  await page.goto("/app/campanas");
  await page.getByRole("link", { name: "Cumplen años este mes" }).click();
  await expect(page).toHaveURL(/segmento=birthday_month/);
  await expect(page.getByLabel("Mensaje")).toHaveValue(/feliz cumpleaños/);
  await expect(page.getByText("Nadie cumple este segmento por ahora.")).toBeVisible();
});

test("guarda la campaña en el historial", async ({ page }) => {
  await page.goto("/app/campanas?segmento=near_reward");
  await page.getByRole("button", { name: "Guardar campaña" }).click();
  await expect(page.getByRole("status")).toHaveText("Guardado ✔");
  await expect(page.getByText("Reactivación de verano")).toBeVisible();
});

test("un segmento desconocido cae al de inactivos", async ({ page }) => {
  await page.goto("/app/campanas?segmento=<script>");
  await expect(page.getByLabel("Mensaje")).toHaveValue(/te echamos de menos/);
});
