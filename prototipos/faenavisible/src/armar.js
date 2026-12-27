// Inserta los resultados en la plantilla de Hyperframes. Para otro cliente solo cambian los datos.
import { readFileSync, writeFileSync } from 'node:fs';
import { ZONAS } from './faena.js';

const calc = JSON.parse(readFileSync('salida/resumen.json', 'utf8'));
const pix = JSON.parse(readFileSync('salida/pixeles.json', 'utf8'));
const datos = {
  ...calc,
  cliente: 'Transportes Ejemplo Ltda.',
  faena: 'Faena Demostración',
  periodo: 'Noviembre 2026',
  tramos: calc.tramos.map((t, i) => ({ ...t, px: pix.tramos[i] })),
  zonas: ZONAS.map((z, i) => ({ nombre: z.nombre, px: pix.zonas[i] })),
};
const html = readFileSync('src/plantilla.html', 'utf8').replace('__DATOS__', () => JSON.stringify(datos));
writeFileSync('video/index.html', html);
console.log('video/index.html listo');
