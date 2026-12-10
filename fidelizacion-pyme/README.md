# PuntoFiel (nombre de trabajo)

SaaS de fidelización (sellos/puntos) para PYMEs chilenas. Lee `SPEC.md` y `CLAUDE.md`; la maqueta está en `mockup/index.html`.

## Puesta en marcha

```bash
pnpm install
cp .env.example .env.local          # completa NEXT_PUBLIC_SUPABASE_ANON_KEY
pnpm db:start                       # Supabase local (requiere Docker)
pnpm db:migrate                     # supabase db reset: aplica supabase/migrations
pnpm dev
```

`pnpm db:start` imprime la URL y la anon key locales (también con `pnpm exec supabase status`).

Para publicar en Supabase + Vercel, ver [`docs/DEPLOY.md`](docs/DEPLOY.md).

## Comandos

| Comando                              | Qué hace                                                                |
| ------------------------------------ | ----------------------------------------------------------------------- |
| `pnpm dev` / `build` / `start`       | Next.js                                                                 |
| `pnpm lint` / `typecheck` / `format` | ESLint, `tsc`, Prettier                                                 |
| `pnpm test`                          | Vitest (reglas de negocio y helpers)                                    |
| `pnpm e2e`                           | Playwright (mobile). `PW_CHROMIUM_PATH` permite usar un Chromium propio |
| `pnpm db:migrate`                    | Comprueba migración inicial == `schema.sql` y corre `supabase db reset` |
| `pnpm db:verify`                     | Aplica migraciones a un Postgres plano (`DATABASE_URL`) y corre el humo |

## Migraciones

`supabase/schema.sql` es el esquema inicial de referencia; `migrations/20260101000000_init.sql` es su copia exacta y es **inmutable**. Todo cambio de esquema posterior va en una migración nueva en `supabase/migrations/`.
