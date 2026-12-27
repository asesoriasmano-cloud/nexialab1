// Genera un mes de GPS FICTICIO con dos camiones aljibe, incluyendo fallas a propósito.
import { writeFileSync, mkdirSync } from 'node:fs';
import * as turf from '@turf/turf';
import { TRAMOS, PASADAS_DIA, DIAS } from './faena.js';

let semilla = 11;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);

const PASO_KM = 0.05, SEG_POR_PUNTO = 10; // 18 km/h
const puntos = [];
const verdad = { omitidas: 0, sinSenal: 0 };

for (let dia = 1; dia <= DIAS; dia++) {
  for (const camion of ['AL-01', 'AL-02']) {
    let seg = 8 * 3600;
    const emitir = ([lon, lat]) => {
      // ruido de GPS de unos pocos metros
      puntos.push([camion, dia, seg, +(lon + (azar() - 0.5) * 8e-5).toFixed(6), +(lat + (azar() - 0.5) * 8e-5).toFixed(6)]);
      seg += SEG_POR_PUNTO;
    };
    let posicion = null;
    // traslado en línea recta hasta el inicio del tramo siguiente
    const trasladar = (destino) => {
      if (posicion) {
        const n = Math.ceil(turf.distance(posicion, destino) / PASO_KM);
        for (let i = 1; i < n; i++) emitir(posicion.map((v, k) => v + ((destino[k] - v) * i) / n));
      }
    };
    for (const tramo of TRAMOS.filter((t) => t.camion === camion)) {
      trasladar(tramo.coords[0]);
      let alFinal = false; // en qué extremo del tramo está el camión
      const linea = turf.lineString(tramo.coords);
      const largo = turf.length(linea);
      for (let p = 0; p < PASADAS_DIA; p++) {
        const n = Math.ceil(largo / PASO_KM);
        const sinSenal = tramo.id === 'T4' && (dia === 12 || dia === 13);
        // durante un corte no hay forma de saber si la pasada se hizo
        const omitida = !sinSenal && ((tramo.id === 'T6' && dia >= 20 && dia <= 23 && p >= 1) || azar() < 0.015);
        if (omitida) {
          verdad.omitidas++;
          // camión detenido: sigue reportando su posición
          const parado = turf.along(linea, alFinal ? largo : 0).geometry.coordinates;
          for (let i = 0; i <= n; i++) emitir(parado);
          continue;
        }
        if (sinSenal) verdad.sinSenal++;
        for (let i = 0; i <= n; i++) {
          const d = (i / n) * largo;
          const c = turf.along(linea, alFinal ? largo - d : d).geometry.coordinates;
          if (sinSenal) seg += SEG_POR_PUNTO; else emitir(c);
        }
        alFinal = !alFinal;
      }
      posicion = tramo.coords.at(alFinal ? -1 : 0);
    }
  }
}
mkdirSync('salida', { recursive: true });
writeFileSync('salida/gps.csv', 'camion,dia,segundo,lon,lat\n' + puntos.map((p) => p.join(',')).join('\n') + '\n');
writeFileSync('salida/verdad.json', JSON.stringify(verdad));
console.log(`${puntos.length} puntos GPS`, verdad);
