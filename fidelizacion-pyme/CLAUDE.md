# CLAUDE.md — Programa de Fidelización PYME ("PuntoFiel", nombre de trabajo)

Lee primero `SPEC.md`. La maqueta visual está en `mockup/index.html` (ábrela en el navegador y úsala como referencia de UI).

## Qué se construye
SaaS multi-negocio para PYMEs chilenas: tarjeta de fidelización digital (sellos o puntos), sin app para el cliente final (PWA + QR), modo caja para el comerciante y panel con campañas por WhatsApp.

## Stack (decidido, no cambiar sin avisar)
- Next.js 15 (App Router) + TypeScript + Tailwind + shadcn/ui
- Supabase (Postgres + Auth + RLS + Edge Functions)
- Deploy en Vercel
- Zod para validación, TanStack Query en cliente
- Tests: Vitest (reglas de negocio) + Playwright (flujo caja→cliente)

## Reglas de trabajo
1. Flujo repo-first: haz commits pequeños por feature, un hito de `SPEC.md` por commit.
2. Todo en español de Chile (UI, mensajes, emails). Moneda CLP sin decimales. Teléfonos `+56 9 XXXX XXXX`.
3. Multi-tenant estricto: toda tabla de negocio lleva `business_id` y RLS activo. Nunca usar `service_role` en el cliente.
4. La lógica de sellos/puntos/canje vive en funciones SQL (RPC) transaccionales, no en el frontend.
5. Mobile-first: el modo caja y la tarjeta del cliente se usan en celular.
6. Privacidad: consentimiento explícito al inscribir clientes (Ley 19.628 y nueva Ley 21.719), exportar y borrar datos de un cliente debe ser posible.
7. No inventes features fuera de la fase en curso. Si falta una decisión, deja `TODO(decisión)` y sigue.

## Orden de ejecución
Sigue los hitos H0→H6 de `SPEC.md` §10. Al terminar cada hito: correr tests, actualizar `docs/CHANGELOG.md`, commit.

## Comandos esperados
`pnpm dev` · `pnpm test` · `pnpm e2e` · `pnpm db:migrate` (aplica `supabase/schema.sql` como migración inicial)
