#!/usr/bin/env python3
"""Genera marketing/calendario/calendario-publicaciones.csv y docs/CALENDARIO-PUBLICACIONES.md (desde plantilla-calendario.md)
a partir de una sola lista de piezas, para que CSV y documento nunca se contradigan.

Uso (desde fidelizacion-pyme/):  python3 marketing/calendario/generar-calendario.py && pnpm exec prettier --write docs/CALENDARIO-PUBLICACIONES.md
Cambiar el inicio: INICIO_S1 (lunes de la semana 1). Todo el calendario se corre solo.
"""
import csv
from datetime import date, timedelta
from pathlib import Path

INICIO_S1 = date(2027, 1, 11)  # lunes. Hipótesis: confirmar con el calendario real.
RAIZ = Path(__file__).resolve().parents[2]

# (semana, dia 0=lun..6=dom, plataforma, formato, pilar, tema/gancho, cta, activo, nota)
# Semanas -2 y -1 = preparación. Semanas 1..12 = lanzamiento (1-4) y difusión (5-12).
P = []
def add(s, d, plat, fmt, pilar, tema, cta, activo, nota=""):
    P.append((s, d, plat, fmt, pilar, tema, cta, activo, nota))

# ---------- Preparación ----------
add(-2, 0, "Todas", "Setup", "-", "Crear perfiles con mismo nombre, bio y enlace (IG, TikTok, LinkedIn, Facebook, WhatsApp Business)", "-", "Perfiles", "Sin publicar aún; bio con enlace UTM de bio")
add(-2, 1, "WhatsApp", "Contacto directo", "Probar", "Invitar a 10–15 conocidos con negocio a ser piloto gratis", "Responder «sí»", "Guion de playbook", "Ver docs/PLAYBOOK-VENTAS-LOCAL.md")
add(-2, 3, "Interno", "Material", "Mostrar", "Grabar capturas reales: tarjeta, caja, panel (datos de demo marcados como ejemplo)", "-", "Capturas", "")
add(-2, 2, "Interno", "Material", "Mostrar", "Anuncio 23 s: agregar «Desarrollado por Nexia Lab», música y URL final", "-", "Remotion", "Pendiente de dominio")
add(-1, 0, "Interno", "Material", "Probar", "Instalar a los primeros 3 pilotos: programa armado y QR probado en su celular", "-", "Kit QR", "No imprimir con dominio provisional")
add(-1, 1, "Interno", "Material", "Mostrar", "Tener 10 piezas listas (3 reels, 3 carruseles, 2 posts LinkedIn, 2 guías)", "-", "Banco de piezas", "")
add(-1, 3, "Interno", "Medición", "-", "Revisar que cada enlace lleve UTM y definir dónde se anotan los resultados", "-", "Hoja de seguimiento", "La app no guarda origen hoy")
add(-1, 4, "Instagram", "Historia", "Entretener", "Cuenta regresiva: «el lunes empieza algo fiel»", "Seguir la cuenta", "Texto + sticker", "Solo si ya hay dominio y landing estables")

# ---------- Lanzamiento ----------
add(1, 0, "Instagram", "Reel", "Mostrar", "ANUNCIO 23 s: «Que tus clientes vuelvan, una y otra vez»", "Ver demo / crear programa", "Anuncio v2 con crédito", "Día de lanzamiento: mismo mensaje en todos los canales en 24 h")
add(1, 0, "TikTok", "Video", "Mostrar", "El mismo anuncio, con subtítulos nativos", "Link en bio", "Anuncio v2", "")
add(1, 0, "LinkedIn", "Post fundador", "Probar", "Por qué armamos Soy Fiel (historia real del fundador)", "Escríbeme si tienes un negocio", "Texto + foto", "Escribir con historia real; no inventar anécdotas")
add(1, 0, "Correo", "Correo a lista de espera", "Mostrar", "Ya está aquí: crea tu programa en minutos", "Crear programa", "Texto corto", "Una sola acción")
add(1, 1, "WhatsApp", "Contacto directo", "Probar", "5 mensajes a negocios del barrio con demo en su celular", "Demo de 2 min", "Guion playbook", "Diario hasta semana 4")
add(1, 2, "Instagram", "Reel", "Educar", "«De la tarjeta de cartón al QR» (30 s)", "Guardar y compartir", "Pantalla + manos", "")
add(1, 3, "Facebook", "Aporte en grupos", "Educar", "Pregunta útil: ¿cuántos sellos ponen en la tarjeta?", "Responder comentarios", "Texto", "Sin enlace; valor primero")
add(1, 4, "LinkedIn", "Post", "Educar", "3 señales de que tu tarjeta de cartón no funciona", "Comentar", "Texto", "")
add(1, 5, "Instagram", "Reel", "Entretener", "«Clientes fieles vs. infieles» (picardía suave)", "Etiquetar a un amigo", "Humor de mostrador", "Máx. 20 s")

