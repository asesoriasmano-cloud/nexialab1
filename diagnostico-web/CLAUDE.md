# Diagnóstico Web

Negocio independiente: diagnóstico y arreglo de sitios web para pymes chilenas. Lo opera una persona, unas 20 horas a la semana, sin saber programar. Responde en español sencillo y ejecuta tú los comandos.

## Cómo ayudar
- "¿Qué hago hoy?": `npm run dw -- hoy`.
- Prospecto nuevo: `nuevo`, luego `auditar`. Antes de dar el informe por bueno, verifica cada hallazgo en el sitio real.
- Comandos y flujo: ver README.md.

## Rutina diaria (también la corre la tarea programada)
Meta: 10 borradores nuevos cada día hábil, de rubros mezclados (ver `src/rubros.js`), todo Chile. Sin gasto en contactos.
1. Si falta `datos/leads.json`, reconstrúyelo desde la hoja de respaldo (y `npm ci`).
2. Revisa Gmail por cada prospecto con correo:
   - Borrador que el usuario ya envió → `estado <dominio> contactado` (o la etapa siguiente).
   - Respondió → si pide baja, `estado <dominio> baja`; si le interesa, `reunion`. Avisa al usuario; no respondas tú.
   - Correo rebotado → `perdido`.
3. Sin respuesta y vencido (`hoy`): `correo <dominio>` y crea el borrador en Gmail, máximo 10 al día. Tras el segundo seguimiento, `perdido`.
4. Nuevos: primero los que quedaron en `auditado` sin borrador; si faltan para 10, `buscar 14` y `lote 14`.
   - Descarta cadenas, organismos, profesionales que atienden con su nombre y sitios casi bien (carga bajo 4 s y sin otro problema).
   - Mira la foto `datos/auditorias/<dominio>.jpg` y verifica el problema que cita el correo antes de crear el borrador.
5. Actualiza la hoja y resume en pocas líneas: respuestas, borradores por revisar y rubros que responden.
Tono del correo: cercano, el de `correo <dominio>`. No pongas direcciones web ni enlaces en los borradores: el conector de Gmail los guarda envueltos en un desvío de Google. Recuerda al usuario escribir `nexialab.pro` bajo su firma antes de enviar.
Recuerda al usuario repartir los envíos en el día. Mientras el dominio no tenga firma DKIM de Spacemail, adviértele que arriesga caer en spam.
Nunca envíes: solo borradores. No crees un borrador si ya hay uno para ese prospecto.

## Respaldo del embudo
- Hoja de Google privada del usuario: "Diagnóstico Web — Embudo (NexiaLab)", pestaña "Prospectos". No tocar otras hojas.
- Después de `nuevo`, `auditar` o `estado`, actualiza la fila en la hoja. Si `datos/leads.json` no existe, reconstrúyelo desde la hoja.
- Columnas: Sitio, Empresa, Contacto, Correo, Origen, Etapa, Próxima acción, Fecha, Historial, Rubro. Nunca hallazgos ni RUT.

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
