# Changelog

## Sin publicar

### Planes: prueba de 14 días sin costo y plan de entrada desde $24.990

- Decisión del dueño: **ya no hay plan gratis permanente** (antes, hasta 50 clientes). Todo negocio nuevo parte con **14 días de prueba sin costo y sin tarjeta**, con las capacidades del plan de entrada, y después necesita un plan de pago. El plan de entrada (Pro) pasa de $14.990 a **$24.990 al mes**; Plus queda en **$39.990** (definido por el dueño). `TODO(decisión)`: pasarela de cobro.
- Migración `20260112000000_h10_prueba_14_dias.sql`: plan `trial` con `businesses.trial_ends_at` (14 días desde la creación; el dueño no puede tocarla); los negocios que estaban en `free` pasan a prueba con 14 días desde la aplicación de la migración; la prueba tiene los topes de Pro (1.000 clientes, 5 personas, campañas); `plan_usage` entrega `active` y `trial_days_left`.
- Prueba vencida = **negocio en pausa**: no inscribe clientes nuevos, no suma sellos ni puntos y no guarda campañas (`prueba_vencida`); los clientes siguen viendo su tarjeta y pueden **canjear lo ya ganado**, y el dueño conserva panel y datos. Se reactiva al pasar a un plan de pago (hoy a mano: `update businesses set plan = 'pro' …`). `TODO(decisión)`: pasarela de cobro y recordatorios por correo antes de que venza.
- Landing: «Probar 14 días gratis», dos planes de pago (Pro y Plus) y la oferta en el hero. Panel: aviso con los días que quedan (urgente desde 3 días) y, vencida la prueba, explicación de la pausa. El cliente final no ve nada de planes: solo «este negocio no puede recibir más inscripciones por ahora».
- Docs de venta, contenidos y publicidad actualizados con la oferta (se quitó «gratis hasta 50 clientes»). El anuncio de Remotion (`marketing/anuncio-remotion`) cierra con «Prueba 14 días gratis · Sin tarjeta · luego desde $24.990 al mes»; el video combinado con la portada y el cierre de Nexia Lab se volvió a renderizar.
- Pruebas: `tests/db/h10.sql` (prueba nueva, vencida, reactivación, fecha no editable) y `h6.sql` adaptado; unitarias de avisos y catálogo; e2e de la landing: 133 unitarias y 47 e2e.
- Despliegue: las migraciones H9 y H10 ya están aplicadas en la base de demo. «helados calientes» (demo) estaba en `pro` y sigue activo; cualquier negocio que estuviera en `free` pasaría a prueba por 14 días.

### Recuperar la tarjeta de un cliente desde la caja

- Problema: si el cliente cambia de celular y vuelve a escanear el QR, su número ya está inscrito y la app no le entrega la tarjeta (a propósito: si lo hiciera, cualquiera podría abrir la tarjeta de otra persona escribiendo su número). El historial no se pierde, pero el cliente no podía abrirla.
- Migración `20260111000000_h9_recuperar_tarjeta.sql`: `card_recovery_link(sesión de caja, tarjeta)`. Exige la sesión de caja vigente de ese usuario en ese negocio y entrega el enlace solo cuando se pide (no viaja en cada búsqueda). La ejecuta solo un usuario autenticado.
- Caja: botón «¿Cambió de celular? Enviar su tarjeta» en la ficha del cliente. Abre WhatsApp con el mensaje y el enlace **al celular registrado** (no a un número escrito) y permite copiar el enlace. Se cierra al hacer otra búsqueda.
- Pruebas: `tests/db/h9.sql` (sesión válida, sesión inventada o de otro negocio, anónimo sin permiso, y que `enroll_customer` sigue sin devolver el token), 2 unitarias y 2 e2e: 127 unitarias y 47 e2e en total.
- Pendiente (`TODO(decisión)`): «cambiar celular» desde la ficha del cliente (hoy quien cambia de número empieza de cero) y registrar quién pidió el enlace.
- Nota de despliegue: hay que aplicar la migración en la base de datos antes de que el botón funcione.

### Piloto de un negocio de visita espaciada

