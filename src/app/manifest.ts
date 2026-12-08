import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WEVINO — Grands Crus & Vins Exclusifs",
    short_name: "WEVINO",
    description:
      "Caviste digital à Liedekerke (Belgique) depuis 2007. Grands Crus de Bordeaux, Bourgogne, Champagne, Piémont, Toscane et Espagne à prix directs HTVA & TVAC.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF6F0",
    theme_color: "#5E1724",
    lang: "fr",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
