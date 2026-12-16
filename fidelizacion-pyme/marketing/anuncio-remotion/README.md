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
