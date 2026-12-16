#!/usr/bin/env node
/**
 * Kit de QR por negocio para Soy Fiel.
 * Lee una lista de negocios (CSV) y deja, por cada uno, material imprimible:
 *   afiche-a5.svg · sticker-mostrador-10cm.svg · tarjeta-mesa-a6.svg · qr-solo.svg · LEEME.md
 * Con --pdf también deja los PDF y una vista previa PNG (necesita Playwright con Chromium).
 *
 * Uso (desde fidelizacion-pyme/):
 *   node marketing/qr-kit/generar.mjs --base https://TU-DOMINIO --csv marketing/qr-kit/negocios.csv --out marketing/qr-kit/salida [--pdf] [--sin-credito]
 *
 * IMPORTANTE: el QR queda impreso para siempre. No imprimas material definitivo con un
 * dominio provisional (el de la demo cambiará). Prueba con --base y revisa el QR con tu celular.
 * El enlace del QR es BASE/u/<slug>, el mismo que muestra «Premios y QR» en el panel.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import QRCode from "qrcode";

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : def;
};
const flag = (name) => args.includes(`--${name}`);

const BASE = (opt("base", "") || "").replace(/\/+$/, "");
const CSV = opt("csv", "marketing/qr-kit/negocios.csv");
const OUT = opt("out", "marketing/qr-kit/salida");
const WITH_PDF = flag("pdf");
const WITH_CREDIT = !flag("sin-credito"); // regla de marca: «Desarrollado por Nexia Lab»

if (!BASE || !/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(BASE)) {
  console.error("Falta --base con la URL pública, por ejemplo: --base https://tu-dominio.cl");
  process.exit(1);
}

const C = { ground: "#fbf8f1", ink: "#10282a", muted: "#55696a", teal: "#0f766e", tealSoft: "#d9efec", line: "#e6dfd0" };
const FONT = "Inter, 'Helvetica Neue', Arial, sans-serif";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Lee el CSV (separado por comas; admite comillas dobles). */
function readCsv(path) {
  const lines = readFileSync(path, "utf8").split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#"));
  const split = (l) => [...l.matchAll(/("([^"]|"")*"|[^,]*)(,|$)/g)].slice(0, -1).map((m) => m[1].replace(/^"|"$/g, "").replace(/""/g, '"').trim());
  const head = split(lines[0]);
  return lines.slice(1).map((l) => Object.fromEntries(split(l).map((v, i) => [head[i], v])));
}

/** Parte un texto en líneas de hasta `max` caracteres. */
function wrap(text, max) {
  const out = [];
  let cur = "";
  for (const w of text.split(/\s+/)) {
    if ((cur + " " + w).trim().length > max && cur) {
      out.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) out.push(cur);
  return out;
}

/** QR como un único <path> vectorial. Margen (zona silenciosa) de 4 módulos. */
function qrPath(url) {
  const qr = QRCode.create(url, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const q = 4;
  let d = "";
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) if (qr.modules.get(x, y)) d += `M${x + q} ${y + q}h1v1h-1z`;
  return { d, size: n + q * 2 };
}

/** Dibuja el QR en (x, y) con lado `side` (mm). */
function qrBlock(url, x, y, side) {
  const { d, size } = qrPath(url);
  const k = side / size;
  return `<g transform="translate(${x} ${y}) scale(${k})"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="${C.ink}" shape-rendering="crispEdges"/></g>`;
}

const mark = (x, y, s) =>
  `<g transform="translate(${x} ${y})"><rect width="${s}" height="${s}" rx="${s * 0.28}" fill="${C.teal}"/><path d="M${s * 0.26} ${s * 0.52}l${s * 0.17} ${s * 0.17}l${s * 0.32} ${s * -0.36}" fill="none" stroke="#fff" stroke-width="${s * 0.12}" stroke-linecap="round" stroke-linejoin="round"/></g>`;

function headline(n) {
  const unit = n.programa === "puntos" ? "puntos" : "sellos";
  if (unit === "sellos") return { a: `Junta ${n.meta} sellos`, b: "y llévate", prize: n.premio };
  return { a: "Suma puntos", b: "en cada compra y canjéalos por", prize: n.premio };
}

const svgWrap = (w, h, inner) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}" font-family="${FONT}">\n${inner}\n</svg>\n`;

const credit = (cx, y, size) =>
  WITH_CREDIT ? `<text x="${cx}" y="${y}" text-anchor="middle" font-size="${size}" fill="${C.muted}">Desarrollado por Nexia Lab</text>` : "";

function afiche(n, url) {
  const h = headline(n);
  const prizeLines = wrap(h.prize, 20);
  const W = 148, H = 210;
  let y = 46;
  let t = `<rect width="${W}" height="${H}" fill="${C.ground}"/>`;
  t += mark(W / 2 - 30, 14, 12) + `<text x="${W / 2 - 15}" y="23" font-size="9" font-weight="800" fill="${C.teal}" letter-spacing="-0.3">Soy Fiel</text>`;
  t += `<text x="${W / 2}" y="${y}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${C.ink}" letter-spacing="-0.4">${esc(h.a)}</text>`;
  y += 9;
  t += `<text x="${W / 2}" y="${y}" text-anchor="middle" font-size="7" font-weight="600" fill="${C.muted}">${esc(h.b)}</text>`;
  for (const l of prizeLines) {
    y += 12;
    t += `<text x="${W / 2}" y="${y}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${C.teal}" letter-spacing="-0.3">${esc(l)}</text>`;
  }
  const qy = y + 10;
  t += `<rect x="${W / 2 - 40}" y="${qy}" width="80" height="80" rx="6" fill="#fff" stroke="${C.line}" stroke-width="0.5"/>`;
  t += qrBlock(url, W / 2 - 36, qy + 4, 72);
  t += `<text x="${W / 2}" y="${qy + 92}" text-anchor="middle" font-size="6.2" font-weight="700" fill="${C.ink}">Escanea con la cámara de tu celular</text>`;
  t += `<text x="${W / 2}" y="${qy + 99}" text-anchor="middle" font-size="4.6" fill="${C.muted}">Sin descargar nada. Tu tarjeta queda en tu celular.</text>`;
  t += `<text x="${W / 2}" y="${H - 13}" text-anchor="middle" font-size="5" font-weight="700" fill="${C.ink}">${esc(n.nombre)}</text>`;
  t += credit(W / 2, H - 8, 3.2);
  return svgWrap(W, H, t);
}

function sticker(n, url) {
  const W = 100, H = 100;
  let t = `<circle cx="50" cy="50" r="49.5" fill="${C.ground}" stroke="${C.teal}" stroke-width="1"/>`;
  t += qrBlock(url, 25, 17, 50);
  t += `<text x="50" y="12.5" text-anchor="middle" font-size="5.6" font-weight="800" fill="${C.teal}">¡Suma ${n.programa === "puntos" ? "puntos" : "sellos"}!</text>`;
  t += `<text x="50" y="74.5" text-anchor="middle" font-size="4.6" font-weight="700" fill="${C.ink}">Escanea y obtén tu tarjeta</text>`;
  t += `<text x="50" y="82" text-anchor="middle" font-size="4" font-weight="800" fill="${C.teal}">Soy Fiel</text>`;
  if (WITH_CREDIT) t += `<text x="50" y="88.5" text-anchor="middle" font-size="2.6" fill="${C.muted}">Desarrollado por Nexia Lab</text>`;
  return svgWrap(W, H, t);
}

function mesa(n, url) {
  const h = headline(n);
  const W = 148, H = 105;
  let t = `<rect width="${W}" height="${H}" fill="${C.ground}"/>`;
  t += `<rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="6" fill="#fff" stroke="${C.line}" stroke-width="0.5"/>`;
  t += mark(16, 15, 9) + `<text x="28" y="22" font-size="6.5" font-weight="800" fill="${C.teal}" letter-spacing="-0.2">Soy Fiel</text>`;
  let y = 40;
  t += `<text x="16" y="${y}" font-size="8.5" font-weight="800" fill="${C.ink}" letter-spacing="-0.3">${esc(h.a)}</text>`;
  for (const l of wrap(h.b, 30)) {
    y += 6.5;
    t += `<text x="16" y="${y}" font-size="4.6" font-weight="600" fill="${C.muted}">${esc(l)}</text>`;
  }
  for (const l of wrap(h.prize, 16)) {
    y += 9;
    t += `<text x="16" y="${y}" font-size="7.8" font-weight="800" fill="${C.teal}" letter-spacing="-0.2">${esc(l)}</text>`;
  }
  t += qrBlock(url, 88, 22, 46);
  t += `<text x="111" y="73" text-anchor="middle" font-size="4.2" font-weight="700" fill="${C.ink}">Escanea con tu cámara</text>`;
  t += `<text x="16" y="86" font-size="4.4" font-weight="700" fill="${C.ink}">${esc(n.nombre)}</text>`;
  if (WITH_CREDIT) t += `<text x="${W - 16}" y="86" text-anchor="end" font-size="3" fill="${C.muted}">Desarrollado por Nexia Lab</text>`;
  return svgWrap(W, H, t);
}

function qrSolo(url) {
  const { d, size } = qrPath(url);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size * 10}" height="${size * 10}"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="${C.ink}" shape-rendering="crispEdges"/></svg>\n`;
}

