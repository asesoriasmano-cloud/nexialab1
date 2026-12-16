# Calendario de publicaciones — Soy Fiel

> **Documento generado** por `marketing/calendario/generar-calendario.py` a partir de una sola lista de piezas; el mismo contenido está en `marketing/calendario/calendario-publicaciones.csv` (79 filas, listo para abrir en una planilla). No editar este archivo a mano: se edita la lista del script o la plantilla y se vuelve a generar (después: `pnpm exec prettier --write docs/CALENDARIO-PUBLICACIONES.md`).
>
> Complementa `docs/ESTRATEGIA-CONTENIDOS.md` (qué y por qué) y `docs/GUIONES-CONTENIDO.md` (guiones por rubro). Este documento responde **cuándo, dónde y con qué enlace**. Lo que se publica en cada pieza se confirma con datos reales: casos, cifras y testimonios solo con permiso y verificables (ver reglas de contenido de la estrategia, sección 4).

## 1. Supuestos de fechas

- **Semana 1 = lunes 11 de enero de 2027** (hipótesis, no decisión: si el lanzamiento real es otro día, se cambia `INICIO_S1` en el script y todo el calendario se corre solo).
- Preparación en las dos semanas anteriores (28 dic – 10 ene). Las fiestas de fin de año hacen lenta esa etapa: sirve para cosas internas (perfiles, material, pilotos), no para publicar.
- Fin de la difusión (semana 12): domingo 04/04/2027. Inicio del calendario: 11/01/2027 (semana 1).
- **Verano:** enero y febrero son temporada de heladerías y bajan las actividades de otros rubros (vacaciones). Para las heladerías es una ventana rápida de casos; para el resto, el mejor momento para vender es marzo. El calendario lo respeta: el empuje fuerte de campañas pagas está en la semana 6 en adelante.
- **Fechas del año a considerar** (verificar cada una antes de publicar; algunas son feriados y cambian el ritmo de los negocios):

| Fecha               | Qué es                            | Uso previsto                                                       |
| ------------------- | --------------------------------- | ------------------------------------------------------------------ |
| Vie 1 ene 2027      | Año Nuevo (feriado)               | Sin publicaciones                                                  |
| Dom 14 feb 2027     | San Valentín                      | Piezas de picardía («no es infidelidad si el premio vale la pena») |
| Lun 8 mar 2027      | Día de la Mujer                   | Solo con dueñas reales y permiso; sin tono de oportunismo          |
| Lun 15 mar 2027     | Día del Consumidor                | Contenido educativo sobre qué esperar de un programa de fidelidad  |
| Vie 26 – sáb 27 mar | Viernes y Sábado Santo (feriados) | Contenido sobre cómo mantener clientes en días cerrados            |
| Dom 28 mar 2027     | Pascua de Resurrección            | Sin publicaciones comerciales                                      |

## 2. Rutina semanal (plantilla)

| Día | Qué                                                                                    | Tiempo estimado |
| --- | -------------------------------------------------------------------------------------- | --------------- |
| Lun | 30 min de revisión (qué canal trajo negocios activados) + LinkedIn o Reel de la semana | 60–90 min       |
| Mar | Reel o Video educativo (grabar en bloque)                                              | 60 min          |
| Mié | Aportes en grupos, blog o correo                                                       | 45 min          |
| Jue | Contacto directo: 10–15 mensajes a negocios con demo                                   | 60 min          |
| Vie | Carrusel, post de LinkedIn o caso                                                      | 45 min          |
| Sáb | Reel/TikTok de picardía (programado)                                                   | 30 min          |
| Dom | Descanso. Solo responder comentarios si hay tiempo                                     | 0–15 min        |

**Producción por lotes:** grabar 3–4 videos en una sola sesión de 2 horas (mismo lugar, misma luz, distintas ropas) rinde más que grabar a diario. Los UGC con modelos van por Flow (a mano, ver `docs/PRODUCCION-ANUNCIO.md`); textos, subtítulos y animaciones, en Remotion.

## 3. Horarios de publicación (hipótesis a probar)

