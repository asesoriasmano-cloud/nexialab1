# Estrategia de contenidos — Lanzamiento y difusión de Soy Fiel

> Documento de trabajo. Las metas y el presupuesto son **hipótesis de partida**, no datos: no hay todavía clientes, analítica ni referencias propias. Se calibran en la semana 2 y en la 6. Lo que sí es hecho está marcado como «producto» y sale de lo que la app hace hoy.

## 1. Resumen

- **Qué se promociona:** tarjeta de fidelización digital (sellos o puntos) para negocios de barrio en Chile. El cliente no instala nada: escanea un QR y su tarjeta queda en el celular. El comerciante suma desde `/caja` con PIN, ve su panel y escribe campañas por WhatsApp uno a uno.
- **Idea central:** _«Que tus clientes vuelvan, una y otra vez»_, dicha con la picardía de «Soy fiel».
- **Etapas** (supuesto: 12 semanas más 2 de preparación; si el calendario real es otro, se corre completo):
  1. **Preparación (semanas −2 a 0):** dejar listo lo que hace falta para medir y convencer.
  2. **Lanzamiento (semanas 1–4):** conseguir los primeros ~20 negocios y la primera prueba social real.
  3. **Difusión (semanas 5–12):** repetir lo que funcionó, con contenido que se encuentra solo (buscadores, recomendaciones, referidos).
- **Presupuesto supuesto:** orgánico primero ($0), más un fondo opcional de prueba de pago desde la semana 6. No se definió presupuesto; el plan funciona sin él.

## 2. Objetivos y metas de partida

| Nivel       | Meta de partida (12 semanas)                                                 | Cómo se mide                                         |
| ----------- | ---------------------------------------------------------------------------- | ---------------------------------------------------- |
| Principal   | **30 negocios activados** (programa creado y al menos 10 clientes inscritos) | Supabase: negocios y tarjetas por negocio            |
| Secundarios | 150 negocios con cuenta creada; 40 % de las cuentas llegan a «activado»      | Registros vs. activados                              |
|             | 1.000 visitas a la demo desde contenido propio                               | UTM en la URL de la demo                             |
|             | 5 casos reales publicados (con permiso)                                      | Conteo                                               |
|             | 20 negocios que piden el plan Pro o preguntan por campañas                   | Mensajes entrantes (hoy el cambio de plan es manual) |

Por qué «activado» y no «registrado»: un negocio que crea la cuenta y no inscribe a nadie no recibe valor y no recomienda. Todo el contenido apunta a que el negocio **imprima el QR y lo ponga en el mostrador el mismo día**.

## 3. Audiencias

**Primaria — dueña o dueño de negocio de barrio.** Café, panadería, peluquería, barbería, botillería, tienda de ropa o de mascotas, vendedores de ferias. Atiende en mostrador, 1 a 5 personas, vive en WhatsApp e Instagram, no tiene tiempo ni quiere pagar caro ni aprender un sistema.

- _Dolores:_ la tarjeta de cartón se pierde o se olvida; no sabe quién vuelve y quién no; sospecha que fidelizar es «cosa de grandes»; desconfía de apps con contratos.
- _Lo que busca:_ algo que se arme en minutos, que funcione desde el celular y que no complique a sus clientes.
- _Etapa de compra:_ casi toda está en «consideración»: sabe que podría fidelizar, no sabe cómo hacerlo fácil.

**Secundaria — quienes influyen sobre ella:** contadores y asesores de pymes, administradores de locales, comunidades de emprendedores, cámaras de comercio y centros de apoyo al emprendimiento, proveedores que visitan muchos negocios.

**Indirecta — el cliente final.** No se le hace publicidad, pero ve «Soy Fiel» cada vez que abre su tarjeta. Es un canal de difusión (ver sección 9, idea de referidos).

## 3b. Rubros para los pilotos

Ranking de ajuste, puntuado de 1 a 5 por criterio. Es un criterio de trabajo, no una medición: se contrasta con los primeros pilotos.

