// Turf.js: convierte el GPS en pasadas verificadas, brechas y tramos "sin dato".
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import * as turf from '@turf/turf';
import { TRAMOS, PASADAS_DIA, DIAS } from './faena.js';

const MAX_DIST_KM = 0.03;   // un punto pertenece a un tramo si está a menos de 30 m
const MIN_COBERTURA = 0.9;  // una pasada cuenta si recorre al menos 90 % del tramo
const CORTE_SEG = 300;      // más de 5 min sin reportar = pérdida de señal

const lineas = TRAMOS.map((t) => ({ ...t, linea: turf.lineString(t.coords), largo: turf.length(turf.lineString(t.coords)) }));
const filas = readFileSync('salida/gps.csv', 'utf8').trim().split('\n').slice(1).map((l) => {
  const [camion, dia, seg, lon, lat] = l.split(',');
  return { camion, dia: +dia, seg: +seg, coord: [+lon, +lat] };
});

const pasadas = Object.fromEntries(lineas.map((t) => [t.id, Array(DIAS).fill(0)]));
const conCorte = new Set();
// Un corte solo explica faltantes de un tramo si la última posición antes y la primera después están sobre él.
const RADIO_CORTE_KM = 0.1;
let carrera = null; // recorrido en curso dentro de un tramo

function cerrar() {
  carrera = null;
}

let previo = null;
for (const f of filas) {
  const mismoTurno = previo && previo.camion === f.camion && previo.dia === f.dia;
  if (!mismoTurno) cerrar();
  else if (f.seg - previo.seg > CORTE_SEG) {
    for (const t of lineas.filter((t) => t.camion === f.camion))
      if (ubicar(t, previo.coord).dist <= RADIO_CORTE_KM && ubicar(t, f.coord).dist <= RADIO_CORTE_KM)
        conCorte.add(`${t.id}|${f.dia}`);
    cerrar();
  }
  previo = f;

  // Cerca de un cruce hay varios tramos candidatos: se mantiene el actual mientras sirva.
  const sigue = carrera && ubicar(carrera.tramo, f.coord);
  let tramo = carrera?.tramo, pos = sigue;
  if (!sigue || sigue.dist > MAX_DIST_KM) {
    cerrar();
    const cerca = lineas.filter((t) => t.camion === f.camion).map((t) => ({ t, p: ubicar(t, f.coord) }))
      .filter((c) => c.p.dist <= MAX_DIST_KM).sort((a, b) => a.p.dist - b.p.dist)[0];
    if (!cerca) continue;
    tramo = cerca.t; pos = cerca.p;
  }
  // Una pasada va de un extremo (primer 10 %) al otro.
  const frac = pos.km / tramo.largo;
  const extremo = frac <= 1 - MIN_COBERTURA ? 'ini' : frac >= MIN_COBERTURA ? 'fin' : null;
  if (!carrera) carrera = { tramo, desde: extremo };
  else if (extremo) {
    if (carrera.desde && carrera.desde !== extremo) pasadas[tramo.id][f.dia - 1]++;
    carrera.desde = extremo;
  }
}

function ubicar(t, coord) {
  const p = turf.nearestPointOnLine(t.linea, turf.point(coord), { units: 'kilometers' }).properties;
  return { dist: p.pointDistance ?? p.dist, km: p.totalDistance ?? p.location };
}

const tramos = lineas.map((t) => {
  const porDia = pasadas[t.id].map((hechas, i) => {
    const validas = Math.min(hechas, PASADAS_DIA);
    const faltan = PASADAS_DIA - validas;
    const sinDato = conCorte.has(`${t.id}|${i + 1}`) ? faltan : 0;
    return { validas, sinDato, noRegistradas: faltan - sinDato };
  });
  const suma = (k) => porDia.reduce((a, d) => a + d[k], 0);
  const exigidas = PASADAS_DIA * DIAS;
  return {
    id: t.id, nombre: t.nombre, camion: t.camion, largoKm: t.largo, porDia, exigidas,
    validas: suma('validas'), sinDato: suma('sinDato'), noRegistradas: suma('noRegistradas'),
    kmVerificados: suma('validas') * t.largo, cumplimiento: suma('validas') / exigidas,
  };
});

const total = (k) => tramos.reduce((a, t) => a + t[k], 0);
const resumen = {
  exigidas: total('exigidas'), validas: total('validas'), sinDato: total('sinDato'),
  noRegistradas: total('noRegistradas'), kmVerificados: total('kmVerificados'),
  kmExigidos: tramos.reduce((a, t) => a + t.exigidas * t.largoKm, 0),
  cumplimiento: total('validas') / total('exigidas'),
};

// Control: el cálculo debe recuperar exactamente las fallas que se sembraron.
const verdad = JSON.parse(readFileSync('salida/verdad.json', 'utf8'));
assert.equal(resumen.sinDato, verdad.sinSenal, 'pasadas sin dato');
assert.equal(resumen.noRegistradas, verdad.omitidas, 'pasadas no registradas');

writeFileSync('salida/resumen.json', JSON.stringify({ dias: DIAS, pasadasDia: PASADAS_DIA, resumen, tramos }, null, 1));
console.log(resumen);
console.table(tramos.map(({ id, validas, sinDato, noRegistradas, kmVerificados }) => ({ id, validas, sinDato, noRegistradas, km: +kmVerificados.toFixed(1) })));
