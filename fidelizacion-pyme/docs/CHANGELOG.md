# Changelog

## Sin publicar

### H0 — Setup

- Proyecto Next.js 15 (App Router) + TypeScript + Tailwind v4 + shadcn/ui (color de marca `#0F766E`).
- Dependencias base: Supabase (`@supabase/ssr`), Zod, TanStack Query; `src/lib/env.ts` valida las variables públicas.
- Supabase local (`supabase/config.jsonc`, `seed.sql`) y migración inicial `supabase/migrations/20260101000000_init.sql`, idéntica a `supabase/schema.sql` (verificado por `scripts/check-init-migration.mjs`).
- `scripts/verify-migration.sh` + `tests/db/`: aplica las migraciones a un Postgres limpio y comprueba tablas, RLS activo y RPCs.
- Vitest (helpers CLP / teléfono `+56 9`) y Playwright (humo mobile).
- CI en `.github/workflows/fidelizacion-pyme.yml`: formato, lint, tipos, tests, build, e2e y migración.
- Spec, esquema SQL y maqueta inicial.