No hay datos propios aún. Punto de partida razonable para dueños de pymes, **a verificar con las estadísticas de cada plataforma desde la semana 2**:

| Momento                                      | Por qué (hipótesis)                                  | Probar con         |
| -------------------------------------------- | ---------------------------------------------------- | ------------------ |
| Mañana temprano (7:30–9:00)                  | Antes de abrir el local, revisan el celular          | Reels de educación |
| Tarde baja (15:00–17:00)                     | Entre almuerzo y salida, el local tiene ratos libres | Posts de LinkedIn  |
| Noche (21:00–22:30)                          | Después de cerrar, revisan redes                     | Reels de picardía  |
| Contacto directo (10:30–12:00 y 16:00–17:30) | Evitar el apuro de almuerzo y de salida              | WhatsApp           |

Regla: se prueba un horario por semana por canal, se anota el alcance en el CSV (columnas `alcance`, `guardados_compartidos`, `clics`) y a la semana 6 se fijan los dos mejores. No se hace por intuición.

## 4. Cómo se mide cada pieza

- La columna `utm` del CSV da el enlace con parámetros (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`). Se pega en la bio, el comentario fijado o el correo.
- **La app no guarda el origen de la cuenta ni tiene analítica hoy** (`TODO(decisión)`). Hasta decidirlo, el origen se anota a mano: cada mensaje directo y cada cuenta nueva se pregunta «¿cómo nos conociste?».
- El estado de cada fila (`pendiente`, `listo`, `publicado`, `descartado`) se actualiza en la planilla.

Esquema de UTM, reglas y ejemplos: `docs/PLAN-PUBLICIDAD.md`, sección 6.

## 5. Mezcla de pilares (real vs. objetivo)

La estrategia propone Educar 40 · Mostrar 25 · Probar 20 · Entretener 15. El calendario, tal como está, queda más cargado a **Educar (~48 %)** y corto de **Mostrar (~13 %)**; las piezas de «mostrar» dependen de capturas reales y del anuncio con música, que aún no están. Al tener ese material (preparación), se cambian ~5 piezas de Educar por Mostrar. Es un ajuste esperado, no un error.

## 6. Calendario por semana

### Preparación (semana -2) — Preparación · 28/12 al 03/01/2027

| Fecha     | Plataforma | Formato          | Pilar   | Tema / gancho                                                                                     | CTA            | Nota                                        |
| --------- | ---------- | ---------------- | ------- | ------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------- |
| lun 28/12 | Todas      | Setup            | -       | Crear perfiles con mismo nombre, bio y enlace (IG, TikTok, LinkedIn, Facebook, WhatsApp Business) | -              | Sin publicar aún; bio con enlace UTM de bio |
| mar 29/12 | WhatsApp   | Contacto directo | Probar  | Invitar a 10–15 conocidos con negocio a ser piloto gratis                                         | Responder «sí» | Ver docs/PLAYBOOK-VENTAS-LOCAL.md           |
| mié 30/12 | Interno    | Material         | Mostrar | Anuncio 23 s: agregar «Desarrollado por Nexia Lab», música y URL final                            | -              | Pendiente de dominio                        |
| jue 31/12 | Interno    | Material         | Mostrar | Grabar capturas reales: tarjeta, caja, panel (datos de demo marcados como ejemplo)                | -              |                                             |

### Preparación (semana -1) — Preparación · 04/01 al 10/01/2027

| Fecha     | Plataforma | Formato  | Pilar      | Tema / gancho                                                                 | CTA              | Nota                                      |
| --------- | ---------- | -------- | ---------- | ----------------------------------------------------------------------------- | ---------------- | ----------------------------------------- |
| lun 04/01 | Interno    | Material | Probar     | Instalar a los primeros 3 pilotos: programa armado y QR probado en su celular | -                | No imprimir con dominio provisional       |
| mar 05/01 | Interno    | Material | Mostrar    | Tener 10 piezas listas (3 reels, 3 carruseles, 2 posts LinkedIn, 2 guías)     | -                |                                           |
| jue 07/01 | Interno    | Medición | -          | Revisar que cada enlace lleve UTM y definir dónde se anotan los resultados    | -                | La app no guarda origen hoy               |
| vie 08/01 | Instagram  | Historia | Entretener | Cuenta regresiva: «el lunes empieza algo fiel»                                | Seguir la cuenta | Solo si ya hay dominio y landing estables |

### Semana 1 — Lanzamiento · 11/01 al 17/01/2027

| Fecha     | Plataforma | Formato                  | Pilar      | Tema / gancho                                            | CTA                            | Nota                                                           |
| --------- | ---------- | ------------------------ | ---------- | -------------------------------------------------------- | ------------------------------ | -------------------------------------------------------------- |
| lun 11/01 | Correo     | Correo a lista de espera | Mostrar    | Ya está aquí: crea tu programa en minutos                | Crear programa                 | Una sola acción                                                |
| lun 11/01 | Instagram  | Reel                     | Mostrar    | ANUNCIO 23 s: «Que tus clientes vuelvan, una y otra vez» | Ver demo / crear programa      | Día de lanzamiento: mismo mensaje en todos los canales en 24 h |
| lun 11/01 | LinkedIn   | Post fundador            | Probar     | Por qué armamos Soy Fiel (historia real del fundador)    | Escríbeme si tienes un negocio | Escribir con historia real; no inventar anécdotas              |
| lun 11/01 | TikTok     | Video                    | Mostrar    | El mismo anuncio, con subtítulos nativos                 | Link en bio                    |                                                                |
| mar 12/01 | WhatsApp   | Contacto directo         | Probar     | 5 mensajes a negocios del barrio con demo en su celular  | Demo de 2 min                  | Diario hasta semana 4                                          |
| mié 13/01 | Instagram  | Reel                     | Educar     | «De la tarjeta de cartón al QR» (30 s)                   | Guardar y compartir            |                                                                |
| jue 14/01 | Facebook   | Aporte en grupos         | Educar     | Pregunta útil: ¿cuántos sellos ponen en la tarjeta?      | Responder comentarios          | Sin enlace; valor primero                                      |
| vie 15/01 | LinkedIn   | Post                     | Educar     | 3 señales de que tu tarjeta de cartón no funciona        | Comentar                       |                                                                |
| sáb 16/01 | Instagram  | Reel                     | Entretener | «Clientes fieles vs. infieles» (picardía suave)          | Etiquetar a un amigo           | Máx. 20 s                                                      |

### Semana 2 — Lanzamiento · 18/01 al 24/01/2027

| Fecha     | Plataforma | Formato          | Pilar   | Tema / gancho                                                 | CTA           | Nota                 |
| --------- | ---------- | ---------------- | ------- | ------------------------------------------------------------- | ------------- | -------------------- |
| lun 18/01 | LinkedIn   | Post             | Educar  | Cuántos sellos poner según rubro (café, barbería, helado)     | Comentar      |                      |
| mar 19/01 | Instagram  | Reel             | Educar  | 3 errores de las tarjetas de sellos                           | Guardar       |                      |
| mié 20/01 | Prensa     | Nota             | Probar  | Nota «software chileno para negocios de barrio» a medios pyme | Publicación   | Con enlace a la demo |
| jue 21/01 | WhatsApp   | Contacto directo | Probar  | 15 mensajes a negocios con demo                               | Demo de 2 min |                      |
| vie 22/01 | Facebook   | Aporte en grupos | Educar  | 2 aportes en grupos de emprendedores y ferias                 | Comentarios   | Sin spam             |
| sáb 23/01 | TikTok     | Video            | Mostrar | Demo en 30 s: crear el programa en la app                     | Link en bio   |                      |
| dom 24/01 | Interno    | Revisión         | -       | Revisión 1: ¿qué canal trajo respuestas? ajustar semana 3     | -             | Calibrar metas       |

### Semana 3 — Lanzamiento · 25/01 al 31/01/2027

| Fecha     | Plataforma | Formato  | Pilar      | Tema / gancho                                              | CTA            | Nota                                 |
| --------- | ---------- | -------- | ---------- | ---------------------------------------------------------- | -------------- | ------------------------------------ |
| lun 25/01 | Instagram  | Carrusel | Probar     | Primer caso piloto: foto del QR + frase del dueño          | Pide el tuyo   | Solo con permiso y datos reales      |
| mar 26/01 | Blog       | Guía     | Educar     | Cómo fidelizar clientes en un café                         | Crear programa | Hipótesis SEO: validar con búsquedas |
| mié 27/01 | Instagram  | Reel     | Mostrar    | El mostrador de [piloto]: así se ve el QR                  | Guardar        | Solo con permiso                     |
| jue 28/01 | Correo     | Correo   | Educar     | A quienes crearon cuenta y no activaron: imprime tu QR hoy | Imprimir QR    | Una acción                           |
| vie 29/01 | TikTok     | Video    | Entretener | POV: el cliente que olvidó su tarjeta de cartón            | Compartir      |                                      |
| sáb 30/01 | LinkedIn   | Post     | Educar     | Qué aprendimos de los primeros pilotos                     | Comentar       | Con datos reales                     |

### Semana 4 — Lanzamiento · 01/02 al 07/02/2027

| Fecha     | Plataforma | Formato          | Pilar   | Tema / gancho                                                         | CTA            | Nota                |
| --------- | ---------- | ---------------- | ------- | --------------------------------------------------------------------- | -------------- | ------------------- |
| lun 01/02 | Instagram  | Reel             | Mostrar | El panel en 20 segundos: ¿quién vuelve y quién no?                    | Probar demo    |                     |
| mar 02/02 | Instagram  | Carrusel         | Probar  | Casos 2 y 3 (si hay permiso)                                          | Pide el tuyo   |                     |
| mié 03/02 | Blog       | Guía             | Educar  | Qué premio regalar sin perder plata                                   | Crear programa |                     |
| jue 04/02 | WhatsApp   | Contacto directo | Probar  | Mensaje a pilotos: pedir testimonio con permiso                       | Respuesta      |                     |
| vie 05/02 | LinkedIn   | Post             | Probar  | Balance de las 4 semanas con cifras reales                            | Comentar       | Cifras verificables |
| dom 07/02 | Interno    | Revisión         | -       | Revisión de etapa 1: ¿20 negocios activados? decidir canal a duplicar | -              |                     |

### Semana 5 — Difusión · 08/02 al 14/02/2027

| Fecha     | Plataforma | Formato             | Pilar      | Tema / gancho                                               | CTA            | Nota                           |
| --------- | ---------- | ------------------- | ---------- | ----------------------------------------------------------- | -------------- | ------------------------------ |
| lun 08/02 | Instagram  | Reel                | Educar     | Cómo armar tu programa en 3 minutos                         | Probar         |                                |
| mar 09/02 | Blog       | Guía                | Educar     | Fidelizar clientes en una panadería                         | Crear programa |                                |
| mié 10/02 | Alianzas   | Kit para contadores | Probar     | Kit de una página para contadores y asesores de pymes       | Reunión        | 2 reuniones                    |
| jue 11/02 | Facebook   | Aporte en grupos    | Educar     | Aportes con consejos de ubicación del QR                    | Comentarios    |                                |
| vie 12/02 | TikTok     | Video               | Entretener | Edición «¿Le eres fiel a tu café?» (previo a San Valentín)  | Compartir      | Domingo 14/02 = San Valentín   |
| dom 14/02 | Instagram  | Historia            | Entretener | San Valentín: «no es infidelidad si el premio vale la pena» | Compartir      | Picardía en piezas secundarias |

### Semana 6 — Difusión · 15/02 al 21/02/2027

| Fecha     | Plataforma  | Formato      | Pilar      | Tema / gancho                                           | CTA            | Nota                                                |
| --------- | ----------- | ------------ | ---------- | ------------------------------------------------------- | -------------- | --------------------------------------------------- |
| lun 15/02 | Instagram   | Carrusel     | Probar     | Caso 4                                                  | Pide el tuyo   |                                                     |
| mar 16/02 | Blog        | Guía         | Educar     | Fidelizar en una peluquería                             | Crear programa |                                                     |
| mié 17/02 | LinkedIn    | Post         | Educar     | Aprendizajes del lanzamiento                            | Comentar       | Cifras reales                                       |
| jue 18/02 | IG/Facebook | Anuncio pago | Mostrar    | Inicio de prueba pagada (si hay fondo): 2 creatividades | Ver demo       | Una sola oferta                                     |
| vie 19/02 | TikTok      | Video        | Mostrar    | Cómo suma sellos el cajero en 5 segundos                | Probar         |                                                     |
| sáb 20/02 | TikTok      | Video        | Entretener | Trend de humor de mostrador adaptado a Soy Fiel         | Compartir      | Adaptar un trend vigente; revisar derechos de audio |
| dom 21/02 | Interno     | Revisión     | -          | Revisión 2: calibrar metas con datos reales             | -              |                                                     |

### Semana 7 — Difusión · 22/02 al 28/02/2027

| Fecha     | Plataforma | Formato          | Pilar      | Tema / gancho                                | CTA            | Nota                                   |
| --------- | ---------- | ---------------- | ---------- | -------------------------------------------- | -------------- | -------------------------------------- |
| lun 22/02 | Instagram  | Reel             | Entretener | Excusas para no volver al local              | Compartir      |                                        |
| mar 23/02 | Correo     | Quincenal        | Educar     | Caso + consejo de la quincena                | Responder      |                                        |
| mié 24/02 | Blog       | Guía             | Educar     | Cómo reactivar clientes que dejaron de venir | Crear programa | Campañas WhatsApp: manuales, uno a uno |
| jue 25/02 | Facebook   | Aporte en grupos | Educar     | 2 aportes                                    | Comentarios    |                                        |
| vie 26/02 | TikTok     | Video            | Probar     | Mini caso de piloto                          | Pide el tuyo   | Con permiso                            |

### Semana 8 — Difusión · 01/03 al 07/03/2027

| Fecha     | Plataforma | Formato          | Pilar      | Tema / gancho                                   | CTA                 | Nota                   |
| --------- | ---------- | ---------------- | ---------- | ----------------------------------------------- | ------------------- | ---------------------- |
| lun 01/03 | Instagram  | Carrusel         | Educar     | Barberías: cuántos cortes por premio            | Guardar             |                        |
| mar 02/03 | Blog       | Guía             | Educar     | Barberías y tiendas de mascotas                 | Crear programa      |                        |
| mié 03/03 | Facebook   | Aporte en grupos | Educar     | 3 aportes sin enlace                            | Comentarios         | Más valor que difusión |
| jue 04/03 | TikTok     | Video            | Mostrar    | Un día en un local con QR                       | Compartir           |                        |
| vie 05/03 | LinkedIn   | Post             | Probar     | Caso 5 o aprendizaje                            | Comentar            |                        |
| sáb 06/03 | Instagram  | Reel             | Entretener | «Cliente fiel» vs. «cliente que anda de pasada» | Etiquetar a alguien | Amable, sin ofender    |

### Semana 9 — Difusión · 08/03 al 14/03/2027

| Fecha     | Plataforma | Formato  | Pilar  | Tema / gancho                                 | CTA            | Nota                                                                                    |
| --------- | ---------- | -------- | ------ | --------------------------------------------- | -------------- | --------------------------------------------------------------------------------------- |
| lun 08/03 | Instagram  | Reel     | Educar | Serie «preguntas de dueños» 1/3               | Comentar       | Preguntas reales de mensajes                                                            |
| mar 09/03 | Instagram  | Reel     | Educar | Serie «preguntas de dueños» 2/3               | Comentar       |                                                                                         |
| mié 10/03 | TikTok     | Video    | Educar | Serie «preguntas de dueños» 3/3               | Comentar       |                                                                                         |
| jue 11/03 | Instagram  | Carrusel | Probar | Caso 5                                        | Pide el tuyo   | Lunes 8/03: Día de la Mujer, relacionar solo con negocios reales de dueñas, con permiso |
| vie 12/03 | Blog       | Guía     | Educar | Fidelizar en un negocio de comida para llevar | Crear programa |                                                                                         |

### Semana 10 — Difusión · 15/03 al 21/03/2027

| Fecha     | Plataforma | Formato   | Pilar      | Tema / gancho                                              | CTA       | Nota                                      |
| --------- | ---------- | --------- | ---------- | ---------------------------------------------------------- | --------- | ----------------------------------------- |
| lun 15/03 | Instagram  | Reel      | Educar     | Día del Consumidor (15/03): qué debe pedir un cliente fiel | Compartir | Sin promesas; revisar con SERNAC en mente |
| mar 16/03 | Correo     | Quincenal | Educar     | Recursos descargables: plantilla de premios y afiche       | Descargar |                                           |
| mié 17/03 | Web        | Recursos  | Educar     | Publicar página «recursos»                                 | Descargar |                                           |
| jue 18/03 | LinkedIn   | Post      | Educar     | 5 premios que cuestan poco y se valoran mucho              | Guardar   |                                           |
| vie 19/03 | TikTok     | Video     | Entretener | Humor de mostrador                                         | Compartir |                                           |
| sáb 20/03 | TikTok     | Video     | Entretener | Excusas del dueño para no sumar el sello                   | Compartir |                                           |

### Semana 11 — Difusión · 22/03 al 28/03/2027

| Fecha     | Plataforma | Formato         | Pilar  | Tema / gancho                                                         | CTA           | Nota                                                        |
| --------- | ---------- | --------------- | ------ | --------------------------------------------------------------------- | ------------- | ----------------------------------------------------------- |
| lun 22/03 | Instagram  | Reel            | Educar | Semana Santa: cómo mantener a tus clientes mientras cierras unos días | Guardar       | Viernes Santo 26/03, Sábado Santo 27/03; verificar feriados |
| mar 23/03 | Evento     | Evento en línea | Educar | «Fideliza sin complicarte» (30 min, demo + preguntas)                 | Inscribirse   | Solo si hay 20+ interesados                                 |
| mié 24/03 | Instagram  | En vivo         | Educar | Mini versión en vivo si no se logra el evento                         | Preguntar     |                                                             |
| jue 25/03 | Correo     | Quincenal       | Educar | Resumen y grabación del evento                                        | Ver grabación |                                                             |

### Semana 12 — Difusión · 29/03 al 04/04/2027

| Fecha     | Plataforma | Formato  | Pilar  | Tema / gancho                                           | CTA       | Nota          |
| --------- | ---------- | -------- | ------ | ------------------------------------------------------- | --------- | ------------- |
| lun 29/03 | LinkedIn   | Post     | Probar | Balance público: qué aprendimos (buenas y malas cifras) | Comentar  | Cifras reales |
| mar 30/03 | Instagram  | Carrusel | Probar | Balance en 6 láminas                                    | Compartir |               |
| mié 31/03 | Correo     | Correo   | Probar | Balance a toda la lista + próximos pasos                | Responder |               |
| vie 02/04 | Interno    | Revisión | -      | Revisión 3: decidir la siguiente etapa                  | -         |               |

## 7. Reglas para mover o saltarse piezas

1. Si una pieza depende de un caso real (permiso) y no hay caso: se cambia por una pieza educativa. Nunca se inventa un caso.
2. Si una semana no se puede cumplir, se recorta la cadencia (menos piezas), no se abandona el canal.
3. Si una pieza marcada como picardía puede leerse como ofensiva (infidelidad, género, raza), se revisa dos veces o se descarta.
4. Las piezas de pago (semana 6) solo se activan si hay fondo definido y una pregunta clara; si no, se publican de forma orgánica.
5. Las campañas con premios o sorteos requieren revisión legal previa (ver `docs/PLAN-PUBLICIDAD.md`, sección 9).
