import { expect, test, type Page } from "@playwright/test";
import { createCustomer, MOCK, randomPhone, signInAsOwner } from "./helpers";

// Modo caja contra el Supabase falso. En serie: comparten el estado de PIN y sesiones de la dueña.
test.describe.configure({ mode: "serial" });

test.beforeEach(async ({ context, request }) => {
  await request.post(`${MOCK}/__mock/reset-caja`);
  await signInAsOwner(context);
});

async function openCaja(page: Page) {
  await page.goto("/caja");
  await page.getByLabel("PIN").fill("1234");
  await page.getByRole("button", { name: "Abrir caja" }).click();
  await expect(page.getByRole("heading", { name: "Café Peñuelas" })).toBeVisible();
}

test("sin sesión /caja manda a /login", async ({ browser }) => {
  const page = await (await browser.newContext()).newPage();
  await page.goto("/caja");
  await expect(page).toHaveURL(/\/login\?next=%2Fcaja/);
});

test("PIN incorrecto cuenta intentos y al quinto bloquea la caja", async ({ page }) => {
  await page.goto("/caja");
  await expect(page.getByRole("heading", { name: "Abrir caja" })).toBeVisible();
  for (const left of [4, 3, 2, 1]) {
    await page.getByLabel("PIN").fill("0000");
    await page.getByRole("button", { name: "Abrir caja" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "PIN incorrecto" })).toContainText(
      left === 1 ? "Te queda 1 intento" : `Te quedan ${left} intentos`,
    );
  }
  await page.getByLabel("PIN").fill("0000");
  await page.getByRole("button", { name: "Abrir caja" }).click();
  await expect(page.getByText(/Caja bloqueada por intentos fallidos/)).toBeVisible();
  // aunque ahora ponga el PIN correcto, sigue bloqueada
  await page.getByLabel("PIN").fill("1234");
  await page.getByRole("button", { name: "Abrir caja" }).click();
  await expect(page.getByText(/Caja bloqueada/)).toBeVisible();
});

test("sumar un sello toma 2 toques: Buscar y +1 sello", async ({ page, request }) => {
  const { phone } = await createCustomer(request);
  await openCaja(page);

  await page.getByLabel("Celular del cliente").fill(phone);
  await page.getByRole("button", { name: "Buscar" }).click(); // toque 1
  await expect(page.getByText("Camila Rojas")).toBeVisible();
  await page.getByRole("button", { name: "+1 sello" }).click(); // toque 2
  await expect(page.getByRole("status")).toHaveText("+1 sello · ahora 1/8 ✔");
});

test("el antifraude bloquea un segundo sello y muestra cuánto falta", async ({ page, request }) => {
  const { phone, token } = await createCustomer(request);
  await openCaja(page);
  await page.getByLabel("Celular del cliente").fill(phone);
  await page.getByRole("button", { name: "Buscar" }).click();
  await page.getByRole("button", { name: "+1 sello" }).click();
  await expect(page.getByRole("status")).toContainText("1/8");

  const wait = page.getByRole("button", { name: /Podrá sumar en 30 min/ });
  await expect(wait).toBeDisabled();

  // pasan los 30 minutos: se vuelve a buscar y ya puede sumar
  await request.post(`${MOCK}/__mock/backdate`, { data: { token } });
  await page.getByRole("button", { name: "Buscar" }).click();
  await page.getByRole("button", { name: "+1 sello" }).click();
  await expect(page.getByRole("status")).toHaveText("+1 sello · ahora 2/8 ✔");
});

test("canjear un premio descuenta los sellos; sin saldo el botón está deshabilitado", async ({
  page,
  request,
}) => {
  const { phone, token } = await createCustomer(request);
  await openCaja(page);
  await page.getByLabel("Celular del cliente").fill(phone);
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.getByRole("button", { name: "Canjear Café grande gratis" })).toBeDisabled();

  await request.post(`${MOCK}/__mock/balance`, { data: { token, balance: 9 } });
  await page.getByRole("button", { name: "Buscar" }).click();
  await page.getByRole("button", { name: "Canjear Café grande gratis" }).click();
  await expect(page.getByRole("status")).toHaveText("Premio canjeado · saldo 1/8 ✔");
});

test("anular la última operación pide motivo y devuelve el saldo", async ({ page, request }) => {
  const { phone } = await createCustomer(request);
  await openCaja(page);
  await page.getByLabel("Celular del cliente").fill(phone);
  await page.getByRole("button", { name: "Buscar" }).click();
  await page.getByRole("button", { name: "+1 sello" }).click();
  await expect(page.getByRole("status")).toContainText("1/8");

  await page.getByRole("button", { name: "Anular última operación" }).click();
  await expect(page.getByRole("button", { name: "Confirmar anulación" })).toBeDisabled(); // sin motivo
  await page.getByRole("button", { name: "Error de digitación" }).click();
  await page.getByRole("button", { name: "Confirmar anulación" }).click();
  await expect(page.getByRole("status")).toHaveText("Operación anulada · saldo 0/8 ✔");
});

test("recuperar la tarjeta: se envía por WhatsApp solo al celular registrado", async ({
  page,
  request,
}) => {
  const { phone, token } = await createCustomer(request);
  await openCaja(page);
  await page.getByLabel("Celular del cliente").fill(phone);
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.getByText("Camila Rojas")).toBeVisible();

  await page.getByRole("button", { name: "¿Cambió de celular? Enviar su tarjeta" }).click();
  await expect(page.getByText("Enviar tarjeta al celular registrado")).toBeVisible();

  // El destino es el celular guardado del cliente, con el enlace de SU tarjeta en el mensaje.
  const wa = page.getByRole("link", { name: "Abrir WhatsApp" });
  const href = (await wa.getAttribute("href")) ?? "";
  expect(href.startsWith(`https://wa.me/${phone.slice(1)}?text=`)).toBe(true);
  expect(decodeURIComponent(href)).toContain(`/t/${token}`);

  // Una nueva búsqueda cierra el panel: no queda el enlace de la tarjeta anterior en pantalla.
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.getByText("Enviar tarjeta al celular registrado")).toBeHidden();
});

