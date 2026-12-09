# SPEC — Programa de Fidelización para PYMEs

## 1. Visión
Que un negocio de barrio (café, peluquería, veterinaria, pastelería, taller) tenga un programa de fidelización profesional en 10 minutos, sin hardware ni app, con costo bajo y cobro en CLP.

**Propuesta de valor:** más visitas recurrentes + base de clientes propia (WhatsApp) + medición simple.

## 2. Usuarios
| Rol | Qué hace |
|---|---|
| **Dueño** | Crea el programa, define premios, ve métricas, envía campañas |
| **Cajero/Staff** | Suma sellos/puntos y canjea premios desde el celular |
| **Cliente final** | Se inscribe con QR, ve su tarjeta, recibe avisos. Sin crear contraseña |
| **Admin plataforma** (NexiaLab) | Gestiona negocios, planes y soporte |

## 3. Tipos de programa (el dueño elige uno al crear)
1. **Sellos**: N compras → premio (ej. 8 cafés, el 9° gratis).
2. **Puntos**: X puntos por cada $1.000 CLP gastados; premios con costo en puntos.
3. *(Fase 2)* **Niveles** (Bronce/Plata/Oro) según gasto acumulado.

## 4. Funcionalidades por fase
**MVP (fases H0–H5)**
- Alta de negocio, branding (logo, color, nombre del programa)
- Programa de sellos o puntos configurable
- Catálogo de premios
- Inscripción cliente por QR/enlace público (nombre, teléfono, cumpleaños opcional, consentimiento)
- Tarjeta digital del cliente (PWA, QR personal)
- Modo caja: buscar cliente por teléfono o escanear QR → sumar / canjear
- Protección antifraude básica (ver §7)
- Panel: KPIs, clientes, transacciones, premios canjeados
- Campañas manuales por WhatsApp (enlace `wa.me` con plantilla; sin API en MVP)
- Planes y límites (ver §9)

**Fase 2**: Apple/Google Wallet, API oficial WhatsApp, cumpleaños automático, niveles, referidos, multi-sucursal, integración Flow/Mercado Pago para cobrar el plan.

## 5. Pantallas (ver `mockup/index.html`)
| Ruta | Pantalla | Rol |
|---|---|---|
| `/` | Landing de venta | público |
| `/login`, `/registro` | Auth (magic link + Google) | dueño/staff |
| `/app` | Dashboard | dueño |
| `/app/clientes`, `/app/clientes/[id]` | Lista y ficha | dueño |
| `/app/premios` | Catálogo de premios | dueño |
| `/app/programa` | Configuración del programa y branding | dueño |
| `/app/campanas` | Segmentos + mensaje WhatsApp | dueño |
| `/app/equipo` | Staff y PIN de caja | dueño |
| `/caja` | Modo caja (mobile) | staff/dueño |
| `/u/[slug]` | Inscripción pública del cliente | cliente |
| `/t/[token]` | Tarjeta del cliente (PWA) | cliente |

## 6. Flujos clave
**A. Inscripción:** cliente escanea QR del local → `/u/[slug]` → nombre + teléfono + consentimiento → crea `customer` y `card` → redirige a `/t/[token]` con instrucción "Agregar a pantalla de inicio".

**B. Sumar sello/puntos:** staff abre `/caja` → busca por teléfono (o escanea QR de `/t/[token]`) → ingresa monto (modo puntos) o pulsa "+1 sello" → RPC `add_transaction` → pantalla de éxito con progreso → la tarjeta del cliente se actualiza (Realtime).

**C. Canje:** en `/caja` el cliente aparece con premios disponibles → staff pulsa "Canjear" → RPC `redeem_reward` descuenta sellos/puntos y registra el canje.

**D. Campaña:** dueño elige segmento (inactivos 30 días, cerca del premio, cumpleaños del mes) → ve lista + plantilla editable → botón abre WhatsApp con mensaje prellenado por cliente (cola de a uno).

## 7. Reglas de negocio y antifraude
- Un cliente = un teléfono por negocio (unique `business_id + phone`).
- Máximo 1 sello por cliente cada **X minutos** (configurable, defecto 30) para evitar abuso.
- Sumar requiere sesión de staff con PIN de 4 dígitos en `/caja`.
- Toda transacción registra `staff_id`, `created_at`, `source` y es **inmutable** (anulación = transacción inversa con motivo).
- Puntos: `floor(monto / 1000 * puntos_por_mil)`. Sellos: configurable monto mínimo por sello.
- Premios pueden expirar puntos tras N meses (opcional, defecto: sin expiración).
- Canje solo si saldo ≥ costo; operación atómica con bloqueo de fila.

## 8. Modelo de datos
Ver `supabase/schema.sql` (tablas: `businesses`, `memberships`, `programs`, `rewards`, `customers`, `cards`, `transactions`, `redemptions`, `campaigns`). RLS por `business_id` vía `memberships`. Acceso del cliente solo por `card.token` mediante RPC pública `get_card(token)`.

## 9. Planes (CLP, referencia — ajustar)
| Plan | Precio/mes | Clientes | Staff | Campañas |
|---|---|---|---|---|
| Gratis | $0 | 50 | 1 | — |
| Pro | $14.990 | 1.000 | 5 | WhatsApp manual |
| Plus | $29.990 | 5.000 | 15 | + automatizaciones (fase 2) |

Límites aplicados en servidor (trigger/RPC), mostrando aviso de upgrade en el panel.

## 10. Hitos para Claude Code
- **H0 Setup**: repo, Next+Tailwind+shadcn, Supabase local, CI, migración inicial desde `schema.sql`.
- **H1 Auth y negocio**: registro, creación de negocio, memberships, RLS con tests.
- **H2 Programa y premios**: CRUD programa (sellos/puntos), premios, branding.
- **H3 Cliente**: inscripción pública, tarjeta PWA con QR, consentimiento.
- **H4 Caja**: búsqueda, sumar, canjear, PIN, antifraude, RPCs con tests Vitest.
- **H5 Panel**: dashboard KPIs, clientes, transacciones, campañas WhatsApp manual.
- **H6 Planes y pulido**: límites por plan, landing, e2e Playwright, deploy Vercel.

## 11. KPIs del dashboard
Clientes activos (30d) · Visitas/semana · Tasa de retorno · Premios canjeados · Clientes cerca del premio · Ticket promedio (modo puntos).

## 12. Criterios de aceptación MVP
- Un negocio nuevo configura programa y publica su QR en < 10 min.
- Sumar un sello toma ≤ 3 toques desde `/caja`.
- RLS impide que un negocio lea datos de otro (test automatizado).
- Tarjeta del cliente carga < 2 s en 4G y funciona instalada como PWA.
- Lighthouse móvil ≥ 90 en `/t/[token]`.

## 13. Decisiones abiertas
- Nombre comercial definitivo y dominio.
- Pasarela de cobro de planes (Flow vs Mercado Pago vs Webpay).
- Si el plan Gratis se mantiene o es solo trial.
