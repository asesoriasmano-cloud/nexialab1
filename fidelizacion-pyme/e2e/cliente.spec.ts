import { expect, test, type Page } from "@playwright/test";
import { MOCK, randomPhone } from "./helpers";

// Flujo del cliente final contra el Supabase falso (e2e/mock-supabase.mjs).

async function enrollAs(page: Page, phone: string, name = "Camila Rojas") {
  await page.goto("/u/cafe-penuelas");
  await page.getByLabel("Nombre").fill(name);
  await page.getByLabel("Celular").fill(phone);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Crear mi tarjeta" }).click();
  await page.waitForURL(/\/t\/[0-9a-f]{24}$/);
  return page.url().split("/t/")[1];
}

test("inscripción: muestra el programa y exige consentimiento sin marcar de antemano", async ({
  page,
}) => {
  await page.goto("/u/cafe-penuelas");
  await expect(page.getByRole("heading", { name: "Café Peñuelas" })).toBeVisible();
  await expect(page.getByText("Junta 8 sellos y canjea tu premio")).toBeVisible();
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await expect(page.getByText(/me contacte por WhatsApp/)).toBeVisible();
});

test("inscribirse crea la tarjeta y redirige a /t/[token]", async ({ page }) => {
  await enrollAs(page, randomPhone());
  await expect(page.getByRole("heading", { name: "Café Peñuelas" })).toBeVisible();
  await expect(page.getByText("Hola, Camila")).toBeVisible();
  await expect(page.getByText("0 sellos")).toBeVisible();
  await expect(page.getByRole("img", { name: "Tu código QR personal" })).toBeVisible();
  await expect(page.getByText("🎁 Café grande gratis")).toBeVisible();
  await expect(page.getByRole("button", { name: "Agregar a pantalla de inicio" })).toBeVisible();
});

test("volver al QR del local desde el mismo celular entra directo a la tarjeta", async ({
  page,
}) => {
  const token = await enrollAs(page, randomPhone());
  await page.goto("/u/cafe-penuelas");
  await expect(page).toHaveURL(new RegExp(`/t/${token}$`));
});

test("un celular ya inscrito no entrega la tarjeta existente", async ({ page, context }) => {
  const phone = randomPhone();
  await enrollAs(page, phone);
  await context.clearCookies();
  await page.goto("/u/cafe-penuelas");
  await page.getByLabel("Nombre").fill("Otra Persona");
  await page.getByLabel("Celular").fill(phone);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Crear mi tarjeta" }).click();
  await expect(page.getByText(/ya está inscrito/)).toBeVisible();
  await expect(page).toHaveURL(/\/u\/cafe-penuelas$/);
});

test("un celular inválido muestra el error en español", async ({ page }) => {
  await page.goto("/u/cafe-penuelas");
  await page.getByLabel("Nombre").fill("Camila");
  await page.getByLabel("Celular").fill("12345");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Crear mi tarjeta" }).click();
  await expect(page.getByText(/celular chileno válido/)).toBeVisible();
});

test("la tarjeta se actualiza sola cuando la caja suma sellos", async ({ page, request }) => {
  const token = await enrollAs(page, randomPhone());
  await expect(page.getByText("0 sellos")).toBeVisible();

  await request.post(`${MOCK}/__mock/balance`, { data: { token, balance: 5 } });
  // Simula volver a la app (el sondeo cada 10 s también la refrescaría). Se repite el evento porque
  // el primero puede llegar antes de que React termine de hidratar y registrar el oyente.
  const refocus = () =>
    page.evaluate(() => document.dispatchEvent(new Event("visibilitychange", { bubbles: true })));
  await expect(async () => {
    await refocus();
    await expect(page.getByText("5 sellos")).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 12_000 });

  await expect(page.getByText("Te faltan 3", { exact: true })).toBeVisible();
  await expect(page.getByRole("list", { name: "5 de 8 sellos" })).toBeVisible();

  await request.post(`${MOCK}/__mock/balance`, { data: { token, balance: 8 } });
  await expect(async () => {
    await refocus();
    await expect(page.getByText("¡Premio listo!")).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 12_000 });
  await expect(page.getByText("¡Canjéalo en caja!")).toBeVisible();
});

