// Faena FICTICIA: coordenadas, caminos y zonas inventados. No representa un lugar real.
const ORIGEN = [-70.0, -27.5];
const KM_LAT = 110.8;
const KM_LON = 111.32 * Math.cos((ORIGEN[1] * Math.PI) / 180);
export const ll = ([x, y]) => [ORIGEN[0] + x / KM_LON, ORIGEN[1] + y / KM_LAT];

export const PASADAS_DIA = 4; // exigencia ficticia por tramo y día
export const DIAS = 30;

export const TRAMOS = [
  { id: 'T1', nombre: 'Acceso principal',     camion: 'AL-01', km: [[-6,-3.2],[-4.6,-2.7],[-3.4,-1.8],[-2.2,-1.5],[-1.2,-0.6]] },
  { id: 'T2', nombre: 'Chancado – Rajo',      camion: 'AL-01', km: [[-1.2,-0.6],[0.1,-0.1],[1.0,0.9],[2.3,1.3],[3.0,2.1]] },
  { id: 'T5', nombre: 'Taller de mantención', camion: 'AL-01', km: [[-1.2,-0.6],[-0.7,-1.7],[0.4,-2.4],[1.6,-2.5]] },
  { id: 'T3', nombre: 'Chancado – Botadero',  camion: 'AL-02', km: [[-1.2,-0.6],[-1.9,0.5],[-2.1,1.7],[-3.2,2.4],[-4.2,2.5]] },
  { id: 'T4', nombre: 'Rajo – Botadero',      camion: 'AL-02', km: [[3.0,2.1],[2.0,3.0],[0.4,3.3],[-1.3,3.1],[-2.7,3.3],[-4.2,2.5]] },
  { id: 'T6', nombre: 'Variante oriente',     camion: 'AL-02', km: [[3.0,2.1],[4.4,1.5],[4.9,0.2],[4.3,-1.2],[2.9,-2.2],[1.6,-2.5]] },
].map((t) => ({ ...t, coords: t.km.map(ll) }));

export const ZONAS = [
  { nombre: 'RAJO',     centro: [3.7, 2.8],   rx: 1.0, ry: 0.7 },
  { nombre: 'BOTADERO', centro: [-5.0, 2.7],  rx: 1.0, ry: 0.8 },
  { nombre: 'CHANCADO', centro: [-1.7, -0.3], rx: 0.45, ry: 0.4 },
  { nombre: 'TALLER',   centro: [2.0, -3.0],  rx: 0.6, ry: 0.35 },
];
