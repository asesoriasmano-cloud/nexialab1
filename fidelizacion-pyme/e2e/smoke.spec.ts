import { expect, test } from "@playwright/test";

test("la landing carga en es-CL con su propuesta y los planes", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-CL");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Que tus clientes vuelvan, una y otra vez",
  );
  await expect(page.getByRole("heading", { name: "Cómo funciona" })).toBeVisible();
  await expect(page.getByLabel("Plan Pro")).toContainText("$24.990");
  await expect(page.getByLabel("Plan Pro")).toContainText("Hasta 1.000 clientes");
  await expect(page.getByLabel("Plan Pro")).toContainText("Campañas por WhatsApp");
  await expect(page.getByLabel("Plan Plus")).toContainText("Hasta 5.000 clientes");
  await expect(page.getByLabel("Plan Gratis")).toHaveCount(0);
  await expect(page.getByText("14 días de prueba sin costo")).toBeVisible();
});

test("los botones de la landing llevan a registro, ingreso y privacidad", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Probar 14 días gratis" }).first()).toHaveAttribute(
    "href",
    "/registro",
  );
  await expect(page.getByRole("link", { name: "Ingresar" })).toHaveAttribute("href", "/login");
  await page.getByRole("link", { name: "Privacidad" }).click();
  await expect(page).toHaveURL(/\/privacidad$/);
});

test("la landing no se desborda en pantallas angostas", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("la app del comerciante se puede instalar: manifest con inicio en el panel y atajo a la caja", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );
  const res = await request.get("/manifest.webmanifest");
  expect(res.ok()).toBe(true);
  const m = await res.json();
  expect(m.display).toBe("standalone");
  expect(m.start_url).toBe("/app");
  expect(m.lang).toBe("es-CL");
  expect(m.shortcuts.map((x: { url: string }) => x.url)).toContain("/caja");
  expect(m.icons.some((i: { purpose?: string }) => i.purpose === "maskable")).toBe(true);
});
