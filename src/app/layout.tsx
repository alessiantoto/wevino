import type { Metadata } from "next";
import "./globals.css";
import { ReactNode } from "react";

const baseUrl = "https://www.wevino.be";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: "WEVINO | Grands Crus & Vins Exclusifs | Liedekerke, Belgique",
  description:
    "Caviste digital en Belgique depuis 2007. Bordeaux Classés, Meursault 1er Cru, Chablis, Barolo, Brunello et pépites rares à prix directs. Retrait Liedekerke ou livraison DPD 48h.",
  authors: [{ name: "WeVino · Jurgen De Weghe" }],
  creator: "WeVino",
  publisher: "WeVino",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "fr_BE",
    url: baseUrl,
    siteName: "WEVINO",
    title: "WEVINO | Grands Crus & Vins Exclusifs | Liedekerke",
    description:
      "Plus de 95 vins d'exception en stock réel : Pomerol, Meursault 1er Cru, Barolo, Priorat. Prix HTVA & TVAC 21%.",
    images: [
      {
        url: "/images/wine/hero-cellar.jpg",
        width: 1200,
        height: 630,
        alt: "WeVino - Grands Crus & Cave Sommelier en Belgique",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WEVINO | Grands Crus & Vins Exclusifs | Liedekerke",
    description:
      "Plus de 95 vins d'exception en stock réel : Pomerol, Meursault 1er Cru, Barolo, Priorat. Prix HTVA & TVAC 21%.",
    images: ["/images/wine/hero-cellar.jpg"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
