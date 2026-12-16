# Cómo se hizo el anuncio de Soy Fiel

Registro del proceso para repetirlo (otros rubros, otras versiones). Fuente en `marketing/anuncio-remotion/`.

## Regla de marca para todo contenido

**Créditos: «Desarrollado por Nexia Lab».** El anuncio v2 (23 s) **no** lo incluye: se omitió y queda pendiente. En cada pieza nueva (video, landing, cierre, descripción del post) debe aparecer.

## Método de trabajo (regla fija)

| Qué                                                                                                                | Con qué                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Video **UGC** (personas, escenas filmadas)                                                                         | **Flow, manual.** Lo genera el dueño en Flow; el asistente solo redacta el prompt (`docs/UGC-VIDEO-PROMPT.md`). No se genera con APIs ni herramientas de pago del asistente. |
| Animaciones, **subtítulos**, textos encima, rotulaciones, cierres, insertos de pantalla de la app, mezcla de audio | **Remotion** (`marketing/anuncio-remotion/`). Nunca dentro del generador de video: los textos salen deformados.                                                              |
| Voz / locución                                                                                                     | Google AI Studio (la genera el dueño).                                                                                                                                       |

Flujo típico de una pieza UGC: prompt (asistente) → clip en Flow (dueño) → Remotion (texto, subtítulos, inserto real de la tarjeta, cierre con «Desarrollado por Nexia Lab», música) → render.

## Resultado

- `anuncio-soyfiel-v2.mp4`: vertical 1080×1920, 30 fps, 23 s, h264 + audio AAC. Locución en español de Chile, sin música ni efectos todavía.
- El MP4 no está en el repo (pesa ~4 MB y se regenera); está el código fuente.

## Pipeline

1. **Guion y escenas (6).** Gancho → tarjeta de sellos en el celular → los sellos se llenan → caja del comerciante → resultados y WhatsApp → cierre. Textos en `src/Anuncio.tsx`. Datos del ejemplo (128 clientes activos, 64 % de retorno) y el mensaje de WhatsApp son **ilustrativos** y el video lo avisa en pantalla.
2. **Video en Remotion.** Proyecto creado con la skill `remotion:remotion-create` (`create-video --blank`), una composición `Anuncio` con 6 componentes de escena, animaciones con `spring` e `interpolate`, tipografía Inter. Versión anterior (26 s) hecha con Hyperframes (GSAP); se rehízo en Remotion con el cambio de nombre a Soy Fiel.
3. **Locución.** El audio final **lo generó el dueño en Google AI Studio** (según indicó: modelo «Flash 3.9», voz «Fiora»; dato declarado por el usuario, no verificado desde aquí). Entregada como WAV mono de 24 kHz y 24,8 s, una sola toma con las pausas marcadas por puntuación.
   - Intentos previos, **no usados** en el resultado final: VoiceStudio (open source, AGPL-3.0) con el motor MOSS-TTS-Nano (Apache-2.0, CPU) y la voz del dueño como referencia. Quedó probado y funcionando, pero se prefirió el audio de AI Studio. VoiceStudio es solo voz (sin música).
4. **Sincronización.** `align.py` (faster-whisper base) da la hora de inicio de cada frase; con eso se fijó el inicio de cada escena en `T` (0,15 s antes de su frase) y se aceleró el reloj de las animaciones de cada escena (`Clock`) para que dure lo que dura su frase.
   - Frases y tiempos: ver tabla abajo.
   - El tramo 21–24,8 s del audio eran solo ruidos de boca/respiración: se recortó a 21 s con fundido y se normalizó a -16 LUFS con ffmpeg (`atrim`, `afade`, `loudnorm`).
5. **Render.** `npx remotion render Anuncio out/anuncio.mp4 --codec=h264`. En contenedor sin Chrome propio: `--browser-executable=/opt/pw-browsers/chromium --chrome-mode=chrome-for-testing`.

| Frase                                                          | Inicia | Escena                |
| -------------------------------------------------------------- | ------ | --------------------- |
| ¿Tus clientes vienen una vez, y no vuelven?                    | 0,0 s  | 1                     |
| Dales una tarjeta de sellos en su celular. Sin descargar nada. | 2,9 s  | 2                     |
| Cada visita suma. Y cada sello, los acerca a su premio.        | 7,3 s  | 3                     |
| Tú sumas desde tu celular, con tu PIN.                         | 11,0 s | 4                     |
| Mira quién vuelve, y recupera a quien no.                      | 13,6 s | 5                     |
| Soy Fiel. Que tus clientes vuelvan, una y otra vez.            | 16,6 s | 6 (cierre hasta 23 s) |

## Pendientes

- Música y efectos de sonido (sellos, notificación, caja): decidir herramienta (Pletor, Higgsfield o pistas libres de derechos).
- Incluir «Desarrollado por Nexia Lab» en el cierre.
- Dirección web en el cierre: la prop `url` está vacía mientras no haya dominio definido.
- Versiones por rubro (barbería, heladería…): cambiar nombre del negocio y premio en las escenas 3 y 4.
- Subtítulos: el audio y los textos ya cubren el mensaje, pero conviene subtitular para redes con sonido apagado.

## Reglas de contenido

- Solo datos verificables o marcados como ilustrativos; sin testimonios ni métricas inventadas presentadas como reales.
- Sin promesas de porcentajes; WhatsApp es envío manual uno a uno; sin precios fijos mientras sean `TODO(decisión)`.
