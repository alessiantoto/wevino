"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Tag,
  Ticket,
  X,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { validateCoupon } from "@/app/actions/coupons";
import {
  computeCouponEffect,
  getExclVatPrice,
  getProductPrice,
} from "@/utils/pricing";
import { formatRawPrice } from "@/utils/currency";

type PromoLang = "fr" | "nl" | "en" | "de";

const PROMO_COPY: Record<
  PromoLang,
  {
    label: string;
    freeShippingBadge: string;
    minMissing: (amount: string) => string;
    appliedLabel: string;
    removeAria: string;
    emptyError: string;
  }
> = {
  fr: {
    label: "Code privilège / promo",
    freeShippingBadge: "Livraison DPD offerte",
    minMissing: (amount) =>
      `Ajoutez encore ${amount} pour activer ce code promo.`,
    appliedLabel: "Code appliqué",
    removeAria: "Retirer le code promo",
    emptyError: "Veuillez saisir un code promo.",
  },
  nl: {
    label: "Kortingscode",
    freeShippingBadge: "Gratis DPD-verzending",
    minMissing: (amount) =>
      `Voeg nog ${amount} toe om deze kortingscode te activeren.`,
    appliedLabel: "Code toegepast",
    removeAria: "Kortingscode verwijderen",
    emptyError: "Voer een kortingscode in.",
  },
  en: {
    label: "Promo / privilege code",
    freeShippingBadge: "Free DPD shipping",
    minMissing: (amount) =>
      `Add ${amount} more to unlock this promo code.`,
    appliedLabel: "Code applied",
    removeAria: "Remove discount code",
    emptyError: "Please enter a discount code.",
  },
  de: {
    label: "Gutscheincode",
    freeShippingBadge: "Kostenloser DPD-Versand",
    minMissing: (amount) =>
      `Fügen Sie noch ${amount} hinzu, um diesen Code einzulösen.`,
    appliedLabel: "Code angewendet",
    removeAria: "Gutscheincode entfernen",
    emptyError: "Bitte geben Sie einen Gutscheincode ein.",
  },
};

export interface CouponInputProps {
  variant?: "default" | "compact";
  className?: string;
}