- `docs/PILOTO-LUBRIMAX.md`: plan de caso de éxito con un lubricentro/estética automotriz (lavados y extras): configuración propuesta, preguntas al dueño, medición y criterio de «no hay caso».

### Marketing: documentación del anuncio y del video UGC

- `docs/PRODUCCION-ANUNCIO.md` explica cómo se hizo el anuncio (Remotion, locución, sincronización) y deja la regla de crédito «Desarrollado por Nexia Lab».
- Fuente del anuncio en `marketing/anuncio-remotion/` (independiente de la app; fuera de lint, tipos y formato).
- `docs/UGC-VIDEO-PROMPT.md`: prompt listo para un video UGC de la clienta que sale del local con su regalo.
- Método fijo: los UGC se generan a mano en Flow; animaciones, subtítulos y textos van en Remotion.

### Acceso con correo y contraseña

- Ingreso y registro con correo y contraseña (mín. 8 caracteres), sin correos en cada ingreso. El enlace por correo sigue como alternativa («Prefiero recibir un enlace»). Motivo: en el celular, la app instalada y el navegador guardan la sesión por separado, y el enlace del correo abre el navegador, no la app.
- Nueva sección «Cuenta» en el panel para crear o cambiar la contraseña (quien ya entraba con enlace no tiene una todavía).
- Mensajes de error en español para credenciales incorrectas, correo sin confirmar, contraseña débil, correo ya registrado y límite de correos.
- Sin migración: Supabase maneja las contraseñas. Requiere mantener «Confirm email» activado (ver `docs/DEPLOY.md`).

### Acceso: enlace entre dispositivos y mensaje de límite de correos

- Diagnóstico con los logs de Supabase: «No pudimos enviar el enlace» era el límite de correos del servicio gratuito (`429 over_email_send_rate_limit`) y «misma sesión» era el flujo PKCE (`bad_code_verifier`): el enlace solo servía en el navegador que lo pidió.
- Nueva ruta `/auth/confirm` (`verifyOtp` con `token_hash`), que no depende del navegador. Requiere cambiar la plantilla de correo en Supabase (pasos en `docs/DEPLOY.md`); `/auth/callback` sigue funcionando.
- El error de límite de correos ahora se explica por separado; los textos piden abrir el enlace donde se pidió y pedir solo uno.

### Acceso: Google oculto hasta que esté activado

- El botón «Continuar con Google» llevaba a un error de Supabase («Unsupported provider: provider is not enabled») porque el proveedor no está habilitado en el proyecto. Ahora solo se muestra con `NEXT_PUBLIC_GOOGLE_AUTH=true`; sin ella queda el acceso por enlace al correo. Instrucciones en `docs/DEPLOY.md`.

### Monto de cada compra visible para el cliente (opcional)

- Migración `20260110000000_h8_monto_visible.sql`: columna `programs.show_amounts` (apagada por defecto) y `get_card` entrega el monto de cada suma en «Mis movimientos» solo si el dueño la activó. La corrección de una suma muestra el mismo monto con signo menos; los canjes no llevan monto.
- Panel → Programa: casilla «Mostrar a mis clientes el monto de cada compra» (recomendada para programas que acumulan por dinero). El cliente ve, por ejemplo, «Sumaste 25 puntos · $25.000». Nunca ve quién lo atendió ni el motivo interno de una anulación.
- Pruebas: `tests/db/h8.sql` (apagado, activado, anulación y reversión), validación de la casilla, formato del monto y un e2e que comprueba que el monto aparece solo al activarlo: 121 unitarias y 44 e2e en total.
- Nota de despliegue: hay que aplicar la migración en la base de datos antes de que el panel guarde el programa (la columna nueva viaja en el guardado).

### «Mis movimientos» en la tarjeta del cliente

