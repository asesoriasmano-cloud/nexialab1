// Busca negocios chilenos de varios rubros con web propia en OpenStreetMap y toma solo el correo que ellos publican.
import { request } from 'playwright';
import { dominio, ruta, leerJSON, guardar } from './comun.js';
import * as leads from './leads.js';
import { RUBROS, rubroDe } from './rubros.js';

const SERVIDORES = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const consulta = (r) => `[out:json][timeout:90];area["ISO3166-1"="CL"][admin_level=2]->.c;nwr(area.c)["${r.etiqueta}"~"^(${r.valores})$"][~"^(website|contact:website)$"~"."];out tags;`;
// organismos, colegios y profesionales que atienden con su nombre: no son el cliente
const NO_SIRVE = /^(dr|dra|doctor|doctora)\b|hospital|cesfam|consultorio|municipal|universidad|liceo|colegio/i;
// redes, portales y servicios públicos: no son la web propia del negocio
const AJENOS = /(facebook|instagram|booking|airbnb|tripadvisor|google|hostelworld|despegar|expedia|wa\.me|linktr|sernatur|conaf)\.|\.gob\.cl$|\.edu$/i;
const CORREO = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
const BASURA = /\.(png|jpe?g|webp|gif|svg)$|@(example|ejemplo|dominio|sentry|wix|godaddy|tudominio)|^(no-?reply|privacidad|abuse)@/i;

export function elegirCorreo(correos, d) {
  const limpios = [...new Set(correos.map((c) => c.toLowerCase()))].filter((c) => !BASURA.test(c));
  // primero los del propio dominio; si no, una casilla gratuita publicada por el negocio
  return limpios.find((c) => c.endsWith('@' + d)) || limpios.find((c) => /@(gmail|hotmail|yahoo|outlook)\./.test(c)) || '';
}

export function candidatos(elementos, ya = new Set()) {
  const vistos = new Set(ya);
  const sitio = (t) => { try { return dominio((t.website || t['contact:website']).split(';')[0]); } catch { return ''; } };
  // tres o más locales con el mismo sitio: es una cadena aunque no lo diga
  const locales = new Map();
  for (const { tags: t = {} } of elementos) locales.set(sitio(t), (locales.get(sitio(t)) ?? 0) + 1);
  return elementos.flatMap(({ tags: t = {} }) => {
    if (t.brand || !t.name || NO_SIRVE.test(t.name)) return []; // las cadenas no compran esto
    const d = sitio(t);
    if (!d || locales.get(d) >= 3) return [];
    if (AJENOS.test(d) || vistos.has(d)) return [];
    vistos.add(d);
    return [{ dominio: d, nombre: t.name, rubro: rubroDe(t) }];
  });
}

// Intercala los rubros (uno de cada uno, en orden al azar) para que el lote sea variado.
export function intercalar(lista, azar = Math.random) {
  const grupos = new Map();
  for (const c of [...lista].sort(() => azar() - 0.5)) grupos.set(c.rubro, [...(grupos.get(c.rubro) ?? []), c]);
  const orden = [...grupos.values()].sort(() => azar() - 0.5);
  const mezcla = [];
  for (let i = 0; mezcla.length < lista.length; i++) for (const g of orden) if (g[i]) mezcla.push(g[i]);
  return mezcla;
}

export async function buscar(cuantos, rubro) {
  if (rubro && !RUBROS[rubro]) throw new Error(`Rubro no válido. Usa: ${Object.keys(RUBROS).join(', ')}`);
  const proxy = process.env.HTTPS_PROXY;
  const http = await request.newContext({ ...(proxy && { proxy: { server: proxy } }), userAgent: 'diagnostico-web/1.0' });
  try {
    // una consulta por rubro, guardada: la lista cambia poco y el servidor gratuito falla a veces
    const elementos = [];
    for (const nombre of rubro ? [rubro] : Object.keys(RUBROS)) {
      const copia = ruta('datos', 'osm', `${nombre}.json`);
      let lote = leerJSON(copia);
      for (const s of lote ? [] : [...SERVIDORES, ...SERVIDORES]) {
        await new Promise((listo) => setTimeout(listo, 8000)); // el servidor gratuito corta si se le pide muy seguido
        const r = await http.post(s, { form: { data: consulta(RUBROS[nombre]) }, timeout: 100000 }).catch(() => null);
        if (r?.ok()) { lote = (await r.json()).elements; guardar(copia, JSON.stringify(lote)); break; }
      }
      if (lote) elementos.push(...lote);
      console.error(`${nombre}: ${lote ? `${lote.length} con web` : 'sin respuesta, se omite hoy'}`);
    }
    if (!elementos.length) throw new Error('OpenStreetMap no respondió. Intenta más tarde.');
    const todos = candidatos(elementos, new Set(leads.listar().map((x) => x.dominio)));
    const lista = intercalar(rubro ? todos.filter((x) => x.rubro === rubro) : todos.filter((x) => x.rubro));
    const nuevos = [];
    let probados = 0;
    for (const c of lista) {
      if (nuevos.length >= cuantos || ++probados > cuantos * 8) break; // tope para no quedarse pegado
      const correos = [];
      for (const camino of ['/', '/contacto', '/contact']) {
        const r = await http.get(`https://${c.dominio}${camino}`, { timeout: 20000 }).catch(() => null);
        if (!r?.ok()) { if (camino === '/') break; continue; }
        correos.push(...((await r.text()).match(CORREO) ?? []));
        if (elegirCorreo(correos, c.dominio)) break;
      }
      const correo = elegirCorreo(correos, c.dominio);
      if (!correo) continue;
      // el dominio del correo debe poder recibir (no prueba que la casilla exista)
      const dns = await http.get(`https://dns.google/resolve?name=${correo.split('@')[1]}&type=MX`, { timeout: 15000 }).then((r) => r.json()).catch(() => null);
      if (dns && !dns.Answer?.some((x) => x.type === 15)) continue;
      nuevos.push(leads.agregar(c.dominio, { nombre: c.nombre, rubro: c.rubro, correo, origen: 'OpenStreetMap y su web' }));
      console.error(`${nuevos.length}/${cuantos} ${c.rubro} ${c.dominio}`);
    }
    return nuevos;
  } finally {
    await http.dispose();
  }
}
