#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { config, dominio, ruta, guardar, leerJSON } from './comun.js';
import * as leads from './leads.js';
import { correo } from './documentos.js';
import { analizar, puntaje } from './reglas.js';

const AYUDA = `Comandos (npm run dw -- <comando>):
  nuevo <dominio> [--nombre N --contacto C --correo E --origen O]
  auditar <dominio>          revisa el sitio y genera el informe comercial
  informe <dominio>          regenera el PDF
  correo <dominio>           redacta el correo que toca
  estado <dominio> <etapa>   ${Object.keys(leads.ETAPAS).join(' | ')}
  propuesta <dominio> <urgente|plan30|cuidado>
  buscar [cuántos] [rubro]   busca negocios con web y correo publicado (10, rubros mezclados)
  lote [cuántos]             audita los nuevos, los puntúa y redacta su primer correo (10)
  hoy                        qué hacer hoy
  lista                      todos los prospectos`;

async function lote(cuantos) {
  const c = config();
  const { auditar } = await import('./auditar.js');
  const { informe } = await import('./documentos.js');
  const filas = [];
  for (const lead of leads.listar().filter((x) => x.etapa === 'nuevo').slice(0, cuantos)) {
    try {
      const a = await auditar(lead.dominio);
      await informe(lead, c);
      leads.anotar(lead.dominio, { puntaje: puntaje(a, lead) });
      const listo = leads.mover(lead.dominio, 'auditado');
      guardar(ruta('salida', lead.dominio, 'correo-auditado.txt'), correo(listo, c, a));
      filas.push({ dominio: lead.dominio, rubro: lead.rubro, puntaje: puntaje(a, lead), problema: analizar(a).principal });
    } catch (e) {
      filas.push({ dominio: lead.dominio, puntaje: 0, problema: `No se pudo auditar: ${e.message.split('\n')[0]}` });
    }
  }
  console.table(filas.sort((x, y) => y.puntaje - x.puntaje));
  console.log('Verifica cada problema en el sitio antes de crear el borrador en Gmail.');
}

async function main() {
  const { values, positionals: [cmd, arg, extra] } = parseArgs({ allowPositionals: true, options: { nombre: { type: 'string' }, contacto: { type: 'string' }, correo: { type: 'string' }, origen: { type: 'string' } } });
  if (cmd === 'hoy') return console.table(leads.pendientes());
  if (cmd === 'lista') return console.table(leads.listar().map(({ dominio, nombre, etapa, proximo }) => ({ dominio, nombre, etapa, proximo })));
  if (cmd === 'buscar') {
    const { buscar } = await import('./buscar.js');
    return console.table((await buscar(Number(arg) || 10, extra)).map(({ dominio, nombre, rubro, correo }) => ({ rubro, dominio, nombre, correo })));
  }
  if (cmd === 'lote') return lote(Number(arg) || 10);
  if (!cmd || !arg) return console.log(AYUDA);
  const d = dominio(arg), c = config();
  if (cmd === 'nuevo') return console.log(leads.agregar(d, values));
  if (cmd === 'estado') return console.log(leads.mover(d, extra));
  const lead = leads.buscar(d);
  if (!lead) throw new Error(`Primero: npm run dw -- nuevo ${d}`);
  const { informe, propuesta } = await import('./documentos.js');
  if (cmd === 'auditar') {
    const { auditar } = await import('./auditar.js');
    console.log(await auditar(d));
    console.log('Informe:', await informe(lead, c));
    if (lead.etapa === 'nuevo') leads.mover(d, 'auditado');
    return console.log('REVISA el informe contra el sitio antes de enviarlo.');
  }
  if (cmd === 'informe') return console.log(await informe(lead, c));
  if (cmd === 'propuesta') return console.log(await propuesta(lead, extra, c));
  if (cmd === 'correo') {
    const texto = correo(lead, c, leerJSON(ruta('datos', 'auditorias', `${d}.json`)));
    guardar(ruta('salida', d, `correo-${lead.etapa}.txt`), texto);
    return console.log(texto);
  }
  console.log(AYUDA);
}
main().catch((e) => { console.error('Error:', e.message); process.exitCode = 1; });