- Migración `20260109000000_h7_movimientos_cliente.sql`: `get_card` incluye las últimas 10 operaciones de la tarjeta (suma, canje, corrección). Cada compra repetida queda así registrada en las dos partes: el comerciante la ve en `/app/transacciones` y en la ficha del cliente, y el cliente la ve en su tarjeta, que se actualiza sola cada 10 s.
- Privacidad: el cliente ve solo el tipo, la cantidad, el nombre del premio canjeado y la fecha en hora de Chile. No ve el monto de la compra, quién la registró ni el motivo interno de una anulación (se muestra como «Corrección»). Test `tests/db/h7.sql`.
- La sección aparece siempre; sin operaciones dice «Aún no tienes movimientos». Si la app se despliega antes que la migración, la sección queda vacía en lugar de fallar.
- Pruebas: 3 unitarias (textos, signo y fecha en hora de Chile) y el e2e del flujo completo verifica la suma y el canje en la tarjeta de la clienta: 119 unitarias y 43 e2e en total.

### Cambio de nombre: PuntoFiel → Soy Fiel

- «PuntoFiel» ya existía como app en la App Store (mismo rubro), así que la marca pasa a **Soy Fiel**. Se cambió en landing, ingreso/registro, panel, caja, títulos de página, textos legales, manifest, metadatos de iOS, README y guías. El nombre de la app vive en `src/lib/brand.ts`.
- No se tocan `SPEC.md`, `CLAUDE.md`, `mockup/`, `supabase/schema.sql` ni la migración inicial (documentos de origen). Las entradas antiguas de este changelog conservan el nombre de trabajo.
- TODO(decisión): confirmar el dominio (.cl en NIC Chile) y la marca en INAPI antes de imprimir material; ícono y logotipo propios (el actual es provisorio); renombrar el proyecto de Vercel y su URL `puntofiel-demo.vercel.app`.

### App móvil instalable (PWA)

- App del comerciante: `manifest.webmanifest` en la raíz (abre en `/app`, pantalla completa, atajos «Abrir caja» y «Clientes» al mantener presionado el ícono en Android, ícono adaptable). Se instala desde el navegador sin tiendas. La tarjeta del cliente sigue con su propio manifest por tarjeta (`/t/<token>`), así que cada uno instala lo suyo.
- Botón «Agregar a pantalla de inicio» (con ayuda para iPhone) al pie del panel y en la pantalla del PIN de la caja; se oculta si ya está instalada.
- Metadatos de iOS (`apple-touch-icon`, modo app). Nombre de marca en `src/lib/brand.ts`. TODO(decisión): ícono propio; hoy se reutiliza el ícono actual.
- e2e del manifest: 43 en total.

### Rediseño visual

- Tema cálido: fondo crema, bordes y grises con tinte cálido, ámbar (`--warm`) para destacar y radio de esquinas mayor. El verde de marca `#0F766E` no cambia; las tarjetas del cliente siguen tomando el color de cada negocio.
- Botones (44 px en celular), campos y selectores más grandes para el dedo; tarjetas con sombra suave.
- Landing con tarjeta de ejemplo en el hero, íconos (lucide), plan Pro destacado y encabezado fijo. Los textos y la estructura que verifican los e2e no cambian.
- Tarjeta del cliente, inscripción, ingreso/registro, panel (navegación e indicadores) y modo caja con la misma identidad. Solo estilos: sin cambios de lógica.
- Componentes de 21st.dev adaptados a los tokens del proyecto (se conservan estructura y animaciones, no su estilo visual): «Hero with Mockup» (@serafimcloud, id 1492) para el hero de la landing, con una maqueta del producto real (tarjeta del cliente y panel) en lugar de una captura genérica, y la tarjeta central oscura de «Growth Plans» (@uilayout.contact, id 18932) para el plan Pro. Sin el interruptor mensual/anual: TODO(decisión) si habrá precio anual. El código nuevo pasó la revisión `check` de 21st.

### H6 — Planes y pulido

