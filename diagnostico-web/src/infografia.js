// Dibujos propios en SVG: personaje, escenas, medidores y celular. Sin imágenes externas.
import { esc } from './comun.js';

export const COLOR = { mal: '#c84b2f', ojo: '#d99a0b', bien: '#2f8a5b' };
const FONDO = { mal: '#fbe4de', ojo: '#fdf0d0', bien: '#dff2e4' };

// El "cliente" del camino: su cara cambia según cómo le va.
export function avatar(estado, tam = 92) {
  const boca = { mal: 'M38 62q12-11 24 0', ojo: 'M39 59h22', bien: 'M37 55q13 14 26 0' }[estado];
  const cejas = estado === 'mal' ? '<path d="M33 37l12 5M67 37l-12 5" stroke="#3b241a" stroke-width="3" stroke-linecap="round"/>' : '';
  return `<svg width="${tam}" height="${tam}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="${FONDO[estado]}" stroke="${COLOR[estado]}" stroke-width="3"/>
<path d="M20 96q4-24 30-24t30 24q-30 8-60 0" fill="#1c4a35"/><path d="M43 66h14v10q-7 7-14 0" fill="#d99a73"/>
<circle cx="50" cy="46" r="25" fill="#eab08a"/><path d="M24 46q-4-32 27-32t25 31q-6-14-16-17q-12 11-36 18" fill="#3b241a"/>
<circle cx="40" cy="47" r="3.2" fill="#3b241a"/><circle cx="60" cy="47" r="3.2" fill="#3b241a"/>${cejas}<path d="${boca}" fill="none" stroke="#3b241a" stroke-width="3.2" stroke-linecap="round"/></svg>`;
}

const TRAZOS = {
  buscar: '<circle cx="21" cy="21" r="12"/><path d="M30 30l11 11"/>',
  celular: '<rect x="14" y="5" width="20" height="38" rx="4"/><path d="M21 37h6"/>',
  chat: '<path d="M7 10h34v23H22l-10 8v-8H7z"/><path d="M16 21h.1M24 21h.1M32 21h.1"/>',
  candado: '<rect x="10" y="21" width="28" height="21" rx="4"/><path d="M16 21v-6a8 8 0 0 1 16 0v6M24 29v6"/>',
  grafico: '<path d="M7 6v35h35M15 34v-9M24 34V16M33 34V22"/>',
  llave: '<path d="M31 7a10 10 0 0 0-9 13L8 34a4 4 0 0 0 6 6l14-14a10 10 0 0 0 13-13l-7 7-6-6z"/>',
  rayo: '<path d="M27 4L10 27h12l-3 17 19-25H25z"/>',
};
export const icono = (n, color = '#1c4a35', tam = 40) => `<svg width="${tam}" height="${tam}" viewBox="0 0 48 48" fill="none" stroke="${color}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${TRAZOS[n]}</svg>`;

export function medidor(titulo, valor, texto, meta, estado, parte) {
  const vuelta = 2 * Math.PI * 46, lleno = Math.max(0.03, Math.min(parte, 1)) * vuelta;
  return `<div class="medidor"><svg width="124" height="124" viewBox="0 0 120 120"><circle cx="60" cy="60" r="46" fill="#fff" stroke="#e8e0d0" stroke-width="13"/>
<circle cx="60" cy="60" r="46" fill="none" stroke="${COLOR[estado]}" stroke-width="13" stroke-linecap="round" stroke-dasharray="${lleno} ${vuelta}" transform="rotate(-90 60 60)"/>
<text x="60" y="68" text-anchor="middle" font-family="Cormorant Garamond" font-weight="700" font-size="${String(valor).length > 3 ? 26 : 32}" fill="#0d0d0d">${valor}</text></svg>
<b>${titulo}</b><span>${texto}</span><i style="color:#1c4a35">Meta: ${meta}</i></div>`;
}

export const celular = (foto, dominio) => `<div class="celu"><div class="muesca"></div>${foto ? `<img src="data:image/jpeg;base64,${foto}">` : `<div class="sinfoto">${icono('celular', '#6b6560', 60)}<br>${esc(dominio)}</div>`}</div>`;