export function CouponInput({
  variant = "default",
  className = "",
}: CouponInputProps) {
  const t = useTranslations("Checkout");
  const rawLocale = useLocale();
  const activeLang: PromoLang =
    rawLocale === "nl" || rawLocale === "en" || rawLocale === "de"
      ? rawLocale
      : "fr";
  const copy = PROMO_COPY[activeLang];

  const { items, appliedCoupon, setCoupon } = useCartStore();
  const { vatMode, businessConfig } = useWeVinoStore();
  const vatRatePercent = businessConfig.vatRatePercent || 21;
  const vatDivisor = 1 + vatRatePercent / 100;

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const autoAppliedRef = useRef(false);

  const subtotalInclEur =
    items.reduce(
      (sum, item) =>
        sum +
        Math.round(getProductPrice(item.price, "EUR") * item.quantity * 100),
      0
    ) / 100;

  const subtotalExclEur =
    items.reduce(
      (sum, item) =>
        sum +
        Math.round(
          getExclVatPrice(
            getProductPrice(item.price, "EUR"),
            item.metadata?.price_excl_vat
          ) *
            item.quantity *
            100
        ),
      0
    ) / 100;

  const effect = computeCouponEffect({
    coupon: appliedCoupon,
    subtotalInclEur,
    vatRatePercent,
  });

  const applyCodeValue = useCallback(
    async (rawCode: string, silentOnError = false) => {
      const clean = rawCode.trim().toUpperCase();
      if (!clean) {
        if (!silentOnError) setError(copy.emptyError);
        return;
      }

      setLoading(true);
      setError("");
      try {
        const result = await validateCoupon(clean, subtotalInclEur, activeLang);
        if (result.isValid && result.coupon) {
          setCoupon(result.coupon);
          setCode("");
        } else if (!silentOnError) {
          setError(result.message || t("invalid_coupon"));
        }
      } catch {
        if (!silentOnError) {
          setError(t("invalid_coupon"));
        }
      } finally {
        setLoading(false);
      }
    },
    [activeLang, copy.emptyError, setCoupon, subtotalInclEur, t]
  );

  // Support deep links like /cart?coupon=WELCOME10 or /checkout?coupon=WELCOME10
  useEffect(() => {
    if (autoAppliedRef.current || appliedCoupon || typeof window === "undefined") {
      return;
    }
    const urlParams = new URLSearchParams(window.location.search);
    const urlCoupon = urlParams.get("coupon")?.trim();
    if (urlCoupon && subtotalInclEur > 0) {
      autoAppliedRef.current = true;
      void applyCodeValue(urlCoupon, true);
    }
  }, [appliedCoupon, applyCodeValue, subtotalInclEur]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    await applyCodeValue(code, false);
  };

  const handleRemove = () => {
    setCoupon(null);
    setError("");
  };

  const discountDisplayEur =
    vatMode === "excl" ? effect.discountExclEur : effect.discountInclEur;
  const missingDisplayEur =
    vatMode === "excl"
      ? Number((effect.minPurchaseMissingEur / vatDivisor).toFixed(2))
      : effect.minPurchaseMissingEur;

  const benefitTag = (() => {
    if (!appliedCoupon) return "";
    if (appliedCoupon.type === "free_shipping") {
      return copy.freeShippingBadge;
    }
    if (appliedCoupon.type === "percentage") {
      return `-${appliedCoupon.value}%`;
    }
    return `-${formatRawPrice(discountDisplayEur > 0 ? discountDisplayEur : appliedCoupon.value)}`;
  })();

  const isCompact = variant === "compact";

  return (
    <div className={`space-y-2 ${className}`}>
      {!appliedCoupon ? (
        <div
          className={`rounded-xl border border-[#5E1724]/15 bg-[#FAF6F0]/80 ${
            isCompact ? "p-2.5" : "p-3"
          }`}
        >
          {!isCompact && (
            <label
              htmlFor="wevino-coupon-input"
              className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5E1724] mb-2"
            >
              <Tag className="w-3.5 h-3.5 text-[#C8A253]" />
              <span>{copy.label}</span>
            </label>
          )}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              {isCompact && (
                <Tag className="w-3.5 h-3.5 text-[#5E1724]/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              )}
              <input
                id={isCompact ? undefined : "wevino-coupon-input"}
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  if (error) setError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleSubmit();
                  }
                }}
                maxLength={64}
                autoComplete="off"
                spellCheck={false}
                placeholder={t("discount_placeholder")}
                aria-label={t("discount_placeholder")}
                className={`w-full rounded-lg border border-[#5E1724]/18 bg-white text-[#190D10] font-mono text-xs sm:text-sm font-bold uppercase tracking-wider placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724] focus:ring-2 focus:ring-[#5E1724]/12 transition-colors ${
                  isCompact ? "h-10 pl-8 pr-3" : "h-10 px-3"
                }`}
              />
            </div>
            <button
              type="submit"
              disabled={loading || !code.trim() || subtotalExclEur <= 0}
              className="h-10 px-4 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] disabled:opacity-45 disabled:pointer-events-none text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <span>{t("apply")}</span>
              )}
            </button>
          </form>
        </div>
      ) : effect.eligible ? (
        <div
          className={`flex items-center justify-between gap-2.5 rounded-xl border border-[#176B4A]/25 bg-[#176B4A]/8 ${
            isCompact ? "px-3 py-2" : "px-3.5 py-2.5"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#176B4A] text-white flex items-center justify-center shrink-0">
              <Ticket className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mono text-xs font-black tracking-wider text-[#190D10]">
                  {appliedCoupon.code}
                </span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#176B4A]/15 text-[#176B4A] text-[11px] font-bold">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  <span>{benefitTag}</span>
                </span>
              </div>
              <p className="text-[11px] font-medium text-[#176B4A] truncate">
                {appliedCoupon.description || copy.appliedLabel}
                {discountDisplayEur > 0 ? ` · -${formatRawPrice(discountDisplayEur)}` : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            aria-label={copy.removeAria}
            title={copy.removeAria}
            className="w-7 h-7 rounded-md flex items-center justify-center text-[#5B4D50] hover:text-[#5E1724] hover:bg-white/70 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div
          className={`flex items-center justify-between gap-2.5 rounded-xl border border-[#C8A253]/45 bg-[#FDF6EC] ${
            isCompact ? "px-3 py-2" : "px-3.5 py-2.5"
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-[#9A6B16] shrink-0" />
            <div className="min-w-0">
              <p className="font-mono text-xs font-black tracking-wider text-[#190D10]">
                {appliedCoupon.code}
              </p>
              <p className="text-[11px] font-medium text-[#7A5410] leading-snug">
                {copy.minMissing(formatRawPrice(missingDisplayEur))}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            aria-label={copy.removeAria}
            className="w-7 h-7 rounded-md flex items-center justify-center text-[#7A5410] hover:text-[#5E1724] hover:bg-white/70 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {error && !appliedCoupon && (
        <p
          role="alert"
          className="flex items-center gap-1.5 px-1 text-xs font-semibold text-[#A32132]"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