add(2, 0, "LinkedIn", "Post", "Educar", "Cuántos sellos poner según rubro (café, barbería, helado)", "Comentar", "Carrusel/texto", "")
add(2, 1, "Instagram", "Reel", "Educar", "3 errores de las tarjetas de sellos", "Guardar", "Voz + texto", "")
add(2, 2, "Prensa", "Nota", "Probar", "Nota «software chileno para negocios de barrio» a medios pyme", "Publicación", "Comunicado 1 pág.", "Con enlace a la demo")
add(2, 3, "WhatsApp", "Contacto directo", "Probar", "15 mensajes a negocios con demo", "Demo de 2 min", "Guion playbook", "")
add(2, 4, "Facebook", "Aporte en grupos", "Educar", "2 aportes en grupos de emprendedores y ferias", "Comentarios", "Texto", "Sin spam")
add(2, 5, "TikTok", "Video", "Mostrar", "Demo en 30 s: crear el programa en la app", "Link en bio", "Pantalla grabada", "")
add(2, 6, "Interno", "Revisión", "-", "Revisión 1: ¿qué canal trajo respuestas? ajustar semana 3", "-", "Hoja de seguimiento", "Calibrar metas")

add(3, 0, "Instagram", "Carrusel", "Probar", "Primer caso piloto: foto del QR + frase del dueño", "Pide el tuyo", "Foto + permiso por escrito", "Solo con permiso y datos reales")
add(3, 1, "Blog", "Guía", "Educar", "Cómo fidelizar clientes en un café", "Crear programa", "Texto 800–1.200 palabras", "Hipótesis SEO: validar con búsquedas")
add(3, 2, "Instagram", "Reel", "Mostrar", "El mostrador de [piloto]: así se ve el QR", "Guardar", "Video del local", "Solo con permiso")
add(3, 3, "Correo", "Correo", "Educar", "A quienes crearon cuenta y no activaron: imprime tu QR hoy", "Imprimir QR", "Texto corto", "Una acción")
add(3, 4, "TikTok", "Video", "Entretener", "POV: el cliente que olvidó su tarjeta de cartón", "Compartir", "Humor", "")
add(3, 5, "LinkedIn", "Post", "Educar", "Qué aprendimos de los primeros pilotos", "Comentar", "Texto", "Con datos reales")

add(4, 0, "Instagram", "Reel", "Mostrar", "El panel en 20 segundos: ¿quién vuelve y quién no?", "Probar demo", "Pantalla grabada", "")
add(4, 1, "Instagram", "Carrusel", "Probar", "Casos 2 y 3 (si hay permiso)", "Pide el tuyo", "Fotos + frases", "")
add(4, 2, "Blog", "Guía", "Educar", "Qué premio regalar sin perder plata", "Crear programa", "Texto", "")
add(4, 3, "WhatsApp", "Contacto directo", "Probar", "Mensaje a pilotos: pedir testimonio con permiso", "Respuesta", "Guion playbook", "")
add(4, 4, "LinkedIn", "Post", "Probar", "Balance de las 4 semanas con cifras reales", "Comentar", "Texto", "Cifras verificables")
add(4, 6, "Interno", "Revisión", "-", "Revisión de etapa 1: ¿20 negocios activados? decidir canal a duplicar", "-", "Hoja", "")

# ---------- Difusión ----------
add(5, 0, "Instagram", "Reel", "Educar", "Cómo armar tu programa en 3 minutos", "Probar", "Pantalla grabada", "")
add(5, 1, "Blog", "Guía", "Educar", "Fidelizar clientes en una panadería", "Crear programa", "Texto", "")
add(5, 2, "Alianzas", "Kit para contadores", "Probar", "Kit de una página para contadores y asesores de pymes", "Reunión", "PDF + enlace UTM", "2 reuniones")
add(5, 3, "Facebook", "Aporte en grupos", "Educar", "Aportes con consejos de ubicación del QR", "Comentarios", "Texto", "")
add(5, 4, "TikTok", "Video", "Entretener", "Edición «¿Le eres fiel a tu café?» (previo a San Valentín)", "Compartir", "Humor", "Domingo 14/02 = San Valentín")
add(5, 6, "Instagram", "Historia", "Entretener", "San Valentín: «no es infidelidad si el premio vale la pena»", "Compartir", "Humor, texto", "Picardía en piezas secundarias")