function leeme(n, url) {
  const unit = n.programa === "puntos" ? "puntos" : "sellos";
  const regla = unit === "sellos" ? `Juntas ${n.meta} sellos y te llevas ${n.premio}.` : `Sumas puntos en cada compra y los canjeas por ${n.premio}.`;
  return `# Kit de QR — ${n.nombre}

Enlace del QR: ${url}

Programa: ${regla}

## Qué imprimir y dónde ponerlo

| Pieza | Tamaño | Dónde |
|---|---|---|
| \`afiche-a5.svg\` / \`.pdf\` | A5 (148×210 mm) | Pegado junto a la caja, a la altura de los ojos. Es lo primero que ve el cliente al pagar. |
| \`sticker-mostrador-10cm.svg\` / \`.pdf\` | 10×10 cm, redondo | Sobre el mostrador o el datáfono, donde el cliente apoya el celular. |
| \`tarjeta-mesa-a6.svg\` / \`.pdf\` | A6 horizontal | Sobre las mesas o en el mesón de espera. |
| \`qr-solo.svg\` | Vectorial | Para pegar en vitrina, bolsas, boletas o stickers de delivery. |

## Reglas para que el QR escanee bien

- Imprime a **al menos 4 cm de lado** el QR. Con 6 cm o más se lee desde 1 metro.
- Deja el borde blanco: no recortes pegado al QR ni lo pongas sobre un fondo con dibujos.
- Contraste alto: tinta oscura sobre blanco. No lo imprimas brillante (el reflejo de la luz impide leerlo): papel mate o sticker mate.
- Pruébalo con **dos celulares distintos** antes de imprimir 100 unidades.

## Qué decir en la caja (10 segundos)

«¿Tienes nuestra tarjeta? Escanea este QR, deja tu nombre y celular y tu compra de hoy ya suma. ${regla}»

## Textos para copiar

**Historia de Instagram o estado de WhatsApp**
> Ya tenemos tarjeta de fidelidad en el celular. Pasa por ${n.nombre}, escanea el QR del mostrador y empieza a sumar. ${regla} Sin descargar nada.

**Bio de Instagram (línea)**
> ${unit === "sellos" ? `Junta ${n.meta} sellos y llévate ${n.premio}` : `Suma puntos y canjéalos por ${n.premio}`} → escanea el QR en el local

**Mensaje a clientes habituales (uno a uno, desde tu WhatsApp)**
> Hola [nombre]. Armamos una tarjeta de fidelidad en el celular, sin app. Escanea el QR del local y tu próxima compra ya suma. ${regla}

## Checklist antes de imprimir

- [ ] El dominio del QR es el **definitivo** (no el de la demo).
- [ ] Escaneado con 2 celulares y abre la inscripción de ${n.nombre}.
- [ ] Premio y meta coinciden con lo que está configurado en el panel.
- [ ] Imprimí 1 de prueba y la dejé 24 horas en el local antes de imprimir el resto.

---
Soy Fiel — Desarrollado por Nexia Lab.
`;
}