**Criterios:** F = frecuencia con que el cliente vuelve · P = si un premio de 1 en 8 compras es viable · M = mostrador visible para el QR y la caja · A = facilidad de hablar con el dueño · C = qué tan bien se ve en contenido.

| #   | Rubro                              | F   | P   | M   | A   | C   | Total |
| --- | ---------------------------------- | --- | --- | --- | --- | --- | ----- |
| 1   | Cafeterías                         | 5   | 4   | 5   | 5   | 5   | 24    |
| 2   | Barberías                          | 4   | 5   | 4   | 5   | 5   | 23    |
| 3   | Heladerías                         | 4   | 4   | 5   | 5   | 5   | 23    |
| 4   | Jugos, té y bubble tea             | 4   | 4   | 5   | 4   | 5   | 22    |
| 5   | Peluquerías                        | 4   | 5   | 4   | 4   | 4   | 21    |
| 6   | Salones de uñas                    | 4   | 5   | 3   | 4   | 5   | 21    |
| 7   | Panaderías y pastelerías           | 5   | 3   | 4   | 4   | 4   | 20    |
| 8   | Lavanderías                        | 4   | 4   | 4   | 4   | 3   | 19    |
| 9   | Tiendas de mascotas                | 3   | 4   | 4   | 4   | 4   | 19    |
| 10  | Sandwicherías y comida para llevar | 4   | 3   | 4   | 4   | 4   | 19    |

Los empates se resolvieron por la facilidad de acceso al dueño.

**Cómo usarlo:**

- Los pilotos se concentran en **3 rubros**, para tener un caso por rubro. Sugerencia: cafeterías, barberías y heladerías, con un par de peluquerías si llegan fáciles.
- Reparto sugerido de 8 pilotos: 3 cafeterías, 2 barberías, 2 heladerías y 1 del resto.
- Las heladerías tienen una ventana de temporada: el verano 2026-27 en Chile. Sirven para un caso rápido, no para medir retención de largo plazo.
- No conviene empezar por: automotoras, inmobiliarias, abogados, cadenas grandes, transporte ni negocios sin local.
- Los guiones de los cinco primeros rubros están en `docs/GUIONES-CONTENIDO.md`.

## 4. Mensajes

**Mensaje central:** _Tus clientes ya te quieren. Dales una razón para volver._

| Pilar                        | Mensaje                                                                   | Prueba (hoy, verificable)                                                         |
| ---------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Sin app                      | La tarjeta vive en el celular del cliente, sin descargar nada.            | El cliente escanea el QR y se inscribe; se puede agregar a la pantalla de inicio. |
| Rápido                       | Armas tu programa en minutos y suma sellos desde tu celular.              | Demo en vivo; modo caja con PIN.                                                  |
| Sabes quién vuelve           | Mira a tus clientes, sus visitas y quiénes se están alejando.             | Panel con clientes activos y transacciones.                                       |
| Recupera a los que se fueron | Escríbeles por WhatsApp desde tu propio número, uno a uno.                | Campañas (planes Pro y Plus); el envío es manual, no masivo.                      |
| Sin riesgo                   | 14 días de prueba sin costo y sin tarjeta. Después, desde $24.990 al mes. | Prueba de 14 días; plan Pro $24.990 (Plus $39.990).                               |

**Reglas de contenido (para no meternos en problemas):**

1. No prometer porcentajes de aumento de ventas ni de retorno. Se muestran ejemplos y casos reales con permiso y se dice cuándo son ilustrativos.
2. No decir «envío automático» ni «masivo» de WhatsApp: el producto lo hace manual, uno a uno.
3. No publicar precios fijos hasta cerrar la decisión de planes y pasarela. Si se mencionan, «desde gratis».
4. Datos de clientes: consentimiento explícito al inscribir, y exportar o borrar los datos es posible. Se puede usar como argumento de confianza (Ley 19.628 y Ley 21.719), sin presentarlo como asesoría legal.
5. Testimonios, cifras y logos solo reales y con autorización. Hasta tenerlos, se usa «ejemplo ilustrativo».

**Voz:** chilena, cercana, directa, con picardía de «fiel». Tutear, frases cortas, humor de mostrador. Límite: los chistes de infidelidad quedan para comentarios y respuestas, no para el anuncio principal ni para los correos.

