// Embudo: prospectos, etapas y recordatorios. Todo queda en datos/leads.json (fuera de git).
import { ruta, leerJSON, guardar, hoy, sumarDias } from './comun.js';

const ARCHIVO = () => process.env.DW_LEADS || ruta('datos', 'leads.json');

// etapa -> qué toca hacer, y a cuántos días vence la siguiente acción al entrar en ella
export const ETAPAS = {
  nuevo:        { accion: 'auditar el sitio', dias: 0 },
  auditado:     { accion: 'revisar el informe y enviar el primer correo', dias: 0 },
  contactado:   { accion: 'enviar seguimiento 1', dias: 3 },
  seguimiento1: { accion: 'enviar seguimiento 2 (último)', dias: 5 },
  seguimiento2: { accion: 'si no respondió, marcar perdido', dias: 7 },
  reunion:      { accion: 'generar y enviar la propuesta', dias: 1 },
  propuesta:    { accion: 'preguntar por la propuesta', dias: 3 },
  recordatorio: { accion: 'pedir un sí o un no', dias: 4 },
  ganado:       { accion: 'entregar el trabajo y cobrar', dias: 0 },
  perdido:      { accion: null },
  baja:         { accion: null },
};

export const listar = () => leerJSON(ARCHIVO(), []);
const escribir = (l) => guardar(ARCHIVO(), JSON.stringify(l, null, 1));
export const buscar = (d) => listar().find((x) => x.dominio === d);

export function agregar(d, datos = {}) {
  const l = listar();
  if (l.some((x) => x.dominio === d)) throw new Error(`${d} ya existe`);
  const lead = { dominio: d, nombre: datos.nombre || d, contacto: datos.contacto || '', correo: datos.correo || '', origen: datos.origen || '', rubro: datos.rubro || '', etapa: 'nuevo', proximo: hoy(), historial: [[hoy(), 'nuevo']] };
  escribir([...l, lead]);
  return lead;
}

export function anotar(d, datos) {
  const l = listar();
  Object.assign(l.find((x) => x.dominio === d), datos);
  escribir(l);
}

export function mover(d, etapa, fecha = hoy()) {
  if (!ETAPAS[etapa]) throw new Error(`Etapa no válida. Usa: ${Object.keys(ETAPAS).join(', ')}`);
  const l = listar();
  const lead = l.find((x) => x.dominio === d);
  if (!lead) throw new Error(`${d} no está en los prospectos`);
  if (lead.etapa === 'baja') throw new Error(`${d} pidió no ser contactado: no se puede reactivar`);
  lead.etapa = etapa;
  lead.proximo = ETAPAS[etapa].accion ? sumarDias(fecha, ETAPAS[etapa].dias) : null;
  lead.historial.push([fecha, etapa]);
  escribir(l);
  return lead;
}

export const pendientes = (fecha = hoy()) =>
  listar().filter((x) => x.proximo && x.proximo <= fecha).sort((a, b) => a.proximo.localeCompare(b.proximo))
    .map((x) => ({ fecha: x.proximo, dominio: x.dominio, etapa: x.etapa, accion: ETAPAS[x.etapa].accion }));
