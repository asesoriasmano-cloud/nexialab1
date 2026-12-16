# Anuncio Soy Fiel (Remotion)

Fuente del anuncio vertical 1080×1920 de 23 s. El cómo y el porqué están en `docs/PRODUCCION-ANUNCIO.md`.

```bash
npm install
mkdir -p public && cp /ruta/a/locucion.wav public/locucion.wav   # la locución NO está en el repo
npx remotion studio                                              # vista previa
npx remotion render Anuncio out/anuncio.mp4 --codec=h264         # render
```

- Los tiempos de cada escena están en `T` (inicio, en segundos) al final de `src/Anuncio.tsx`; cada escena arranca 0,15 s antes de su frase.
- `align.py` saca la transcripción con marcas de tiempo por palabra (faster-whisper) para ubicar las frases en un audio nuevo.
- `url` (prop de la composición) muestra la dirección web en el cierre; vacío = no se muestra.
- Esta carpeta es independiente de la app: no entra en `pnpm lint`, `typecheck` ni `format`.

## Portada (gancho) y cierre

- `src/Portada.tsx`: seis ideas de portada con la paleta del anuncio (`A`…`F`, ver `TEMAS`). La composición `Portada` es el gancho animado de 3,2 s (prop `variante`); `PortadaFija` es la imagen fija para miniatura.
  ```bash
  npx remotion render Portada out/portada-A.mp4 --props='{"variante":"A"}' --codec=h264
  npx remotion still PortadaFija out/portada-A.png --props='{"variante":"A"}'
  ```
- Las imágenes ya renderizadas están en `marketing/portadas/`.
- Video final: gancho (3,2 s) + anuncio (23 s) + cierre de Nexia Lab (10 s, archivo aportado por el equipo; no está en el repo), unidos con ffmpeg. El cierre es 16:9 y se centra sobre fondo oscuro (`#070a0d`) con los bordes difuminados para el formato vertical.
- El golpe de audio del gancho es sintético (ffmpeg) y muy suave; se puede quitar sin afectar nada más.
