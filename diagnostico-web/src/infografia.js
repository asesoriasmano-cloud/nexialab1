// Dibujos propios en SVG: personaje, escenas, medidores y celular. Sin imágenes externas.
import { esc } from './comun.js';

export const COLOR = { mal: '#c84b2f', ojo: '#d99a0b', bien: '#2f8a5b' };
const FONDO = { mal: '#fbe4de', ojo: '#fdf0d0', bien: '#dff2e4' };

// Carita amarilla (dibujo propio, estilo emoji): cambia según cómo le va al visitante.
export function emoji(estado, tam = 92) {
  const cara = {
    bien: '<path d="M27 42q8-10 16 0M57 42q8-10 16 0" fill="none" stroke="#5a3a10" stroke-width="5" stroke-linecap="round"/><path d="M25 56q25 8 50 0q-4 28-25 28t-25-28z" fill="#5a3a10"/><path d="M37 78q13-11 26 0q-13 9-26 0z" fill="#ef6c5b"/><ellipse cx="19" cy="57" rx="9" ry="6" fill="#f58f4e" opacity=".55"/><ellipse cx="81" cy="57" rx="9" ry="6" fill="#f58f4e" opacity=".55"/>',
    ojo: '<ellipse cx="35" cy="43" rx="6" ry="8" fill="#5a3a10"/><ellipse cx="65" cy="43" rx="6" ry="8" fill="#5a3a10"/><path d="M25 29q9-8 19-3M57 24q10-1 17 8" fill="none" stroke="#5a3a10" stroke-width="4" stroke-linecap="round"/><path d="M33 72q17-9 35-3" fill="none" stroke="#5a3a10" stroke-width="5.5" stroke-linecap="round"/>',
    mal: '<ellipse cx="35" cy="49" rx="6" ry="8" fill="#5a3a10"/><ellipse cx="65" cy="49" rx="6" ry="8" fill="#5a3a10"/><path d="M23 31l22 10M77 31l-22 10" stroke="#5a3a10" stroke-width="5.5" stroke-linecap="round"/><path d="M32 76q18-18 36 0" fill="none" stroke="#5a3a10" stroke-width="5.5" stroke-linecap="round"/>',
  }[estado];
  return `<svg width="${tam}" height="${tam}" viewBox="0 0 100 100"><defs><radialGradient id="amarillo" cx=".42" cy=".3" r=".8"><stop offset="0" stop-color="#fff08a"/><stop offset=".65" stop-color="#ffd233"/><stop offset="1" stop-color="#f2a51a"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#amarillo)" stroke="#d98e12" stroke-width="1.5"/>${cara}</svg>`;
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
