import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      // El token va en la URL: que no se filtre por el encabezado Referer hacia otros sitios.
      { source: "/t/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
      // El service worker debe revalidarse siempre para que las actualizaciones lleguen.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};

export default nextConfig;
