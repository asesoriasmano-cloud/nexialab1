// Informe comercial, propuesta y correos a partir de los datos.
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { ruta, esc, clp, guardar, leerJSON, hoy, sumarDias } from './comun.js';
import { analizar } from './reglas.js';
import { RUBROS } from './rubros.js';
import { emoji, icono, medidor, celular, COLOR } from './infografia.js';
import { estilos, encabezado, partes, cierre, pie, fechaCL } from './marca.js';

async function pdf(html, archivo) {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 794, height: 1123 }, javaScriptEnabled: false });
    await p.setContent(`<meta charset="utf-8"><style>${estilos()}</style>${html}`);
    await p.evaluate(() => document.fonts.ready);
    await p.emulateMedia({ media: 'print' });
    const desborde = await p.$$eval('.hoja', (h) => h.some((x) => x.scrollHeight > x.clientHeight + 1));
    if (desborde) throw new Error('El contenido no cabe en la página: acorta los textos');
    await p.pdf({ path: archivo, preferCSSPageSize: true, printBackground: true });
  } finally { await b.close(); }
  return archivo;
}

const auditoria = (d) => {
  const a = leerJSON(ruta('datos', 'auditorias', `${d}.json`));
  if (!a) throw new Error(`Falta auditar ${d}`);
  return a;
};
const carpeta = (d, nombre) => { const f = ruta('salida', d, nombre); guardar(f + '.marca', ''); return f; };
const ESTADO = { mal: 'Urgente', ojo: 'Por mejorar', bien: 'Bien' };
const ICONOS = ['buscar', 'celular', 'chat', 'candado', 'grafico'];
// Lo que podría pensar un visitante en cada paso.
const FRASES = [
  { mal: '¿Existirá este negocio?', ojo: '¿De qué se tratará?', bien: '¡Aquí está lo que busco!' },
  { mal: 'Se demora mucho… me voy.', ojo: 'Le cuesta un poco cargar.', bien: 'Cargó al tiro.' },
  { mal: 'Escribí y nadie responde.', ojo: '¿Y cómo los contacto?', bien: 'Les escribo ahora.' },
  { mal: '¿Mis datos están a la vista?', ojo: 'Esta página no existe.', bien: 'Se ven confiables.' },
  { mal: 'No sabemos qué pasa.', ojo: '¿Cuántos nos visitan?', bien: 'Sabemos qué funciona.' },
];
// Se elige una forma de partir; el cuidado mensual se suma después a cualquiera.
const CUBRE = ['Botones, datos expuestos y enlaces rotos', 'Sitio más rápido', 'Datos para Google y contacto', 'Contador de visitas'];
function planes(c) {
  const { urgente, plan30, cuidado } = c.planes;
  if (!urgente || !plan30 || !cuidado) return '';
  const tarjeta = (p, clave, cuantos, lema) => `<div class="plan${clave === 'plan30' ? ' destacado' : ''}">${icono(clave === 'plan30' ? 'rayo' : 'llave', '#1c4a35', 34)}<b>${esc(p.nombre)}</b><span class="total-val">${clp(p.precio)}</span><p>${lema}</p><ul>${CUBRE.map((x, i) => `<li class="${i < cuantos ? 'si' : 'no'}"><i>${i < cuantos ? '✓' : '✕'}</i>${x}</li>`).join('')}</ul></div>`;
  return `<div class="fila">${tarjeta(urgente, 'urgente', 1, 'Solo lo que está roto o expuesto')}<div class="o">o</div>${tarjeta(plan30, 'plan30', 4, 'Todo, incluido el arreglo urgente')}</div>
<div class="extra">${icono('candado', '#b8ff57', 30)}<div><b>Después, si quiere: ${esc(cuidado.nombre.toLowerCase())}</b><p>${esc(cuidado.incluye.join(' · '))}. Se suma a cualquiera de las dos.</p></div><span class="total-val">${clp(cuidado.precio)}<small> al mes</small></span></div>`;
}

