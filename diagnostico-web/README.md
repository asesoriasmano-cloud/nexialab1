# Diagnóstico Web

Sistema para vender diagnóstico y arreglo de sitios a pymes, del prospecto al cierre.

## Instalar

    npm install && npx playwright install chromium
    cp config.ejemplo.json config.json    # tu marca, contacto y precios
    npm test

## Flujo

| Paso | Comando | Automático | Tú |
|---|---|---|---|
| Prospecto | `npm run dw -- nuevo sitio.cl --nombre X --contacto Y --correo Z` | registra | lo eliges |
| Diagnóstico | `npm run dw -- auditar sitio.cl` | mide y arma el PDF comercial ilustrado | **lo verificas** |
| Correo | `npm run dw -- correo sitio.cl` | redacta según la etapa | revisas y envías |
| Registrar | `npm run dw -- estado sitio.cl contactado` | fija el próximo recordatorio | |
| Buscar | `npm run dw -- buscar 10` | alojamientos con web y correo publicado | descartas los que no sirvan |
| Lote | `npm run dw -- lote 10` | audita, puntúa y redacta | **verificas** |
| Agenda | `npm run dw -- hoy` | lista lo vencido | lo haces |
| Propuesta | `npm run dw -- propuesta sitio.cl plan30` | PDF con IVA y aceptación | revisas y envías |
| Cierre | `npm run dw -- estado sitio.cl ganado` (o `perdido`) | | cobras y entregas |

Seguimiento: correo, +3 días, +5 días y se detiene. `baja` es definitivo.

Fuente de la búsqueda: © colaboradores de OpenStreetMap (ODbL). Se guarda solo el correo que el negocio publica.

## Reglas

- Nada se envía solo.
- Verifica cada hallazgo en el sitio antes de enviar: la detección es automática y puede fallar (por ejemplo, botones de WhatsApp cargados por un complemento).
- La velocidad cambia entre mediciones.
- `datos/`, `salida/` y `config.json` no se suben a git. Respáldalos.
- Contacta solo a empresas, con datos corporativos y opción de baja (Ley 19.496 y Ley 21.719; confirma tu caso con un abogado).
- Las condiciones de la propuesta son un borrador sin revisión legal.

## Pendiente

1. Búsqueda en otros rubros además de alojamiento.
2. Formulario "audita mi web" para recibir interesados.
3. Cobro, contrato e informe mensual de cuidado.
