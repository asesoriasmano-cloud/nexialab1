# FaenaVisible: video de prueba

**Todo es ficticio:** empresa, faena, caminos, coordenadas y GPS.

| Herramienta | Trabajo | Archivo |
|---|---|---|
| Turf.js | Calcula pasadas, brechas y tramos sin dato | `src/calcular.js` |
| MapLibre GL JS | Dibuja el mapa base y ubica los tramos | `src/mapa.js` |
| Hyperframes | Produce el MP4 | `src/plantilla.html` |

## Uso

Requiere Node 22.19+, FFmpeg y Playwright con Chromium.

    npm install
    npm run video     # salida/faenavisible-demo.mp4

`src/datos.js` siembra fallas conocidas y `src/calcular.js` se detiene si no las recupera exactamente.

## Reglas del cálculo

- Una pasada cuenta si va de un extremo del tramo al otro, a menos de 30 m del eje.
- "Sin dato": corte de más de 5 min con la última y la siguiente posición sobre el tramo.
- Son reglas de demostración: hay que acordarlas con cada mandante.

## Pendiente para datos reales

- Importar el formato de GPS del cliente (`datos.js` se reemplaza).
- Mapa real de la faena: este usa un terreno inventado, sin teselas externas.
- Corte de señal a mitad de un traslado o de un tramo: la regla actual no lo cubre.
- Dato de descarga de agua (caudalímetro o sensor).