export function htmlInforme(lead, a, c, foto) {
  const r = analizar(a);
  const cuantos = (e) => r.camino.filter((p) => p.estado === e).length;
  const paso = (p, i) => `<div class="etapa">${emoji(p.estado)}<div class="globo" style="border-color:${COLOR[p.estado]}">“${FRASES[i][p.estado]}”</div>
<div class="detalle"><h4>${icono(ICONOS[i], COLOR[p.estado], 22)}${i + 1}. ${p.titulo}</h4><p>${esc(p.texto)}</p><span class="sello" style="background:${COLOR[p.estado]}">${ESTADO[p.estado]}</span></div></div>`;
  const nivel = (v, meta) => (v >= meta ? 'bien' : v >= 50 ? 'ojo' : 'mal');
  const seg = a.lcp <= 2.5 ? 'bien' : a.lcp <= 6 ? 'ojo' : 'mal';
  const medidores = [
    medidor('Espera en el celular', `${a.lcp.toLocaleString('es-CL')} s`, 'hasta ver lo principal', '2,5 s o menos', seg, 2.5 / Math.max(a.lcp, 2.5)),
    medidor('Velocidad', a.velocidad, 'puntaje de 100', '90 o más', nivel(a.velocidad, 90), a.velocidad / 100),
    medidor('Lectura y uso', a.accesibilidad, 'puntaje de 100', '90 o más', nivel(a.accesibilidad, 90), a.accesibilidad / 100),
    medidor('Datos para Google', a.seo, 'puntaje de 100', '95 o más', nivel(a.seo, 95), a.seo / 100),
  ].join('');
  return `<div class="hoja">${encabezado(c, { tipo: 'Informe', fecha: a.fecha, etiqueta: 'Informe de diagnóstico web', titulo: lead.nombre, subtitulo: r.titular })}
<div class="bloque"><h2>El camino de <span class="ok">su cliente</span></h2>${r.camino.map(paso).join('')}</div>
<p class="nota">Las frases ilustran lo que podría vivir un visitante.</p>${pie(c, a.fecha)}</div>
<div class="hoja"><div class="bloque"><h2>Así se ve <span class="ok">${esc(a.dominio)}</span> hoy</h2>
<div class="vista">${celular(foto, a.dominio)}<div class="semaforo">${['mal', 'ojo', 'bien'].map((e) => `<div><b style="background:${COLOR[e]}">${cuantos(e)}</b><span>${{ mal: cuantos('mal') === 1 ? 'urgente' : 'urgentes', ojo: 'por mejorar', bien: 'en buen estado' }[e]}</span></div>`).join('')}</div></div></div>
<div class="bloque franja"><h2>Sus <span class="ok">números</span></h2><div class="medidores">${medidores}</div></div>
<p class="nota">Revisión automática de la portada y hasta ${a.paginasRevisadas} páginas, en un celular simulado. La velocidad cambia entre mediciones. No mide posiciones en Google ni prueba formularios.</p>${pie(c, a.fecha)}</div>
<div class="hoja"><div class="bloque"><h2>Qué hacemos en el <span class="ok">plan de 30 días</span></h2>
<div class="semanas">${r.plan.map((s, i) => `<div class="semana"><div class="bola">${icono(s.icono, '#b8ff57', 34)}</div><small>Semana ${i + 1}</small><b>${s.titulo}</b><p>${esc(s.texto)}</p><em>Usted recibe: ${s.recibe}</em></div>`).join('')}</div></div>
<div class="bloque franja"><h2>Elija cómo <span class="ok">partir</span></h2>${planes(c)}<p class="chico">Precios ${esc(c.iva)}.</p></div>
${cierre(c, 'El siguiente <em>paso</em>', '20 minutos para revisar juntos estos puntos.', `Hola, revisé el informe de ${a.dominio} y quiero conversarlo`)}
<p class="nota">Las metas son objetivos técnicos y requieren acceso para editar el sitio. No garantizan posiciones ni ventas.</p>${pie(c, a.fecha)}</div>`;
}

export const informe = (lead, c) => {
  const f = ruta('datos', 'auditorias', `${lead.dominio}.jpg`);
  return pdf(htmlInforme(lead, auditoria(lead.dominio), c, existsSync(f) ? readFileSync(f, 'base64') : null), carpeta(lead.dominio, 'informe.pdf'));
};

export function htmlPropuesta(lead, clave, c, fecha = hoy()) {
  const p = c.planes[clave];
  if (!p) throw new Error(`Plan no válido. Usa: ${Object.keys(c.planes).join(', ')}`);
  const iva = Math.round(p.precio * 0.19);
  return `<div class="hoja compacta">${encabezado(c, { tipo: 'Propuesta', fecha, etiqueta: 'Propuesta de trabajo', titulo: lead.nombre, subtitulo: p.nombre })}${partes(c, lead)}
<div class="doc-section"><div class="section-label">La inversión${p.mensual ? ' mensual' : ''}</div><h2>Qué <span class="ok">incluye</span></h2>
<table class="quote-table"><thead><tr><th>Componente</th><th></th></tr></thead><tbody>${p.incluye.map((x) => `<tr><td>${esc(x)}</td><td>Incluido</td></tr>`).join('')}<tr><td>Neto</td><td>${clp(p.precio)}</td></tr><tr><td>IVA 19 %</td><td>${clp(iva)}</td></tr></tbody></table>
<div class="quote-total"><span class="conditions-label">Inversión total${p.mensual ? ' al mes' : ''}</span><span class="total-val">${clp(p.precio + iva)}</span></div></div>
<div class="doc-section"><div class="conditions"><div class="conditions-label">Condiciones</div><ul><li>${p.mensual ? 'Pago mensual anticipado; se puede terminar avisando antes del siguiente mes.' : '50 % para partir y 50 % al entregar.'}</li><li>El cliente entrega los accesos y aprueba los cambios antes de publicarlos.</li><li>Se respalda el sitio antes de modificarlo.</li><li>No se garantizan posiciones en Google ni ventas.</li><li>Válida hasta el ${fechaCL(sumarDias(fecha, c.validezDias))}.</li></ul></div></div>
<div class="doc-section"><div class="section-label">Aceptación</div><table class="quote-table firma"><tr><td>Nombre y cargo</td><td></td></tr><tr><td>RUT empresa</td><td></td></tr><tr><td>Firma y fecha</td><td style="height:40px"></td></tr></table></div>
${cierre(c, '¿Listo para <em>comenzar</em>?', 'Confirme las condiciones y demos el próximo paso.', `Hola, revisé la propuesta para ${lead.dominio} y quiero comenzar`)}${pie(c, fecha)}</div>`;
}

