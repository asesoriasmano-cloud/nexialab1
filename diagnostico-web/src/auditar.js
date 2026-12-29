// Revisa un sitio público y guarda solo medidas y conteos. Nunca guarda datos personales.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { ruta, guardar, hoy } from './comun.js';
import { contarRuts, MIN_RUTS } from './rut.js';

const RELLENO = /wa\.me\/(?:56)?9?(?:12345678|00000000|11111111|99999999)(?!\d)/i;
const proxy = process.env.HTTPS_PROXY;

function lighthouse(url) {
  const flags = `--headless=new --no-sandbox${proxy ? ` --proxy-server=${proxy}` : ''}`;
  const salida = execFileSync(process.execPath, [ruta('node_modules/lighthouse/cli/index.js'), url, '--quiet', '--output=json', `--chrome-flags=${flags}`],
    { env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH || chromium.executablePath() }, maxBuffer: 1e8, timeout: 240000, stdio: ['ignore', 'pipe', 'ignore'] });
  const r = JSON.parse(salida);
  if (r.runtimeError) throw new Error(r.runtimeError.message);
  const nota = (k) => Math.round(r.categories[k].score * 100);
  return { velocidad: nota('performance'), accesibilidad: nota('accessibility'), seo: nota('seo'),
    lcp: +(r.audits['largest-contentful-paint'].numericValue / 1000).toFixed(1), mb: +(r.audits['total-byte-weight'].numericValue / 1048576).toFixed(1) };
}

// La velocidad varía: se mide dos veces y se usa la mejor, para no exagerar.
function medir(url) {
  const x = lighthouse(url), y = lighthouse(url);
  return { ...x, lcp: Math.min(x.lcp, y.lcp), velocidad: Math.max(x.velocidad, y.velocidad) };
}

export async function auditar(d) {
  const navegador = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
  try {
    const ctx = await navegador.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
    const p = await ctx.newPage();
    const resp = await p.goto(`https://${d}/`, { waitUntil: 'load', timeout: 60000 });
    if (!resp || resp.status() >= 400) throw new Error(`El sitio respondió ${resp?.status()}`);
    await p.waitForTimeout(3000);
    const inicio = await p.evaluate(() => ({
      url: location.href, titulo: document.title, descripcion: !!document.querySelector('meta[name=description]')?.content,
      ancho: document.documentElement.scrollWidth,
      enlaces: [...document.querySelectorAll('a[href]')].map((a) => a.href),
      // botones de WhatsApp puestos por un complemento, sin enlace a la vista
      widget: !!document.querySelector('[class*=whatsapp i],[id*=whatsapp i],[class*=floating-wpp i],iframe[src*=whatsapp i]'),
      analitica: !!(window.gtag || window.ga || window.google_tag_manager || window.fbq || window.plausible),
    }));
    // foto de la portada para el informe (queda en datos/, que no se sube)
    mkdirSync(ruta('datos', 'auditorias'), { recursive: true });
    await p.screenshot({ path: ruta('datos', 'auditorias', `${d}.jpg`), type: 'jpeg', quality: 70 });
    const host = new URL(inicio.url).hostname.replace(/^www\./, '');
    const origen = new URL(inicio.url).origin;
    const pedir = (u) => ctx.request.get(u, { timeout: 60000 }).catch(() => null);
    const sitemap = await pedir(`${origen}/sitemap.xml`);
    const enSitemap = sitemap?.ok() ? [...(await sitemap.text()).matchAll(/<loc>\s*([^<\s]+)/g)].map((m) => m[1]) : [];
    // solo páginas del mismo dominio, máximo 15
    const paginas = [...new Set([...inicio.enlaces, ...enSitemap].map((u) => u.split('#')[0]))]
      .filter((u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) && x.hostname.replace(/^www\./, '') === host && !/\.(jpe?g|png|webp|pdf|zip|mp4)$/i.test(x.pathname); } catch { return false; } })
      .slice(0, 15);
    let rotos = 0, sinRespuesta = 0, relleno = inicio.enlaces.some((u) => RELLENO.test(u)) ? 1 : 0, paginasConRut = 0, ruts = 0;
    for (const u of [inicio.url, ...paginas]) {
      const r = await pedir(u.replace(/^http:/, 'https:'));
      if (!r) { sinRespuesta++; continue; } // lento no es lo mismo que roto
      if ([404, 410].includes(r.status())) { rotos++; continue; }
      if (!r.ok()) { sinRespuesta++; continue; }
      const html = await r.text();
      const n = contarRuts(html);
      if (n >= MIN_RUTS) { paginasConRut++; ruts = Math.max(ruts, n); }
      if (RELLENO.test(html)) relleno = 1;
    }
    const contacto = inicio.widget || inicio.enlaces.some((u) => /wa\.me|whatsapp|^tel:|^mailto:/i.test(u));
    const resultado = { dominio: d, fecha: hoy(), titulo: inicio.titulo, descripcion: inicio.descripcion, sitemap: !!sitemap?.ok(),
      desborda: inicio.ancho > 400, analitica: inicio.analitica, contacto, relleno: !!relleno, rotos, sinRespuesta, paginasRevisadas: paginas.length + 1,
      paginasConRut, ruts, ...medir(inicio.url) };
    guardar(ruta('datos', 'auditorias', `${d}.json`), JSON.stringify(resultado, null, 1));
    return resultado;
  } finally {
    await navegador.close();
  }
}
