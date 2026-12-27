// Informe comercial, propuesta y correos a partir de los datos.
import { chromium } from 'playwright';
import { ruta, esc, clp, guardar, leerJSON, hoy, sumarDias } from './comun.js';
import { analizar } from './reglas.js';

const css = `@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}body{font:11.5pt/1.45 system-ui,sans-serif;color:#1d2320;-webkit-print-color-adjust:exact}
.hoja{width:210mm;height:296.5mm;padding:14mm;display:flex;flex-direction:column;gap:6mm;overflow:hidden;break-after:page}.hoja:last-child{break-after:auto}
.cab{background:#0f3d30;color:#fff;border-radius:14px;padding:8mm}.cab small{color:#7fe0b8;font-weight:800;letter-spacing:2px}.cab h1{font-size:23pt;line-height:1.15;margin:2mm 0;overflow-wrap:anywhere}
h2{font-size:14pt;margin-bottom:3mm}
.paso{display:grid;grid-template-columns:14mm 46mm 32mm 1fr;align-items:center;gap:3mm;border:1px solid #e2ddd0;border-radius:12px;padding:4mm;margin-bottom:3mm}.paso i{font-style:normal;font-size:22pt}.paso p{font-size:10pt}
.est{font-weight:700;font-size:10pt;border-radius:20px;padding:1.5mm 3mm;text-align:center}.mal{background:#fbe3e1;color:#8f1d17}.ojo{background:#fdf0d5;color:#7a4b00}.bien{background:#dcf3e8;color:#0b5c43}
.barra{margin-bottom:3mm}.linea{display:flex;align-items:center;gap:3mm;margin-top:1mm;font-size:10pt}.linea em{font-style:normal;width:14mm;color:#5d665f}.linea div{height:5mm;border-radius:0 4px 4px 0}
.tiempo{display:grid;grid-template-columns:repeat(4,1fr);gap:2mm}.tiempo div{border-top:5px solid #0d6b4f;padding-top:2mm;font-size:10pt}
.fila{display:flex;gap:4mm}.plan{flex:1;border:1px solid #e2ddd0;border-radius:12px;padding:4mm;font-size:10pt}.plan strong{display:block;font-size:18pt}
ul{padding-left:6mm}table{width:100%;border-collapse:collapse}td{border-bottom:1px solid #ddd6c8;padding:2.5mm 0;vertical-align:top}
.nota{font-size:8.5pt;color:#6b716b;margin-top:auto}`;
const ESTADO = { mal: '✖ Urgente', ojo: '▲ Por mejorar', bien: '✔ Bien' };

async function pdf(html, archivo) {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 794, height: 1123 }, javaScriptEnabled: false });
    await p.setContent(`<meta charset="utf-8"><style>${css}</style>${html}`);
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
const contacto = (c) => [c.remitente, c.correo, c.telefono].filter(Boolean).map(esc).join(' · ');
const planes = (c) => Object.values(c.planes).map((p) => `<div class="plan"><b>${esc(p.nombre)}</b><strong>${clp(p.precio)}</strong>${p.mensual ? 'al mes. ' : ''}${esc(p.incluye[0])}</div>`).join('');

export function htmlInforme(lead, a, c) {
  const r = analizar(a);
  const barra = ([t, hoyV, ht, meta, mt]) => { const w = (v) => Math.max((v / Math.max(hoyV, meta)) * 130, 2); return `<div class="barra"><b>${t}</b><div class="linea"><em>Hoy</em><div style="width:${w(hoyV)}mm;background:#8b8f89"></div>${ht}</div><div class="linea"><em>Meta</em><div style="width:${w(meta)}mm;background:#0d6b4f"></div>${mt}</div></div>`; };
  return `<div class="hoja"><div class="cab"><small>${esc(c.marca)} · ${esc(lead.nombre)}</small><h1>${r.titular}</h1><p>Revisión de ${esc(a.dominio)} del ${a.fecha}</p></div>
<div><h2>El camino de su cliente</h2>${r.camino.map((p) => `<div class="paso"><i>${p.ico}</i><b>${p.titulo}</b><span class="est ${p.estado}">${ESTADO[p.estado]}</span><p>${esc(p.texto)}</p></div>`).join('')}</div>
<p class="nota">Revisión automática de la portada y hasta ${a.paginasRevisadas} páginas, en un celular simulado. No mide posiciones en Google ni prueba formularios.</p></div>
<div class="hoja">${r.barras.length ? `<div><h2>Qué puede cambiar</h2>${r.barras.map(barra).join('')}</div>` : ''}
<div><h2>En 30 días</h2><div class="tiempo">${r.plan.map((t, i) => `<div><b>Semana ${i + 1}</b><br>${t}</div>`).join('')}</div></div>
<div><h2>Cómo podemos partir</h2><div class="fila">${planes(c)}</div><p style="font-size:9pt;margin-top:2mm">Precios ${esc(c.iva)}.</p></div>
<div class="cab"><h2>Siguiente paso</h2><p>20 minutos para revisar juntos estos puntos.</p><p>${contacto(c)}</p></div>
<p class="nota">Las metas son objetivos técnicos y requieren acceso para editar el sitio. No garantizan posiciones ni ventas.</p></div>`;
}

export const informe = (lead, c) => pdf(htmlInforme(lead, auditoria(lead.dominio), c), carpeta(lead.dominio, 'informe.pdf'));

export function htmlPropuesta(lead, clave, c, fecha = hoy()) {
  const p = c.planes[clave];
  if (!p) throw new Error(`Plan no válido. Usa: ${Object.keys(c.planes).join(', ')}`);
  const iva = Math.round(p.precio * 0.19);
  return `<div class="hoja"><div class="cab"><small>${esc(c.marca)}</small><h1>Propuesta: ${esc(p.nombre)}</h1><p>${esc(lead.nombre)} · ${esc(lead.dominio)} · ${fecha}</p></div>
<div><h2>Qué incluye</h2><ul>${p.incluye.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
<div><h2>Inversión${p.mensual ? ' mensual' : ''}</h2><table><tr><td>Neto</td><td>${clp(p.precio)}</td></tr><tr><td>IVA 19 %</td><td>${clp(iva)}</td></tr><tr><td><b>Total</b></td><td><b>${clp(p.precio + iva)}</b></td></tr></table></div>
<div><h2>Condiciones</h2><ul><li>${p.mensual ? 'Pago mensual anticipado; se puede terminar avisando antes del siguiente mes.' : '50 % para partir y 50 % al entregar.'}</li><li>El cliente entrega los accesos y aprueba los cambios antes de publicarlos.</li><li>Se respalda el sitio antes de modificarlo.</li><li>No se garantizan posiciones en Google ni ventas.</li><li>Válida hasta el ${sumarDias(fecha, c.validezDias)}.</li></ul></div>
<div><h2>Aceptación</h2><table><tr><td>Nombre y cargo</td><td></td></tr><tr><td>RUT empresa</td><td></td></tr><tr><td>Firma y fecha</td><td style="height:18mm"></td></tr></table></div>
<p class="nota">${contacto(c)}</p></div>`;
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
