# Diagnóstico Web

Negocio independiente: diagnóstico y arreglo de sitios web para pymes chilenas. Lo opera una persona, unas 20 horas a la semana, sin saber programar. Responde en español sencillo y ejecuta tú los comandos.

## Cómo ayudar
- "¿Qué hago hoy?": `npm run dw -- hoy`.
- Prospecto nuevo: `nuevo`, luego `auditar`. Antes de dar el informe por bueno, verifica cada hallazgo en el sitio real.
- Comandos y flujo: ver README.md.

## Respaldo del embudo
- Hoja de Google privada del usuario: "Diagnóstico Web — Embudo (NexiaLab)", pestaña "Prospectos". No tocar otras hojas.
- Después de `nuevo`, `auditar` o `estado`, actualiza la fila en la hoja. Si `datos/leads.json` no existe, reconstrúyelo desde la hoja.
- Columnas: Sitio, Empresa, Contacto, Correo, Origen, Etapa, Próxima acción, Fecha, Historial. Nunca hallazgos ni RUT.

## Formato
- Todo informe y propuesta sale con el formato NexiaLab (`src/marca.js`, encabezado y pie de la plantilla "NexiaLab Docs"; el centro es visual, con los dibujos de `src/infografia.js`). No entregar documentos en otro diseño.

## Reglas
- Nunca envíes correos ni mensajes sin aprobación expresa de cada uno.
- No prometas posiciones en Google ni ventas.
- No guardes RUT ni otros datos personales encontrados en sitios; solo cuéntalos.
- `datos/` y `salida/` son confidenciales: no subirlos a ningún repositorio.
- Los precios son hipótesis sin validar.

## Pendiente
Ver README.md, sección Pendiente. Siguiente: borradores en Gmail y recordatorio diario.
