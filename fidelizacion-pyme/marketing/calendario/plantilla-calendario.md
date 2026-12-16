# Calendario de publicaciones — Soy Fiel

> **Documento generado** por `marketing/calendario/generar-calendario.py` a partir de una sola lista de piezas; el mismo contenido está en `marketing/calendario/calendario-publicaciones.csv` ({{N}} filas, listo para abrir en una planilla). No editar este archivo a mano: se edita la lista del script o la plantilla y se vuelve a generar (después: `pnpm exec prettier --write docs/CALENDARIO-PUBLICACIONES.md`).
>
> Complementa `docs/ESTRATEGIA-CONTENIDOS.md` (qué y por qué) y `docs/GUIONES-CONTENIDO.md` (guiones por rubro). Este documento responde **cuándo, dónde y con qué enlace**. Lo que se publica en cada pieza se confirma con datos reales: casos, cifras y testimonios solo con permiso y verificables (ver reglas de contenido de la estrategia, sección 4).

## 1. Supuestos de fechas

- **Semana 1 = lunes 11 de enero de 2027** (hipótesis, no decisión: si el lanzamiento real es otro día, se cambia `INICIO_S1` en el script y todo el calendario se corre solo).
- Preparación en las dos semanas anteriores (28 dic – 10 ene). Las fiestas de fin de año hacen lenta esa etapa: sirve para cosas internas (perfiles, material, pilotos), no para publicar.
- Fin de la difusión (semana 12): domingo {{FIN}}. Inicio del calendario: {{INICIO}} (semana 1).
- **Verano:** enero y febrero son temporada de heladerías y bajan las actividades de otros rubros (vacaciones). Para las heladerías es una ventana rápida de casos; para el resto, el mejor momento para vender es marzo. El calendario lo respeta: el empuje fuerte de campañas pagas está en la semana 6 en adelante.
- **Fechas del año a considerar** (verificar cada una antes de publicar; algunas son feriados y cambian el ritmo de los negocios):

| Fecha                 | Qué es                                          | Uso previsto                                                       |
| --------------------- | ----------------------------------------------- | ------------------------------------------------------------------ |
| Vie 1 ene 2027        | Año Nuevo (feriado)                             | Sin publicaciones                                                  |
| Dom 14 feb 2027       | San Valentín                                    | Piezas de picardía («no es infidelidad si el premio vale la pena») |
| Lun 8 mar 2027        | Día de la Mujer                                 | Solo con dueñas reales y permiso; sin tono de oportunismo          |
| Lun 15 mar 2027       | Día del Consumidor                              | Contenido educativo sobre qué esperar de un programa de fidelidad  |
| Vie 26 – sáb 27 mar   | Viernes y Sábado Santo (feriados)               | Contenido sobre cómo mantener clientes en días cerrados            |
| Dom 28 mar 2027       | Pascua de Resurrección                          | Sin publicaciones comerciales                                      |

## 2. Rutina semanal (plantilla)

| Día | Qué | Tiempo estimado |
| --- | --- | --- |
| Lun | 30 min de revisión (qué canal trajo negocios activados) + LinkedIn o Reel de la semana | 60–90 min |
| Mar | Reel o Video educativo (grabar en bloque) | 60 min |
| Mié | Aportes en grupos, blog o correo | 45 min |
| Jue | Contacto directo: 10–15 mensajes a negocios con demo | 60 min |
| Vie | Carrusel, post de LinkedIn o caso | 45 min |
| Sáb | Reel/TikTok de picardía (programado) | 30 min |
| Dom | Descanso. Solo responder comentarios si hay tiempo | 0–15 min |

**Producción por lotes:** grabar 3–4 videos en una sola sesión de 2 horas (mismo lugar, misma luz, distintas ropas) rinde más que grabar a diario. Los UGC con modelos van por Flow (a mano, ver `docs/PRODUCCION-ANUNCIO.md`); textos, subtítulos y animaciones, en Remotion.

## 3. Horarios de publicación (hipótesis a probar)

No hay datos propios aún. Punto de partida razonable para dueños de pymes, **a verificar con las estadísticas de cada plataforma desde la semana 2**:

| Momento                          | Por qué (hipótesis)                                         | Probar con            |
| -------------------------------- | ----------------------------------------------------------- | --------------------- |
| Mañana temprano (7:30–9:00)      | Antes de abrir el local, revisan el celular                 | Reels de educación    |
| Tarde baja (15:00–17:00)         | Entre almuerzo y salida, el local tiene ratos libres        | Posts de LinkedIn     |
| Noche (21:00–22:30)              | Después de cerrar, revisan redes                            | Reels de picardía     |
| Contacto directo (10:30–12:00 y 16:00–17:30) | Evitar el apuro de almuerzo y de salida          | WhatsApp               |

Regla: se prueba un horario por semana por canal, se anota el alcance en el CSV (columnas `alcance`, `guardados_compartidos`, `clics`) y a la semana 6 se fijan los dos mejores. No se hace por intuición.

## 4. Cómo se mide cada pieza

- La columna `utm` del CSV da el enlace con parámetros (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`). Se pega en la bio, el comentario fijado o el correo.
- **La app no guarda el origen de la cuenta ni tiene analítica hoy** (`TODO(decisión)`). Hasta decidirlo, el origen se anota a mano: cada mensaje directo y cada cuenta nueva se pregunta «¿cómo nos conociste?».
- El estado de cada fila (`pendiente`, `listo`, `publicado`, `descartado`) se actualiza en la planilla.

Esquema de UTM, reglas y ejemplos: `docs/PLAN-PUBLICIDAD.md`, sección 6.

## 5. Mezcla de pilares (real vs. objetivo)

La estrategia propone Educar 40 · Mostrar 25 · Probar 20 · Entretener 15. El calendario, tal como está, queda más cargado a **Educar (~48 %)** y corto de **Mostrar (~13 %)**; las piezas de «mostrar» dependen de capturas reales y del anuncio con música, que aún no están. Al tener ese material (preparación), se cambian ~5 piezas de Educar por Mostrar. Es un ajuste esperado, no un error.

## 6. Calendario por semana

{{SEMANAS}}

## 7. Reglas para mover o saltarse piezas

1. Si una pieza depende de un caso real (permiso) y no hay caso: se cambia por una pieza educativa. Nunca se inventa un caso.
2. Si una semana no se puede cumplir, se recorta la cadencia (menos piezas), no se abandona el canal.
3. Si una pieza marcada como picardía puede leerse como ofensiva (infidelidad, género, raza), se revisa dos veces o se descarta.
4. Las piezas de pago (semana 6) solo se activan si hay fondo definido y una pregunta clara; si no, se publican de forma orgánica.
5. Las campañas con premios o sorteos requieren revisión legal previa (ver `docs/PLAN-PUBLICIDAD.md`, sección 9).
