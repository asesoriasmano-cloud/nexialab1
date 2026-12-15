import type { MetadataRoute } from "next";
import { BRAND_NAME } from "@/lib/brand";

// App del comerciante (panel + caja), instalable desde el navegador. La tarjeta del cliente tiene su propio
// manifest en /t/<token>/manifest.webmanifest, así que cliente y comerciante instalan cada uno lo suyo.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app",
    name: `${BRAND_NAME} · Comercio`,
    short_name: BRAND_NAME,
    description: "Suma sellos desde la caja y mira a tus clientes desde el celular.",
    lang: "es-CL",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fbf8f1",
    theme_color: "#0F766E",
    categories: ["business", "shopping"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Abrir caja",
        short_name: "Caja",
        url: "/caja",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Clientes",
        url: "/app/clientes",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
