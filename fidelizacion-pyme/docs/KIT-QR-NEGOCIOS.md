# Kit de QR por negocio — Soy Fiel

Cada negocio necesita su propio QR: el cliente lo escanea, deja su nombre y celular, y su tarjeta queda en el teléfono. Este kit genera, **desde una lista de negocios**, el material listo para imprimir: afiche, sticker de mostrador, tarjeta de mesa y el QR suelto, con las instrucciones de uso para cada local.

> Creado en la fase de lanzamiento. No toca el código de la app: es un generador aparte (`marketing/qr-kit/`) que usa la misma librería de QR (`qrcode`) y el mismo enlace que ya muestra la pantalla **Premios y QR** del panel.

## 1. Qué hay en el repositorio

| Ruta                                | Qué es                                                                               |
| ----------------------------------- | ------------------------------------------------------------------------------------ |
| `marketing/qr-kit/generar.mjs`      | Generador. Lee el CSV y escribe una carpeta por negocio.                             |
| `marketing/qr-kit/negocios.csv`     | Lista de negocios (`slug,nombre,programa,meta,premio`). Los 3 últimos son ficticios. |
| `marketing/qr-kit/ejemplos/<slug>/` | Resultado de ejemplo ya generado (SVG + PNG; PDF solo del negocio de la demo).       |

El enlace de cada QR es `BASE/u/<slug>`, exactamente el mismo que arma el panel («Premios y QR»). Si el negocio cambia su `slug`, el QR impreso deja de servir: ver la advertencia de la sección 3.

## 2. Cómo se usa

Desde `fidelizacion-pyme/`:

```bash
# 1) Edita marketing/qr-kit/negocios.csv (una fila por negocio)
# 2) Genera
node marketing/qr-kit/generar.mjs \
  --base https://TU-DOMINIO \
  --csv marketing/qr-kit/negocios.csv \
  --out marketing/qr-kit/salida \
  --pdf
```

- `--base` (obligatorio): dirección pública de la app, con `https://` y sin barra final.
- `--pdf`: además genera PDF y una vista previa PNG. Necesita Playwright con Chromium; en este entorno: `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`.
- `--sin-credito`: quita el pie «Desarrollado por Nexia Lab» (por defecto **aparece**, por regla de marca).
- La carpeta `salida/` no se sube al repositorio: es material de trabajo por cliente.

Columnas del CSV:

| Columna    | Valores                                                                     |
| ---------- | --------------------------------------------------------------------------- |
| `slug`     | El del negocio en la app (`/u/<slug>`). Solo minúsculas, números y guiones. |
| `nombre`   | Como se muestra en el afiche.                                               |
| `programa` | `sellos` o `puntos`.                                                        |
| `meta`     | Sellos o puntos necesarios para el premio. Debe **coincidir con el panel**. |
| `premio`   | Texto del premio, igual al configurado en el panel.                         |

## 3. Reglas que no se pueden saltar

1. **El QR es permanente.** Una vez impreso no se corrige. No se imprime material definitivo con el dominio provisional de la demo (`puntofiel-demo.vercel.app`): cuando se defina el dominio, el material impreso quedaría apuntando a una dirección que se abandonará. Alternativas, a decidir (`TODO(decisión)`):
   - **Esperar el dominio definitivo** (recomendado) y recién ahí imprimir.
   - Si hay que imprimir antes: un **dominio propio que redirija** a la app, para poder cambiar el destino sin reimprimir.
2. **Probar antes de imprimir.** Escanear con dos celulares distintos (uno Android, uno iPhone) y confirmar que abre la inscripción del negocio correcto. Imprimir **1 unidad**, dejarla 24 horas en el local y recién ahí el resto.
3. **El negocio debe existir en la app.** En la demo solo existe `helados-calientes`; los otros tres son ficticios y su enlace da «no encontrado» (es lo esperado: están para mostrar el formato).
4. **Premio y meta = panel.** Si el afiche dice «8 sellos» y el panel exige 10, el primer cliente lo reclama al dueño en la caja.
5. **Sin promesas de más.** El afiche solo dice lo que el producto hace hoy: se inscribe sin instalar nada, se juntan sellos o puntos, se canjea un premio.

## 4. Las cuatro piezas

| Pieza                    | Tamaño              | Dónde va                                                                            |
| ------------------------ | ------------------- | ----------------------------------------------------------------------------------- |
| `afiche-a5`              | A5 (148 × 210 mm)   | Junto a la caja, a la altura de los ojos. Es lo primero que ve el cliente al pagar. |
| `sticker-mostrador-10cm` | 10 × 10 cm, redondo | Sobre el mostrador o el datáfono, donde el cliente apoya el celular.                |
| `tarjeta-mesa-a6`        | A6 horizontal       | Sobre las mesas o el mesón de espera.                                               |
| `qr-solo`                | Vectorial           | Vitrina, bolsas, boletas, stickers de delivery, historias de Instagram.             |