export const propuesta = (lead, clave, c) => pdf(htmlPropuesta(lead, clave, c), carpeta(lead.dominio, `propuesta-${clave}.pdf`));

// El correo que corresponde a la etapa. Se guarda como texto: se revisa y se envía a mano.
// Sin direcciones web en el cuerpo: Gmail las puede cambiar por un enlace largo y feo.
function hallazgo(a, espera) {
  const p = analizar(a).principal;
  if (p?.startsWith('con señal lenta')) return `en una prueba que simula un celular con señal lenta, la portada tardó cerca de ${Math.round(a.lcp)} segundos en mostrar lo principal. ${a.lcp < 5 ? 'Lo recomendable son 2,5 segundos o menos.' : espera}\n\nLa buena noticia es que se puede mejorar.`;
  if (p?.includes('mapa del sitio')) return 'no encontré el mapa del sitio, un archivo que le ayuda a Google a recorrer sus páginas. Es un detalle chico y suele ser fácil de corregir.';
  if (p?.includes('relleno')) return 'un botón de WhatsApp apunta a un número de relleno, así que esos mensajes no les están llegando.';
  if (p?.includes('RUT')) return 'hay páginas abiertas que muestran RUT de personas. Conviene revisarlo pronto.';
  return p ? p[0].toLowerCase() + p.slice(1) : 'hay detalles que se pueden mejorar.';
}

export function correo(lead, c, a, fecha = hoy()) {
  const hola = `Hola, ${lead.contacto || `equipo de ${lead.nombre}`}:`;
  // los primeros prospectos quedaron sin rubro: todos eran alojamientos
  const clave = lead.rubro || (lead.origen?.includes('OpenStreetMap') ? 'alojamiento' : '');
  const rubro = RUBROS[clave] ?? { busca: 'un cliente', espera: 'Un cliente apurado puede irse antes de conocerlos.' };
  const verano = ['12', '01', '02'].includes(fecha.slice(5, 7));
  const saludo = clave === 'alojamiento' && verano ? 'Un saludo, y que tengan una muy buena temporada.' : 'Un saludo.';
  const firma = [c.remitente, [c.marca, c.ciudad?.split(' ·')[0]].filter(Boolean).join(' · '), c.telefono && `WhatsApp ${c.telefono}`].filter(Boolean).join('\n');
  const baja = `P.D.: ${lead.origen ? 'Les escribo al correo de contacto que publican. ' : ''}Si prefieren que no les escriba más, respondan BAJA y listo.`;
  const tema = `Una idea para la web de ${lead.nombre}`;
  const plantillas = {
    auditado: () => [tema, `Soy ${c.remitente.split(' ')[0]}, de ${c.marca}, en La Serena. Estuve viendo su web desde el celular, como lo haría ${rubro.busca}.\n\nLes cuento lo que me llamó la atención: ${hallazgo(a, rubro.espera)}\n\nLes armé un resumen corto, con dibujos y fácil de leer. ¿Quieren que se los mande? No tiene costo ni compromiso.`],
    contactado: () => [`Re: ${tema}`, 'Hace unos días les escribí sobre su web y sé que los días se hacen cortos. Lo dejo simple: si me responden "sí", les mando el resumen.'],
    seguimiento1: () => [`Re: ${tema}`, 'Este es mi último mensaje, no quiero llenarles el correo. Si más adelante quieren revisar su web, me escriben y lo vemos con calma.'],
    reunion: () => [`Propuesta para ${lead.nombre}`, 'Gracias por la conversación. Les dejo la propuesta con lo que vimos. Cualquier duda, me dicen.'],
    propuesta: () => ['¿Cómo vieron la propuesta?', '¿Pudieron mirar la propuesta? Si algo no les calza, lo conversamos y lo ajustamos.'],
    recordatorio: () => ['¿Seguimos?', 'Para ordenar mi agenda: ¿avanzamos o lo dejamos para más adelante? Cualquier respuesta me sirve.'],
  };
  const t = plantillas[lead.etapa];
  if (!t) throw new Error(`En la etapa "${lead.etapa}" no corresponde enviar correo`);
  const [asunto, texto] = t();
  const cuerpo = texto.replace('se puede mejorar.\n\nLes armé', 'se puede mejorar. Les armé');
  return `Para: ${lead.correo || '(falta correo)'}\nAsunto: ${asunto}\n\n${hola}\n\n${cuerpo}\n\n${saludo}\n${firma}\n\n${baja}\n`;
}
