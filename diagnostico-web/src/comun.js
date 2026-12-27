import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const RAIZ = fileURLToPath(new URL('..', import.meta.url));
export const ruta = (...p) => [RAIZ.replace(/\/$/, ''), ...p].join('/');
export const config = () => JSON.parse(readFileSync(existsSync(ruta('config.json')) ? ruta('config.json') : ruta('config.ejemplo.json'), 'utf8'));

export const dominio = (s = '') => {
  const d = s.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
  if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(d)) throw new Error(`Dominio no válido: "${s}"`);
  return d;
};
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const clp = (n) => '$' + Math.round(n).toLocaleString('es-CL');
export const hoy = () => new Date().toLocaleDateString('en-CA'); // AAAA-MM-DD local
export const sumarDias = (fecha, n) => { const d = new Date(fecha + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export const leerJSON = (f, def) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : def);
export const guardar = (f, texto) => {
  mkdirSync(f.slice(0, f.lastIndexOf('/')), { recursive: true });
  writeFileSync(f + '.tmp', texto);
  renameSync(f + '.tmp', f);
};
