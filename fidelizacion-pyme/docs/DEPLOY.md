# Puesta en línea (Supabase + Vercel)

Pasos para publicar una demo o el producto. Los pasos 1–3 los hace una persona con acceso a las cuentas:
nada de esto está hecho todavía (ver «Pendientes que requieren a una persona» en `GOAL.md`).

## 1. Supabase (nube)

1. Crea un proyecto en <https://supabase.com> (región cercana a Chile, p. ej. São Paulo).
2. Aplica las migraciones **en orden** (`supabase/migrations/*.sql`): con la CLI, `supabase link --project-ref <ref>` y `supabase db push`.
   La primera (`20260101000000_init.sql`) es el esquema inicial; las demás son H1–H6.
3. **Authentication → URL Configuration**:
   - Site URL: la URL pública del sitio (p. ej. `https://soyfiel.vercel.app`).
   - Redirect URLs: `https://<tu-dominio>/auth/callback` (y `http://localhost:3000/auth/callback` para desarrollo).
4. **Authentication → Providers**: deja activo «Email» (enlace mágico). Para Google, crea las credenciales OAuth en Google Cloud, pégalas ahí y después agrega la variable `NEXT_PUBLIC_GOOGLE_AUTH=true` en Vercel (y vuelve a desplegar): hasta entonces el botón «Continuar con Google» no se muestra, porque con el proveedor apagado Supabase responde «provider is not enabled».
   Sin SMTP propio, Supabase limita los correos por hora: para producción configura un SMTP (Resend, SES…). TODO(decisión): proveedor de correo.
   **Contraseña:** el ingreso y el registro usan correo y contraseña (el enlace por correo queda como alternativa). Deja **Confirm email activado** en Authentication → Sign In / Providers → Email: las invitaciones del equipo se aceptan por correo, y sin esa confirmación cualquiera podría registrarse con el correo de alguien invitado. Quien ya entraba con enlace crea su contraseña en «Cuenta» (panel).
   **Enlace que funciona desde cualquier dispositivo:** en **Authentication → Email Templates** edita las plantillas «Magic Link» y «Confirm signup» y cambia el botón/enlace por
   `<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/app">Ingresar a Soy Fiel</a>`
   (para «Confirm signup» usa `type=signup`). Así el enlace no depende del navegador que lo pidió. Con la plantilla original, el enlace solo funciona en el mismo navegador y dispositivo.
5. Copia **Project URL** y la **anon / publishable key** (Settings → API). La clave `service_role` **no** se usa en este proyecto y no debe ir en Vercel ni en el repositorio.

## 2. Vercel

1. «Add New → Project» e importa el repositorio.
2. **Root Directory: `fidelizacion-pyme`** (el repositorio también contiene otro sitio en la raíz). Framework: Next.js (se detecta solo); pnpm se detecta por `pnpm-lock.yaml`.
3. Variables de entorno (Production y Preview):

   | Variable                        | Valor                                                                                        |
   | ------------------------------- | -------------------------------------------------------------------------------------------- |
   | `NEXT_PUBLIC_SUPABASE_URL`      | Project URL del paso 1                                                                       |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon / publishable key                                                                       |
   | `NEXT_PUBLIC_SITE_URL`          | URL pública final, sin barra al final (la usan el QR de inscripción y los enlaces de acceso) |

   `NEXT_PUBLIC_*` se fija en el _build_: si cambias el dominio, vuelve a desplegar.

4. Despliega. El primer inicio de sesión llega por correo; entra a `/registro`, crea el negocio en `/app/nuevo`, configura programa y premios, define tu PIN en `/app/equipo` y prueba `/caja`.

## Datos de demostración (opcional)

Para mostrar el producto sin partir de cero: ingresa una vez por `/registro` con tu correo y ejecuta `supabase/demo-seed.sql` en el editor SQL de Supabase, cambiando `__EMAIL__` por ese correo. Crea «Café Peñuelas» (plan Pro) con programa de 8 sellos, 2 premios, 10 clientes y 75 operaciones de los últimos 60 días; el PIN de caja queda en `1234`. Se puede repetir sin duplicar datos. Los celulares de demostración (`+56 9 1100 00XX`) son ficticios: para probar la inscripción real usa tu propio número en `/u/cafe-penuelas`.

## 3. Después del primer despliegue

- Cambiar el plan de un negocio (Pro / Plus) se hace a mano hasta decidir la pasarela de pago, desde el editor SQL de Supabase:
  `update businesses set plan = 'pro' where slug = '<slug>';`
  (el dueño no puede editar su propio plan; lo impide la migración de H6).
- Todo negocio nuevo parte en `trial` por 14 días (`businesses.trial_ends_at`). Para alargar una prueba o dejar un piloto sin cobro: `update businesses set trial_ends_at = now() + interval '30 days' where slug = '<slug>';` o pasarlo a `pro`. Al vencer sin plan de pago el negocio queda en pausa (no suma ni inscribe; se puede canjear).
- Revisar y publicar `/privacidad`: es un borrador y requiere revisión legal.
- Probar en un celular real: inscripción por QR, «Agregar a pantalla de inicio» y la cámara del escáner en `/caja` (requiere HTTPS).

## Verificación de rendimiento (referencia)

Lighthouse móvil sobre `/t/[token]` (build de producción, simulación de 4G lenta, Chromium local, backend simulado):
rendimiento 99, accesibilidad 100, buenas prácticas 100; FCP 0,8 s, LCP 2,0 s, CLS 0. SEO no aplica: las tarjetas llevan `noindex` a propósito.
Conviene repetir la medición contra el despliegue real (Supabase en la nube añade latencia de red).
