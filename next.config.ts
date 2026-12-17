import type { NextConfig } from "next";

// En-têtes de sécurité envoyés sur toutes les pages et routes.
const securite = [
  // Aucun site ne peut afficher Emargeo dans un cadre (piège au clic). CSP limitée à ce qui
  // ne gêne pas les scripts de Next.js.
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  { key: "X-Frame-Options", value: "DENY" }, // anciens navigateurs
  { key: "X-Content-Type-Options", value: "nosniff" },
  // L'adresse du QR code contient le jeton : elle ne part jamais vers un autre site.
  { key: "Referrer-Policy", value: "same-origin" },
  // La caméra sert au scan du QR code, sur ce site seulement.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), browsing-topics=()" },
  // HTTPS obligatoire pendant 2 ans une fois le site visité en HTTPS (ignoré en HTTP, donc en local).
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securite }];
  },
};

export default nextConfig;
