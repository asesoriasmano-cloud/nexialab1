# GOAL — Terminar el MVP de Soy Fiel (H1 → H6)

**Objetivo:** dejar el MVP de `SPEC.md` funcionando de punta a punta y verificado: un negocio nuevo se registra, configura su programa de sellos o puntos, publica su QR, inscribe clientes, suma y canjea desde `/caja`, ve su panel y envía campañas manuales por WhatsApp, con límites por plan.

**Estado de partida:** H0 terminado (commit `089531b`). Todo lo demás está pendiente.

## Cómo se da por terminado

El goal está cumplido cuando **todo** esto es verdadero:

1. Los hitos H1–H6 de `SPEC.md` §10 están marcados `[x]` abajo, cada uno con su commit.
2. `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` pasan.
3. `pnpm db:verify` pasa contra un Postgres limpio con todas las migraciones aplicadas.
4. Criterios de aceptación de `SPEC.md` §12:
   - [ ] Un negocio nuevo configura programa y publica su QR en < 10 min (medido con un e2e que cuente los pasos).
   - [ ] Sumar un sello toma ≤ 3 toques desde `/caja` (e2e).
   - [ ] RLS impide que un negocio lea datos de otro (test automatizado, H1).
   - [ ] `/t/[token]` es instalable como PWA y tiene Lighthouse móvil ≥ 90.
   - [ ] La tarjeta carga < 2 s en 4G simulado.
5. `docs/CHANGELOG.md` describe cada hito.

## Hitos (un hito = un commit)

- [x] **H0 Setup**: Next + Tailwind + shadcn, Supabase local, CI, migración inicial.
- [x] **H1 Auth y negocio**: registro (magic link + Google), crear negocio, memberships, RLS con tests.
  - [x] 1/2 Base de datos: `create_business`, RLS por rol, `search_path` fijo, permisos de funciones, tests `tests/db/rls.sql` (migración `20260102000000_h1_auth_negocio.sql`).
  - [x] 2/2 App: clientes Supabase con refresco de sesión (middleware), `/login`, `/registro`, `/auth/callback`, guardia de `/app`, formulario "crear negocio" (Zod + server action → `create_business`), tests Vitest de validación y e2e de las pantallas.
- [x] **H2 Programa y premios**: CRUD de programa (sellos/puntos), premios, branding.
- [x] **H3 Cliente**: inscripción pública `/u/[slug]`, tarjeta PWA `/t/[token]` con QR, consentimiento, exportar y borrar datos de un cliente.
- [x] **H4 Caja**: búsqueda por teléfono o QR, sumar, canjear, PIN, antifraude, RPCs con tests Vitest.
  - [x] 1/3 Base de datos: PIN con bloqueo (5 intentos / 15 min), sesión de caja atada a usuario y negocio, `find_card`, `add_transaction`, `redeem_reward`, `void_transaction`, transacciones inmutables, invitaciones de staff, protección del último dueño (migración `20260105000000_h4_caja.sql`, tests `tests/db/h4.sql`).
  - [x] 2/3 `/caja` mobile: desbloqueo con PIN, buscar (celular o QR por cámara), sumar con monto, canjear, anular con motivo, errores en español (cooldown, no encontrado → mostrar QR de inscripción, saldo insuficiente); tests Vitest de los mapeos de error y e2e con el Supabase falso ampliado.
  - [x] 3/3 `/app/equipo`: definir mi PIN, invitar staff por correo, ver equipo; `accept_invitations()` en `/auth/callback`.
- [x] **H5 Panel**: KPIs, clientes, transacciones, campañas WhatsApp manual (`wa.me`).
  - [x] 1/3 Base de datos: `dashboard_kpis` y `campaign_segment` (solo dueño, sin contar operaciones anuladas; migración `20260107000000_h5_panel.sql`, tests `tests/db/h5.sql`).
  - [x] 2/3 Dashboard `/app` con los KPIs de SPEC §11 + `/app/clientes` (búsqueda, ficha con historial, exportar y borrar datos del cliente) + lista de transacciones.
  - [x] 3/3 `/app/campanas`: segmentos, mensaje con nombre, enlaces `wa.me` uno a uno, historial en `campaigns`.
- [x] **H6 Planes y pulido**: límites por plan en servidor, landing, e2e Playwright del flujo caja→cliente, deploy en Vercel.
  - [x] 1/3 Límites por plan en el servidor (clientes 50/1.000/5.000, equipo 1/5/15, campañas solo Pro y Plus; tabla `plan_limits`, `plan_usage`, aviso de upgrade en el panel) y el dueño ya no puede editar su propio plan (migración `20260108000000_h6_planes.sql`, tests `tests/db/h6.sql`).
  - [x] 2/3 Landing `/` (propuesta, cómo funciona, planes, enlaces a registro y privacidad).
  - [x] 3/3 e2e caja→cliente completo, medición Lighthouse (`/t/[token]`) y guía de puesta en línea (`docs/DEPLOY.md`). El despliegue real en Supabase/Vercel sigue pendiente de una persona (ver abajo).

## Deuda del esquema inicial (resolver con migraciones nuevas, nunca editando `20260101000000_init.sql`)

- [x] `redeem_reward`: rechazar premio inexistente o inactivo. → H4
- [x] `add_transaction`: validar que la tarjeta exista y exigir sesión de caja con PIN. → H4
- [x] Fijar `search_path` en todas las funciones `security definer`. → H1
- [x] Separar políticas por rol: el staff no debe poder modificar `memberships`. → H1
- [x] Política o RPC para crear un negocio y su primera membership (`businesses` no tiene insert). → H1
- [x] SPEC §7: anulación como transacción inversa con motivo y transacciones inmutables. → H4
- [ ] SPEC §7: expiración de puntos tras N meses (opcional; el campo existe pero nada lo aplica todavía). TODO(decisión): ¿se implementa en el MVP o en fase 2? → H4/H5