add(6, 0, "Instagram", "Carrusel", "Probar", "Caso 4", "Pide el tuyo", "Fotos + frase", "")
add(6, 1, "Blog", "Guía", "Educar", "Fidelizar en una peluquería", "Crear programa", "Texto", "")
add(6, 2, "LinkedIn", "Post", "Educar", "Aprendizajes del lanzamiento", "Comentar", "Texto", "Cifras reales")
add(6, 3, "IG/Facebook", "Anuncio pago", "Mostrar", "Inicio de prueba pagada (si hay fondo): 2 creatividades", "Ver demo", "Video + texto", "Una sola oferta")
add(6, 4, "TikTok", "Video", "Mostrar", "Cómo suma sellos el cajero en 5 segundos", "Probar", "Pantalla grabada", "")
add(6, 6, "Interno", "Revisión", "-", "Revisión 2: calibrar metas con datos reales", "-", "Hoja", "")

add(7, 0, "Instagram", "Reel", "Entretener", "Excusas para no volver al local", "Compartir", "Humor", "")
add(7, 1, "Correo", "Quincenal", "Educar", "Caso + consejo de la quincena", "Responder", "Texto", "")
add(7, 2, "Blog", "Guía", "Educar", "Cómo reactivar clientes que dejaron de venir", "Crear programa", "Texto", "Campañas WhatsApp: manuales, uno a uno")
add(7, 3, "Facebook", "Aporte en grupos", "Educar", "2 aportes", "Comentarios", "Texto", "")
add(6, 5, "TikTok", "Video", "Entretener", "Trend de humor de mostrador adaptado a Soy Fiel", "Compartir", "Humor", "Adaptar un trend vigente; revisar derechos de audio")
add(8, 5, "Instagram", "Reel", "Entretener", "«Cliente fiel» vs. «cliente que anda de pasada»", "Etiquetar a alguien", "Humor", "Amable, sin ofender")
add(10, 5, "TikTok", "Video", "Entretener", "Excusas del dueño para no sumar el sello", "Compartir", "Humor", "")
add(7, 4, "TikTok", "Video", "Probar", "Mini caso de piloto", "Pide el tuyo", "Video del local", "Con permiso")

add(8, 0, "Instagram", "Carrusel", "Educar", "Barberías: cuántos cortes por premio", "Guardar", "Carrusel", "")
add(8, 1, "Blog", "Guía", "Educar", "Barberías y tiendas de mascotas", "Crear programa", "Texto", "")
add(8, 2, "Facebook", "Aporte en grupos", "Educar", "3 aportes sin enlace", "Comentarios", "Texto", "Más valor que difusión")
add(8, 3, "TikTok", "Video", "Mostrar", "Un día en un local con QR", "Compartir", "Video del local", "")
add(8, 4, "LinkedIn", "Post", "Probar", "Caso 5 o aprendizaje", "Comentar", "Texto", "")

add(9, 0, "Instagram", "Reel", "Educar", "Serie «preguntas de dueños» 1/3", "Comentar", "Voz + texto", "Preguntas reales de mensajes")
add(9, 1, "Instagram", "Reel", "Educar", "Serie «preguntas de dueños» 2/3", "Comentar", "Voz + texto", "")
add(9, 2, "TikTok", "Video", "Educar", "Serie «preguntas de dueños» 3/3", "Comentar", "Voz + texto", "")
add(9, 3, "Instagram", "Carrusel", "Probar", "Caso 5", "Pide el tuyo", "Fotos + frase", "Lunes 8/03: Día de la Mujer, relacionar solo con negocios reales de dueñas, con permiso")
add(9, 4, "Blog", "Guía", "Educar", "Fidelizar en un negocio de comida para llevar", "Crear programa", "Texto", "")

add(10, 0, "Instagram", "Reel", "Educar", "Día del Consumidor (15/03): qué debe pedir un cliente fiel", "Compartir", "Educativo", "Sin promesas; revisar con SERNAC en mente")
add(10, 1, "Correo", "Quincenal", "Educar", "Recursos descargables: plantilla de premios y afiche", "Descargar", "PDF", "")
add(10, 2, "Web", "Recursos", "Educar", "Publicar página «recursos»", "Descargar", "PDF + kit QR", "")
add(10, 3, "LinkedIn", "Post", "Educar", "5 premios que cuestan poco y se valoran mucho", "Guardar", "Carrusel", "")
add(10, 4, "TikTok", "Video", "Entretener", "Humor de mostrador", "Compartir", "Humor", "")