Ejemplos de bajadas: «Fiel hasta el último sello.» · «No es infidelidad si el premio vale la pena.» · «Tus clientes, fieles. Tú, tranquilo.»

## 5. Pilares de contenido

| Pilar                          | Peso | Para qué                                               | Ejemplos                                                                |
| ------------------------------ | ---- | ------------------------------------------------------ | ----------------------------------------------------------------------- |
| **Educar**                     | 40 % | Ser la referencia de fidelización para negocios chicos | Cómo fidelizar sin descuentos; cuántos sellos poner; qué premio ofrecer |
| **Mostrar el producto**        | 25 % | Que entiendan cómo es en la práctica                   | Demo de 30 s, antes y después de la tarjeta de cartón, vista del panel  |
| **Probar** (casos y comunidad) | 20 % | Confianza; desde la semana 4 con negocios reales       | Historias de pilotos, «el café de la esquina ya es fiel»                |
| **Entretener con picardía**    | 15 % | Alcance y recordación                                  | Memes de mostrador, «clientes fieles vs. infieles», trends              |

## 6. Canales

| Canal                                   | Por qué                                                   | Formato                                              | Cadencia                   | Esfuerzo |
| --------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------- | -------------------------- | -------- |
| **Contacto directo** (WhatsApp, visita) | El comerciante de barrio decide hablando, no por anuncios | Mensaje corto + demo en su celular, QR impreso       | 10–15 contactos por semana | Alto     |
| **Instagram y TikTok** (Reels/Shorts)   | Donde los dueños de pymes miran ejemplos y trends         | Video vertical 15–30 s, el anuncio de 26 s ya existe | 3–4 por semana             | Medio    |
| **Facebook y WhatsApp (grupos)**        | Comunidades de emprendedores y ferias, por barrio o rubro | Preguntas útiles, guías, caso real                   | 2 aportes por semana       | Bajo     |
| **LinkedIn**                            | Contadores, asesores y fundadores de pymes                | Post de fundador, historia del proyecto              | 2 por semana               | Bajo     |
| **Blog y buscadores**                   | Tráfico que no depende de publicar a diario               | Guías de 800–1.200 palabras                          | 1 por semana desde sem. 3  | Medio    |
| **Correo**                              | Convierte la lista de espera y a los que no activaron     | 3 correos de bienvenida + quincenal                  | Quincenal                  | Bajo     |
| **Alianzas** (contadores, proveedores)  | Un contador toca decenas de pymes                         | Kit de una página + enlace con UTM                   | 2 acuerdos por mes         | Medio    |
| **Prensa local y pyme**                 | Credibilidad barata en el lanzamiento                     | Nota «software chileno para negocios de barrio»      | 1 envío en lanzamiento     | Medio    |
| **Pago** (opcional, desde sem. 6)       | Probar, no escalar                                        | Anuncio del video a negocios por zona y rubro        | Fondo de prueba            | Bajo     |

No se parte en todos los canales a la vez. En el lanzamiento: contacto directo, Instagram, LinkedIn y correo. Los demás entran en la difusión, cuando hay material y casos.

## 7. Etapa 0 — Preparación (semanas −2 a 0)

Sin esto el lanzamiento se publica a ciegas.

- [ ] **Nombre y dominio confirmados** (NIC Chile, INAPI) antes de imprimir nada. Hasta entonces, el dominio de demo sirve para pruebas, no para material duradero.
- [ ] **Medición:** UTM por canal en todos los enlaces; decidir una herramienta de analítica (`TODO(decisión)`: hoy la app no tiene analítica de visitas).
- [ ] **Perfiles:** Instagram, TikTok, LinkedIn, Facebook y WhatsApp Business con el mismo nombre, bio y enlace.
- [ ] **Piloto de 5 a 10 negocios** conocidos, gratis a cambio de feedback, foto del QR en su mostrador y permiso para contar su caso.
- [ ] **Anuncio de 26 s actualizado** con el nombre Soy Fiel y el dominio definitivo (hoy muestra PuntoFiel).
- [ ] **Banco de material:** capturas reales de tarjeta, caja y panel; QR impreso de ejemplo; 10 piezas ya listas para publicar.
- [ ] **Lista de espera** en la landing o formulario simple (`TODO(decisión)`: no existe hoy; puede ser un formulario externo).
- [ ] **Texto legal revisado** (privacidad y landing) por alguien que sepa, antes de promocionar.