test("recuperar la tarjeta con la sesión de caja vencida vuelve a pedir el PIN", async ({
  page,
  request,
}) => {
  const { phone } = await createCustomer(request);
  await openCaja(page);
  await page.getByLabel("Celular del cliente").fill(phone);
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.getByText("Camila Rojas")).toBeVisible();
  await request.post(`${MOCK}/__mock/reset-caja`);
  await page.getByRole("button", { name: "¿Cambió de celular? Enviar su tarjeta" }).click();
  await expect(page.getByRole("heading", { name: "Abrir caja" })).toBeVisible();
});

test("cliente no encontrado muestra el QR para que se inscriba", async ({ page }) => {
  await openCaja(page);
  await page.getByLabel("Celular del cliente").fill("+56 9 0000 0001");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.getByText("No encontramos a ese cliente")).toBeVisible();
  await expect(page.getByRole("img", { name: "QR de inscripción" })).toBeVisible();
  await expect(page.getByText(/\/u\/cafe-penuelas$/)).toBeVisible();
});

test("un celular incompleto pide el número completo", async ({ page }) => {
  await openCaja(page);
  await page.getByLabel("Celular del cliente").fill("1234");
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.locator("p[role=alert]")).toHaveText(
    "Escribe el celular completo del cliente.",
  );
});

test("si la sesión de caja vence vuelve a pedir el PIN", async ({ page, request }) => {
  const { phone } = await createCustomer(request);
  await openCaja(page);
  await request.post(`${MOCK}/__mock/reset-caja`); // la sesión desaparece en el servidor
  await page.getByLabel("Celular del cliente").fill(phone);
  await page.getByRole("button", { name: "Buscar" }).click();
  await expect(page.getByRole("heading", { name: "Abrir caja" })).toBeVisible();
});

test("Bloquear cierra la caja", async ({ page }) => {
  await openCaja(page);
  await page.getByRole("button", { name: "Bloquear" }).click();
  await expect(page.getByRole("heading", { name: "Abrir caja" })).toBeVisible();
});

// Flujo completo con dos personas: la clienta se inscribe sola y la dueña le suma y le canjea desde la caja.
// Vive en este archivo (en serie) porque comparte con los demás el estado de PIN y sesiones de la caja.
test("flujo completo: inscripción → sello en caja → tarjeta al día → premio canjeado", async ({
  page,
  browser,
}) => {
  // 1. La clienta escanea el QR y se inscribe (sin sesión, desde su propio celular)
  const clienta = await (await browser.newContext({ baseURL: "http://localhost:3000" })).newPage();
  const phone = randomPhone();
  await clienta.goto("/u/cafe-penuelas");
  await clienta.getByLabel("Nombre").fill("Camila Rojas");
  await clienta.getByLabel("Celular").fill(phone);
  await clienta.getByRole("checkbox").check();
  await clienta.getByRole("button", { name: "Crear mi tarjeta" }).click();
  await clienta.waitForURL(/\/t\/[0-9a-f]{24}$/);
  const token = clienta.url().split("/t/")[1];
  await expect(clienta.getByText("0 sellos")).toBeVisible();
  const movimientos = clienta.getByRole("region", { name: "Mis movimientos" });
  await expect(movimientos).toContainText("Aún no tienes movimientos");

  // 2. La dueña abre la caja, la busca por celular y suma un sello
  await openCaja(page);
  await page.getByLabel("Celular del cliente").fill(phone);
  await page.getByRole("button", { name: "Buscar" }).click();
  await page.getByRole("button", { name: "+1 sello" }).click();
  await expect(page.getByRole("status")).toHaveText("+1 sello · ahora 1/8 ✔");

  // 3. La tarjeta de la clienta se actualiza sola al volver a la app
  const refocus = () =>
    clienta.evaluate(() =>
      document.dispatchEvent(new Event("visibilitychange", { bubbles: true })),
    );
  await expect(async () => {
    await refocus();
    await expect(clienta.getByText("1 sello", { exact: true })).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 12_000 });
  // El mismo sello queda registrado también en «Mis movimientos» de la clienta, sin monto ni nombre de la cajera
  await expect(movimientos.getByRole("listitem")).toHaveCount(1);
  await expect(movimientos).toContainText("Sumaste 1 sello");
  await expect(movimientos).toContainText("+1");

  // 4. Tras varias visitas llega a la meta: la tarjeta avisa y la dueña canjea el premio
  await page.request.post(`${MOCK}/__mock/balance`, { data: { token, balance: 8 } });
  await expect(async () => {
    await refocus();
    await expect(clienta.getByText("¡Premio listo!")).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 12_000 });

  await page.getByRole("button", { name: "Buscar" }).click();
  await page.getByRole("button", { name: "Canjear Café grande gratis" }).click();
  await expect(page.getByRole("status")).toHaveText("Premio canjeado · saldo 0/8 ✔");

  // 5. La tarjeta vuelve a empezar
  await expect(async () => {
    await refocus();
    await expect(clienta.getByText("0 sellos")).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 12_000 });
  await expect(movimientos).toContainText("Canjeaste «Café grande gratis»");
  await expect(movimientos).toContainText("−8");
});