add(11, 0, "Instagram", "Reel", "Educar", "Semana Santa: cómo mantener a tus clientes mientras cierras unos días", "Guardar", "Educativo", "Viernes Santo 26/03, Sábado Santo 27/03; verificar feriados")
add(11, 1, "Evento", "Evento en línea", "Educar", "«Fideliza sin complicarte» (30 min, demo + preguntas)", "Inscribirse", "Zoom/Meet", "Solo si hay 20+ interesados")
add(11, 2, "Instagram", "En vivo", "Educar", "Mini versión en vivo si no se logra el evento", "Preguntar", "Directo", "")
add(11, 3, "Correo", "Quincenal", "Educar", "Resumen y grabación del evento", "Ver grabación", "Texto", "")

add(12, 0, "LinkedIn", "Post", "Probar", "Balance público: qué aprendimos (buenas y malas cifras)", "Comentar", "Texto", "Cifras reales")
add(12, 1, "Instagram", "Carrusel", "Probar", "Balance en 6 láminas", "Compartir", "Carrusel", "")
add(12, 2, "Correo", "Correo", "Probar", "Balance a toda la lista + próximos pasos", "Responder", "Texto", "")
add(12, 4, "Interno", "Revisión", "-", "Revisión 3: decidir la siguiente etapa", "-", "Hoja", "")

DIAS = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"]
def fecha(s, d):
    base = INICIO_S1 + timedelta(weeks=(s - 1 if s >= 1 else s))
    return base + timedelta(days=d)
def etapa(s):
    return "Preparación" if s < 1 else ("Lanzamiento" if s <= 4 else "Difusión")
SRC = {"Instagram":"instagram","TikTok":"tiktok","LinkedIn":"linkedin","Facebook":"facebook","WhatsApp":"whatsapp","Correo":"email","Blog":"blog","Alianzas":"alianza","Prensa":"prensa","IG/Facebook":"meta_ads","Web":"web","Evento":"evento","Todas":"",}
def utm(s, plat, fmt, i):
    src = SRC.get(plat, "")
    if not src: return ""
    camp = "prep" if s < 1 else ("lanzamiento" if s <= 4 else "difusion")
    med = "pago" if plat == "IG/Facebook" else ("dm" if plat == "WhatsApp" else "organico")
    f = fmt.lower().replace(" ", "-").replace("é","e").replace("ó","o").replace("á","a")
    return f"utm_source={src}&utm_medium={med}&utm_campaign={camp}&utm_content=s{s:+d}-{f}-{i}".replace("+","")

rows = []
for i, p in enumerate(sorted(P, key=lambda x: (fecha(x[0], x[1]), x[2])), 1):
    s, d, plat, fmt, pilar, tema, cta, activo, nota = p
    f = fecha(s, d)
    rows.append(dict(id=f"P{i:03d}", fecha=f.isoformat(), dia=DIAS[d], semana=s, etapa=etapa(s), plataforma=plat,
                     formato=fmt, pilar=pilar, tema_gancho=tema, cta=cta, activo=activo,
                     utm=utm(s, plat, fmt, i), estado="pendiente", enlace_publicado="", alcance="", guardados_compartidos="", clics="", nota=nota))

csv_path = RAIZ / "marketing/calendario/calendario-publicaciones.csv"
with open(csv_path, "w", newline="", encoding="utf-8") as fh:
    w = csv.DictWriter(fh, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)

# ---- Markdown por semana ----
lines = []
sem = sorted({r["semana"] for r in rows})
for s in sem:
    rs = [r for r in rows if r["semana"] == s]
    ini = fecha(s, 0); fin = fecha(s, 6)
    titulo = f"Semana {s}" if s >= 1 else f"Preparación (semana {s})"
    lines.append(f"### {titulo} — {rs[0]['etapa']} · {ini.strftime('%d/%m')} al {fin.strftime('%d/%m/%Y')}\n")
    lines.append("| Fecha | Plataforma | Formato | Pilar | Tema / gancho | CTA | Nota |")
    lines.append("| --- | --- | --- | --- | --- | --- | --- |")
    for r in rs:
        lines.append(f"| {r['dia']} {r['fecha'][8:10]}/{r['fecha'][5:7]} | {r['plataforma']} | {r['formato']} | {r['pilar']} | {r['tema_gancho']} | {r['cta']} | {r['nota']} |")
    lines.append("")
plantilla = (RAIZ / "marketing/calendario/plantilla-calendario.md").read_text(encoding="utf-8")
(RAIZ / "docs/CALENDARIO-PUBLICACIONES.md").write_text(plantilla.replace("{{SEMANAS}}", "\n".join(lines)).replace("{{INICIO}}", INICIO_S1.strftime("%d/%m/%Y")).replace("{{FIN}}", fecha(12, 6).strftime("%d/%m/%Y")).replace("{{N}}", str(len(rows))), encoding="utf-8")
print(len(rows), "piezas;", INICIO_S1, "→", fecha(12, 6))