## 8. Etapa 1 — Lanzamiento (semanas 1–4)

**Objetivo:** 20 negocios activados y 3 casos reales. **Tema:** «Los primeros 20 negocios» (acceso temprano, trato cercano, feedback directo).

**Estructura de la campaña:**

1. **Anuncio del lanzamiento** (semana 1): video de 26 s + post del fundador contando por qué se hizo. Mismo mensaje en todos los canales, en 24 horas.
2. **Prueba pública del producto:** cada semana, un negocio piloto muestra su QR en el mostrador. Foto, 15 segundos de video y una frase suya.
3. **Contacto directo:** cada día, 2 o 3 negocios cercanos reciben un mensaje corto y una demo en su propio celular (guion en el anexo).
4. **Oferta de acceso temprano** (`TODO(decisión)`): por ejemplo, ayuda personalizada para armar el programa a los primeros 20 negocios. No es un descuento de precio, por lo que no depende de definir planes.

| Semana | Contenido                                                                                             | Canal                        | Notas                                             |
| ------ | ----------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------------------------- |
| 1      | Anuncio de lanzamiento (video 26 s) · Post del fundador · Correo a lista de espera                    | IG, TikTok, LinkedIn, correo | La landing y la demo deben estar estables ese día |
| 1      | Demo en 30 s: «de la tarjeta de cartón al QR» · primeros mensajes directos                            | Reels, WhatsApp              | UTM por canal                                     |
| 2      | Reel «3 errores de las tarjetas de sellos» · Post: «cuántos sellos poner» · Nota a prensa pyme        | IG, LinkedIn, prensa         | Revisar datos de la semana 1 y ajustar            |
| 2      | Mensajes directos a 15 negocios · 2 aportes en grupos de emprendedores                                | WhatsApp, Facebook           | Aportar valor primero, enlace después             |
| 3      | Primer caso piloto (foto + frase) · Guía en el blog: «Cómo fidelizar clientes en un café»             | IG, blog, LinkedIn           | Con permiso por escrito del negocio               |
| 3      | Reel de picardía: «clientes fieles vs. infieles» · Correo a quienes crearon cuenta y no activaron     | Reels, correo                | El correo lleva una sola acción: imprimir el QR   |
| 4      | Caso 2 y 3 · Reel: «el panel en 20 segundos» · Revisión de la etapa y decisión de cuál canal duplicar | Todos                        | Fin de etapa: balance contra metas                |

## 9. Etapa 2 — Difusión (semanas 5–12)

**Objetivo:** pasar de empuje manual a crecimiento sostenido: 30 negocios activados al cierre, y que la mitad llegue por contenido, recomendación o alianza. **Tema:** «El barrio fiel».

**Palancas:**

1. **Contenido que se encuentra solo:** guías por rubro (café, panadería, peluquería, barbería, botillería, tienda de mascotas) para búsquedas como _tarjeta de sellos digital_, _cómo fidelizar clientes en una peluquería_, _programa de fidelización para pyme_. Son hipótesis: validar con las búsquedas reales de Search Console antes de invertir en más.
2. **Casos reales por rubro**, cada uno con una cifra que el propio negocio pueda verificar (por ejemplo, clientes inscritos y visitas repetidas en 30 días, sacadas del panel).
3. **Alianzas:** contadores, proveedores y administradoras de locales reciben un kit de una página y un enlace con UTM.
4. **Referidos entre negocios** (`TODO(decisión)`, requiere producto): «trae a otro negocio y los dos se llevan X». No existe en la app hoy.
5. **El QR como difusión:** el cliente ve «Soy Fiel» cada vez que abre su tarjeta. Un pie discreto de «¿Tienes un negocio? Crea tu programa» convertiría eso en canal (`TODO(decisión)`; requiere cambio en la app y revisión de privacidad, no en este documento).
6. **Prueba pagada** (semana 6 en adelante, opcional): el video del anuncio a dueños de negocios por zona y rubro, con un presupuesto chico y una sola pregunta: ¿cuesta menos un negocio activado por aquí que por el canal orgánico?

