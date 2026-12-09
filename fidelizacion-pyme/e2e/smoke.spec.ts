import { expect, test } from "@playwright/test";

// Humo de H0. El flujo caja→cliente llega con H4/H6.
test("la home carga en es-CL", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-CL");
  await expect(page.getByRole("heading", { name: "PuntoFiel" })).toBeVisible();
});
