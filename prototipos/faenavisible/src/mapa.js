// MapLibre: hornea una sola vez el mapa base (sin red) y proyecta los tramos a píxeles.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TRAMOS, ZONAS, ll } from './faena.js';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { throw new Error('Falta Playwright: npm i -g playwright && npx playwright install chromium'); }

const linea = (coords) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: coords } });
const elipse = ([x, y], rx, ry, k, fase = 0) => Array.from({ length: 73 }, (_, i) => {
  const a = (i % 72) * (Math.PI / 36);
  const ondula = 1 + 0.09 * Math.sin(3 * a + fase) + 0.05 * Math.sin(7 * a + fase * 2);
  return ll([x + Math.cos(a) * rx * k * ondula, y + Math.sin(a) * ry * k * ondula]);
});

// Curvas de nivel inventadas para dar textura de plano de faena.
const curvas = [[[5.5, 4], 4], [[-6.5, 3.5], 3.5], [[-3, -4.5], 3], [[7, -3], 3.5], [[0.8, 1.2], 1.1]]
  .flatMap(([c, r], j) => Array.from({ length: 11 }, (_, i) => linea(elipse(c, r, r * 0.7, 0.2 + i * 0.13, j + i * 0.15))));
const zonas = ZONAS.flatMap((z) => [1, 0.72, 0.44].map((k) => ({
  type: 'Feature', geometry: { type: 'Polygon', coordinates: [elipse(z.centro, z.rx, z.ry, k, 1)] },
})));

const fc = (features) => ({ type: 'geojson', data: { type: 'FeatureCollection', features } });
const style = {
  version: 8,
  sources: { curvas: fc(curvas), zonas: fc(zonas), caminos: fc(TRAMOS.map((t) => linea(t.coords))) },
  layers: [
    { id: 'fondo', type: 'background', paint: { 'background-color': '#16130f' } },
    { id: 'curvas', type: 'line', source: 'curvas', paint: { 'line-color': '#4a3d2e', 'line-width': 1.2, 'line-opacity': 0.55 } },
    { id: 'zonas', type: 'fill', source: 'zonas', paint: { 'fill-color': '#8a6a45', 'fill-opacity': 0.17 } },
    { id: 'zonas-borde', type: 'line', source: 'zonas', paint: { 'line-color': '#a8845a', 'line-width': 1.5, 'line-opacity': 0.5 } },
    { id: 'borde', type: 'line', source: 'caminos', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#000', 'line-width': 24 } },
    { id: 'camino', type: 'line', source: 'caminos', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#4d4438', 'line-width': 16 } },
  ],
};

const bounds = [ll([-6, -3.4]), ll([5, 3.6])];

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.setContent('<style>body{margin:0}#m{width:1920px;height:1080px}</style><div id="m"></div>');
await page.addStyleTag({ path: 'node_modules/maplibre-gl/dist/maplibre-gl.css' });
await page.addScriptTag({ path: 'node_modules/maplibre-gl/dist/maplibre-gl.js' });
const puntos = {
  tramos: TRAMOS.map((t) => t.coords),
  zonas: ZONAS.map((z) => ll([z.centro[0], z.centro[1]])),
};
const pix = await page.evaluate(({ style, bounds, puntos }) => new Promise((ok, mal) => {
  const map = new maplibregl.Map({
    container: 'm', style, bounds, interactive: false, attributionControl: false, fadeDuration: 0,
    fitBoundsOptions: { padding: { top: 210, bottom: 130, left: 90, right: 700 } },
    canvasContextAttributes: { preserveDrawingBuffer: true },
  });
  map.on('error', (e) => mal(e.error.message));
  map.once('idle', () => {
    const p = (c) => { const q = map.project(c); return [+q.x.toFixed(1), +q.y.toFixed(1)]; };
    ok({ tramos: puntos.tramos.map((t) => t.map(p)), zonas: puntos.zonas.map(p) });
  });
}), { style, bounds, puntos });

mkdirSync('video/assets', { recursive: true });
await page.screenshot({ path: 'video/assets/mapa.png' });
await browser.close();
writeFileSync('salida/pixeles.json', JSON.stringify(pix));
console.log('mapa horneado');