mkdirSync(OUT, { recursive: true });
const rows = readCsv(CSV);
const jobs = [];
for (const n of rows) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n.slug || "")) {
    console.error(`Slug inválido: «${n.slug}» (solo a-z, 0-9 y guiones). Fila omitida.`);
    continue;
  }
  const url = `${BASE}/u/${n.slug}`;
  const dir = join(OUT, n.slug);
  mkdirSync(dir, { recursive: true });
  const files = {
    "afiche-a5": afiche(n, url),
    "sticker-mostrador-10cm": sticker(n, url),
    "tarjeta-mesa-a6": mesa(n, url),
    "qr-solo": qrSolo(url),
  };
  for (const [name, svg] of Object.entries(files)) writeFileSync(join(dir, `${name}.svg`), svg);
  writeFileSync(join(dir, "LEEME.md"), leeme(n, url));
  jobs.push({ dir, sizes: { "afiche-a5": [148, 210], "sticker-mostrador-10cm": [100, 100], "tarjeta-mesa-a6": [148, 105] } });
  console.log(`✓ ${n.nombre}  →  ${url}`);
}

if (WITH_PDF) {
  let chromium;
  try {
    ({ chromium } = createRequire(import.meta.url)("playwright"));
  } catch {
    console.error("--pdf necesita Playwright (npm i -D playwright) con Chromium instalado.");
    process.exit(1);
  }
  const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {});
  const page = await browser.newPage();
  for (const j of jobs)
    for (const [name, [w, h]] of Object.entries(j.sizes)) {
      const svg = readFileSync(join(resolve(j.dir), `${name}.svg`), "utf8");
      await page.setContent(`<html><body style="margin:0">${svg.replace(/^<\?xml[^>]*>\s*/, "")}</body></html>`);
      await page.pdf({ path: join(j.dir, `${name}.pdf`), width: `${w}mm`, height: `${h}mm`, printBackground: true, pageRanges: "1" });
      await page.setViewportSize({ width: Math.round(w * 4), height: Math.round(h * 4) });
      await page.setContent(`<html><body style="margin:0"><div style="width:${w * 4}px;height:${h * 4}px">${svg.replace(/^<\?xml[^>]*>\s*/, "").replace(/width="[\d.]+mm" height="[\d.]+mm"/, `width="${w * 4}" height="${h * 4}"`)}</div></body></html>`);
      await page.screenshot({ path: join(j.dir, `${name}.png`) });
    }
  await browser.close();
}
console.log(`Listo: ${jobs.length} negocio(s) en ${OUT}`);
