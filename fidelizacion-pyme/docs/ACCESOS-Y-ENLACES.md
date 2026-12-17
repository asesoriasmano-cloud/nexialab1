# Accesos y enlaces — Soy Fiel (hoja para salir a vender)

> Dominio **provisional** de la demo: `https://puntofiel-demo.vercel.app`. Cuando se defina el dominio definitivo, todos los enlaces de abajo cambian solo en la parte del dominio; las rutas son las mismas. Estado al 17 dic 2026: la última versión del código está publicada en producción (despliegue «Ready» en Vercel) y las páginas públicas respondían correctamente.

## 1. Las páginas, en una tabla

| Para qué                                                    | Enlace                                                   | Quién la usa               |
| ----------------------------------------------------------- | -------------------------------------------------------- | -------------------------- |
| **Descripción de la app** (la página para mostrar y vender) | `https://puntofiel-demo.vercel.app/`                     | El negocio que te conoce   |
| **Registro del negocio** (crear su cuenta)                  | `https://puntofiel-demo.vercel.app/registro`             | El dueño o dueña           |
| Ingresar (quien ya tiene cuenta)                            | `https://puntofiel-demo.vercel.app/login`                | Dueño y cajeros            |
| **Panel del negocio**                                       | `https://puntofiel-demo.vercel.app/app`                  | Dueño                      |
| **Modo caja** (sumar sellos, canjear premios, con PIN)      | `https://puntofiel-demo.vercel.app/caja`                 | Dueño y cajeros            |
| **Inscripción de clientes, una por negocio** (la del QR)    | `https://puntofiel-demo.vercel.app/u/<slug-del-negocio>` | Los clientes del negocio   |
| Tarjeta del cliente                                         | `https://puntofiel-demo.vercel.app/t/<clave-personal>`   | Cada cliente (es personal) |
| Privacidad                                                  | `https://puntofiel-demo.vercel.app/privacidad`           | Todos                      |

**Demo para mostrar en vivo:** `https://puntofiel-demo.vercel.app/u/helados-calientes` (es la inscripción de un negocio de prueba con datos ficticios).

## 2. «¿Cuál es la página de registro de cada negocio?» — son dos cosas distintas

1. **Registro del negocio (el que te compra Soy Fiel):** es **una sola página para todos**: `/registro`. Cada negocio crea ahí su cuenta, y después le pide un nombre y un enlace propio (el _slug_, por ejemplo `lubrimax`).
2. **Registro de los clientes de cada negocio:** es **una página por negocio**: `/u/<slug>`. Es la que abre el QR que se pega en el mostrador. Nombre y celular del cliente, con su consentimiento. Ejemplo: `/u/lubrimax`.

## 3. Pasos para dejar andando a un negocio (≈10 minutos)

1. El dueño abre `/registro`, crea su cuenta (correo y contraseña) y **confirma el correo**.
2. Entra a `/app/nuevo`: pone el nombre del negocio y su enlace (_slug_).
3. En **Programa** elige sellos o puntos; en **Premios y QR** agrega el premio y descarga el QR (el mismo enlace `/u/<slug>`).
4. En **Equipo** define el PIN de la caja (y, si hay cajero, lo invita con su correo).
5. En el mostrador: QR visible y la frase de caja de 10 segundos. Para sumar: `/caja` → PIN → buscar por celular → «+1 sello».

## 4. Lo que hay que saber antes de salir a vender

- **Correo de confirmación:** el servicio gratuito de Supabase envía pocos correos por hora (del orden de 2 para todo el proyecto). Si se registran varios negocios seguidos, algunos no recibirán el correo de confirmación. **Para salir a vender en volumen hay que configurar un servicio de correo propio** (Resend, Brevo u otro). Mientras tanto: registrar de a uno, con tiempo.
- **El enlace de confirmación se abre en el mismo celular o navegador donde se hizo el registro.** Si el dueño lo abre en otro equipo, falla. Indícaselo.
- **Oferta:** todo negocio nuevo parte con **14 días de prueba sin costo y sin tarjeta**, con las capacidades del plan de entrada (hasta 1.000 clientes, 5 personas, campañas). Después, **plan Pro desde $24.990 al mes** (Plus, $39.990, es solo una propuesta). **Ya no existe un plan gratis permanente.** Al vencer la prueba el negocio queda en pausa (no suma ni inscribe; los clientes todavía pueden canjear lo ganado) hasta que el equipo le pase el plan a mano; el cobro aún no está automatizado. **Requiere aplicar la migración `20260112000000_h10_prueba_14_dias.sql` en Supabase.**
- **Si un cliente cambia de celular:** en `/caja` se busca por su número y se toca «¿Cambió de celular? Enviar su tarjeta». **Requiere haber aplicado la migración H9 en Supabase** (pendiente; ver `docs/CHANGELOG.md`).
- **QR impresos:** no imprimir nada definitivo con el dominio provisional (ver `docs/KIT-QR-NEGOCIOS.md`).
- **La app no guarda aún de dónde llegó cada cuenta:** pregunta «¿cómo nos conociste?» y anótalo en `marketing/ventas/pilotos-seguimiento.csv`.

## 5. Para el pitch

- **Frase:** «Que tus clientes vuelvan, una y otra vez.» Tarjeta de sellos o puntos que vive en el celular del cliente, sin app. Desarrollado por Nexia Lab.
- **Demo de 2 minutos y respuestas a objeciones:** `docs/GUIONES-CONTENIDO.md` y `docs/PLAYBOOK-VENTAS-LOCAL.md`.
- **Afiche y QR de cada negocio:** `docs/KIT-QR-NEGOCIOS.md` (ejemplos en `marketing/qr-kit/ejemplos/`).
- **Video:** anuncio de 23 s con portada y cierre de Nexia Lab.

## 6. Accesos privados (no van en este documento)

Las cuentas de administración (Supabase, Vercel, GitHub) y las credenciales de tu usuario **no se escriben en el repositorio**. Si necesitas una lista de ellas, guárdala en un gestor de contraseñas.
