"use client";

import { useLocale } from "next-intl";

interface WeVinoPaymentBadgesProps {
  variant?: "light" | "dark" | "footer";
  align?: "center" | "start";
  className?: string;
}

const ARIA_LABELS: Record<string, string> = {
  fr: "Moyens de paiement acceptés",
  nl: "Geaccepteerde betaalmethoden",
  en: "Accepted payment methods",
  de: "Akzeptierte Zahlungsmethoden",
};

export function WeVinoPaymentBadges({
  variant = "light",
  align = "center",
  className = "",
}: WeVinoPaymentBadgesProps) {
  const locale = useLocale();
  const ariaLabel = ARIA_LABELS[locale] || ARIA_LABELS.fr;

  const lightCardClass =
    variant === "dark"
      ? "border border-white/15 bg-white/95"
      : variant === "footer"
        ? "border border-[#5E1724]/15 bg-white/95 shadow-2xs"
        : "border border-zinc-200 bg-white";

  const appleCardClass =
    variant === "dark"
      ? "bg-[#111111] border border-white/20 text-white"
      : "bg-[#111111] text-white";

  return (
    <div
      className={`flex flex-wrap items-center ${align === "start" ? "justify-start" : "justify-center"} gap-1.5 select-none ${className}`}
      aria-label={ariaLabel}
    >
      {/* Bancontact */}
      <span
        className={`inline-flex items-center justify-center h-[22px] px-2 rounded-[4px] ${lightCardClass} text-[#005498] text-[9px] font-extrabold tracking-tight leading-none gap-1`}
        title="Bancontact"
      >
        <svg viewBox="0 0 16 12" className="w-3.5 h-2.5 shrink-0" aria-hidden="true">
          <rect x="0.5" y="1" width="9" height="4.5" rx="2.25" fill="#005498" />
          <rect x="6.5" y="6.5" width="9" height="4.5" rx="2.25" fill="#FFD800" />
        </svg>
        <span>Bancontact</span>
      </span>

      {/* VISA (from vladtren) */}
      <span
        className={`inline-flex items-center justify-center h-[22px] w-[36px] rounded-[4px] ${lightCardClass}`}
        title="Visa"
      >
        <svg viewBox="0 0 38 12" className="w-6 h-2.5" aria-hidden="true">
          <text
            x="19"
            y="10"
            textAnchor="middle"
            fill="#1434CB"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="11"
            fontWeight="900"
            fontStyle="italic"
            letterSpacing="-0.5"
          >
            VISA
          </text>
        </svg>
      </span>

      {/* Mastercard (from vladtren) */}
      <span
        className={`inline-flex items-center justify-center h-[22px] w-[36px] rounded-[4px] ${lightCardClass}`}
        title="Mastercard"
      >
        <svg viewBox="0 0 28 18" className="w-6 h-3.5" aria-hidden="true">
          <circle cx="10.5" cy="9" r="6.5" fill="#EB001B" />
          <circle cx="17.5" cy="9" r="6.5" fill="#F79E1B" fillOpacity="0.9" />
        </svg>
      </span>

      {/* Apple Pay (from vladtren) */}
      <span
        className={`inline-flex items-center justify-center h-[22px] px-2 rounded-[4px] ${appleCardClass} text-[9px] font-bold tracking-tight leading-none gap-0.5`}
        title="Apple Pay"
      >
        <svg viewBox="0 0 14 17" className="w-2.5 h-2.5 fill-current -mt-0.5" aria-hidden="true">
          <path d="M11.6 9c0-1.9 1.5-2.8 1.6-2.9-.9-1.3-2.2-1.5-2.7-1.5-1.1-.1-2.2.7-2.8.7s-1.5-.7-2.4-.6C4.1 4.7 3 5.4 2.4 6.5c-1.2 2.1-.3 5.3.9 7 .6.8 1.3 1.8 2.2 1.7.9 0 1.2-.6 2.3-.6s1.4.6 2.3.6c1 0 1.6-.8 2.2-1.7.7-1 1-2 1-2-.1 0-1.7-.7-1.7-2.5zM9.8 3.3c.5-.6.8-1.4.7-2.3-.7 0-1.6.5-2.1 1.1-.4.5-.8 1.4-.7 2.2.8.1 1.6-.4 2.1-1z" />
        </svg>
        <span>Pay</span>
      </span>

      {/* Google Pay (from vladtren) */}
      <span
        className={`inline-flex items-center justify-center h-[22px] px-2 rounded-[4px] ${lightCardClass} text-[#111111] text-[9px] font-bold tracking-tight leading-none gap-0.5`}
        title="Google Pay"
      >
        <svg viewBox="0 0 16 16" className="w-2.5 h-2.5" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M15.6 8.2c0-.6 0-1.1-.1-1.6H8v3h4.3c-.2 1-.7 1.8-1.6 2.4v2h2.6c1.5-1.4 2.3-3.4 2.3-5.8z"
          />
          <path
            fill="#34A853"
            d="M8 16c2.1 0 3.9-.7 5.2-1.9l-2.6-2c-.7.5-1.6.8-2.6.8-2 0-3.7-1.4-4.3-3.2H1v2.1C2.3 14.3 5 16 8 16z"
          />
          <path
            fill="#FBBC05"
            d="M3.7 9.7c-.2-.5-.2-1.1-.2-1.7s.1-1.2.2-1.7V4.2H1C.4 5.3 0 6.6 0 8s.4 2.7 1 3.8l2.7-2.1z"
          />
          <path
            fill="#EA4335"
            d="M8 3.1c1.2 0 2.2.4 3 1.2l2.3-2.3C11.9.7 10.1 0 8 0 5 0 2.3 1.7 1 4.2l2.7 2.1C4.3 4.5 6 3.1 8 3.1z"
          />
        </svg>
        <span>Pay</span>
      </span>

      {/* iDEAL */}
      <span
        className={`inline-flex items-center justify-center h-[22px] px-1.5 rounded-[4px] ${lightCardClass}`}
        title="iDEAL"
      >
        <svg viewBox="0 0 38 12" className="w-6 h-2.5" aria-hidden="true">
          <text
            x="19"
            y="10"
            textAnchor="middle"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="10"
            fontWeight="900"
            letterSpacing="-0.3"
          >
            <tspan fill="#111111">i</tspan>
            <tspan fill="#CC0066">DEAL</tspan>
          </text>
        </svg>
      </span>
    </div>
  );
}