Cada carpeta incluye un `LEEME.md` con el texto de caja de 10 segundos, textos para historia de Instagram y WhatsApp, y un checklist previo a imprimir.

## 5. Especificaciones de impresión

- **Tamaño mínimo del QR: 4 cm de lado.** Con 6 cm o más se lee desde un metro.
- Borde blanco alrededor del QR (el kit lo incluye): no recortar pegado ni ponerlo sobre dibujos.
- Tinta oscura sobre fondo claro, **papel o sticker mate** (el brillo refleja la luz y no lee).
- Corrección de errores nivel M: tolera un roce o una pequeña mancha, pero no tapes el QR con el logo ni lo deformes.
- Impresión sugerida: A5 en papel couché mate o similar; el sticker, vinilo adhesivo mate con laminado. Los precios de imprenta se cotizan en 2–3 lugares (`TODO(decisión)`: no hay cifras en este documento a propósito).

## 6. Verificación hecha

- Los 12 PNG de ejemplo (afiche, sticker y tarjeta de mesa × 4 negocios) se leyeron con un decodificador independiente (jsQR): **12 de 12** entregaron exactamente `https://puntofiel-demo.vercel.app/u/<slug>`.
- El enlace del negocio de la demo (`/u/helados-calientes`) respondió HTTP 200 en vivo.
- **No verificado:** lectura con celulares reales en papel impreso; calidad en impresión de imprenta. Por eso la regla 2.

## 7. Estrategia de uso del QR (más allá del mostrador)

El QR no es solo un afiche: es el punto de partida de todo el flujo y se puede pensar como canal.

| Idea                                    | Cómo                                                                                         | Estado                                                        |
| --------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **Un QR por local**                     | Cada negocio tiene el suyo; si hay sucursales, cada una un `slug` distinto o se decide cuál. | Hoy un negocio = un enlace (`TODO(decisión)`)                 |
| **QR por canal** para medir             | Un mismo negocio con variantes: mostrador, bolsa, delivery… el enlace llevaría `?utm_…`.     | La app **no guarda** el origen hoy (`TODO(decisión)`)         |
| **Foto del QR en el mostrador**         | Material para contenido: «Aquí ya hay QR» (con permiso del negocio).                         | Se puede hacer ya                                             |
| **Pie «¿Tienes un negocio?»**           | Que la tarjeta del cliente invite a otros negocios a crear su programa.                      | Requiere cambio de producto (ver `docs/IDEAS-LANZAMIENTO.md`) |
| **QR propio de Soy Fiel** (para ferias) | Un QR que lleve a la landing o a la demo, con UTM, para afiches de ferias y stands.          | Se puede hacer ya con cualquier generador                     |

## 8. Variantes por rubro (para el `LEEME` y la caja)

La frase de caja se adapta al ritmo del negocio. Siempre cortas, sin prometer lo que el producto no hace.

| Rubro      | Frase de caja (10 s)                                                                                             |
| ---------- | ---------------------------------------------------------------------------------------------------------------- |
| Café       | «¿Tienes nuestra tarjeta? Escanea el QR y tu café de hoy ya suma. Al octavo, el siguiente va por la casa.»       |
| Barbería   | «Escanea el QR antes de irte: cada corte suma un sello. Al sexto, el siguiente corte es gratis.»                 |
| Heladería  | «Escanea y tu helado de hoy ya cuenta. Juntas ocho y te llevas uno gratis.»                                      |
| Peluquería | «Escanea el QR y tus puntos quedan en tu celular. A los 500, lavado y brushing de regalo.» _(premio de ejemplo)_ |
| Jugos y té | «Escanea el QR y tu vaso de hoy suma. Con ocho, el siguiente es nuestro.»                                        |

Los premios y metas son **ejemplos**: los define cada dueño y deben coincidir con su panel.

## 9. Pendientes

- [ ] Definir dominio definitivo (o redirección propia) antes de imprimir nada duradero.
- [ ] Cotizar impresión (afiches, stickers) en 2–3 imprentas locales.
- [ ] Probar el material impreso con celulares reales y ajustar tamaño si hace falta.
- [ ] Decidir si se registra el origen de cada inscripción (QR de mostrador vs. otros) — requiere producto.
- [ ] Agregar una pieza «QR de Soy Fiel» para ferias y stands (apunta a la landing con UTM).
