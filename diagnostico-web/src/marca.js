// Formato NexiaLab: mismos colores, letras y bloques que la plantilla "NexiaLab Docs".
import { readFileSync } from 'node:fs';
import { ruta, esc } from './comun.js';

// Las letras van dentro del PDF, así se ven igual sin conexión.
const letra = (familia, paquete, peso, estilo = 'normal') => {
  const datos = readFileSync(ruta('node_modules/@fontsource', paquete, 'files', `${paquete}-latin-${peso}-${estilo}.woff2`)).toString('base64');
  return `@font-face{font-family:'${familia}';font-weight:${peso};font-style:${estilo};src:url(data:font/woff2;base64,${datos}) format('woff2')}`;
};
const letras = () => [
  ...[400, 700].map((p) => letra('Cormorant Garamond', 'cormorant-garamond', p)),
  letra('Cormorant Garamond', 'cormorant-garamond', 700, 'italic'),
  ...[400, 600, 700].map((p) => letra('Syne', 'syne', p)),
].join('');

const base = `:root{--black:#0d0d0d;--paper:#f8f6f2;--green:#1c4a35;--lime:#b8ff57;--sand:#e8e0d0;--rust:#c84b2f;--amber:#a3821f;--muted:#6b6560;--border:rgba(13,13,13,.1)}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:12.5px/1.55 'Syne',system-ui,sans-serif;color:var(--black);-webkit-print-color-adjust:exact}
.hoja{width:210mm;height:296.5mm;background:var(--paper);display:flex;flex-direction:column;overflow:hidden;break-after:page}.hoja:last-child{break-after:auto}.hoja>*{flex-shrink:0}
h1,h2,h3,.doc-logo,.addr-name,.total-val{font-family:'Cormorant Garamond',serif;font-weight:700}
.doc-header{background:var(--green);color:var(--paper);padding:34px 52px 28px;position:relative;overflow:hidden}
.doc-header::after,.doc-header::before{content:'';position:absolute;border-radius:50%}
.doc-header::after{bottom:-40px;right:-40px;width:180px;height:180px;border:40px solid rgba(184,255,87,.07)}
.doc-header::before{top:-60px;left:-60px;width:200px;height:200px;border:50px solid rgba(184,255,87,.04)}
.header-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:22px;position:relative}
.doc-logo{font-size:21px;letter-spacing:.03em}.doc-logo em{font-style:normal;color:var(--lime)}
.doc-meta{text-align:right}.type{font-size:9px;letter-spacing:.22em;text-transform:uppercase;color:rgba(184,255,87,.7)}.date{font-size:12px;color:rgba(248,246,242,.55)}
.eyebrow{font-size:11px;text-transform:uppercase;letter-spacing:.14em;color:rgba(184,255,87,.7);margin-bottom:6px;position:relative}
.doc-title{font-size:34px;line-height:1.08;margin-bottom:8px;position:relative;overflow-wrap:anywhere}
.doc-subtitle{font-size:13px;color:rgba(248,246,242,.65);position:relative;overflow-wrap:anywhere}
.addresses{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid var(--border)}
.addr{padding:16px 28px 16px 52px;border-right:1px solid var(--border);overflow-wrap:anywhere}.addr:last-child{border:0;padding-left:28px}
.addr-label,.section-label,.conditions-label{font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}
.addr-name{font-size:17px}.addr-detail{font-size:11.5px;color:var(--muted)}
.doc-section{padding:22px 52px;border-bottom:1px solid var(--border)}
.section-label{display:flex;align-items:center;gap:10px;margin-bottom:12px}.section-label::before{content:'';width:20px;height:1px;background:var(--muted)}
h2{font-size:25px;line-height:1.12;margin-bottom:14px}h2 em{color:var(--rust)}h2 .ok{font-style:italic;color:var(--green)}
.finding{display:flex;gap:16px;align-items:flex-start;padding:13px 0;border-bottom:1px solid var(--border)}.finding:last-child{border:0}
.f-icon{width:32px;height:32px;flex-shrink:0;display:flex;align-items:center;justify-content:center;border-radius:3px;font-size:15px}
.f-body h4{font-size:13.5px;margin-bottom:3px}.f-body p{font-size:12px;color:var(--muted)}
.f-tag{display:inline-block;margin-top:6px;font-size:9px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:2px 9px;border-radius:3px}
.mal{background:rgba(200,75,47,.1);color:var(--rust)}.ojo{background:rgba(163,130,31,.12);color:var(--amber)}.bien{background:rgba(28,74,53,.1);color:var(--green)}
.nota{font-size:9.5px;color:var(--muted);padding:12px 52px}
.barra{margin-bottom:9px}.linea{display:flex;align-items:center;gap:8px;font-size:11px;margin-top:3px}.linea em{font-style:normal;width:36px;color:var(--muted)}.linea div{height:12px;border-radius:0 3px 3px 0}
.tiempo{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.tiempo div{border-top:3px solid var(--green);padding-top:8px;font-size:11px;color:var(--muted)}.tiempo b{display:block;color:var(--black)}
.fila{display:flex;gap:12px}.plan{flex:1;background:#fff;border:1px solid var(--border);border-radius:4px;padding:12px;font-size:11px;color:var(--muted)}.plan b{color:var(--black)}.plan .total-val{display:block;margin:4px 0}
.total-val{font-size:28px;color:var(--green)}
.quote-table{width:100%;border-collapse:collapse;font-size:12px}.quote-table th{background:rgba(13,13,13,.04);text-align:left;font-size:10px;letter-spacing:.09em;text-transform:uppercase;color:var(--muted)}
.quote-table th,.quote-table td{padding:8px 13px;border-bottom:1px solid var(--border)}.quote-table td:last-child{text-align:right}
.quote-total{display:flex;justify-content:space-between;align-items:center;background:rgba(28,74,53,.08);border:1px solid rgba(28,74,53,.14);border-radius:4px;padding:10px 14px;margin-top:12px}
.conditions{background:#fff;border:1px solid var(--border);border-radius:4px;padding:16px}.conditions ul{list-style:none;display:grid;grid-template-columns:1fr 1fr;column-gap:16px}.conditions li{border-left:3px solid var(--green);padding-left:12px;margin-top:8px;font-size:11.5px}
.firma td{text-align:left!important;width:50%}
.compacta .doc-header{padding:24px 52px 20px}.compacta .header-top{margin-bottom:12px}.compacta .addr{padding-top:11px;padding-bottom:11px}
.compacta .doc-section{padding:14px 52px}.compacta h2{margin-bottom:8px}.compacta .quote-table th,.compacta .quote-table td{padding:5px 13px}
.compacta .conditions{padding:12px}.compacta .conditions li{margin-top:4px}.compacta .doc-cta{padding:14px 52px}.compacta .doc-footer{padding:9px 52px}
.doc-cta{background:var(--sand);padding:20px 52px;text-align:center}.doc-cta h3{font-size:24px;margin-bottom:4px}.doc-cta h3 em{color:var(--green)}.doc-cta p{font-size:12px;color:var(--muted);margin-bottom:10px}
.cta-btn{display:inline-block;background:var(--green);color:var(--paper);text-decoration:none;border-radius:4px;padding:10px 22px;font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;margin-bottom:10px}
.cta-contact{display:flex;justify-content:center;flex-wrap:wrap;gap:16px;font-size:11px;color:var(--muted);font-weight:600}
.doc-footer{margin-top:auto;border-top:1px solid var(--border);padding:14px 52px;display:flex;justify-content:center;gap:18px;font-size:10px;color:var(--muted)}.doc-footer a{color:var(--green);text-decoration:none}`;
export const estilos = () => letras() + base;

