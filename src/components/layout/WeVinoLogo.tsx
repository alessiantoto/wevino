"use client";

import { cn } from "@/lib/utils";
import { useWeVinoStore } from "@/store/useWeVinoStore";

interface WeVinoLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
  className?: string;
}

export function WeVinoCrest({
  variant = "light",
  className,
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  const isDark = variant === "dark";
  const ringStroke = isDark ? "#DFC078" : "#C8A253";
  const glassStroke = isDark ? "#FAF6F0" : "#190D10";
  const wineTop = isDark ? "#A62840" : "#7A1E30";
  const wineBottom = isDark ? "#5E1724" : "#3D0E17";

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`wevino-crest-wine-${variant}`}
          x1="24"
          y1="18"
          x2="24"
          y2="27"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={wineTop} />
          <stop offset="100%" stopColor={wineBottom} />
        </linearGradient>
      </defs>

      <circle
        cx="24"
        cy="24"
        r="22"
        stroke={ringStroke}
        strokeWidth="1.25"
        fill={isDark ? "#19080C" : "#FBF8F3"}
      />
      <circle
        cx="24"
        cy="24"
        r="19"
        stroke={ringStroke}
        strokeOpacity="0.4"
        strokeWidth="0.7"
      />
      <path
        d="M17.8 19.2C20.2 18.1 23.2 18.1 24 18.9C24.8 19.7 27.8 19.7 30.2 18.9C29.7 23.1 27.4 25.8 24 26.8C20.6 25.8 18.3 23.1 17.8 19.2Z"
        fill={`url(#wevino-crest-wine-${variant})`}
      />
      <path
        d="M17.4 11.2H30.6C31.1 18.4 29.2 24.7 24 27C18.8 24.7 16.9 18.4 17.4 11.2Z"
        stroke={glassStroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <line
        x1="24"
        y1="27"
        x2="24"
        y2="36.2"
        stroke={glassStroke}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M17.8 36.4H30.2"
        stroke={glassStroke}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="24" cy="27" r="1.2" fill={ringStroke} />
    </svg>
  );
}

/**
 * Crystal Bordeaux Glass sculpted to form the letter "I" seamlessly inside WEVINO.
 */
function WineGlassLetterI({ variant = "light" }: { variant?: "light" | "dark" }) {
  const isDark = variant === "dark";
  const glassStroke = isDark ? "#FAF6F0" : "#190D10";
  const goldStroke = isDark ? "#DFC078" : "#C8A253";
  const wineTop = isDark ? "#B02C45" : "#7E1B2F";
  const wineBottom = isDark ? "#5E1724" : "#3B0B15";

  return (
    <svg
      viewBox="0 0 22 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="inline-block h-[0.84em] w-auto mx-[0.02em] translate-y-[0.04em] overflow-visible transition-transform duration-300 group-hover:scale-105"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`glass-i-wine-${variant}`}
          x1="11"
          y1="10"
          x2="11"
          y2="20"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={wineTop} />
          <stop offset="100%" stopColor={wineBottom} />
        </linearGradient>
      </defs>

      {/* Rich Ruby Wine Fill Inside Tulip Bowl */}
      <path
        d="M4.2 10.6C6.8 9.6 9.3 9.8 11 10.5C12.7 11.2 15.2 11.2 17.8 10.4C17.3 15.3 14.8 18.8 11 19.9C7.2 18.8 4.7 15.3 4.2 10.6Z"
        fill={`url(#glass-i-wine-${variant})`}
      />

      {/* Luminous Gold Meniscus */}
      <path
        d="M4.7 10.6C7.1 9.7 9.4 9.9 11 10.5C12.6 11.1 15.1 11.1 17.3 10.4"
        stroke={goldStroke}
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.92"
      />

      {/* Sculpted Tulip Bowl matching Serif Stroke Weight */}
      <path
        d="M3.6 1.8H18.4C19 10.4 16.8 17.8 11 20.2C5.2 17.8 3 10.4 3.6 1.8Z"
        stroke={glassStroke}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />

      {/* Vertical Stem Forming the "I" Axis */}
      <line
        x1="11"
        y1="20.2"
        x2="11"
        y2="33.5"
        stroke={glassStroke}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Gold Collar & Precision Foot */}
      <circle cx="11" cy="20.2" r="1.45" fill={goldStroke} />
      <path
        d="M3.8 34H18.2"
        stroke={glassStroke}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WeVinoLogo({
  variant = "light",
  size = "md",
  showSubtitle = true,
  className,
}: WeVinoLogoProps) {
  const isDark = variant === "dark";
  const biz = useWeVinoStore((s) => s.businessConfig);

  const wordSize =
    size === "sm"
      ? "text-[23px]"
      : size === "lg"
      ? "text-[34px] sm:text-[40px]"
      : "text-[26px] sm:text-[30px]";

  return (
    <div className={cn("inline-flex flex-col select-none", className)}>
      <div
        className={cn(
          "font-editorial font-bold tracking-[0.1em] leading-none inline-flex items-baseline transition-colors",
          wordSize,
          isDark
            ? "text-[#FAF6F0] group-hover:text-[#DFC078]"
            : "text-[#190D10] group-hover:text-[#5E1724]"
        )}
        aria-label="WEVINO"
      >
        <span>WEV</span>
        <WineGlassLetterI variant={variant} />
        <span>NO</span>
      </div>

      {showSubtitle && (
        <div className="flex items-center gap-2 mt-1.5">
          <span
            className={cn(
              "h-[1px] w-3.5",
              isDark ? "bg-[#C8A253]/70" : "bg-[#C8A253]"
            )}
          />
          <span
            className={cn(
              "text-[7.5px] sm:text-[8.5px] font-bold uppercase tracking-[0.26em] leading-none",
              isDark ? "text-[#C8A253]/90" : "text-[#6E5118]"
            )}
          >
            {biz.city || "Liedekerke"} · Est. {biz.foundedYear || "2007"}
          </span>
        </div>
      )}
    </div>
  );
}
