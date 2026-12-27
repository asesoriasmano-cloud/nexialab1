// Informe comercial, propuesta y correos a partir de los datos.
import { chromium } from 'playwright';
import { ruta, esc, clp, guardar, leerJSON, hoy, sumarDias } from './comun.js';
import { analizar } from './reglas.js';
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
const planes = (c) => Object.values(c.planes).map((p) => `<div class="plan"><b>${esc(p.nombre)}</b><span class="total-val">${clp(p.precio)}</span>${p.mensual ? 'al mes. ' : ''}${esc(p.incluye[0])}</div>`).join('');
const ESTADO = { mal: ['⚠', 'Urgente'], ojo: ['!', 'Por mejorar'], bien: ['✓', 'Bien'] };

export function htmlInforme(lead, a, c) {
  const r = analizar(a);
  const barra = ([t, hoyV, ht, meta, mt]) => { const w = (v) => Math.max((v / Math.max(hoyV, meta)) * 420, 8); return `<div class="barra"><b>${t}</b><div class="linea"><em>Hoy</em><div style="width:${w(hoyV)}px;background:#8b8f89"></div>${ht}</div><div class="linea"><em>Meta</em><div style="width:${w(meta)}px;background:var(--green)"></div>${mt}</div></div>`; };
  const hallazgo = (p) => `<div class="finding"><div class="f-icon ${p.estado}">${ESTADO[p.estado][0]}</div><div class="f-body"><h4>${p.titulo}</h4><p>${esc(p.texto)}</p><span class="f-tag ${p.estado}">${ESTADO[p.estado][1]}</span></div></div>`;
  return `<div class="hoja">${encabezado(c, { tipo: 'Informe', fecha: a.fecha, etiqueta: 'Informe de diagnóstico web', titulo: lead.nombre, subtitulo: r.titular })}${partes(c, lead)}
<div class="doc-section"><div class="section-label">Diagnóstico</div><h2>El camino de <em>su cliente</em></h2>${r.camino.map(hallazgo).join('')}</div>
<p class="nota">Revisión automática de la portada y hasta ${a.paginasRevisadas} páginas de ${esc(a.dominio)}, en un celular simulado. No mide posiciones en Google ni prueba formularios.</p>${pie(c, a.fecha)}</div>
<div class="hoja">${r.barras.length ? `<div class="doc-section"><div class="section-label">Oportunidades</div><h2>Qué puede <span class="ok">cambiar</span></h2>${r.barras.map(barra).join('')}</div>` : ''}
<div class="doc-section"><div class="section-label">Plan de acción</div><h2>En <span class="ok">30 días</span></h2><div class="tiempo">${r.plan.map((t, i) => `<div><b>Semana ${i + 1}</b>${t}</div>`).join('')}</div></div>
<div class="doc-section"><div class="section-label">La inversión</div><h2>Cómo podemos <span class="ok">partir</span></h2><div class="fila">${planes(c)}</div><p class="addr-detail" style="margin-top:8px">Precios ${esc(c.iva)}.</p></div>
${cierre(c, 'El siguiente <em>paso</em>', '20 minutos para revisar juntos estos puntos.', `Hola, revisé el informe de ${a.dominio} y quiero conversarlo`)}
<p class="nota">Las metas son objetivos técnicos y requieren acceso para editar el sitio. No garantizan posiciones ni ventas.</p>${pie(c, a.fecha)}</div>`;
}

export const informe = (lead, c) => pdf(htmlInforme(lead, auditoria(lead.dominio), c), carpeta(lead.dominio, 'informe.pdf'));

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
export function correo(lead, c, a) {
  const hola = lead.contacto ? `Hola, ${lead.contacto}.` : 'Hola.';
  const pie = `\n\n${c.remitente}\n${c.marca}\n\nSi prefiere que no le escriba más, responda BAJA.`;
  const plantillas = {
    auditado: () => [`Una observación sobre ${lead.dominio}`, `${hola}\n\nRevisé ${lead.dominio} desde un celular y vi esto: ${analizar(a).principal || 'hay detalles que se pueden mejorar.'}\n\nPreparé un resumen de 2 páginas. ¿Se lo envío?`],
    contactado: () => [`Re: una observación sobre ${lead.dominio}`, `${hola}\n\nLe escribí hace unos días sobre ${lead.dominio}. Si le sirve, le mando el resumen sin compromiso.`],
    seguimiento1: () => [`Último mensaje sobre ${lead.dominio}`, `${hola}\n\nNo quiero insistir. Si más adelante quiere revisar su web, aquí estoy.`],
    reunion: () => [`Propuesta para ${lead.nombre}`, `${hola}\n\nGracias por la conversación. Adjunto la propuesta con lo que acordamos.`],
    propuesta: () => [`¿Dudas sobre la propuesta?`, `${hola}\n\n¿Pudo revisar la propuesta? Si algo no calza, lo ajustamos.`],
    recordatorio: () => [`¿Seguimos?`, `${hola}\n\nPara ordenar mi agenda: ¿avanzamos con la propuesta o la dejamos para más adelante? Cualquier respuesta me sirve.`],
  };
  const t = plantillas[lead.etapa];
  if (!t) throw new Error(`En la etapa "${lead.etapa}" no corresponde enviar correo`);
  const [asunto, cuerpo] = t();
  return `Para: ${lead.correo || '(falta correo)'}\nAsunto: ${asunto}\n\n${cuerpo}${pie}\n`;
}
