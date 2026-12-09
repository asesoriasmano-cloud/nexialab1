import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3000);
const MOCK_PORT = Number(process.env.MOCK_SUPABASE_PORT ?? 54331);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    // Opcional: usar un Chromium ya instalado (p. ej. PW_CHROMIUM_PATH=/opt/pw-browsers/chromium).
    launchOptions: process.env.PW_CHROMIUM_PATH
      ? { executablePath: process.env.PW_CHROMIUM_PATH, args: ["--no-sandbox"] }
      : {},
  },
  // Mobile-first (CLAUDE.md regla 5): el proyecto principal es un celular.
  projects: [{ name: "mobile", use: { ...devices["Pixel 7"] } }],
  webServer: [
    // Supabase falso (RPC públicas del cliente). Ver e2e/mock-supabase.mjs.
    {
      command: "node e2e/mock-supabase.mjs",
      url: `http://127.0.0.1:${MOCK_PORT}/__mock/ping`,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: process.env.CI ? `pnpm start -p ${PORT}` : `pnpm dev -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env.CI,
      // En `next start` estas variables ya quedaron fijas en el build: deben coincidir (ver CI).
      env: {
        NEXT_PUBLIC_SUPABASE_URL:
          process.env.NEXT_PUBLIC_SUPABASE_URL ?? `http://127.0.0.1:${MOCK_PORT}`,
        NEXT_PUBLIC_SUPABASE_ANON_KEY:
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "anon-key-de-prueba",
        NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
      },
      timeout: 120_000,
    },
  ],
});
