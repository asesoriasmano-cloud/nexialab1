import { expect, test, type Page } from "@playwright/test";
import { createCustomer, MOCK, signInAsOwner } from "./helpers";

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
