# Auditoría web express: nexialab.pro

Revisión de diciembre de 2026 del sitio publicado, desde un servidor y en una pantalla simulada de 390 px. No incluye Search Console, posiciones en Google, Core Web Vitals reales ni prueba de formularios o chat.

## Corregir ahora

| # | Hallazgo | Por qué importa | Arreglo | Esfuerzo |
|---|---|---|---|---|
| 1 | `servicios.html` y `casos.html` descargan React de desarrollo y Babel (unos 4,2 MB de 4,5 a 4,7 MB) | Gasta datos y puede demorar la página en celulares | Quitar el panel de ajustes de diseño y sus 3 librerías | Bajo |
| 2 | `servicios.html` mide 520 px de ancho en una pantalla de 390 px: las tarjetas de servicios se salen | El visitante ve el texto cortado o debe arrastrar | Ajustar `.detail-card` en móvil | Bajo |
| 3 | Un artículo enlaza a `blog/blog-index.html`, que no existe | Lleva a un error 404 | Apuntar a `/blog/` | Muy bajo |

## Mejorar después
- El título de `casos.html` tiene 17 caracteres: conviene que diga qué casos y para quién.
- El repositorio `nexialab1` está desactualizado respecto del sitio publicado. Publicar desde él podría borrar cambios. Además tiene `la-serena.html`, que en el sitio real da 404: decidir si se publica.

## Lo que está bien
- El inicio es liviano (0,32 MB) y no usa esas librerías.
- Las URL del sitemap responden.
- Las páginas principales tienen descripción, URL canónica e imagen para compartir.