| Semana | Contenido                                                                            | Canal                      | Notas                                            |
| ------ | ------------------------------------------------------------------------------------ | -------------------------- | ------------------------------------------------ |
| 5      | Guía: panaderías · Reel: «cómo armar tu programa en 3 minutos» · Kit para contadores | Blog, IG, alianzas         | Primera reunión con 2 contadores                 |
| 6      | Caso 4 · Guía: peluquerías · Post LinkedIn: aprendizajes del lanzamiento             | Blog, LinkedIn             | Calibrar metas con datos reales de las 5 semanas |
| 6      | Inicio de prueba pagada (si hay presupuesto)                                         | IG/Facebook                | 2 creatividades, una sola oferta                 |
| 7      | Reel de picardía: «excusas para no volver» · Correo quincenal con caso + consejo     | Reels, correo              | Sumar sentido del humor, no perder el mensaje    |
| 8      | Guía: barberías y tiendas de mascotas · 3 aportes en grupos, sin enlace              | Blog, Facebook             | Más valor que difusión                           |
| 9      | Caso 5 · Serie «preguntas de dueños»: 3 videos cortos                                | IG, TikTok, YouTube Shorts | Responder dudas reales que llegaron por mensaje  |
| 10     | Página «recursos»: plantilla de premios y de afiche del QR                           | Web, correo                | Material descargable que los negocios comparten  |
| 11     | Evento corto en línea (30 min): «Fideliza sin complicarte» con demo y preguntas      | Zoom/Meet, IG en vivo      | Solo si hay al menos 20 interesados              |
| 12     | Balance público: «qué aprendimos» · Decisión de la siguiente etapa                   | LinkedIn, correo           | Mostrar cifras reales, buenas y malas            |

## 10. Anexos: piezas listas para adaptar

### Guiones de video (15–30 s)

1. **«La tarjeta que se pierde»:** plano de una billetera llena de tarjetas de cartón. Voz: «Tus clientes tienen una billetera llena de tarjetas de sellos. Y se les olvidaron todas.» Corte al QR del mostrador, tarjeta en el celular. Cierre: «Soy Fiel. Que tus clientes vuelvan, una y otra vez.»
2. **«3 minutos»:** pantalla del celular armando el programa (nombre, sellos, premio) y generando el QR. Cronómetro visible. Cierre con la tarjeta ya lista.
3. **«Fiel hasta el último sello»:** el cliente completa los 8 sellos y gana su premio. Humor: el cliente le pone «el pololeo con la competencia» en pausa. Mantener amable.

### Posts (borradores)

- **LinkedIn, fundador** _(borrador: cámbialo por tu historia real, no publiques como propio lo que no vivió)_: «Pasé semanas mirando las tarjetas de sellos de los cafés de mi barrio. Se pierden, se mojan, se olvidan. Armamos Soy Fiel para que la tarjeta viva en el celular del cliente, sin instalar nada, y el dueño sepa quién vuelve. Estamos buscando a los primeros 20 negocios para armarlo juntos. Si tienes uno, o conoces uno, escríbeme.»
- **Instagram, caso:** «[Nombre del negocio] puso su QR en el mostrador el [fecha]. Hoy tiene [N] clientes inscritos. Cuenta cómo lo hizo →» _(solo con datos reales y permiso)_.
- **Grupo de emprendedores:** «¿Cuántos sellos le ponen a su tarjeta de fidelidad? Yo estuve viendo que con 8 hay mucha gente que se queda a medio camino. ¿Alguien ha probado con menos?» _(aporte, no publicidad)_.

### Mensaje directo a un negocio

