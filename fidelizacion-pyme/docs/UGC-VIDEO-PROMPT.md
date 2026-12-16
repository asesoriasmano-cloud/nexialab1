# Video UGC: la clienta que sale del local con su regalo

Prompt listo para copiar. **Los UGC se generan a mano en Flow**; subtítulos, textos y animaciones se agregan después en Remotion (ver `docs/PRODUCCION-ANUNCIO.md`). Hecho con la skill `nim:nim-ugc-prompts`; si Flow responde mejor a otro formato, se ajusta el texto, no el guion. **Crédito en el posteo: «Desarrollado por Nexia Lab».**

## Concepto

Una joven sale de una heladería de barrio con un helado doble que consiguió gratis al completar su tarjeta de sellos. Lo cuenta a cámara, como un video casero de celular, en 12 segundos. Es una escena de **demostración con personaje generado con IA**, no un testimonio real.

## Guardarraíles (no negociables)

- Rotular el video como **«Escena de demostración · personaje generado con IA»** en el posteo o con un texto agregado después (en Remotion), no dentro del generador.
- Sin cifras ni promesas («aumenta tus ventas 30 %»), sin frases del estilo «a mí me funcionó» con datos inventados.
- Local ficticio: sin marca real ni letreros legibles (los generadores deforman los textos).
- La pantalla del celular con la tarjeta **no** se genera con IA: el texto sale deformado. Se inserta después una grabación real de la tarjeta de la app (ver «Después de generar»).

## Referencias (crear antes con una imagen fija)

| Ref                  | Rol                                                                                                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@image1`            | Personaje principal: rostro, pelo, proporciones y ropa exactos. Mujer de 26–30 años, aspecto natural, polerón claro, sin logos.                                      |
| `@image2`            | Local: fachada de heladería de barrio, puerta de vidrio abierta, vereda de ciudad. Sin letreros legibles.                                                            |
| `@image3`            | Producto: helado doble en cono (o en vaso), dos sabores de colores distintos.                                                                                        |
| `@audio1` (opcional) | Voz y ritmo de la locución, si se quiere sincronizar los labios con una voz ya generada (p. ej. la de Google AI Studio). Sin audio, el generador pone su propia voz. |

## Prompt final (copiar tal cual)

```text
REFERENCES:
@image1 - main character: preserve face, hair, skin tone, body proportions and clothes exactly. Do not alter identity between cuts.
@image2 - main location: neighborhood ice cream shop storefront and sidewalk, preserve layout exactly. Any signage stays soft and unreadable.
@image3 - product: double-scoop ice cream cone, preserve colors and shape exactly.
@audio1 - voice, tone, cadence, pronunciation, pacing and vocal texture exactly (use only if provided).

AUDIO / VO:
Spoken in Chilean Spanish, relaxed, friendly, slightly excited, natural and unscripted, with real breaths and small pauses. Exact lines:
Shot 1: "Ya po, miren lo que me llevo: ¡un helado doble, gratis!"
Shot 2: "Junté mis ocho sellos en la tarjeta de Soy Fiel. Sin bajar ninguna app."
Shot 3: "Pídele a tu local favorito que la tenga."
Pronounce "Soy Fiel" as two Spanish words: "soy fiel". Light street ambience and a faint shop door chime. No music.

IMPORTANT:
Lip sync must match the exact Spanish lines. She is an ordinary customer, not a presenter. The ice cream stays the same in every cut. She never shows a readable phone screen.

STYLE:
UGC mixed with documentary realism, social media ad, TikTok/Reels/Shorts, authentic creator content, smartphone footage, natural imperfections, no polish. Authentic iPhone footage with natural HDR, realistic skin pores, subtle autofocus breathing, tiny handheld wrist movement, realistic fabric movement, natural blinking and breathing. Warm late-afternoon daylight.

FORMAT:
Vertical 9:16. 12 seconds. Front camera selfie, held in her left hand; the ice cream is in her right hand.

CAMERA:
Handheld front-camera selfie with tiny natural wrist shake. Exposure adapts naturally from the shaded shop doorway to the bright sidewalk.

CHARACTER:
Young woman, relaxed posture, genuine smile, brief eye contact with the lens as if on a video call, occasional glance down at the ice cream, small shrugs and nods. Subtle half-laugh after "gratis".

LOCATION:
Just outside the ice cream shop: open glass door behind her, the shop interior glowing warm, pedestrians passing softly out of focus.

SCENE / SHOTS:
0:00-0:03.5 - Medium close-up selfie. She steps out of the door into the sunlight, lifts the cone toward the lens with her right hand, and says line 1 with a delighted half-laugh at the end.
HARD CUT.
0:03.5-0:08.5 - Slightly closer, she walks along the sidewalk while talking, glances at the ice cream, then back to the lens, explaining line 2 with a small shrug on "Sin bajar ninguna app".
HARD CUT.
0:08.5-0:12 - Close-up, she takes a small lick of the ice cream, smiles, and says line 3 looking straight into the lens, ending with a small nod.

NEGATIVE:
No subtitles. No text overlays. No readable signs or logos. No readable phone screen. No beauty filter. No skin smoothing. No CGI look. No morphing. No flickering. No ghosting. No hidden transitions. No change of face, outfit, location or ice cream between cuts. No extra people close to the camera.
```

## Variantes de guion (misma escena)

- **B, curiosidad:** «Me dieron un helado doble gratis y no tuve que descargar nada. ¿Cómo? Una tarjeta de sellos en el celular: Soy Fiel. Pídesela a tu local favorito.»
- **C, picardía de marca:** «Hay clientes fieles… y clientes que se hacen los fieles hasta completar la tarjeta. Yo ya completé la mía. Soy Fiel.»
- **D, para dueños de local** (otra escena: una dueña tras el mostrador): «Tus clientes ya vienen. Que vuelvan una y otra vez. Soy Fiel: tarjeta de sellos en el celular, sin app.»

## Parámetros en Flow

- Vertical 9:16, 12 s en total. Si Flow limita la duración por clip, partir en dos clips (líneas 1–2 y línea 3) y unir con corte en Remotion.
- Cargar las referencias de personaje, local y helado como imágenes; si hay locución de AI Studio, usarla como guía de voz o ponerla en Remotion.
- Generar 2–3 variantes y elegir la que mejor sincroniza los labios.

## Después de generar

1. En Remotion, insertar a los 5–6 s un **corte de 1,5 s con la grabación real de la tarjeta de la app** (con los 8 sellos completos) en vez de una pantalla generada.
2. Agregar subtítulos en español y la rotulación de demostración con IA.
3. Cierre de 2 s: logo Soy Fiel, «Empieza gratis», «Desarrollado por Nexia Lab».
4. Música suave (pista libre de derechos o generada) a -22 LUFS bajo la voz.