- Migración `20260108000000_h6_planes.sql`: tabla `plan_limits` (clientes 50 / 1.000 / 5.000, personas en el equipo 1 / 5 / 15, campañas solo en Pro y Plus) aplicada en servidor por `enroll_customer` (`limite_clientes`), `invite_staff` (`limite_equipo`, cuenta miembros más invitaciones pendientes) y un trigger sobre `campaigns` (`plan_sin_campanas`). `plan_usage` entrega el uso a los miembros.
- Seguridad: el dueño podía editar `businesses.plan` (la política de UPDATE no limitaba columnas) y regalarse el plan Plus. Ahora solo puede editar nombre, color y logo; el plan lo cambia la plataforma.
- Panel: «Plan X · N de M clientes» con aviso desde el 80 % del tope, mensajes de límite en inscripción y equipo (el cliente final no ve nombres de planes) y `/app/campanas` explica que requiere Pro.
- Landing `/`: propuesta, cómo funciona, qué incluye, planes (catálogo `PLAN_CATALOG`, con un test que lo compara con los topes de la migración) y enlaces a registro, ingreso y privacidad. TODO(decisión): precios definitivos y pasarela de pago.
- Corrección global de tipografía: `--font-sans` era una referencia circular (generada por shadcn) y las variables de Geist estaban en `<body>` mientras la regla `html { font-sans }` las necesitaba en `<html>`; toda la app se veía en serif. Ahora usa Geist con respaldo sans-serif.
- e2e del flujo completo caja→cliente con dos personas (la clienta se inscribe, la dueña suma y canjea desde `/caja`, la tarjeta se actualiza sola): 42 e2e en total.
- Lighthouse móvil de `/t/[token]` (producción, 4G lenta simulada): rendimiento 99, accesibilidad 100, buenas prácticas 100, FCP 0,8 s, LCP 2,0 s, CLS 0. Se corrigieron el nombre accesible de la barra de avance y el contraste del encabezado de la tarjeta.
- `docs/DEPLOY.md`: guía de puesta en línea (proyecto Supabase, URLs de redirección, variables de Vercel, Root Directory `fidelizacion-pyme`, cambio manual de plan).
- Test `tests/db/h6.sql`; un e2e de la tarjeta que fallaba de forma intermitente (el evento llegaba antes de hidratar) ahora reintenta el evento.

### H5 — Panel

- Migración `20260107000000_h5_panel.sql`: `dashboard_kpis` (clientes activos 30 d, visitas por semana, tasa de retorno, canjes, cerca del premio, ticket promedio) y `campaign_segment` (inactivos 30 d, cerca del premio, cumpleaños del mes en hora de Santiago, todos). Solo el dueño; las operaciones anuladas no cuentan. Test `tests/db/h5.sql`.
- `/app`: dashboard con los KPIs de SPEC §11 (el ticket promedio solo en modo puntos); el staff ve un acceso a la caja y a Equipo en vez de métricas.
- `/app/clientes`: lista con buscador por nombre o celular (términos saneados contra inyección de filtros); `/app/clientes/[id]`: ficha, historial, descarga de sus datos en JSON y borrado con confirmación (derechos de acceso y supresión, solo dueño).
- `/app/transacciones`: últimas 100 operaciones con enlace a la ficha. La navegación oculta las secciones de dueño al staff.
- `/app/campanas`: segmentos (inactivos, cerca del premio, cumpleaños, todos), mensaje editable con `{nombre}` y `{negocio}`, enlace `wa.me` por cliente (el envío es manual, el servidor no manda nada) e historial guardado en `campaigns`.
- Tests: helpers del panel y de campañas (111 unit en total) y 10 e2e nuevos (39 e2e en total).

### H4 — Caja

- Migración `20260105000000_h4_caja.sql`: PIN con bloqueo (5 intentos → 15 min), sesión de caja atada a usuario y negocio (8 h), `find_card`, `add_transaction`, `redeem_reward` y `void_transaction` (anulación como transacción inversa con motivo), transacciones inmutables, invitaciones de staff y protección del último dueño. Tests en `tests/db/h4.sql`.
- `/caja` (celular): desbloqueo con PIN, búsqueda por celular o QR con la cámara, sumar en 2 toques (monto o sello), cuenta regresiva del antifraude, canjear premios, anular con motivo y, si el cliente no existe, QR de inscripción del local. Mensajes de error en español.
- Migración `20260106000000_h4_equipo.sql`: `has_pin` (el hash del PIN sigue sin ser legible; solo se sabe si mi PIN existe). Test `tests/db/h4_equipo.sql`.
- `/app/equipo`: definir o cambiar mi PIN de caja, invitar cajeros por correo, ver equipo e invitaciones pendientes, cancelar invitaciones y quitar cajeros (solo el dueño). `/auth/callback` llama a `accept_invitations()` al iniciar sesión. TODO(decisión): envío del correo de invitación.
- Tests: mapeos de error de caja y de equipo (96 unit) y 13 e2e nuevos contra el Supabase falso ampliado (29 e2e en total).

