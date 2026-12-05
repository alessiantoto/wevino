"use client";

import type { WineColor } from "@/lib/data/wines";

interface WineBottleVisualProps {
  name: string;
  region: string;
  appellation: string;
  vintage: number | "NV" | string;
  color: WineColor;
  format?: string;
  compact?: boolean;
}

export function WineBottleVisual({
  name,
  region,
  appellation,
  vintage,
  color,
  format = "75 cl",
  compact = false,
}: WineBottleVisualProps) {
  const isBurgundy =
    region === "Bourgogne" ||
    region === "Loire" ||
    region === "Rhône" ||
    region === "Sud de la France" ||
    region === "Allemagne";
  const isSparkling = color === "bulles";
  const isSweet = color === "liquoreux";
  const isWhite = color === "blanc";

  const capsuleColor =
    isSparkling
      ? "#C8A253"
      : isSweet
      ? "#D49B35"
      : isWhite
      ? "#9F8446"
      : "#6E1324";

  const glassBody =
    isSweet
      ? "#D9A441"
      : isWhite
      ? "#4A5A2B"
      : isSparkling
      ? "#25331E"
      : "#1F0A0F";

  const shortEstate = name.split(",")[0].replace(/^Château\s+/i, "").slice(0, 18);

  if (compact) {
    return (
      <svg viewBox="0 0 80 140" className="w-full h-full drop-shadow-sm" aria-hidden="true">
        <defs>
          <linearGradient id={`g-${color}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={glassBody} />
            <stop offset="32%" stopColor="#3B2328" stopOpacity="0.5" />
            <stop offset="100%" stopColor={glassBody} />
          </linearGradient>
        </defs>
        <rect x="33" y="6" width="14" height="22" rx="2" fill={capsuleColor} />
        <rect x="31" y="6" width="18" height="4" rx="1.5" fill="#C8A253" />
        <path
          d={
            isBurgundy || isSparkling
              ? "M33 28 L33 44 C26 52 19 60 19 74 L19 130 C19 134 22 136 26 136 L54 136 C58 136 61 134 61 130 L61 74 C61 60 54 52 47 44 L47 28 Z"
              : "M33 28 L33 48 C25 50 20 56 20 64 L20 130 C20 134 23 136 27 136 L53 136 C57 136 60 134 60 130 L60 64 C60 56 55 50 47 48 L47 28 Z"
          }
          fill={`url(#g-${color})`}
        />
        <rect x="23" y="72" width="34" height="42" rx="2" fill="#FAF6F0" stroke="#C8A253" strokeWidth="0.8" />
        <text x="40" y="90" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#5E1724">
          {String(vintage)}
        </text>
        <text x="40" y="102" textAnchor="middle" fontSize="4.5" fontWeight="600" fill="#190D10">
          {appellation.slice(0, 11)}
        </text>
      </svg>
    );
  }

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-b from-[#FAF6F0] via-[#F4ECE0] to-[#EAE0D0] p-4 select-none overflow-hidden">
      {/* Subtle Radial Cellar Halo */}
      <div
        className="absolute inset-0 opacity-45 pointer-events-none"
        style={{
          background:
            color === "blanc" || color === "bulles"
              ? "radial-gradient(circle at 50% 45%, rgba(200,162,83,0.28), transparent 68%)"
              : "radial-gradient(circle at 50% 45%, rgba(94,23,36,0.16), transparent 68%)",
        }}
      />

      {/* Bottle Silhouette SVG */}
      <svg
        viewBox="0 0 140 280"
        className="h-[88%] w-auto drop-shadow-[0_18px_28px_rgba(20,6,9,0.28)] relative z-10 transition-transform duration-500 group-hover:scale-[1.04]"
        aria-label={name}
      >
        <defs>
          <linearGradient id={`bottle-grad-${color}-${isBurgundy ? "b" : "x"}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={glassBody} />
            <stop offset="22%" stopColor="#ffffff" stopOpacity="0.16" />
            <stop offset="55%" stopColor={glassBody} />
            <stop offset="88%" stopColor="#000000" stopOpacity="0.45" />
            <stop offset="100%" stopColor={glassBody} />
          </linearGradient>
        </defs>

        {/* Capsule & Foil */}
        <rect x="57" y="10" width="26" height="44" rx="3" fill={capsuleColor} />
        <rect x="54" y="10" width="32" height="7" rx="2" fill="#C8A253" />
        <rect x="57" y="49" width="26" height="3" fill="#DFC078" />

        {/* Bottle Glass */}
        <path
          d={
            isBurgundy || isSparkling
              ? "M57 54 L57 82 C44 96 30 112 30 142 L30 258 C30 266 36 270 44 270 L96 270 C104 270 110 266 110 258 L110 142 C110 112 96 96 83 82 L83 54 Z"
              : "M57 54 L57 90 C42 94 32 104 32 120 L32 258 C32 266 37 270 45 270 L95 270 C103 270 108 266 108 258 L108 120 C108 104 98 94 83 90 L83 54 Z"
          }
          fill={`url(#bottle-grad-${color}-${isBurgundy ? "b" : "x"})`}
        />

        {/* Glass Rim Highlight */}
        <path
          d="M40 135 L40 254"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Grand Cru Parchment Label */}
        <rect
          x="37"
          y="138"
          width="66"
          height="92"
          rx="2.5"
          fill="#FBF8F3"
          stroke="#C8A253"
          strokeWidth="1.2"
        />
        <rect
          x="40"
          y="141"
          width="60"
          height="86"
          rx="1.5"
          fill="none"
          stroke="#5E1724"
          strokeOpacity="0.2"
          strokeWidth="0.6"
        />

        {/* Label Crest */}
        <circle cx="70" cy="153" r="4.5" fill="none" stroke="#C8A253" strokeWidth="0.9" />
        <text
          x="70"
          y="155"
          textAnchor="middle"
          fontSize="4.8"
          fontWeight="800"
          fill="#5E1724"
        >
          W
        </text>

        <text
          x="70"
          y="167"
          textAnchor="middle"
          fontSize="5.2"
          fontWeight="700"
          letterSpacing="1.1"
          fill="#C8A253"
        >
          {region.toUpperCase().slice(0, 14)}
        </text>

        <text
          x="70"
          y="181"
          textAnchor="middle"
          fontSize="6.4"
          fontWeight="800"
          fill="#190D10"
        >
          {shortEstate}
        </text>

        <line x1="48" y1="188" x2="92" y2="188" stroke="#C8A253" strokeWidth="0.7" />

        <text
          x="70"
          y="200"
          textAnchor="middle"
          fontSize="5.2"
          fontWeight="600"
          fill="#5E1724"
        >
          {appellation.slice(0, 18)}
        </text>

        <text
          x="70"
          y="215"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="800"
          fill="#190D10"
        >
          {String(vintage)}
        </text>

        <text
          x="70"
          y="223"
          textAnchor="middle"
          fontSize="4"
          fontWeight="600"
          letterSpacing="0.8"
          fill="#66585B"
        >
          WEVINO · {format.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}
