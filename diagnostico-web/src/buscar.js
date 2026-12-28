// Busca alojamientos chilenos con web propia en OpenStreetMap y toma solo el correo que ellos publican.
import { request } from 'playwright';
import { dominio, ruta, leerJSON, guardar } from './comun.js';
import * as leads from './leads.js';

const SERVIDORES = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const CONSULTA = '[out:json][timeout:90];area["ISO3166-1"="CL"][admin_level=2]->.c;nwr(area.c)["tourism"~"^(hotel|guest_house|hostel|chalet|apartment|camp_site)$"][~"^(website|contact:website)$"~"."];out tags;';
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
  return elementos.flatMap(({ tags: t = {} }) => {
    if (t.brand || !t.name) return []; // las cadenas no compran esto
    let d;
    try { d = dominio((t.website || t['contact:website']).split(';')[0]); } catch { return []; }
    if (AJENOS.test(d) || vistos.has(d)) return [];
    vistos.add(d);
    return [{ dominio: d, nombre: t.name }];
  });
}

export async function buscar(cuantos) {
  const proxy = process.env.HTTPS_PROXY;
  const http = await request.newContext({ ...(proxy && { proxy: { server: proxy } }), userAgent: 'diagnostico-web/1.0' });
  try {
    // la lista cambia poco: se guarda y se reutiliza, porque el servidor gratuito falla a veces
    const copia = ruta('datos', 'osm.json');
    let elementos = leerJSON(copia);
    for (const s of elementos ? [] : SERVIDORES) {
      const r = await http.post(s, { form: { data: CONSULTA }, timeout: 120000 }).catch((e) => console.error(`${new URL(s).host}: ${e.message.split('\n')[0]}`));
      if (r?.ok()) { elementos = (await r.json()).elements; guardar(copia, JSON.stringify(elementos)); break; }
      if (r) console.error(`${new URL(s).host}: respondió ${r.status()}`);
    }
    if (!elementos) throw new Error('OpenStreetMap no respondió. Intenta más tarde.');
    const lista = candidatos(elementos, new Set(leads.listar().map((x) => x.dominio)));
    lista.sort(() => Math.random() - 0.5);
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
      nuevos.push(leads.agregar(c.dominio, { nombre: c.nombre, correo, origen: 'OpenStreetMap y su web' }));
      console.error(`${nuevos.length}/${cuantos} ${c.dominio}`);
    }
    return nuevos;
  } finally {
    await http.dispose();
  }
}