export const fechaCL = (f) => f.split('-').reverse().join('-');
const logo = (c) => esc(c.marca).replace(/Lab$/, '<em>Lab</em>');

export const encabezado = (c, { tipo, fecha, etiqueta, titulo, subtitulo }) => `<div class="doc-header"><div class="header-top"><div class="doc-logo">${logo(c)}</div><div class="doc-meta"><div class="type">${esc(tipo)}</div><div class="date">${fechaCL(fecha)}</div></div></div>
<p class="eyebrow">${esc(etiqueta)}</p><h1 class="doc-title">${esc(titulo)}</h1><p class="doc-subtitle">${esc(subtitulo)}</p></div>`;

export const partes = (c, lead) => `<div class="addresses"><div class="addr"><div class="addr-label">Tu empresa</div><div class="addr-name">${esc(c.marca)}</div><div class="addr-detail">Consultoría Digital<br>${esc(c.ciudad)}<br>${[c.web, c.correo].filter(Boolean).map(esc).join(' · ')}</div></div>
<div class="addr"><div class="addr-label">Cliente</div><div class="addr-name">${esc(lead.nombre)}</div><div class="addr-detail">${[lead.contacto && `Contacto: ${lead.contacto}`, lead.dominio].filter(Boolean).map(esc).join('<br>')}</div></div></div>`;

export const cierre = (c, titulo, texto, mensaje) => {
  const numero = String(c.telefono || '').replace(/\D/g, '');
  const boton = numero ? `<a class="cta-btn" href="https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}">Conversemos →</a>` : '';
  return `<div class="doc-cta"><h3>${titulo}</h3><p>${esc(texto)}</p>${boton}<div class="cta-contact">${[c.remitente, c.web, c.correo, c.telefono, c.ciudad].filter(Boolean).map((x) => `<div>${esc(x)}</div>`).join('')}</div></div>`;
};

export const pie = (c, fecha) => `<div class="doc-footer"><span>© ${fecha.slice(0, 4)} ${esc(c.marca)} · Consultoría digital para PYMEs chilenas</span>${c.web ? `<a href="https://${esc(c.web)}">${esc(c.web)}</a>` : ''}${c.correo ? `<a href="mailto:${esc(c.correo)}">${esc(c.correo)}</a>` : ''}</div>`;
