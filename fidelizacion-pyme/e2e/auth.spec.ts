import { expect, test } from "@playwright/test";

// Sin Supabase real: solo pantallas y guardias. El flujo con sesión llega en e2e de H6.
test("/login muestra el acceso por correo y esconde Google mientras no esté activado", async ({
  page,
}) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Ingresa a Soy Fiel" })).toBeVisible();
  await expect(page.getByLabel("Correo")).toBeVisible();
  await expect(page.getByRole("button", { name: "Enviarme un enlace de acceso" })).toBeVisible();
  // Sin NEXT_PUBLIC_GOOGLE_AUTH=true no hay botón: el proveedor no está habilitado en Supabase.
  await expect(page.getByRole("button", { name: "Continuar con Google" })).toHaveCount(0);
});

test("/registro muestra el alta del dueño", async ({ page }) => {
  await page.goto("/registro");
  await expect(
    page.getByRole("heading", { name: "Crea tu programa de fidelización" }),
  ).toBeVisible();
});

test("/app sin sesión redirige a /login conservando el destino", async ({ page }) => {
  await page.goto("/app/premios");
  await expect(page).toHaveURL(/\/login\?next=%2Fapp%2Fpremios/);
});

test("un correo inválido muestra error en español", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Correo").fill("no-es-correo");
  await page.getByLabel("Correo").evaluate((el: HTMLInputElement) => (el.form!.noValidate = true));
  await page.getByRole("button", { name: "Enviarme un enlace de acceso" }).click();
  await expect(page.getByText("Ingresa un correo válido.")).toBeVisible();
});

test("/auth/confirm sin token válido vuelve a /login con aviso", async ({ page }) => {
  await page.goto("/auth/confirm?token_hash=x&type=desconocido");
  await expect(page).toHaveURL(/\/login\?error=enlace/);
  await expect(page.getByText(/Pide uno nuevo/)).toBeVisible();
});