## Decisiones abiertas (no bloquean; dejar `TODO(decisión)` y seguir)

- [ ] Nombre comercial definitivo y dominio. (Dueño)
- [ ] Pasarela de cobro de planes: Flow, Mercado Pago o Webpay. (Dueño)
- [x] Plan Gratis permanente o solo prueba. (Dueño) — decidido: **solo prueba de 14 días sin costo; el plan de entrada parte en $24.990** (H10, migración `20260112000000_h10_prueba_14_dias.sql`). Falta definir el precio de Plus (propuesta $39.990) y la pasarela.

## Pendientes que requieren a una persona (el loop no puede cerrarlos solo)

> Estado: hitos H0–H6 terminados y verificados con un Supabase falso y un Postgres plano. Lo que sigue necesita cuentas, un celular o decisiones.

- Probar `pnpm db:start` + `pnpm db:migrate` en una máquina con Docker (el entorno cloud no tiene Docker).
- Probar en un celular real la tarjeta de H3: instalar la PWA (Android y iPhone), abrir sin señal (service worker) y ver la actualización tras sumar un sello. Lighthouse móvil de `/t/[token]` ya se midió en el entorno cloud (rendimiento 99, accesibilidad 100, LCP 2,0 s con 4G lenta simulada, backend falso): repetirlo contra el despliegue real. Las pantallas se probaron con un Supabase falso (`e2e/mock-supabase.mjs`).
- Decisiones de H3: recuperar una tarjeta perdida (un celular ya inscrito no devuelve su token, a propósito); sondeo cada 10 s vs Supabase Realtime; ícono de la PWA por negocio; revisión legal del texto de `/privacidad` (es un borrador).
- Probar a mano el flujo real de H2 con Supabase local: crear programa (sellos y puntos), editar marca, agregar/editar/eliminar premios, descargar el QR y escanearlo. Solo se verificó la base de datos (`tests/db/h2.sql`), las validaciones y que las rutas compilan y están protegidas.
- Decisión: subir el logo a Supabase Storage (hoy se pega un enlace https) y PDF imprimible del QR (hoy SVG). Marcados `TODO(decisión)` en el código.
- Probar a mano el flujo real de H1 con Supabase local: magic link (correo en Inbucket `http://127.0.0.1:54324`) → `/app/nuevo` → crear negocio → `/app`. Solo se verificaron las pantallas y guardias con Supabase ficticio.
- Cambiar el plan de un negocio (`businesses.plan`) a mano con service_role / panel de Supabase hasta decidir la pasarela de pago: el dueño ya no puede hacerlo (H6 1/3). TODO(decisión): ¿«Staff 1» del plan Gratis es solo la dueña?
- Crear el proyecto en Supabase (nube) y en Vercel, y cargar las variables de entorno. Nunca poner `service_role` en el cliente ni en el repo.
- Configurar el proveedor de Google en Supabase Auth.
- Decidir las tres decisiones abiertas de arriba.
- Revisar la copia de la landing y la política de privacidad antes de vender (Ley 19.628 y 21.719).

## Notas de entorno para el loop

- Sin Docker: probar SQL con un Postgres local propio. Crear el cluster **fuera de `/tmp/claude-0`** (el harness le quita permisos y el servidor se cae), por ejemplo con `su postgres -c "initdb -D /var/lib/postgresql/h1data -A trust"` y `pg_ctl ... -o '-p 54399 -k /tmp'`; luego `DATABASE_URL="postgresql://postgres@/<db>?host=/tmp&port=54399" scripts/verify-migration.sh` sobre una base vacía.
- El e2e usa un Supabase falso en el puerto 54331 (`e2e/mock-supabase.mjs`); al construir (`pnpm build`) exporta `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54331`, `NEXT_PUBLIC_SUPABASE_ANON_KEY=anon-key-de-prueba` y `NEXT_PUBLIC_SITE_URL=http://localhost:3000`. Si cambias una RPC, actualiza el mock.
- Para probar Playwright con el Chromium preinstalado: `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium CI=1 pnpm e2e`.
- Tras cada `pnpm dlx shadcn@latest add ...`: reemplazar `from "cn"` por `from "@/lib/utils"` en `src/components/ui/*` y quitar el paquete `cn` (`pnpm remove cn`); el generador lo vuelve a agregar.
- No ejecutar `prettier --write .` sin `.prettierignore` (reformatea `SPEC.md` y `CLAUDE.md`).

## Reglas del loop

- Una iteración = un paso chico y verificable dentro del primer hito pendiente. No saltar hitos.
- Antes de cerrar un hito: correr toda la batería del punto 2, actualizar `docs/CHANGELOG.md`, marcar `[x]` aquí y hacer commit en `claude/gallant-ramanujan-xo5kk3`.
- Respetar `CLAUDE.md`: español de Chile, CLP sin decimales, teléfonos `+56 9 XXXX XXXX`, multi-tenant con RLS, lógica de sellos/puntos en RPC SQL, nada de `service_role` en el cliente, nada fuera de la fase en curso.
- No editar `SPEC.md`, `CLAUDE.md`, `supabase/schema.sql` ni la migración inicial.
- No crear pull requests ni hacer push a otra rama.
- Si algo bloquea (falta una credencial, una decisión o Docker), anotarlo en "Pendientes que requieren a una persona", seguir con lo que sí se puede y no insistir.
- Cuando todos los criterios del punto 1–5 estén cumplidos, o solo queden bloqueos humanos, terminar el loop con `stop` y dejar un resumen claro.