> Hola [nombre], soy [tu nombre]. Armé Soy Fiel, una tarjeta de sellos que vive en el celular de tus clientes, sin app. Te la puedo mostrar en 2 minutos desde mi celular. ¿Te la muestro? Lo pruebas 14 días sin costo.

Sin insistir: si no responde en 3 días, un solo seguimiento y se cierra.

### Correos de bienvenida (3)

1. **Día 0 — «Tu programa está listo»:** una sola acción: descargar e imprimir el QR (`/app/premios`).
2. **Día 3 — «Cómo lo ponen otros negocios»:** consejo de ubicación del QR en el mostrador y de qué decirle al cliente.
3. **Día 10 — «¿Ya tienes tus primeros clientes?»:** si no hay inscritos, ofrecer ayuda; si los hay, explicar el panel y las campañas (plan Pro).

## 11. Medición

| Qué                        | Indicador                                          | Fuente                                | Frecuencia |
| -------------------------- | -------------------------------------------------- | ------------------------------------- | ---------- |
| Alcance                    | Vistas y alcance por pieza                         | Plataformas                           | Semanal    |
| Interés                    | Visitas a la landing y a la demo por canal         | UTM + analítica (`TODO(decisión)`)    | Semanal    |
| Conversión                 | Cuentas creadas por canal                          | Registro con UTM guardado (a decidir) | Semanal    |
| **Activación (principal)** | Negocios con ≥10 clientes inscritos                | Base de datos                         | Semanal    |
| Retención del negocio      | Negocios con suma de sellos en los últimos 30 días | Base de datos                         | Mensual    |
| Contenido                  | Guardados, compartidos y comentarios               | Plataformas                           | Semanal    |

**Rutina:** 30 minutos cada lunes: ¿qué canal trajo más negocios activados? Más de eso. ¿Qué pieza no movió nada? Se baja. Revisión formal en las semanas 2, 6 y 12.

## 12. Presupuesto (supuestos)

| Partida                                       | Monto                       | Comentario                                             |
| --------------------------------------------- | --------------------------- | ------------------------------------------------------ |
| Producción propia (video, diseño, textos)     | $0                          | Se hace con las herramientas que ya tenemos            |
| Impresión de afiches QR para pilotos y ferias | A cotizar                   | Pocas unidades                                         |
| Dominio y herramientas                        | A cotizar                   | Según lo que se decida                                 |
| Prueba de anuncios (semana 6 en adelante)     | Fondo chico definido por ti | Sin meta de costo: sirve para comparar con el orgánico |
| Reserva                                       | 10–15 % de lo anterior      | Imprevistos                                            |

## 13. Riesgos y mitigaciones

| Riesgo                                                    | Mitigación                                                                               |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| El nombre choca con otra marca o el dominio no está libre | Chequear NIC Chile e INAPI antes de promocionar; no imprimir material duradero antes     |
| Sin prueba social los primeros 3 meses                    | Pilotos desde la preparación; el caso de la semana 3 es prioridad                        |
| «Soy fiel» es una frase muy común en buscadores           | Usar siempre «Soy Fiel + fidelización» y priorizar búsquedas por problema, no por nombre |
| Publicar más de lo que se puede sostener                  | Máximo 3 canales fuertes en el lanzamiento; la cadencia se recorta, no se abandona       |
| Mensajes que prometen algo que el producto no hace        | Revisar cada pieza con las reglas de la sección 4                                        |
| Privacidad (datos de clientes)                            | No mostrar datos reales de clientes finales; usar ejemplos o datos con autorización      |

## 14. Decisiones pendientes

1. Calendario real: ¿cuándo es la semana 1?
2. Presupuesto, si lo hay, para la prueba de pago.
3. Nombre y dominio definitivos (chequeo NIC y INAPI) y actualización del anuncio.
4. Herramienta de analítica y cómo registrar el origen de cada cuenta.
5. Lista de espera (formulario) y lista de pilotos.
6. Si se hará el pie «¿Tienes un negocio?» en la tarjeta del cliente y el sistema de referidos (requieren producto).
7. Planes y precios definitivos, y la forma de cobro, antes de mencionar valores.