### H3 — Cliente

- Migración `20260104000000_h3_cliente.sql`: RPC públicas `get_public_business`, `enroll_customer` (exige consentimiento; un celular ya inscrito no entrega la tarjeta existente), `get_card` (sin ids internos), `export_card_data` y `delete_card_data` (derechos de acceso y supresión). Restricciones de formato en `customers`.
- `/u/[slug]`: inscripción con nombre, celular `+56 9`, cumpleaños opcional y consentimiento sin marcar de antemano; recuerda la tarjeta en el celular.
- `/t/[token]`: tarjeta con sellos o puntos, QR personal, premios, actualización automática (sondeo cada 10 s y al volver a la app), «Agregar a pantalla de inicio», descargar y borrar mis datos.
- PWA: manifest por tarjeta con el color del negocio, service worker para ver la última tarjeta sin señal, `Referrer-Policy: no-referrer` en `/t/*`.
- `/privacidad` (borrador) y página 404 en español.
- Tests: `tests/db/h3.sql`, helpers de tarjeta y validación (62 unit) y e2e del flujo completo contra un Supabase falso (16 e2e).

### H2 — Programa y premios

- Migración `20260103000000_h2_programa_premios.sql`: validez de la configuración (sellos requieren meta, puntos requieren puntos por mil), un programa activo por negocio, tipo bloqueado cuando ya hay tarjetas, premios que no pueden colgar del programa de otro negocio, color y logo validados.
- `/app/programa`: programa de sellos o puntos (meta, monto mínimo, puntos por $1.000, vencimiento, minutos antifraude) y marca (nombre, color, logo por enlace https).
- `/app/premios`: catálogo CRUD (un premio ya canjeado se desactiva en vez de borrarse) y QR del local hacia `/u/[slug]` descargable en SVG.
- Panel con navegación y checklist de puesta en marcha.
- `tests/db/h2.sql` y 16 tests nuevos de validación (45 en total).

### H1 — Auth y negocio

- Migración `20260102000000_h1_auth_negocio.sql`: RPC `create_business` (negocio + membresía de dueño), políticas RLS por rol (miembros leen, solo el dueño escribe configuración, tablas operativas solo vía RPC), `search_path` fijo y permisos explícitos en las funciones.
- `tests/db/rls.sql`: aislamiento entre negocios, límites del staff y acceso anónimo; corre en CI con `scripts/verify-migration.sh`.
- Ingreso sin contraseña: `/login` y `/registro` (enlace mágico + Google), `/auth/callback`, middleware que refresca la sesión y protege `/app`, `?next=` validado contra open-redirect.
- `/app/nuevo` crea el negocio (Zod + server action → RPC, enlace `/u/[slug]` sugerido desde el nombre); `/app` es un panel provisional (el dashboard es H5).
- Vitest: validaciones y `slugify` (29 tests). Playwright: pantallas de acceso y guardia de `/app`.

### H0 — Setup

- Proyecto Next.js 15 (App Router) + TypeScript + Tailwind v4 + shadcn/ui (color de marca `#0F766E`).
- Dependencias base: Supabase (`@supabase/ssr`), Zod, TanStack Query; `src/lib/env.ts` valida las variables públicas.
- Supabase local (`supabase/config.jsonc`, `seed.sql`) y migración inicial `supabase/migrations/20260101000000_init.sql`, idéntica a `supabase/schema.sql` (verificado por `scripts/check-init-migration.mjs`).
- `scripts/verify-migration.sh` + `tests/db/`: aplica las migraciones a un Postgres limpio y comprueba tablas, RLS activo y RPCs.
- Vitest (helpers CLP / teléfono `+56 9`) y Playwright (humo mobile).
- CI en `.github/workflows/fidelizacion-pyme.yml`: formato, lint, tipos, tests, build, e2e y migración.
- Spec, esquema SQL y maqueta inicial.
