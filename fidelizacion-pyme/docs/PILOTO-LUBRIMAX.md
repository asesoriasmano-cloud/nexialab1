# Piloto Lubrimax — plan de caso de éxito

Lubrimax (La Serena, [lubrimax.cl](https://www.lubrimax.cl)) se presenta como clínica de estética automotriz: lavados, detailing y sellado cerámico, extras (tapiz, techo, motor, chasis) y mecánica preventiva. Es un negocio cercano al equipo y sirve como **primer caso real en un rubro de visita espaciada**, distinto de café, barbería o helado. Complementa `docs/PLAYBOOK-VENTAS-LOCAL.md` (condiciones de piloto) y `docs/KIT-QR-NEGOCIOS.md`.

> Lo que se sabe del negocio sale de su sitio público. **No se conocen sus precios, su volumen de clientes ni cuántos clientes vuelven hoy**: están marcados como preguntas abajo. Las cifras de ejemplo son ilustrativas, no datos de Lubrimax.

## 1. Qué queremos demostrar (y qué no)

**Hipótesis a probar:** un negocio de bajo ritmo de visita puede usar Soy Fiel para que los clientes de **lavados y extras** (los servicios recurrentes y de menor ticket) vuelvan antes, y para saber quién lleva meses sin venir.

**No es el objetivo:** premiar el detailing ni el sellado cerámico. Son compras grandes y espaciadas; el programa no debe regalar servicios caros por una venta grande.

**Cómo se contaría el caso, con honestidad:** «piloto con un negocio cercano al equipo», con cifras sacadas del panel del propio negocio y con su permiso por escrito. Si no hay resultados, también se cuenta lo que se aprendió o no se publica.

## 2. Configuración propuesta

Antes sugerí puntos por monto. Al revisar cómo calcula el producto, **para el piloto recomiendo sellos con monto mínimo**, por una razón de costo:

| Opción                                       | Cómo funciona                                                                           | Ventaja                                                                                             | Riesgo                                                                                                                          |
| -------------------------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **A. Sellos con monto mínimo** (recomendada) | +1 sello por visita, solo si la compra llega al mínimo. Un sellado grande vale 1 sello. | El costo del premio es predecible; el cajero solo toca «+1 sello»; es fácil de explicar al cliente. | Un cliente que gasta mucho no recibe más sellos que uno que gasta lo mínimo.                                                    |
| **B. Puntos por monto**                      | Puntos = monto × puntos por $1.000. Los premios cuestan puntos.                         | Reconoce a quien gasta más.                                                                         | Un sellado de alto valor suma muchos puntos y puede pagar varios lavados gratis. Exige que el cajero ingrese el monto cada vez. |

**Propuesta de partida (opción A), para ajustar con el dueño:**

- **Meta:** 5 sellos para el premio. Con una visita cada 1–2 meses, se completa en 5–10 meses: si es demasiado lejos, bajar a 4 (el dueño decide).
- **Monto mínimo por sello:** el precio de su lavado más económico, para que un extra pequeño suelto no cuente. _(Dato a pedir.)_
- **Premio principal:** un lavado exterior gratis, o la limpieza de tapiz, o el que mejor le convenga. Debe costarle poco hacerlo (insumos y mano de obra), no el precio de lista.
- **Minutos entre sellos (antifraude):** 30 por defecto. Mientras no pasen esos minutos, la app no deja sumar otro sello a la misma tarjeta (evita el doble toque). Si un cliente trae dos vehículos el mismo día, bajarlo a 0.
- **Vigencia:** los sellos no vencen (en el modo sellos no hay vencimiento hoy). Los puntos sí pueden vencer, pero no se usan en esta opción.
- **Mostrar montos al cliente:** apagado. El cliente ve su avance, no el valor de cada servicio.

**Cómo calcular un premio sin perder plata** (cuentas del dueño, no de Soy Fiel):

```
costo del premio  =  costo real del servicio regalado (insumos + tiempo)
visitas necesarias  =  meta de sellos
ingreso por visita  =  lo que cobra por el servicio mínimo que cuenta
«devolución»  =  costo del premio ÷ (meta × ingreso por visita)
```

Ejemplo ilustrativo (no son cifras de Lubrimax): meta 5, ingreso mínimo $12.000 por visita, costo real del lavado regalado $4.000 → devolución = 4.000 ÷ 60.000 ≈ 7 %. Con esa cuenta el dueño decide si la meta y el premio le acomodan.

## 3. Lo que hay que preparar antes de abrir al público

- [ ] **Cuenta y negocio:** el dueño crea su cuenta (correo y contraseña) y el negocio en la app. **Slug propuesto:** `lubrimax` (verificar que esté libre). Solo se crea con su autorización.
- [ ] **Plan:** ya no hay plan gratis permanente: todo negocio parte con **14 días de prueba** (con campañas y hasta 5 personas) y después paga desde $24.990 al mes. Un piloto de 3 meses necesita que el equipo le deje el plan **Pro sin cobro** mientras dure (cambio manual) o alargue la prueba. _Decisión del equipo._
- [ ] **PIN y cajero:** quien cobra debe ser una persona del equipo del negocio con su propia cuenta (la caja no se comparte por el correo del dueño). En Equipo: invitar por correo y definir el PIN.
- [ ] **Programa y premios** según la sección 2, **iguales a lo que dirá el afiche**.
- [ ] **Material:** afiche A5 y sticker de mostrador del kit de QR. **Con el dominio provisional no se imprime nada duradero**: para el arranque, QR en pantalla o un impreso de prueba que se reemplace al fijar el dominio.
- [ ] **Frase de caja** (10 segundos) y quién la dice: «¿Ya tienes tu tarjeta de Lubrimax? Escanea el QR y tu lavado de hoy ya suma. A los 5, uno va por la casa.»
- [ ] **Consentimiento:** el cliente lo acepta al inscribirse; Lubrimax es responsable de los datos de sus clientes, y Soy Fiel permite exportarlos o borrarlos.
- [ ] **Permiso por escrito** del dueño para contar el caso (nombre, fotos del mostrador, cifras del panel). Un mensaje de WhatsApp basta; se guarda captura.

## 4. Operación diaria (lo que debe hacer el equipo)

1. Al cobrar un servicio que cuenta: buscar al cliente por celular y tocar «+1 sello» (2 toques).
2. Cliente nuevo: que escanee el QR y se inscriba; la visita de ese día ya suma.
3. **Cliente que cambió de celular:** si vuelve a escanear el QR verá que su número ya está inscrito. En la caja, buscarlo por su número y tocar **«¿Cambió de celular? Enviar su tarjeta»**: se abre WhatsApp con el enlace de su tarjeta, **solo al número registrado**. El historial no se pierde.
4. **Cliente que cambió de número:** hoy no hay forma de trasladar su historial; queda como cliente nuevo y su ficha anterior sigue en el panel. Es una limitación conocida (ver sección 7).
5. Premio: «Canjear» desde la caja. Si hay un error, «Anular última operación» con motivo.

## 5. Preguntas para el dueño (para cerrar la configuración)

1. ¿Cuáles son tus servicios más recurrentes y cada cuánto vuelven (según tu experiencia)?
2. ¿Qué precio tiene el lavado más económico y el más pedido? ¿Y los extras (tapiz, motor, chasis)?
3. ¿Cuántos clientes distintos atiendes al mes, aproximadamente? (Para dimensionar el programa; el plan de entrada admite hasta 1.000.)
4. ¿Cuántas personas cobran en caja o atienden? ¿Usan celular o computador?
5. ¿Cómo agendan hoy (WhatsApp, formulario, teléfono)? ¿Tienes los celulares de los clientes anteriores?
6. ¿Qué premio te duele menos regalar y le gustaría más a tus clientes?
7. ¿Estás de acuerdo en que contemos el caso, con nombre y cifras del panel, si funciona?

## 6. Qué medimos y cuándo

**Fuente:** el panel del propio negocio. No se estima nada.

| Cuándo       | Qué miramos (panel)                                                                                                   | Qué decidimos                                                                |
| ------------ | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **Semana 2** | Clientes inscritos; cuántos escanean vs. cuántos cobros hay (¿se está ofreciendo el QR?).                             | Si hay pocos inscritos, se ajusta la frase de caja y el lugar del QR.        |
| **Semana 4** | Inscritos, visitas por semana, clientes con saldo de 2 sellos o más (lista de clientes), problemas de uso del cajero. | Se corrigen meta, premio o mínimo si hay fricción.                           |
| **Mes 3**    | Clientes que volvieron (segunda visita o más) y en cuánto tiempo; primeros premios canjeados; «cerca del premio».     | Primera lectura honesta. Se prueba una campaña «cerca del premio».           |
| **Mes 6**    | Tasa de retorno, clientes que no vuelven hace más de 60 días, premios canjeados.                                      | ¿Hay caso para publicar? ¿Qué se cambia para el siguiente negocio del rubro? |

**Criterio de éxito (se fija antes de empezar, es un punto de partida):**

- Al menos **10 clientes inscritos** en las primeras 4 semanas (definición de «activado» de la estrategia).
- Al menos **la mitad de los inscritos con 2 visitas o más** al cabo de 3–6 meses _(supuesto: se calibra con el ritmo real de Lubrimax)_.
- **Un primer premio canjeado** a los 4–6 meses.
- El cajero lo usa sin ayuda desde la semana 2.

**Criterio de «no hay caso»:** pocos inscritos, o nadie vuelve a sumar. En ese caso no se publica y se documenta por qué (frecuencia, ubicación del QR, programa, falta de promoción).

## 7. Limitaciones que conviene conocer (y pendientes)

| Limitación                                                                 | Efecto en Lubrimax                                                         | Estado                                                                                             |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| El segmento «hace tiempo que no vienen» está **fijo en 30 días**           | En un negocio de visita cada 1–2 meses casi todos aparecen como inactivos. | Pendiente: umbral configurable (60, 90, 180 días). Hasta entonces, la campaña se usa con criterio. |
| **No hay forma de cambiar el celular** de un cliente ni de fusionar fichas | Quien cambia de número empieza de cero.                                    | Pendiente (`TODO(decisión)` en la migración H9).                                                   |
| **No hay recordatorios de mantención** ni fecha de próximo servicio        | La app no avisa «te toca tu lavado»; solo ve quién lleva tiempo sin venir. | Fuera de la fase actual.                                                                           |
| El premio por sellos no distingue el monto                                 | Un cliente de detailing suma igual que uno de lavado.                      | Aceptado por diseño (opción A).                                                                    |
| Dominio provisional                                                        | No se imprime material duradero.                                           | Esperar dominio definitivo.                                                                        |

## 8. Comunicación del piloto

- **Para los clientes:** QR junto a la caja con la frase de 10 segundos y, si se quiere, una historia de Instagram con el texto del `LEEME` del kit (cambiar «café» por lavado).
- **Para el caso de éxito:** foto del QR en el mostrador (con permiso), una frase del dueño en sus palabras, y cifras del panel con fecha. **Se rotula como piloto con un negocio cercano al equipo.** No se publican datos de clientes.
- **Qué no se promete:** aumentos de ventas, recordatorios automáticos ni envíos masivos de WhatsApp (las campañas son manuales y una por una).
- **Crédito:** «Desarrollado por Nexia Lab» en toda pieza.

## 9. Próximos pasos

- [ ] Enviar al dueño las preguntas de la sección 5 y acordar el permiso del caso.
- [ ] Decidir el plan (recomendado Pro durante el piloto) y quién lo cambia.
- [ ] Aplicar en la base de datos la migración `20260111000000_h9_recuperar_tarjeta.sql` (recuperación de tarjeta; ver `docs/CHANGELOG.md`).
- [ ] Crear el negocio y el programa con el dueño (30 minutos presenciales o por videollamada).
- [ ] Imprimir el QR de prueba y dejarlo 24 horas antes de producir más.
- [ ] Fijar la fecha de las revisiones de la semana 2, semana 4 y mes 3.
