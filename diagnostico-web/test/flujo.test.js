import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { rmSync } from 'node:fs';
import { dominio, esc, sumarDias } from '../src/comun.js';
import { analizar } from '../src/reglas.js';
import * as leads from '../src/leads.js';
import { contarRuts } from '../src/rut.js';
import { correo, htmlInforme } from '../src/documentos.js';
import { candidatos, elegirCorreo, intercalar } from '../src/buscar.js';

const sano = { dominio: 'x.cl', fecha: '2026-01-01', descripcion: true, sitemap: true, seo: 100, lcp: 2, mb: 1, desborda: false, relleno: false, contacto: true, paginasConRut: 0, rotos: 0, analitica: true, velocidad: 95, accesibilidad: 95, paginasRevisadas: 3 };
const conf = { marca: 'M', remitente: 'R', iva: 'más IVA', planes: {} };

test('sitio sano: sin alarmas ni barras', () => {
  const r = analizar(sano);
  assert.ok(r.camino.every((p) => p.estado === 'bien'));
  assert.equal(r.barras.length, 0);
});
test('número de relleno y RUT son urgentes', () => {
  const r = analizar({ ...sano, relleno: true, paginasConRut: 2 });
  assert.equal(r.camino.filter((p) => p.estado === 'mal').length, 2);
});
test('dominios: normaliza y rechaza rarezas', () => {
  assert.equal(dominio('https://www.Ejemplo.cl/ruta'), 'ejemplo.cl');
  for (const malo of ['localhost', '127.0.0.1', '../etc', 'a b.cl']) assert.throws(() => dominio(malo));
});
test('el texto externo se escapa', () => {
  assert.ok(!htmlInforme({ nombre: '<script>x</script>' }, sano, conf).includes('<script>x'));
  assert.equal(esc('<'), '&#60;');
});
test('embudo: fechas, pendientes y baja definitiva', () => {
  process.env.DW_LEADS = `${tmpdir()}/dw-${process.pid}.json`;
  rmSync(process.env.DW_LEADS, { force: true });
  leads.agregar('x.cl');
  assert.equal(leads.mover('x.cl', 'contactado', '2026-01-30').proximo, '2026-02-02');
  assert.equal(leads.pendientes('2026-02-01').length, 0);
  assert.equal(leads.pendientes('2026-02-02').length, 1);
  assert.match(correo(leads.buscar('x.cl'), conf, sano), /BAJA/);
  leads.mover('x.cl', 'baja');
  assert.throws(() => leads.mover('x.cl', 'contactado'));
  assert.throws(() => correo(leads.buscar('x.cl'), conf, sano));
  assert.equal(sumarDias('2026-12-31', 1), '2027-01-01');
});

test('RUT: solo texto visible con dígito verificador correcto', () => {
  const html = '<p>11.111.111-1 22222222-2 12.345.678-5 12.345.678-0</p><img src="/1787058437-4.jpg"><script>"33333333-3"</script>';
  assert.equal(contarRuts(html), 3);
});

test('búsqueda: descarta portales y cadenas, y prefiere el correo del negocio', () => {
  const e = (name, website, extra) => ({ tags: { name, website, ...extra } });
  const c = candidatos([e('A', 'https://www.a.cl/x'), e('B', 'https://facebook.com/b'), e('C', 'c.cl', { brand: 'Cadena' }), e('A2', 'a.cl')]);
  assert.deepEqual(c.map((x) => x.dominio), ['a.cl']);
  assert.equal(elegirCorreo(['x@sentry.io', 'foo@gmail.com', 'Reservas@a.cl'], 'a.cl'), 'reservas@a.cl');
  assert.equal(elegirCorreo(['logo@2x.png', 'dueno@agencia.cl'], 'a.cl'), '');
});

test('rubros: el lote sale variado y el correo habla según el rubro', () => {
  const c = candidatos([
    { tags: { name: 'Café', website: 'cafe.cl', amenity: 'cafe' } },
    { tags: { name: 'Dr. Pérez', website: 'perez.cl', amenity: 'dentist' } },
    { tags: { name: 'Sonrisas', website: 'sonrisas.cl', amenity: 'dentist' } },
  ]);
  assert.deepEqual(c.map((x) => x.rubro), ['restaurantes', 'dentistas']);
  const mezcla = intercalar([{ rubro: 'a' }, { rubro: 'a' }, { rubro: 'a' }, { rubro: 'b' }]);
  assert.notEqual(mezcla[0].rubro, mezcla[1].rubro);
  const lead = { etapa: 'auditado', nombre: 'Sonrisas', rubro: 'dentistas', origen: 'OpenStreetMap y su web' };
  const texto = correo(lead, { ...conf, remitente: 'Ana', ciudad: 'X' }, { ...sano, lcp: 9 }, '2026-12-29');
  assert.match(texto, /paciente que busca hora/);
  assert.doesNotMatch(texto, /temporada|alojar/);
});

test('búsqueda: tres locales con el mismo sitio son una cadena', () => {
  const local = { tags: { name: 'Gym', website: 'cadena.cl', leisure: 'fitness_centre' } };
  assert.equal(candidatos([local, local, local]).length, 0);
  assert.equal(candidatos([local, local]).length, 1);
});