test("el manifest de la tarjeta permite instalarla con el color del negocio", async ({
  page,
  request,
}) => {
  const token = await enrollAs(page, randomPhone());
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    `/t/${token}/manifest.webmanifest`,
  );
  const res = await request.get(`/t/${token}/manifest.webmanifest`);
  expect(res.headers()["content-type"]).toContain("application/manifest+json");
  const m = await res.json();
  expect(m).toMatchObject({
    start_url: `/t/${token}`,
    display: "standalone",
    theme_color: "#0F766E",
    lang: "es-CL",
  });
  expect(m.icons.map((i: { sizes: string }) => i.sizes)).toEqual(
    expect.arrayContaining(["192x192", "512x512"]),
  );
});

test("descargar mis datos entrega un JSON con el celular y el consentimiento", async ({ page }) => {
  const phone = randomPhone();
  await enrollAs(page, phone);
  await page.locator("summary", { hasText: "Mis datos" }).click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Descargar mis datos" }).click(),
  ]);
  const body = JSON.parse(
    await (await import("node:fs/promises")).readFile((await download.path())!, "utf8"),
  );
  expect(body.customer.phone).toBe(phone);
  expect(body.customer.consent_at).toBeTruthy();
});

test("borrar mis datos elimina la tarjeta", async ({ page }) => {
  const token = await enrollAs(page, randomPhone());
  await page.locator("summary", { hasText: "Mis datos" }).click();
  await page.getByRole("button", { name: "Borrar mis datos" }).click();
  await page.getByRole("button", { name: "Sí, borrar todo" }).click();
  await expect(page.getByText("Listo, borramos tus datos.")).toBeVisible();
  const res = await page.request.get(`/t/${token}`);
  expect(res.status()).toBe(404);
});

test("enlaces inexistentes muestran el 404 en español", async ({ page }) => {
  await page.goto("/u/no-existe");
  await expect(page.getByRole("heading", { name: "No encontramos esta página" })).toBeVisible();
  const res = await page.request.get("/t/zzzz");
  expect(res.status()).toBe(404);
  expect(
    (await page.request.get("/t/aaaaaaaaaaaaaaaaaaaaaaaa/manifest.webmanifest")).status(),
  ).toBe(404);
});

test("/privacidad explica los derechos del cliente", async ({ page }) => {
  await page.goto("/privacidad");
  await expect(page.getByRole("heading", { name: "Cómo cuidamos tus datos" })).toBeVisible();
});

test("«Mis movimientos» muestra el monto de la compra solo si el dueño lo activó", async ({
  page,
  request,
}) => {
  const token = await enrollAs(page, randomPhone());
  const movimientos = page.getByRole("region", { name: "Mis movimientos" });
  await request.post(`${MOCK}/__mock/tx`, {
    data: { token, kind: "earn", delta: 1, amount: 12500 },
  });
  const refocus = () =>
    page.evaluate(() => document.dispatchEvent(new Event("visibilitychange", { bubbles: true })));

  // Apagado (lo normal): el cliente ve el sello, no el monto
  await expect(async () => {
    await refocus();
    await expect(movimientos).toContainText("Sumaste 1 sello", { timeout: 1500 });
  }).toPass({ timeout: 12_000 });
  await expect(movimientos).not.toContainText("$12.500");

  // Activado por el dueño: aparece el monto junto a la fecha
  await request.post(`${MOCK}/__mock/show-amounts`, { data: { on: true } });
  await expect(async () => {
    await refocus();
    await expect(movimientos).toContainText("$12.500", { timeout: 1500 });
  }).toPass({ timeout: 12_000 });
  await request.post(`${MOCK}/__mock/show-amounts`, { data: { on: false } });
});
