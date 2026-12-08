"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { useCartStore } from "@/store/useCartStore";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";
import {
  COUNTRY_OPTIONS,
  getCountryOption,
  isValidCountryCode,
  calculateDpdShipping,
  calculateParcelSummary,
  DPD_MAX_KG,
  type CountryCode,
  type ReceiveMethod,
  type ShippingZone,
} from "@/utils/shipping";
import { formatRawPrice } from "@/utils/currency";
import { computeCouponEffect, getProductPrice, getExclVatPrice } from "@/utils/pricing";
import { CouponInput } from "@/components/cart/CouponInput";
import {
  WeVinoStripePaymentBox,
  type WeVinoStripeBoxHandle,
} from "@/components/checkout/WeVinoStripePaymentBox";
import { WeVinoPaymentBadges } from "@/components/ui/WeVinoPaymentBadges";
import { Link } from "@/i18n/routing";
import { WineBottleVisual } from "@/components/product/WineBottleVisual";
import type { WineColor } from "@/lib/data/wines";
import { isRealWineImage } from "@/lib/data/wine-media";
import {
  trackCheckoutSession,
  restoreAbandonedCartSession,
  clearActiveCheckoutSession,
} from "@/app/actions/checkout-tracking";
import {
  Wine,
  Mail,
  Truck,
  MapPin,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Package,
  ChevronDown,
  Check,
  Building2,
  Landmark,
  Wallet,
  ShoppingBag,
  Printer,
  ShieldCheck,
  CreditCard,
  QrCode,
  Copy,
  Download,
  Gift,
  PackageCheck,
} from "lucide-react";

type CheckoutLang = "fr" | "nl" | "en" | "de";
type PaymentMethod = "sepa" | "pickup_pay" | "online";
type CheckoutStep = 1 | 2 | 3;

const ORDER_HISTORY_STORAGE_KEY = "wevino-order-history";
const ORDER_HISTORY_MAX_ITEMS = 15;

interface LocalOrderHistoryEntry {
  orderRef: string;
  dateIso: string;
  totalFormatted: string;
  vatMode: "incl" | "excl";
  receiveMethod: ReceiveMethod;
  paymentMethod: PaymentMethod;
  items: { name: string; quantity: number; lineTotal: string }[];
  isGift: boolean;
  requestOwc?: boolean;
  country?: CountryCode;
  couponCode?: string | null;
  couponFreeShipping?: boolean;
  subtotalIncl?: number;
  subtotalExcl?: number;
  discountIncl?: number;
  discountExcl?: number;
  shippingIncl?: number;
  shippingExcl?: number;
  totalExcl?: number;
  vatAmount?: number;
  totalIncl?: number;
}

function saveOrderToLocalHistory(entry: LocalOrderHistoryEntry): void {
  try {
    if (typeof window === "undefined" || !entry.orderRef) return;
    const raw = window.localStorage.getItem(ORDER_HISTORY_STORAGE_KEY);
    const existing: LocalOrderHistoryEntry[] = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(existing) ? existing : [];
    const deduped = [entry, ...list.filter((item) => item?.orderRef !== entry.orderRef)].slice(
      0,
      ORDER_HISTORY_MAX_ITEMS
    );
    window.localStorage.setItem(ORDER_HISTORY_STORAGE_KEY, JSON.stringify(deduped));
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

function getLocalizedItemName(
  name: string | Record<string, string | undefined>,
  lang: CheckoutLang
): string {
  if (typeof name === "string") return name;
  return name[lang] || name.fr || name.ro || name.en || "";
}

function downloadBase64Pdf(base64: string, filename: string): void {
  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    // Fallback ignored
  }
}

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

interface SubmittedOrderItem {
  id?: string;
  slug?: string;
  name: string;
  quantity: number;
  unitIncl: number;
  unitExcl: number;
  lineIncl: number;
  lineExcl: number;
}

interface SubmittedOrderSnapshot {
  orderRef: string;
  createdAt: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyName: string;
  vatNumber: string;
  receiveMethod: ReceiveMethod;
  country: CountryCode;
  countryLabel: string;
  street: string;
  postalCode: string;
  city: string;
  parcelCount: number;
  totalKg: number;
  paymentMethod: PaymentMethod;
  notes: string;
  isGift: boolean;
  giftMessage: string;
  requestOwc: boolean;
  vatMode: "incl" | "excl";
  items: SubmittedOrderItem[];
  subtotalIncl: number;
  subtotalExcl: number;
  discountIncl: number;
  discountExcl: number;
  couponCode?: string | null;
  couponFreeShipping?: boolean;
  shippingIncl: number;
  shippingExcl: number;
  vatAmount: number;
  totalIncl: number;
  totalExcl: number;
  sepaQrDataUrl?: string | null;
  sepaIban?: string | null;
  sepaBic?: string | null;
  sepaBeneficiary?: string | null;
  pdfBase64?: string | null;
}

const SHIPPING_ZONE_ORDER: ShippingZone[] = [
  "core",
  "west_north_central",
  "central",
  "iberian_adriatic",
  "southeast_baltic",
];

const SHIPPING_ZONE_LABELS: Record<ShippingZone, Record<CheckoutLang, string>> = {
  core: {
    fr: "Belgique & Pays voisins",
    nl: "België & Buurlanden",
    en: "Belgium & Neighbours",
    de: "Belgien & Nachbarländer",
  },
  west_north_central: {
    fr: "UE Ouest & Nord-Centre",
    nl: "West- & Noord-Centraal-EU",
    en: "West & North-Central EU",
    de: "West- & Nordmitteleuropa",
  },
  central: {
    fr: "Europe Centrale",
    nl: "Centraal-Europa",
    en: "Central Europe",
    de: "Mitteleuropa",
  },
  iberian_adriatic: {
    fr: "Péninsule Ibérique & Adriatique",
    nl: "Iberië & Adriatische regio",
    en: "Iberia & Adriatic",
    de: "Iberien & Adria",
  },
  southeast_baltic: {
    fr: "Sud-Est, Pays Baltes & Grèce",
    nl: "Zuidoost-, Baltische EU & Griekenland",
    en: "South-East, Baltics & Greece",
    de: "Südost-, Baltische EU & Griechenland",
  },
};

const INLINE_SVG_FLAGS = new Set<CountryCode>(["BE", "NL", "LU", "DE", "FR"]);

function CountryFlag({ code }: { code: CountryCode }) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [code]);

  return (
    <span className="inline-flex w-6 h-4 rounded-[3px] overflow-hidden ring-1 ring-black/10 shrink-0 bg-[#EFE6D8] items-center justify-center">
      {code === "BE" && (
        <svg viewBox="0 0 3 2" className="w-full h-full">
          <rect width="1" height="2" x="0" fill="#1A1919" />
          <rect width="1" height="2" x="1" fill="#FAE042" />
          <rect width="1" height="2" x="2" fill="#ED2939" />
        </svg>
      )}
      {code === "NL" && (
        <svg viewBox="0 0 3 2" className="w-full h-full">
          <rect width="3" height="0.67" y="0" fill="#AE1C28" />
          <rect width="3" height="0.67" y="0.67" fill="#FFFFFF" />
          <rect width="3" height="0.67" y="1.33" fill="#21468B" />
        </svg>
      )}
      {code === "LU" && (
        <svg viewBox="0 0 3 2" className="w-full h-full">
          <rect width="3" height="0.67" y="0" fill="#ED2939" />
          <rect width="3" height="0.67" y="0.67" fill="#FFFFFF" />
          <rect width="3" height="0.67" y="1.33" fill="#00A1DE" />
        </svg>
      )}
      {code === "DE" && (
        <svg viewBox="0 0 3 2" className="w-full h-full">
          <rect width="3" height="0.67" y="0" fill="#1A1919" />
          <rect width="3" height="0.67" y="0.67" fill="#DD0000" />
          <rect width="3" height="0.67" y="1.33" fill="#FFCE00" />
        </svg>
      )}
      {code === "FR" && (
        <svg viewBox="0 0 3 2" className="w-full h-full">
          <rect width="1" height="2" x="0" fill="#002395" />
          <rect width="1" height="2" x="1" fill="#FFFFFF" />
          <rect width="1" height="2" x="2" fill="#ED2939" />
        </svg>
      )}
      {!INLINE_SVG_FLAGS.has(code) && !imgFailed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
          alt={code}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      )}
      {!INLINE_SVG_FLAGS.has(code) && imgFailed && (
        <span className="text-[9px] font-mono font-bold text-[#5E1724] leading-none">
          {code}
        </span>
      )}
    </span>
  );
}

function WeVinoCheckbox({
  checked,
  onChange,
  required,
  hasError = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  required?: boolean;
  hasError?: boolean;
}) {
  return (
    <span className="relative inline-flex items-center justify-center mt-0.5 shrink-0">
      <input
        type="checkbox"
        checked={checked}
        aria-required={required}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
      />
      <span
        aria-hidden="true"
        className={`w-5 h-5 rounded-md border-[1.5px] flex items-center justify-center transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-[#5E1724]/30 ${
          checked
            ? "bg-[#5E1724] border-[#5E1724] text-white shadow-xs"
            : hasError
            ? "bg-white border-red-400"
            : "bg-white border-[#5E1724]/30 group-hover:border-[#5E1724]/60"
        }`}
      >
        {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
      </span>
    </span>
  );
}

function NonCoreEuNotice({
  lang,
  thresholdFormatted,
  compact = false,
}: {
  lang: CheckoutLang;
  thresholdFormatted: string;
  compact?: boolean;
}) {
  const textClass = compact
    ? "text-[11px] text-[#5B4D50] leading-relaxed"
    : "text-xs text-[#5B4D50] bg-[#FAF6F0] border border-[#5E1724]/12 rounded-lg px-3 py-2 leading-relaxed";

  return (
    <p className={textClass}>
      {lang === "nl" ? (
        <>
          DPD-levering op het Europese vasteland (≤ 20 kg, excl. eilanden &amp; Ierland). Gratis vanaf{" "}
          {thresholdFormatted} enkel in België ·{" "}
          <Link href="/contact?subject=shipping_quote" className="font-semibold text-[#5E1724] underline">
            Andere landen of &gt; 20 kg op aanvraag
          </Link>
          .
        </>
      ) : lang === "en" ? (
        <>
          Continental mainland EU DPD delivery (≤ 20 kg, excl. islands &amp; Ireland). Free from{" "}
          {thresholdFormatted} in Belgium only ·{" "}
          <Link href="/contact?subject=shipping_quote" className="font-semibold text-[#5E1724] underline">
            Other countries or &gt; 20 kg on request
          </Link>
          .
        </>
      ) : lang === "de" ? (
        <>
          DPD-Festlandlieferung in der EU (≤ 20 kg, ohne Inseln &amp; Irland). Gratis ab{" "}
          {thresholdFormatted} nur in Belgien ·{" "}
          <Link href="/contact?subject=shipping_quote" className="font-semibold text-[#5E1724] underline">
            Andere Länder oder &gt; 20 kg auf Anfrage
          </Link>
          .
        </>
      ) : (
        <>
          Livraison DPD UE continentale (≤ 20 kg, hors îles &amp; Irlande). Gratuit dès{" "}
          {thresholdFormatted} en Belgique uniquement ·{" "}
          <Link href="/contact?subject=shipping_quote" className="font-semibold text-[#5E1724] underline">
            Autres pays ou &gt; 20 kg sur demande
          </Link>
          .
        </>
      )}
    </p>
  );
}

export default function CheckoutPage() {
  const { items, appliedCoupon, setCoupon, setCartItems, clearCart } = useCartStore();
  const lang = useLocale() as WeVinoLang;
  const {
    vatMode,
    setVatMode,
    receiveMethod,
    setReceiveMethod,
    shippingCountry,
    setShippingCountry,
    shippingConfig,
    businessConfig,
  } = useWeVinoStore();
  const activeLang: CheckoutLang =
    (lang as string) === "de"
      ? "de"
      : lang === "nl" || lang === "en"
        ? lang
        : "fr";

  const [step, setStep] = useState<CheckoutStep>(1);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [showB2B, setShowB2B] = useState(vatMode === "excl");
  const [companyName, setCompanyName] = useState("");
  const [vatNumber, setVatNumber] = useState("");

  const country = shippingCountry;
  const setCountry = setShippingCountry;
  const [countryOpen, setCountryOpen] = useState(false);
  const countryRef = useRef<HTMLDivElement | null>(null);

  const [street, setStreet] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");

  const [isGift, setIsGift] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");
  const [requestOwc, setRequestOwc] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("sepa");
  const [stripeAvailable, setStripeAvailable] = useState(false);
  const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(null);
  const [stripePiId, setStripePiId] = useState<string | null>(null);
  const [stripeInitLoading, setStripeInitLoading] = useState(false);
  const [stripeInitError, setStripeInitError] = useState("");
  const stripeBoxRef = useRef<WeVinoStripeBoxHandle | null>(null);
  const stripePiIdRef = useRef<string | null>(null);
  const userPickedPaymentRef = useRef(false);
  const [notes, setNotes] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<SubmittedOrderSnapshot | null>(
    null
  );
  const [submitted, setSubmitted] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopyValue = (key: string, val: string) => {
    if (!val) return;
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  useEffect(() => {
    let active = true;
    const hasPublishableKey = Boolean(
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim()
    );
    if (!hasPublishableKey) {
      return () => {
        active = false;
      };
    }
    fetch("/api/wevino-stripe")
      .then((res) => (res.ok ? res.json() : { available: false }))
      .then((data) => {
        if (active && data?.available === true) {
          setStripeAvailable(true);
          if (!userPickedPaymentRef.current) {
            setPaymentMethod("online");
          }
        }
      })
      .catch(() => {
        // Keep false if Stripe availability check fails
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (vatMode === "excl") {
      setShowB2B(true);
    }
  }, [vatMode]);

  useEffect(() => {
    if (!isValidCountryCode(country)) {
      setCountry("BE");
    }
  }, [country, setCountry]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get("receive") === "pickup") {
      setReceiveMethod("pickup");
    }
  }, [setReceiveMethod]);

  useEffect(() => {
    if (receiveMethod === "delivery" && paymentMethod === "pickup_pay") {
      setPaymentMethod("sepa");
    }
  }, [receiveMethod, paymentMethod]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (countryRef.current && !countryRef.current.contains(e.target as Node)) {
        setCountryOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const selectedCountry = getCountryOption(
    country,
    shippingConfig.shippingRatesEur
  );

  const lastTrackedSigRef = useRef<string>("");
  const [restoredSessionId, setRestoredSessionId] = useState<string | null>(null);

  // Restore abandoned cart & customer details when arriving from a recovery email link (?session=...&t=...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session");
    const token = params.get("t");
    if (!sessionId || !token) return;

    let active = true;
    restoreAbandonedCartSession(sessionId, token)
      .then((res) => {
        if (!active || !res.success) return;
        setRestoredSessionId(sessionId);
        const c = res.customer;
        if (c) {
          if (c.firstName) setFirstName((prev) => prev || c.firstName);
          if (c.lastName) setLastName((prev) => prev || c.lastName);
          if (c.email) setEmail((prev) => prev || c.email);
          if (c.phone) setPhone((prev) => prev || c.phone);
          if (c.line1) setStreet((prev) => prev || c.line1);
          if (c.postalCode) setPostalCode((prev) => prev || c.postalCode);
          if (c.city) setCity((prev) => prev || c.city);
          if (c.country && isValidCountryCode(c.country)) {
            setCountry(c.country.trim().toUpperCase() as CountryCode);
          }
          if (c.shippingType === "pickup") {
            setReceiveMethod("pickup");
          } else if (c.shippingType === "hd") {
            setReceiveMethod("delivery");
          }
        }
        if (
          Array.isArray(res.items) &&
          res.items.length > 0 &&
          useCartStore.getState().items.length === 0
        ) {
          setCartItems(res.items as any);
        }
      })
      .catch(() => { });

    return () => {
      active = false;
    };
  }, [setCartItems, setCountry, setReceiveMethod]);

  const {
    totalBottles,
    totalWeightKg: totalKg,
    parcelCount,
    parcelFillPct,
    extraBottlesFit,
  } = calculateParcelSummary(items);

  useEffect(() => {
    if (totalBottles < 6 && requestOwc) {
      setRequestOwc(false);
    }
  }, [totalBottles, requestOwc]);

  const vatRatePercent = businessConfig.vatRatePercent || 21;
  const vatDivisor = 1 + vatRatePercent / 100;

  const subtotalIncl =
    items.reduce(
      (sum, item) =>
        sum +
        Math.round(getProductPrice(item.price, "EUR") * item.quantity * 100),
      0
    ) / 100;
  const subtotalExcl = Number((subtotalIncl / vatDivisor).toFixed(2));

  const couponEffect = computeCouponEffect({
    coupon: appliedCoupon,
    subtotalInclEur: subtotalIncl,
    vatRatePercent,
  });
  const discountIncl = couponEffect.discountInclEur;
  const discountExcl = couponEffect.discountExclEur;
  const displayDiscount = vatMode === "excl" ? discountExcl : discountIncl;
  const netSubtotalIncl = Math.max(0, Number((subtotalIncl - discountIncl).toFixed(2)));
  const activeCouponCode =
    appliedCoupon && couponEffect.eligible ? appliedCoupon.code : null;

  const dpdShipping = calculateDpdShipping({
    subtotalInclEur: netSubtotalIncl,
    receiveMethod,
    country,
    parcelCount,
    freeShippingEnabled: shippingConfig.freeShippingEnabled,
    freeShippingThresholdEur: shippingConfig.freeShippingThresholdEur,
    shippingRatesEur: shippingConfig.shippingRatesEur,
  });
  const parcelRateInclEur = dpdShipping.parcelRateInclEur;
  const shippingIncl =
    couponEffect.freeShipping && receiveMethod === "delivery"
      ? 0
      : dpdShipping.shippingInclEur;
  const qualifiesFreeShipping =
    couponEffect.freeShipping || dpdShipping.qualifiesFreeShipping;
  const amountToFreeEur = couponEffect.freeShipping ? 0 : dpdShipping.amountToFreeEur;

  const shippingExcl = Number((shippingIncl / vatDivisor).toFixed(2));
  const totalIncl = Math.max(0, Number((subtotalIncl - discountIncl + shippingIncl).toFixed(2)));
  const totalExcl = Number((totalIncl / vatDivisor).toFixed(2));
  const vatAmount = Number((totalIncl - totalExcl).toFixed(2));

  // Clear active abandoned-cart session if shopper intentionally empties their cart
  useEffect(() => {
    if (submitted || items.length > 0 || !isValidEmail(email)) return;
    const cleanEmail = email.trim().toLowerCase();
    const timer = window.setTimeout(() => {
      clearActiveCheckoutSession(cleanEmail).catch(() => {});
    }, 800);
    return () => window.clearTimeout(timer);
  }, [submitted, items.length, email]);

  // Track live checkout session in Supabase for abandoned-cart recovery (24h / 72h emails)
  useEffect(() => {
    if (submitted || !isValidEmail(email) || items.length === 0) return;

    const cleanEmail = email.trim().toLowerCase();
    const serializedItems = items.map((it) => ({
      id: it.id,
      slug: it.slug,
      name: it.name,
      image: it.image,
      price: it.price,
      price_numeric: getProductPrice(it.price, "EUR"),
      quantity: it.quantity,
      weight: it.weight,
      stock_quantity: it.stock_quantity,
      metadata: it.metadata,
    }));

    const sig = JSON.stringify({
      email: cleanEmail,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      street: street.trim(),
      postalCode: postalCode.trim(),
      city: city.trim(),
      country,
      receiveMethod,
      totalIncl,
      step,
      items: serializedItems.map((x) => `${x.id}:${x.quantity}`),
    });

    if (lastTrackedSigRef.current === sig) return;

    const timer = window.setTimeout(() => {
      lastTrackedSigRef.current = sig;
      trackCheckoutSession({
        email: cleanEmail,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        phone: phone.trim() || undefined,
        line1: street.trim() || undefined,
        postalCode: postalCode.trim() || undefined,
        city: city.trim() || undefined,
        country,
        shippingType: receiveMethod === "pickup" ? "pickup" : "hd",
        items: serializedItems,
        totalAmount: totalIncl,
        currency: "EUR",
        locale: activeLang,
      }).catch(() => { });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [
    submitted,
    email,
    firstName,
    lastName,
    phone,
    street,
    postalCode,
    city,
    country,
    receiveMethod,
    totalIncl,
    step,
    items,
    activeLang,
  ]);

  useEffect(() => {
    if ((!stripeAvailable || totalIncl <= 0) && paymentMethod === "online") {
      setPaymentMethod(receiveMethod === "pickup" ? "pickup_pay" : "sepa");
    }
  }, [stripeAvailable, paymentMethod, receiveMethod, totalIncl]);

  const isOver20KgDelivery = receiveMethod === "delivery" && totalKg > DPD_MAX_KG;
  const over20KgContactHref = `/contact?subject=shipping_quote&country=${encodeURIComponent(
    selectedCountry.label[activeLang]
  )}&kg=${totalKg.toFixed(1)}&bottles=${totalBottles}`;
  const over20KgAlertMsg =
    activeLang === "nl"
      ? `Uw mandje weegt ${totalKg.toFixed(1)} kg (boven de DPD-limiet van 20 kg). Vraag een verzendofferte aan via ons contactformulier of kies gratis afhaling in Liedekerke.`
      : activeLang === "en"
      ? `Your order weighs ${totalKg.toFixed(1)} kg (above the 20 kg DPD limit). Request a quote via our contact form or choose free pickup in Liedekerke.`
      : activeLang === "de"
      ? `Ihre Bestellung wiegt ${totalKg.toFixed(1)} kg (über dem 20-kg-DPD-Limit). Bitte nutzen Sie unser Kontaktformular für ein Angebot oder wählen Sie die kostenlose Abholung in Liedekerke.`
      : `Votre commande pèse ${totalKg.toFixed(1)} kg (au-delà de la limite DPD de 20 kg). Demandez un devis via notre formulaire de contact ou choisissez le retrait gratuit à Liedekerke.`;

  const stripeItemsSig = items.map((it) => `${it.id}:${it.quantity}`).join(",");
  useEffect(() => {
    if (
      submitted ||
      step !== 3 ||
      !stripeAvailable ||
      paymentMethod !== "online" ||
      items.length === 0 ||
      isOver20KgDelivery ||
      totalIncl < 0.5
    ) {
      return;
    }

    let cancelled = false;
    const delayMs = stripePiIdRef.current ? 180 : 0;
    const timer = window.setTimeout(async () => {
      setStripeInitLoading((prev) => (stripePiIdRef.current ? prev : true));
      setStripeInitError("");
      try {
        const orderItems = items.map((item) => ({
          id: item.id,
          slug: item.slug,
          name: getLocalizedItemName(
            item.name as string | Record<string, string | undefined>,
            activeLang
          ),
          quantity: item.quantity,
        }));
        const res = await fetch("/api/wevino-stripe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "init",
            paymentIntentId: stripePiIdRef.current,
            lang: activeLang,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            companyName: companyName.trim(),
            vatNumber: vatNumber.trim().replace(/\s+/g, " ").toUpperCase(),
            receiveMethod,
            country,
            street: street.trim(),
            postalCode: postalCode.trim(),
            city: city.trim(),
            vatMode,
            isGift,
            giftMessage: isGift ? giftMessage.trim() : "",
            requestOwc: totalBottles >= 6 && requestOwc,
            notes: notes.trim(),
            couponCode: activeCouponCode || undefined,
            restoredSessionId: restoredSessionId || undefined,
            items: orderItems,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok || !data?.clientSecret || !data?.paymentIntentId) {
          setStripeInitError(data?.error || "Payment initialization failed.");
          return;
        }
        const prevId = stripePiIdRef.current;
        stripePiIdRef.current = data.paymentIntentId;
        setStripePiId(data.paymentIntentId);
        setStripeClientSecret(data.clientSecret);
        if (prevId && prevId === data.paymentIntentId) {
          stripeBoxRef.current?.fetchUpdates().catch(() => {});
        }
      } catch {
        if (!cancelled) {
          setStripeInitError("Unable to initialize online payment.");
        }
      } finally {
        if (!cancelled) {
          setStripeInitLoading(false);
        }
      }
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    submitted,
    step,
    stripeAvailable,
    paymentMethod,
    stripeItemsSig,
    totalIncl,
    receiveMethod,
    country,
    vatMode,
    activeCouponCode,
    activeLang,
    restoredSessionId,
    totalBottles,
    items,
    firstName,
    lastName,
    email,
    phone,
    companyName,
    vatNumber,
    street,
    postalCode,
    city,
    isGift,
    giftMessage,
    requestOwc,
    notes,
  ]);

  const displaySubtotal = vatMode === "incl" ? subtotalIncl : subtotalExcl;
  const displayShipping = vatMode === "incl" ? shippingIncl : shippingExcl;
  const displayParcelRate =
    vatMode === "incl"
      ? parcelRateInclEur
      : Number((parcelRateInclEur / vatDivisor).toFixed(2));
  const displayLiveTotal = vatMode === "incl" ? totalIncl : totalExcl;
  const freeShippingThresholdEur = shippingConfig.freeShippingThresholdEur;
  const freeShippingActive =
    shippingConfig.freeShippingEnabled && freeShippingThresholdEur > 0;

  const dpdPreview = calculateDpdShipping({
    subtotalInclEur: netSubtotalIncl,
    receiveMethod: "delivery",
    country,
    parcelCount,
    freeShippingEnabled: shippingConfig.freeShippingEnabled,
    freeShippingThresholdEur: shippingConfig.freeShippingThresholdEur,
    shippingRatesEur: shippingConfig.shippingRatesEur,
  });
  const dpdPreviewDisplayShipping = couponEffect.freeShipping
    ? 0
    : vatMode === "incl"
      ? dpdPreview.shippingInclEur
      : Number((dpdPreview.shippingInclEur / vatDivisor).toFixed(2));

  const t = {
    fr: {
      backShop: "Retour au catalogue",
      pageTitle: "Finaliser la commande",
      steps: ["Coordonnées", "Livraison", "Paiement"],
      step1Title: "1. Vos coordonnées & adresse",
      step2Title: "2. Livraison ou retrait",
      step3Title: "3. Récapitulatif & confirmation",
      firstName: "Prénom *",
      lastName: "Nom *",
      email: "Adresse e-mail *",
      phone: "Téléphone",
      firstNamePh: "Jean",
      lastNamePh: "Dupont",
      emailPh: "nom@exemple.be",
      b2bToggle: "Commande entreprise / N° de TVA",
      b2bHint: "Optionnel — nom de société et/ou N° TVA pour votre facture",
      companyLabel: "Nom de société (optionnel)",
      companyPh: "Brasserie du Centre SRL",
      vatNumberLabel: "N° TVA / BTW (optionnel)",
      vatNumberPh: "BE 0xxx.xxx.xxx",
      deliveryOpt: "Livraison à domicile (DPD)",
      deliverySub: "Expédition assurée ~48h en caisse renforcée",
      pickupOpt: "Retrait au chai à Liedekerke",
      pickupSub: "Gratuit · Liedekerke (sur rendez-vous)",
      countryLabel: "Pays *",
      rateSummary: (
        countryName: string,
        parcelRate: number,
        parcels: number,
        totalRate: number,
        vatTag: string
      ) =>
        `Tarif DPD ${countryName} : ${formatRawPrice(parcelRate)} / colis ≤ 20 kg · ${parcels} colis = ${formatRawPrice(totalRate)} ${vatTag}`,
      dpdExtraFit: (extra: number) =>
        `encore ${extra} ${extra === 1 ? "bouteille possible" : "bouteilles possibles"} au même tarif`,
      streetLabel: "Rue et numéro *",
      streetPh: "Rue de la Loi 16",
      postalLabel: "Code postal *",
      postalPh: "1000",
      cityLabel: "Ville *",
      cityPh: "Bruxelles",
      pickupNote:
        "Votre commande sera préparée pour un retrait gratuit à Liedekerke. Nous vous contacterons pour convenir du rendez-vous.",
      next: "Continuer",
      back: "Retour",
      summary: "Votre commande",
      bottleOne: "bouteille",
      bottleMany: "bouteilles",
      parcelOne: "colis",
      parcelMany: "colis",
      vatInclTag: "TVAC",
      vatExclTag: "HTVA",
      subtotal: "Sous-total",
      shipping: "Livraison",
      totalExcl: "Total HTVA",
      vatLine: "TVA (21%)",
      vatIncludedLine: "dont TVA (21%)",
      free: "Gratuit",
      total: "Total",
      paymentMethodLabel: "Mode de paiement *",
      sepaTitle: "Virement bancaire SEPA anticipé",
      sepaDesc:
        "À réception de la confirmation de stock par e-mail (coordonnées bancaires transmises par WeVino).",
      pickupPayTitle: "Paiement sur place lors du retrait à Liedekerke",
      pickupPayDesc:
        "Bancontact / Payconiq / Espèces lors du retrait à Liedekerke.",
      onlineTitle: "Paiement en ligne",
      onlineDesc: "Carte bancaire · Bancontact · Apple Pay · Google Pay · iDEAL",
      sepaQrTitle: "Scanner pour payer (QR SEPA)",
      sepaQrDesc:
        "Depuis un ordinateur, scannez ce QR avec votre app bancaire. Sur le même téléphone, utilisez les boutons Copier ci-dessous :",
      copyBtn: "Copier",
      copiedBtn: "Copié",
      sepaBeneficiaryLabel: "Bénéficiaire",
      sepaIbanLabel: "IBAN",
      sepaBicLabel: "BIC",
      sepaAmountLabel: "Montant",
      sepaRefLabel: "Communication",
      notesLabel:
        receiveMethod === "pickup"
          ? "Remarque / créneau de retrait (optionnel)"
          : "Remarque / instruction de livraison (optionnel)",
      notesPh:
        receiveMethod === "pickup"
          ? "Disponibilités pour le retrait, demande particulière..."
          : "Instruction de livraison, digicode, demande particulière...",
      termsLabel:
        "Je certifie avoir 18 ans ou plus et j'accepte les conditions de commande et de livraison de WeVino (contrôle d'identité possible à la livraison ou au retrait ; aucune remise aux mineurs ni aux voisins).",
      nlAgeNotice:
        "Pays-Bas (Alcoholwet) : contrôle obligatoire d'une pièce d'identité (18+) à la livraison DPD ; aucune remise aux mineurs ni aux voisins.",
      confirmOrder: "Confirmer la commande",
      submittingOrder: "Envoi en cours...",
      contactHelp: "Une question ? Contacter l'équipe WeVino",
      edit: "Modifier",
      orderRefLabel: "Référence",
      doneTitle: "Commande enregistrée",
      doneDescSepa:
        "Un e-mail récapitulatif vient de vous être envoyé. L'équipe WeVino confirmera la disponibilité des bouteilles et vous transmettra les coordonnées de virement SEPA.",
      doneDescSepaWithQr:
        "Un e-mail récapitulatif vient de vous être envoyé. Vous pouvez régler dès maintenant via le code QR ou l'IBAN ci-dessous, ou attendre l'e-mail de confirmation de stock de l'équipe WeVino.",
      doneDescPickup:
        "Un e-mail récapitulatif vient de vous être envoyé. L'équipe WeVino confirmera la disponibilité des bouteilles et conviendra avec vous du rendez-vous de retrait à Liedekerke (paiement sur place).",
      printReceipt: "Imprimer le reçu",
      downloadPdf: "Télécharger la confirmation PDF",
      myOrdersLink: "Mes commandes",
      doneBtn: "Retour au catalogue",
      receiptCustomer: "Client",
      receiptDelivery: "Livraison / Retrait",
      receiptPayment: "Paiement choisi",
      receiptItems: "Détail des bouteilles",
      receiptNotes: "Remarque",
      receiptDate: "Date",
      giftSectionTitle: "Options cadeau & emballage",
      giftCheckbox: "Commande cadeau (ne pas joindre les prix dans le colis)",
      giftMessageLabel: "Petit mot cadeau (optionnel)",
      giftMessagePh: "Écrivez un court message à joindre à la commande...",
      owcCheckbox: "Emballage en caisse bois d'origine (OWC) si disponible pour 6/12 fl.",
      giftBadge: "Commande cadeau (sans prix dans le colis)",
      owcBadge: "Caisse bois d'origine (OWC) demandée si disponible",
      errStep1: "Veuillez renseigner votre nom complet et votre adresse e-mail.",
      errEmail: "Veuillez saisir une adresse e-mail valide (ex. nom@exemple.be).",
      errStep2:
        "Veuillez indiquer votre rue, code postal et ville pour la livraison.",
      errTerms:
        "Veuillez confirmer que vous avez 18 ans ou plus et accepter les conditions de commande.",
      errSubmit: "Erreur lors de l'envoi. Veuillez réessayer.",
      errNetwork: "Erreur réseau. Veuillez réessayer.",
      maxStock: "Stock max",
    },
    nl: {
      backShop: "Terug naar wijnlijst",
      pageTitle: "Bestelling afronden",
      steps: ["Gegevens", "Levering", "Betaling"],
      step1Title: "1. Uw gegevens & adres",
      step2Title: "2. Levering of afhaling",
      step3Title: "3. Overzicht & bevestiging",
      firstName: "Voornaam *",
      lastName: "Achternaam *",
      email: "E-mailadres *",
      phone: "Telefoon",
      firstNamePh: "Jan",
      lastNamePh: "Peeters",
      emailPh: "naam@voorbeeld.be",
      b2bToggle: "Zakelijke bestelling / Btw-nummer",
      b2bHint: "Optioneel — bedrijfsnaam en/of btw-nummer voor uw factuur",
      companyLabel: "Bedrijfsnaam (optioneel)",
      companyPh: "Bistro Het Centrum BV",
      vatNumberLabel: "Btw-nummer (optioneel)",
      vatNumberPh: "BE 0xxx.xxx.xxx",
      deliveryOpt: "Thuislevering (DPD)",
      deliverySub: "Verzekerde verzending ~48u in stevige wijndoos",
      pickupOpt: "Afhaling in Liedekerke",
      pickupSub: "Gratis · Liedekerke (op afspraak)",
      countryLabel: "Land *",
      rateSummary: (
        countryName: string,
        parcelRate: number,
        parcels: number,
        totalRate: number,
        vatTag: string
      ) =>
        `DPD-tarief ${countryName}: ${formatRawPrice(parcelRate)} / pakket ≤ 20 kg · ${parcels} ${parcels > 1 ? "pakketten" : "pakket"} = ${formatRawPrice(totalRate)} ${vatTag}`,
      dpdExtraFit: (extra: number) =>
        `nog ${extra} ${extra === 1 ? "fles" : "flessen"} mogelijk aan hetzelfde tarief`,
      streetLabel: "Straat en huisnummer *",
      streetPh: "Kerkstraat 12",
      postalLabel: "Postcode *",
      postalPh: "1000",
      cityLabel: "Stad / Gemeente *",
      cityPh: "Brussel",
      pickupNote:
        "Uw bestelling staat klaar voor gratis afhaling in Liedekerke. Wij spreken samen een afhaalmoment af.",
      next: "Volgende stap",
      back: "Vorige stap",
      summary: "Uw bestelling",
      bottleOne: "fles",
      bottleMany: "flessen",
      parcelOne: "pakket",
      parcelMany: "pakketten",
      vatInclTag: "Incl. btw",
      vatExclTag: "Excl. btw",
      subtotal: "Subtotaal",
      shipping: "Verzending",
      totalExcl: "Totaal excl. btw",
      vatLine: "Btw (21%)",
      vatIncludedLine: "waarvan btw (21%)",
      free: "Gratis",
      total: "Totaal",
      paymentMethodLabel: "Betaalmethode *",
      sepaTitle: "Voorafgaande SEPA-overschrijving",
      sepaDesc:
        "Na voorraadbevestiging per e-mail (bankgegevens bezorgd door WeVino).",
      pickupPayTitle: "Betaling ter plaatse bij afhaling in Liedekerke",
      pickupPayDesc:
        "Bancontact / Payconiq / Contant bij afhaling in Liedekerke.",
      onlineTitle: "Online betalen",
      onlineDesc: "Bancontact · Kaart · Apple Pay · Google Pay · iDEAL",
      sepaQrTitle: "Scan om te betalen (SEPA QR)",
      sepaQrDesc:
        "Op een computer scant u deze QR met uw bankapp. Op dezelfde smartphone gebruikt u de Kopieer-knoppen hieronder:",
      copyBtn: "Kopieer",
      copiedBtn: "Gekopieerd",
      sepaBeneficiaryLabel: "Begunstigde",
      sepaIbanLabel: "IBAN",
      sepaBicLabel: "BIC",
      sepaAmountLabel: "Bedrag",
      sepaRefLabel: "Mededeling",
      notesLabel:
        receiveMethod === "pickup"
          ? "Opmerking / voorkeur afhaalmoment (optioneel)"
          : "Opmerking / leveringsinstructie (optioneel)",
      notesPh:
        receiveMethod === "pickup"
          ? "Voorkeur voor afhaling, bijzondere wens..."
          : "Leveringsinstructie, toegangscode, bijzondere wens...",
      termsLabel:
        "Ik bevestig dat ik 18 jaar of ouder ben en ga akkoord met de bestel- en leveringsvoorwaarden van WeVino (leeftijds- en ID-controle bij levering of afhaling; geen afgifte aan minderjarigen of buren).",
      nlAgeNotice:
        "Nederland (Alcoholwet): verplichte 18+ identiteitscontrole door DPD bij aflevering; afgifte aan minderjarigen of buren is niet toegestaan.",
      confirmOrder: "Bestelling bevestigen",
      submittingOrder: "Bezig met verzenden...",
      contactHelp: "Een vraag? Contacteer het WeVino-team",
      edit: "Wijzig",
      orderRefLabel: "Referentie",
      doneTitle: "Bestelling geregistreerd",
      doneDescSepa:
        "U ontving zojuist een bevestigingsmail. Het WeVino-team controleert de beschikbaarheid en bezorgt u de SEPA-overschrijvingsgegevens.",
      doneDescSepaWithQr:
        "U ontving zojuist een bevestigingsmail. U kunt meteen betalen met de QR-code of IBAN-gegevens hieronder, of eerst de voorraadbevestiging per e-mail van het WeVino-team afwachten.",
      doneDescPickup:
        "U ontving zojuist een bevestigingsmail. Het WeVino-team bevestigt de beschikbaarheid en spreekt een afhaalmoment in Liedekerke af (betaling ter plaatse).",
      printReceipt: "Bestelbon afdrukken",
      downloadPdf: "Download bestelbon (PDF)",
      myOrdersLink: "Mijn bestellingen",
      doneBtn: "Terug naar wijnlijst",
      receiptCustomer: "Klant",
      receiptDelivery: "Levering / Afhaling",
      receiptPayment: "Betaalmethode",
      receiptItems: "Geselecteerde flessen",
      receiptNotes: "Opmerking",
      receiptDate: "Datum",
      giftSectionTitle: "Cadeau- & verpakkingsopties",
      giftCheckbox: "Cadeaubestelling (geen prijzen in het pakket)",
      giftMessageLabel: "Persoonlijke boodschap (optioneel)",
      giftMessagePh: "Schrijf een korte boodschap voor bij de levering...",
      owcCheckbox: "Verpakking in originele houten kist (OWC) indien beschikbaar voor 6/12 fl.",
      giftBadge: "Cadeaubestelling (zonder prijzen in het pakket)",
      owcBadge: "Originele houten kist (OWC) aangevraagd indien beschikbaar",
      errStep1: "Vul eerst uw volledige naam en e-mailadres in.",
      errEmail: "Vul een geldig e-mailadres in (bv. naam@voorbeeld.be).",
      errStep2: "Vul uw straat, postcode en stad in voor de levering.",
      errTerms:
        "Bevestig eerst dat u 18+ bent en akkoord gaat met de voorwaarden.",
      errSubmit: "Fout bij het verzenden. Probeer het opnieuw.",
      errNetwork: "Netwerkfout. Probeer het opnieuw.",
      maxStock: "Max. voorraad",
    },
    en: {
      backShop: "Back to wine list",
      pageTitle: "Checkout",
      steps: ["Details", "Delivery", "Payment"],
      step1Title: "1. Contact details & address",
      step2Title: "2. Delivery or pickup",
      step3Title: "3. Review & confirm",
      firstName: "First name *",
      lastName: "Last name *",
      email: "Email address *",
      phone: "Phone",
      firstNamePh: "John",
      lastNamePh: "Smith",
      emailPh: "name@example.com",
      b2bToggle: "Company order / VAT number",
      b2bHint: "Optional — enter company name and/or VAT number for invoicing",
      companyLabel: "Company name (optional)",
      companyPh: "Example Bistro Ltd",
      vatNumberLabel: "VAT number (optional)",
      vatNumberPh: "BE 0xxx.xxx.xxx",
      deliveryOpt: "Home delivery (DPD)",
      deliverySub: "Insured shipping ~48h in reinforced wine packaging",
      pickupOpt: "Cellar pickup in Liedekerke",
      pickupSub: "Free · Liedekerke (by appointment)",
      countryLabel: "Country *",
      rateSummary: (
        countryName: string,
        parcelRate: number,
        parcels: number,
        totalRate: number,
        vatTag: string
      ) =>
        `DPD rate ${countryName}: ${formatRawPrice(parcelRate)} / parcel ≤ 20 kg · ${parcels} ${parcels > 1 ? "parcels" : "parcel"} = ${formatRawPrice(totalRate)} ${vatTag}`,
      dpdExtraFit: (extra: number) =>
        `${extra} more ${extra === 1 ? "bottle fits" : "bottles fit"} at the same rate`,
      streetLabel: "Street and house number *",
      streetPh: "16 Rue de la Loi",
      postalLabel: "Postal code *",
      postalPh: "1000",
      cityLabel: "City *",
      cityPh: "Brussels",
      pickupNote:
        "Your order will be prepared for free pickup in Liedekerke. We will coordinate a convenient time.",
      next: "Continue",
      back: "Back",
      summary: "Your order",
      bottleOne: "bottle",
      bottleMany: "bottles",
      parcelOne: "parcel",
      parcelMany: "parcels",
      vatInclTag: "Incl. VAT",
      vatExclTag: "Excl. VAT",
      subtotal: "Subtotal",
      shipping: "Shipping",
      totalExcl: "Total excl. VAT",
      vatLine: "VAT (21%)",
      vatIncludedLine: "incl. VAT (21%)",
      free: "Free",
      total: "Total",
      paymentMethodLabel: "Payment method *",
      sepaTitle: "Advance SEPA bank transfer",
      sepaDesc:
        "Upon email stock confirmation (bank details sent by WeVino).",
      pickupPayTitle: "On-site payment on pickup in Liedekerke",
      pickupPayDesc:
        "Bancontact / Payconiq / Cash upon pickup in Liedekerke.",
      onlineTitle: "Online payment",
      onlineDesc: "Card · Bancontact · Apple Pay · Google Pay · iDEAL",
      sepaQrTitle: "Scan to Pay (SEPA QR)",
      sepaQrDesc:
        "From a computer, scan this QR in your banking app. On the same phone, tap Copy below to paste directly:",
      copyBtn: "Copy",
      copiedBtn: "Copied",
      sepaBeneficiaryLabel: "Beneficiary",
      sepaIbanLabel: "IBAN",
      sepaBicLabel: "BIC",
      sepaAmountLabel: "Amount",
      sepaRefLabel: "Reference",
      notesLabel:
        receiveMethod === "pickup"
          ? "Order notes / preferred pickup slot (optional)"
          : "Order notes / delivery instructions (optional)",
      notesPh:
        receiveMethod === "pickup"
          ? "Preferred pickup time, special request..."
          : "Delivery instructions, gate code, special request...",
      termsLabel:
        "I confirm I am 18 years or older and agree to WeVino's order and delivery terms (ID age check upon delivery or pickup; no handover to minors or neighbors).",
      nlAgeNotice:
        "Netherlands (Alcoholwet): mandatory 18+ ID check by DPD upon delivery; no handover to minors or neighbors.",
      confirmOrder: "Confirm order",
      submittingOrder: "Submitting order...",
      contactHelp: "Need help? Contact the WeVino team",
      edit: "Edit",
      orderRefLabel: "Reference",
      doneTitle: "Order recorded",
      doneDescSepa:
        "A confirmation email has been sent to you. The WeVino team will confirm bottle availability and send SEPA bank transfer details.",
      doneDescSepaWithQr:
        "A confirmation email has been sent to you. You can pay right away using the QR code or IBAN details below, or wait for the WeVino team's email confirming bottle availability.",
      doneDescPickup:
        "A confirmation email has been sent to you. The WeVino team will confirm availability and coordinate your pickup slot in Liedekerke (payment on-site).",
      printReceipt: "Print receipt",
      downloadPdf: "Download order confirmation (PDF)",
      myOrdersLink: "My orders",
      doneBtn: "Back to cellar",
      receiptCustomer: "Customer",
      receiptDelivery: "Delivery / Pickup",
      receiptPayment: "Payment method",
      receiptItems: "Selected wines",
      receiptNotes: "Notes",
      receiptDate: "Date",
      giftSectionTitle: "Gift & packaging options",
      giftCheckbox: "Gift order (do not include prices in the parcel)",
      giftMessageLabel: "Gift card message (optional)",
      giftMessagePh: "Write a short message to accompany your gift...",
      owcCheckbox: "Original wooden case (OWC) packaging if available for 6/12 btl.",
      giftBadge: "Gift order (prices omitted from parcel)",
      owcBadge: "Original wooden case (OWC) requested if available",
      errStep1: "Please enter your full name and email address.",
      errEmail: "Please enter a valid email address (e.g. name@example.com).",
      errStep2: "Please enter your street, postal code, and city.",
      errTerms:
        "Please confirm you are 18+ and accept the order terms before submitting.",
      errSubmit: "Submission failed. Please try again.",
      errNetwork: "Network error. Please try again.",
      maxStock: "Max stock",
    },
    de: {
      backShop: "Zurück zum Katalog",
      pageTitle: "Zur Kasse",
      steps: ["Kontaktdaten", "Lieferung", "Zahlung"],
      step1Title: "1. Kontaktdaten & Adresse",
      step2Title: "2. Lieferung oder Abholung",
      step3Title: "3. Übersicht & Bestätigung",
      firstName: "Vorname *",
      lastName: "Nachname *",
      email: "E-Mail-Adresse *",
      phone: "Telefon",
      firstNamePh: "Max",
      lastNamePh: "Mustermann",
      emailPh: "name@beispiel.de",
      b2bToggle: "Firmenbestellung / USt-IdNr.",
      b2bHint: "Optional — Firmenname und/oder USt-IdNr. für Ihre Rechnung",
      companyLabel: "Firma / Betrieb (optional)",
      companyPh: "Weinbar Beispiel GmbH",
      vatNumberLabel: "USt-IdNr. (optional)",
      vatNumberPh: "DE xxx xxx xxx",
      deliveryOpt: "Hauslieferung (DPD)",
      deliverySub: "Versicherter Versand ~48 Std. im verstärkten Weinkarton",
      pickupOpt: "Abholung im Weinkeller Liedekerke",
      pickupSub: "Kostenlos · Liedekerke (nach Terminvereinbarung)",
      countryLabel: "Land *",
      rateSummary: (
        countryName: string,
        parcelRate: number,
        parcels: number,
        totalRate: number,
        vatTag: string
      ) =>
        `DPD-Tarif ${countryName}: ${formatRawPrice(parcelRate)} / Paket ≤ 20 kg · ${parcels} ${parcels > 1 ? "Pakete" : "Paket"} = ${formatRawPrice(totalRate)} ${vatTag}`,
      dpdExtraFit: (extra: number) =>
        `noch ${extra} ${extra === 1 ? "Flasche" : "Flaschen"} zum gleichen Tarif möglich`,
      streetLabel: "Straße und Hausnummer *",
      streetPh: "Hauptstraße 12",
      postalLabel: "Postleitzahl *",
      postalPh: "10115",
      cityLabel: "Stadt *",
      cityPh: "Berlin",
      pickupNote:
        "Ihre Bestellung wird zur kostenlosen Abholung in Liedekerke vorbereitet. Wir stimmen gemeinsam einen passenden Termin ab.",
      next: "Weiter",
      back: "Zurück",
      summary: "Ihre Bestellung",
      bottleOne: "Flasche",
      bottleMany: "Flaschen",
      parcelOne: "Paket",
      parcelMany: "Pakete",
      vatInclTag: "MwSt. inkl.",
      vatExclTag: "Exkl. MwSt.",
      subtotal: "Zwischensumme",
      shipping: "Versand",
      totalExcl: "Gesamt exkl. MwSt.",
      vatLine: "MwSt. (21%)",
      vatIncludedLine: "inkl. MwSt. (21%)",
      free: "Kostenlos",
      total: "Gesamt",
      paymentMethodLabel: "Zahlungsart *",
      sepaTitle: "SEPA-Vorabüberweisung",
      sepaDesc:
        "Nach Bestätigung der Verfügbarkeit per E-Mail (Bankdaten durch WeVino).",
      pickupPayTitle: "Zahlung vor Ort bei Abholung in Liedekerke",
      pickupPayDesc:
        "Bancontact / Payconiq / Bar bei Abholung in Liedekerke.",
      onlineTitle: "Online-Zahlung",
      onlineDesc: "Kreditkarte · Bancontact · Apple Pay · Google Pay · iDEAL",
      sepaQrTitle: "Scannen zum Bezahlen (SEPA-QR)",
      sepaQrDesc:
        "Am Computer scannen Sie diesen QR-Code mit Ihrer Banking-App. Auf demselben Smartphone nutzen Sie die Kopieren-Buttons unten:",
      copyBtn: "Kopieren",
      copiedBtn: "Kopiert",
      sepaBeneficiaryLabel: "Begünstigter",
      sepaIbanLabel: "IBAN",
      sepaBicLabel: "BIC",
      sepaAmountLabel: "Betrag",
      sepaRefLabel: "Verwendungszweck",
      notesLabel:
        receiveMethod === "pickup"
          ? "Hinweis / gewünschter Abholtermin (optional)"
          : "Hinweis / Lieferanweisung (optional)",
      notesPh:
        receiveMethod === "pickup"
          ? "Verfügbarkeit für die Abholung, besonderer Wunsch..."
          : "Lieferhinweis, Zugangscode, besonderer Wunsch...",
      termsLabel:
        "Ich bestätige, dass ich mindestens 18 Jahre alt bin, und akzeptiere die Bestell- und Lieferbedingungen von WeVino (Alters- und Ausweisprüfung bei Lieferung oder Abholung; keine Abgabe an Minderjährige oder Nachbarn).",
      nlAgeNotice:
        "Niederlande (Alcoholwet): verpflichtende 18+-Ausweiskontrolle durch DPD bei Zustellung; keine Abgabe an Minderjährige oder Nachbarn.",
      confirmOrder: "Bestellung abschließen",
      submittingOrder: "Wird gesendet...",
      contactHelp: "Frage? WeVino-Team kontaktieren",
      edit: "Ändern",
      orderRefLabel: "Referenz",
      doneTitle: "Bestellung erfasst",
      doneDescSepa:
        "Eine Bestätigungs-E-Mail wurde an Sie gesendet. Das WeVino-Team prüft die Verfügbarkeit der Flaschen und sendet Ihnen die SEPA-Bankdaten.",
      doneDescSepaWithQr:
        "Eine Bestätigungs-E-Mail wurde an Sie gesendet. Sie können direkt über den QR-Code oder die IBAN-Daten unten bezahlen oder zunächst die Bestandsbestätigung per E-Mail vom WeVino-Team abwarten.",
      doneDescPickup:
        "Eine Bestätigungs-E-Mail wurde an Sie gesendet. Das WeVino-Team bestätigt die Verfügbarkeit und vereinbart mit Ihnen den Abholtermin in Liedekerke (Zahlung vor Ort).",
      printReceipt: "Beleg drucken",
      downloadPdf: "Bestellbestätigung (PDF)",
      myOrdersLink: "Meine Bestellungen",
      doneBtn: "Zurück zum Katalog",
      receiptCustomer: "Kunde",
      receiptDelivery: "Lieferung / Abholung",
      receiptPayment: "Zahlungsart",
      receiptItems: "Ausgewählte Weine",
      receiptNotes: "Hinweis",
      receiptDate: "Datum",
      giftSectionTitle: "Geschenk- & Verpackungsoptionen",
      giftCheckbox: "Geschenkbestellung (keine Preisangabe im Paket beilegen)",
      giftMessageLabel: "Geschenknachricht (optional)",
      giftMessagePh: "Schreiben Sie eine kurze Nachricht für den Empfänger...",
      owcCheckbox: "Original-Holzkiste (OWC) falls verfügbar für 6/12 Fl.",
      giftBadge: "Geschenkbestellung (ohne Preisangabe im Paket)",
      owcBadge: "Original-Holzkiste (OWC) angefragt, falls verfügbar",
      errStep1: "Bitte geben Sie Ihren vollständigen Namen und Ihre E-Mail-Adresse an.",
      errEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein (z. B. name@beispiel.de).",
      errStep2:
        "Bitte geben Sie Straße, Postleitzahl und Stadt für die Lieferung an.",
      errTerms:
        "Bitte bestätigen Sie, dass Sie mindestens 18 Jahre alt sind und den Bedingungen zustimmen.",
      errSubmit: "Fehler beim Senden. Bitte versuchen Sie es erneut.",
      errNetwork: "Netzwerkfehler. Bitte versuchen Sie es erneut.",
      maxStock: "Max. Bestand",
    },
  }[activeLang];

  const activeVatTag = vatMode === "incl" ? t.vatInclTag : t.vatExclTag;
  const parcelLabel = parcelCount > 1 ? t.parcelMany : t.parcelOne;
  const bottleLabel = totalBottles === 1 ? t.bottleOne : t.bottleMany;

  const goToStep = (nextStep: CheckoutStep) => {
    setStep(nextStep);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const validateStep1 = (): string | null => {
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      return t.errStep1;
    }
    if (!isValidEmail(email)) {
      return t.errEmail;
    }
    if (!street.trim() || !postalCode.trim() || !city.trim()) {
      return t.errStep2;
    }
    return null;
  };

  const handleStep1Next = () => {
    const err = validateStep1();
    if (err) {
      setFormError(err);
      return;
    }
    setFormError("");
    if (items.length > 0 && isValidEmail(email)) {
      trackCheckoutSession({
        email: email.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        line1: street.trim(),
        postalCode: postalCode.trim(),
        city: city.trim(),
        country,
        shippingType: receiveMethod === "pickup" ? "pickup" : "hd",
        items: items.map((it) => ({
          id: it.id,
          slug: it.slug,
          name: it.name,
          image: it.image,
          price: getProductPrice(it.price, "EUR"),
          quantity: it.quantity,
          stock_quantity: it.stock_quantity,
          metadata: it.metadata,
        })),
        totalAmount: totalIncl,
        currency: "EUR",
        locale: activeLang,
      }).catch(() => { });
    }
    goToStep(2);
  };

  const handleStep2Next = () => {
    if (isOver20KgDelivery) {
      setFormError(over20KgAlertMsg);
      return;
    }
    setFormError("");
    goToStep(3);
  };

  const stripeReturnUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${activeLang === "fr" ? "" : `/${activeLang}`}/checkout/success`
      : "/checkout/success";

  const buildOrderPayload = (effectivePaymentMethod: PaymentMethod) => {
    const snapshotItems: SubmittedOrderItem[] = items.map((item) => {
      const itemName = getLocalizedItemName(
        item.name as string | Record<string, string | undefined>,
        activeLang
      );
      const unitIncl = getProductPrice(item.price, "EUR");
      const unitExcl = getExclVatPrice(unitIncl, item.metadata?.price_excl_vat);
      return {
        id: item.id,
        slug: item.slug,
        name: itemName,
        quantity: item.quantity,
        unitIncl,
        unitExcl,
        lineIncl: Number((unitIncl * item.quantity).toFixed(2)),
        lineExcl: Number((unitExcl * item.quantity).toFixed(2)),
      };
    });

    const orderItems = snapshotItems.map((it) => ({
      id: it.id,
      slug: it.slug,
      name: it.name,
      quantity: it.quantity,
      lineTotal: formatRawPrice(vatMode === "incl" ? it.lineIncl : it.lineExcl),
    }));

    const effectiveRequestOwc = totalBottles >= 6 && requestOwc;
    const cleanCompany = companyName.trim();
    const cleanVat = vatNumber.trim().replace(/\s+/g, " ").toUpperCase();

    return {
      snapshotItems,
      orderItems,
      effectiveRequestOwc,
      cleanCompany,
      cleanVat,
      payload: {
        lang: activeLang,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        companyName: cleanCompany,
        vatNumber: cleanVat,
        receiveMethod,
        country,
        street: street.trim(),
        postalCode: postalCode.trim(),
        city: city.trim(),
        parcelCount,
        paymentMethod: effectivePaymentMethod,
        isGift,
        giftMessage: isGift ? giftMessage.trim() : "",
        requestOwc: effectiveRequestOwc,
        notes: notes.trim(),
        acceptedTerms: true,
        vatMode,
        couponCode: activeCouponCode || undefined,
        restoredSessionId: restoredSessionId || undefined,
        totalInclEur: totalIncl,
        subtotalFormatted: formatRawPrice(displaySubtotal),
        shippingFormatted:
          shippingIncl === 0 ? t.free : formatRawPrice(displayShipping),
        vatFormatted: formatRawPrice(vatAmount),
        totalExclFormatted: formatRawPrice(totalExcl),
        totalFormatted: formatRawPrice(totalIncl),
        items: orderItems,
      },
    };
  };

  const prepareStripeBeforeConfirm = async (): Promise<boolean> => {
    if (isOver20KgDelivery) {
      setFormError(over20KgAlertMsg);
      return false;
    }
    if (!acceptedTerms) {
      setFormError(t.errTerms);
      return false;
    }
    const { orderItems, effectiveRequestOwc, payload } = buildOrderPayload("online");
    const res = await fetch("/api/wevino-stripe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        action: "prepare",
        paymentIntentId: stripePiIdRef.current || stripePiId,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.clientSecret || !data?.paymentIntentId) {
      setFormError(data.error || t.errSubmit);
      return false;
    }
    stripePiIdRef.current = data.paymentIntentId;
    setStripePiId(data.paymentIntentId);
    setStripeClientSecret(data.clientSecret);

    try {
      const pendingEntry: Omit<LocalOrderHistoryEntry, "orderRef"> = {
        dateIso: new Date().toISOString(),
        totalFormatted: formatRawPrice(vatMode === "excl" ? totalExcl : totalIncl),
        vatMode,
        receiveMethod,
        paymentMethod: "online",
        items: orderItems,
        isGift,
        requestOwc: effectiveRequestOwc,
        country,
        couponCode: activeCouponCode,
        couponFreeShipping: couponEffect.freeShipping,
        subtotalIncl,
        subtotalExcl,
        discountIncl,
        discountExcl,
        shippingIncl,
        shippingExcl,
        totalExcl,
        vatAmount,
        totalIncl,
      };
      window.sessionStorage.setItem(
        `wevino-pending-stripe-${data.paymentIntentId}`,
        JSON.stringify(pendingEntry)
      );
    } catch {
      // Ignore storage quota errors
    }
    return true;
  };

  const handleConfirmOrder = async () => {
    if (submitting) return;
    if (isOver20KgDelivery) {
      setFormError(over20KgAlertMsg);
      return;
    }
    if (!acceptedTerms) {
      setFormError(t.errTerms);
      return;
    }
    setSubmitting(true);
    setFormError("");
    let isRedirecting = false;
    try {
      const effectivePaymentMethod: PaymentMethod =
        paymentMethod === "online" && stripeAvailable
          ? "online"
          : receiveMethod === "pickup" && paymentMethod === "pickup_pay"
            ? "pickup_pay"
            : "sepa";

      const {
        snapshotItems,
        orderItems,
        effectiveRequestOwc,
        cleanCompany,
        cleanVat,
        payload,
      } = buildOrderPayload(effectivePaymentMethod);

      if (effectivePaymentMethod === "online") {
        if (!stripeBoxRef.current || !stripeClientSecret) {
          setFormError(stripeInitError || t.errSubmit);
          return;
        }
        const prepared = await prepareStripeBeforeConfirm();
        if (!prepared) {
          return;
        }
        const result = await stripeBoxRef.current.confirmPayment();
        if (!result.ok) {
          setFormError(result.error || t.errSubmit);
          return;
        }
        isRedirecting = true;
        return;
      }

      const res = await fetch("/api/wevino-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || t.errSubmit);
        return;
      }

      const localeTag =
        activeLang === "nl"
          ? "nl-BE"
          : activeLang === "en"
            ? "en-GB"
            : activeLang === "de"
              ? "de-DE"
              : "fr-BE";

      const nowIso = new Date().toISOString();
      const orderRef = data.orderRef || "";
      const srv = data.authTotals || {};
      const finalSubtotalIncl = typeof srv.subtotalInclEur === "number" ? srv.subtotalInclEur : subtotalIncl;
      const finalSubtotalExcl = typeof srv.subtotalExclEur === "number" ? srv.subtotalExclEur : subtotalExcl;
      const finalDiscountIncl = typeof srv.discountInclEur === "number" ? srv.discountInclEur : discountIncl;
      const finalDiscountExcl = typeof srv.discountExclEur === "number" ? srv.discountExclEur : discountExcl;
      const finalShippingIncl = typeof srv.shippingInclEur === "number" ? srv.shippingInclEur : shippingIncl;
      const finalShippingExcl = typeof srv.shippingExclEur === "number" ? srv.shippingExclEur : shippingExcl;
      const finalVatAmount = typeof srv.vatAmountEur === "number" ? srv.vatAmountEur : vatAmount;
      const finalTotalIncl = typeof srv.totalInclEur === "number" ? srv.totalInclEur : totalIncl;
      const finalTotalExcl = typeof srv.totalExclEur === "number" ? srv.totalExclEur : totalExcl;

      saveOrderToLocalHistory({
        orderRef,
        dateIso: nowIso,
        totalFormatted: formatRawPrice(vatMode === "excl" ? finalTotalExcl : finalTotalIncl),
        vatMode,
        receiveMethod,
        paymentMethod: effectivePaymentMethod,
        items: orderItems,
        isGift,
        requestOwc: effectiveRequestOwc,
        country,
        couponCode: activeCouponCode,
        couponFreeShipping: couponEffect.freeShipping,
        subtotalIncl: finalSubtotalIncl,
        subtotalExcl: finalSubtotalExcl,
        discountIncl: finalDiscountIncl,
        discountExcl: finalDiscountExcl,
        shippingIncl: finalShippingIncl,
        shippingExcl: finalShippingExcl,
        totalExcl: finalTotalExcl,
        vatAmount: finalVatAmount,
        totalIncl: finalTotalIncl,
      });

      setSubmittedOrder({
        orderRef,
        createdAt: new Intl.DateTimeFormat(localeTag, {
          dateStyle: "medium",
          timeStyle: "short",
        }).format(new Date(nowIso)),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        companyName: cleanCompany,
        vatNumber: cleanVat,
        receiveMethod,
        country,
        countryLabel: selectedCountry.label[activeLang],
        street: street.trim(),
        postalCode: postalCode.trim(),
        city: city.trim(),
        parcelCount,
        totalKg,
        paymentMethod: effectivePaymentMethod,
        notes: notes.trim(),
        isGift,
        giftMessage: isGift ? giftMessage.trim() : "",
        requestOwc: effectiveRequestOwc,
        vatMode,
        items: snapshotItems,
        subtotalIncl: finalSubtotalIncl,
        subtotalExcl: finalSubtotalExcl,
        discountIncl: finalDiscountIncl,
        discountExcl: finalDiscountExcl,
        couponCode: activeCouponCode,
        couponFreeShipping: couponEffect.freeShipping,
        shippingIncl: finalShippingIncl,
        shippingExcl: finalShippingExcl,
        vatAmount: finalVatAmount,
        totalIncl: finalTotalIncl,
        totalExcl: finalTotalExcl,
        sepaQrDataUrl: data.sepaQrDataUrl || null,
        sepaIban: data.sepaIban || null,
        sepaBic: data.sepaBic || null,
        sepaBeneficiary: data.sepaBeneficiary || null,
        pdfBase64: data.pdfBase64 || null,
      });
      setSubmitted(true);
      clearCart();
      setCoupon(null);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch {
      setFormError(t.errNetwork);
    } finally {
      if (!isRedirecting) {
        setSubmitting(false);
      }
    }
  };

  if (items.length === 0 && !submitted) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex flex-col items-center justify-center p-6 text-center">
        <Wine className="w-12 h-12 text-[#5E1724] mb-4" />
        <h1 className="font-editorial text-4xl font-bold text-[#190D10] mb-2">
          {activeLang === "nl"
            ? "Uw winkelmand is leeg"
            : activeLang === "en"
              ? "Your bag is empty"
              : activeLang === "de"
                ? "Ihr Warenkorb ist leer"
                : "Votre panier est vide"}
        </h1>
        <p className="text-sm sm:text-base text-[#3D3134] mb-6">
          {activeLang === "nl"
            ? "Kies eerst uw wijnen uit de catalogus."
            : activeLang === "en"
              ? "Select your wines from the cellar before checking out."
              : activeLang === "de"
                ? "Wählen Sie zuerst Ihre Weine aus dem Katalog aus."
                : "Sélectionnez vos bouteilles dans le catalogue avant de finaliser votre commande."}
        </p>
        <Link
          href="/shop"
          className="px-7 py-3.5 rounded-lg bg-[#5E1724] text-white text-sm font-bold"
        >
          {t.backShop}
        </Link>
      </div>
    );
  }

  if (submitted && submittedOrder) {
    const r = submittedOrder;
    const receiptVatTag = r.vatMode === "incl" ? t.vatInclTag : t.vatExclTag;
    const receiptParcelLabel = r.parcelCount > 1 ? t.parcelMany : t.parcelOne;
    const receiptSubtotal = r.vatMode === "incl" ? r.subtotalIncl : r.subtotalExcl;
    const receiptShipping = r.vatMode === "incl" ? r.shippingIncl : r.shippingExcl;

    return (
      <div className="min-h-screen bg-[#FAF6F0] py-8 sm:py-12 px-4 print:bg-white print:py-0">
        <div className="max-w-2xl mx-auto rounded-xl bg-white border border-[#5E1724]/15 p-6 sm:p-10 shadow-xl space-y-6 print:shadow-none print:border print:border-black/20 print:rounded-none">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#5E1724]/12">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-10 h-10 text-[#176B4A] shrink-0 print:hidden" />
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-[#785719]">
                  WeVino · Liedekerke
                </p>
                <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#190D10]">
                  {t.doneTitle}
                </h1>
              </div>
            </div>
            <div className="text-left sm:text-right">
              {r.orderRef && (
                <p className="inline-block px-3.5 py-1 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/15 font-mono text-xs font-bold text-[#5E1724]">
                  {t.orderRefLabel}: {r.orderRef}
                </p>
              )}
              <p className="text-xs text-[#5B4D50] mt-1">
                {t.receiptDate}: {r.createdAt}
              </p>
            </div>
          </div>

          {/* Payment Next-Step Notice */}
          <div className="p-4 rounded-xl bg-[#FAF6F0] border border-[#C8A253]/50 text-sm text-[#2D2225] leading-relaxed">
            <p className="font-bold text-[#5E1724] mb-1">
              {r.paymentMethod === "pickup_pay"
                ? t.pickupPayTitle
                : t.sepaTitle}
            </p>
            <p>
              {r.paymentMethod === "pickup_pay"
                ? t.doneDescPickup
                : r.sepaQrDataUrl
                  ? t.doneDescSepaWithQr
                  : t.doneDescSepa}
            </p>
          </div>

          {/* Scan to Pay EPC SEPA QR Block (only when configured & returned) */}
          {r.sepaQrDataUrl && (
            <div className="p-5 rounded-xl bg-[#FAF6F0] border border-[#C8A253] flex flex-col sm:flex-row items-center gap-5 print:break-inside-avoid print:bg-white">
              <div className="p-2.5 rounded-lg bg-white border border-[#5E1724]/15 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={r.sepaQrDataUrl}
                  alt="EPC SEPA QR Code"
                  className="w-40 h-40 object-contain"
                />
              </div>
              <div className="flex-1 space-y-2 text-sm text-[#2D2225] w-full">
                <div className="flex items-center gap-2 text-[#5E1724] font-bold">
                  <QrCode className="w-4 h-4 shrink-0" />
                  <span>{t.sepaQrTitle}</span>
                </div>
                <p className="text-xs text-[#3D3134] leading-relaxed">
                  {t.sepaQrDesc}
                </p>
                <div className="pt-1 space-y-2 text-xs bg-white/90 rounded-lg p-3.5 border border-[#5E1724]/10 print:border-black/15">
                  {r.sepaBeneficiary && (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="font-bold text-[#5E1724] block text-xs uppercase tracking-wider">
                          {t.sepaBeneficiaryLabel}
                        </span>
                        <span className="font-mono text-[#190D10] break-all">
                          {r.sepaBeneficiary}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyValue("beneficiary", r.sepaBeneficiary!)}
                        className="print:hidden shrink-0 inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FAF6F0] hover:bg-[#EFE7DA] border border-[#5E1724]/15 text-xs font-bold text-[#5E1724] cursor-pointer"
                      >
                        {copiedKey === "beneficiary" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === "beneficiary" ? t.copiedBtn : t.copyBtn}</span>
                      </button>
                    </div>
                  )}
                  {r.sepaIban && (
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#5E1724]/8">
                      <div className="min-w-0">
                        <span className="font-bold text-[#5E1724] block text-xs uppercase tracking-wider">
                          {t.sepaIbanLabel}
                        </span>
                        <span className="font-mono font-bold text-[#190D10] break-all">
                          {r.sepaIban}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyValue("iban", r.sepaIban!)}
                        className="print:hidden shrink-0 inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FAF6F0] hover:bg-[#EFE7DA] border border-[#5E1724]/15 text-xs font-bold text-[#5E1724] cursor-pointer"
                      >
                        {copiedKey === "iban" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === "iban" ? t.copiedBtn : t.copyBtn}</span>
                      </button>
                    </div>
                  )}
                  {r.sepaBic && (
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#5E1724]/8">
                      <div className="min-w-0">
                        <span className="font-bold text-[#5E1724] block text-xs uppercase tracking-wider">
                          {t.sepaBicLabel}
                        </span>
                        <span className="font-mono text-[#190D10]">{r.sepaBic}</span>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#5E1724]/8">
                    <div>
                      <span className="font-bold text-[#5E1724] block text-xs uppercase tracking-wider">
                        {t.sepaAmountLabel}
                      </span>
                      <span className="font-mono font-black text-[#190D10]">
                        {formatRawPrice(r.totalIncl)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyValue("amount", r.totalIncl.toFixed(2))}
                      className="print:hidden shrink-0 inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FAF6F0] hover:bg-[#EFE7DA] border border-[#5E1724]/15 text-xs font-bold text-[#5E1724] cursor-pointer"
                    >
                      {copiedKey === "amount" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === "amount" ? t.copiedBtn : t.copyBtn}</span>
                    </button>
                  </div>
                  {r.orderRef && (
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[#5E1724]/8">
                      <div className="min-w-0">
                        <span className="font-bold text-[#5E1724] block text-xs uppercase tracking-wider">
                          {t.sepaRefLabel}
                        </span>
                        <span className="font-mono font-bold text-[#190D10]">
                          {r.orderRef}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyValue("ref", r.orderRef!)}
                        className="print:hidden shrink-0 inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FAF6F0] hover:bg-[#EFE7DA] border border-[#5E1724]/15 text-xs font-bold text-[#5E1724] cursor-pointer"
                      >
                        {copiedKey === "ref" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === "ref" ? t.copiedBtn : t.copyBtn}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Customer & Delivery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-[#FAF6F0]/70 border border-[#5E1724]/10 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5E1724]">
                {t.receiptCustomer}
              </p>
              <p className="font-bold text-[#190D10]">
                {r.firstName} {r.lastName}
              </p>
              {r.companyName && (
                <p className="font-semibold text-[#2D2225]">{r.companyName}</p>
              )}
              {r.vatNumber && (
                <p className="font-mono text-xs text-[#3D3134]">
                  {t.vatNumberLabel}: {r.vatNumber}
                </p>
              )}
              {(r.street || r.city) && (
                <p className="text-xs text-[#3D3134]">
                  {r.street}, {r.postalCode} {r.city} ({r.countryLabel})
                </p>
              )}
              <p className="text-[#3D3134]">{r.email}</p>
              {r.phone && <p className="text-[#3D3134]">{r.phone}</p>}
            </div>

            <div className="p-4 rounded-xl bg-[#FAF6F0]/70 border border-[#5E1724]/10 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5E1724]">
                {t.receiptDelivery}
              </p>
              <p className="font-bold text-[#190D10]">
                {r.receiveMethod === "pickup"
                  ? t.pickupOpt
                  : `DPD ${r.countryLabel} (${r.parcelCount} ${receiptParcelLabel})`}
              </p>
              {r.receiveMethod === "pickup" ? (
                <p className="text-[#3D3134]">
                  {businessConfig.city}, {businessConfig.country}
                </p>
              ) : (
                <p className="text-[#3D3134]">
                  {r.street}, {r.postalCode} {r.city} ({r.countryLabel})
                </p>
              )}
              <p className="pt-1 text-xs font-semibold text-[#5E1724]">
                {t.receiptPayment}:{" "}
                <span className="text-[#190D10]">
                  {r.paymentMethod === "pickup_pay"
                    ? t.pickupPayTitle
                    : t.sepaTitle}
                </span>
              </p>
            </div>
          </div>

          {(r.isGift || r.requestOwc || r.notes) && (
            <div className="p-3.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/10 text-sm text-[#2D2225] space-y-1.5">
              {r.isGift && (
                <p className="flex items-center gap-2 font-semibold text-[#5E1724]">
                  <Gift className="w-4 h-4 shrink-0" />
                  <span>{t.giftBadge}</span>
                </p>
              )}
              {r.isGift && r.giftMessage && (
                <p className="text-xs text-[#3D3134]">
                  <span className="font-bold">{t.giftMessageLabel}: </span>
                  {r.giftMessage}
                </p>
              )}
              {r.requestOwc && (
                <p className="flex items-center gap-2 font-semibold text-[#5E1724]">
                  <PackageCheck className="w-4 h-4 shrink-0" />
                  <span>{t.owcBadge}</span>
                </p>
              )}
              {r.notes && (
                <p>
                  <span className="font-bold text-[#5E1724]">{t.receiptNotes}: </span>
                  <span>{r.notes}</span>
                </p>
              )}
            </div>
          )}

          {/* Itemized Bottles */}
          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#5E1724]">
              {t.receiptItems} ({receiptVatTag})
            </h2>
            <div className="divide-y divide-[#5E1724]/10 border-y border-[#5E1724]/15 text-sm">
              {r.items.map((it, idx) => (
                <div
                  key={`${it.name}-${idx}`}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <span className="font-semibold text-[#190D10]">
                    {it.quantity}× {it.name}
                  </span>
                  <span className="font-mono font-bold text-[#5E1724] shrink-0">
                    {formatRawPrice(
                      r.vatMode === "incl" ? it.lineIncl : it.lineExcl
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Breakdown */}
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-[#3D3134]">
              <span>
                {t.subtotal} ({receiptVatTag})
              </span>
              <span className="font-mono font-bold">
                {formatRawPrice(receiptSubtotal)}
              </span>
            </div>
            {(r.discountIncl > 0 || (r.couponCode && r.couponFreeShipping)) && (
              <div className="flex justify-between text-[#176B4A] font-semibold">
                <span>
                  {activeLang === "nl"
                    ? `Korting${r.couponCode ? ` (${r.couponCode})` : ""}`
                    : activeLang === "en"
                      ? `Discount${r.couponCode ? ` (${r.couponCode})` : ""}`
                      : activeLang === "de"
                        ? `Rabatt${r.couponCode ? ` (${r.couponCode})` : ""}`
                        : `Remise${r.couponCode ? ` (${r.couponCode})` : ""}`}
                </span>
                <span className="font-mono font-bold">
                  {r.discountIncl > 0
                    ? `-${formatRawPrice(r.vatMode === "incl" ? r.discountIncl : r.discountExcl)}`
                    : t.free}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#3D3134]">
              <span>
                {t.shipping}
                {r.shippingIncl > 0 ? ` (${receiptVatTag})` : ""}
              </span>
              <span className="font-mono font-bold">
                {r.shippingIncl === 0 ? t.free : formatRawPrice(receiptShipping)}
              </span>
            </div>
            {r.vatMode === "excl" && (
              <div className="flex justify-between text-[#3D3134]">
                <span>{t.totalExcl}</span>
                <span className="font-mono font-bold">
                  {formatRawPrice(r.totalExcl)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#3D3134]">
              <span>{r.vatMode === "incl" ? t.vatIncludedLine : t.vatLine}</span>
              <span className="font-mono font-bold">
                {formatRawPrice(r.vatAmount)}
              </span>
            </div>
            <div className="flex justify-between items-baseline pt-2 border-t border-[#5E1724]/15">
              <span className="font-editorial text-xl font-bold text-[#190D10]">
                {t.total} ({t.vatInclTag})
              </span>
              <span className="font-mono text-xl font-black text-[#5E1724]">
                {formatRawPrice(r.totalIncl)}
              </span>
            </div>
          </div>

          <p className="text-xs text-[#5B4D50] text-center pt-2 border-t border-[#5E1724]/10">
            {businessConfig.brandName} · {businessConfig.founderName} · {businessConfig.city} · {businessConfig.contactEmail} · {businessConfig.phone}
          </p>

          {/* Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 print:hidden">
            {r.pdfBase64 && (
              <button
                type="button"
                onClick={() =>
                  downloadBase64Pdf(r.pdfBase64!, `WeVino-${r.orderRef || "order"}.pdf`)
                }
                className="w-full h-12 px-5 rounded-xl border border-[#C8A253] bg-[#FDF6EC] hover:bg-[#F5E9D3] text-[#5E1724] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>{t.downloadPdf}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full h-12 px-5 rounded-xl border border-[#5E1724]/25 bg-[#FAF6F0] hover:bg-[#EFE6D8] text-[#5E1724] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>{t.printReceipt}</span>
            </button>
            <Link
              href="/orders"
              className="w-full h-12 px-5 rounded-xl border border-[#5E1724]/20 bg-white hover:bg-[#FAF6F0] text-[#190D10] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
            >
              <Package className="w-4 h-4 text-[#5E1724] shrink-0" />
              <span>{t.myOrdersLink}</span>
            </Link>
            <Link
              href="/shop"
              className={`w-full h-12 px-5 rounded-xl bg-[#5E1724] hover:bg-[#3D0E17] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-colors ${
                !r.pdfBase64 ? "sm:col-span-2" : ""
              }`}
            >
              <span>{t.doneBtn}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const renderVatToggle = () => (
    <div
      role="group"
      aria-label={
        lang === "de"
          ? "MwSt.-Modus"
          : lang === "nl"
            ? "Btw-weergave"
            : lang === "fr"
              ? "Mode TVA"
              : "VAT mode"
      }
      className="flex items-center bg-[#EFE6D8] border border-[#5E1724]/15 rounded-lg p-0.5 shrink-0"
    >
      {(
        [
          { mode: "incl", label: t.vatInclTag },
          { mode: "excl", label: t.vatExclTag },
        ] as const
      ).map((opt) => (
        <button
          key={opt.mode}
          type="button"
          aria-pressed={vatMode === opt.mode}
          onClick={() => setVatMode(opt.mode)}
          className={`min-h-[38px] px-3 py-1.5 rounded-md text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${vatMode === opt.mode
            ? "bg-[#5E1724] text-white"
            : "text-[#2D2225] hover:text-[#5E1724]"
            }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );

  const renderOrderSummaryBody = () => (
    <>
      <div className="divide-y divide-[#5E1724]/10 text-sm">
        {items.map((item) => {
          const itemName = getLocalizedItemName(
            item.name as string | Record<string, string | undefined>,
            activeLang
          );
          const price = getProductPrice(item.price, "EUR");
          const display =
            vatMode === "incl"
              ? price
              : getExclVatPrice(price, item.metadata?.price_excl_vat);
          const variantName = item.selectedVariant?.name;
          const meta = item.metadata || {};
          const region = String(meta.region || item.category || "Bordeaux");
          const appellation = String(meta.appellation || region);
          const vintage = meta.vintage || "";
          const color = (meta.color as WineColor) || "rouge";
          const format = String(meta.format || "75 cl");

          return (
            <div
              key={`${item.id}-${variantName || "default"}`}
              className="py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-15 aspect-[3/4] rounded-lg bg-[#ECE6DD] border border-[#5E1724]/10 shrink-0 overflow-hidden flex items-center justify-center">
                  {isRealWineImage(item.image) ? (
                    <Image
                      src={item.image}
                      alt={itemName}
                      fill
                      sizes="80px"
                      className="object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full p-1">
                      <WineBottleVisual
                        name={itemName}
                        region={region}
                        appellation={appellation}
                        vintage={vintage}
                        color={color}
                        format={format}
                        compact
                      />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <span className="font-medium text-[#190D10] leading-snug block">
                    <span className="font-mono font-bold text-[#5E1724] mr-1.5">
                      {item.quantity}×
                    </span>
                    {itemName}
                  </span>
                  <span className="text-xs text-[#66585B] block mt-0.5">
                    {format}
                  </span>
                </div>
              </div>
              <span className="font-mono font-bold text-[#190D10] shrink-0">
                {formatRawPrice(display * item.quantity)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="pt-2">
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5E1724] hover:underline"
        >
          <span>
            {activeLang === "nl"
              ? "Winkelmand wijzigen"
              : activeLang === "en"
                ? "Edit cart"
                : activeLang === "de"
                  ? "Warenkorb bearbeiten"
                  : "Modifier le panier"}
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="pt-2">
        <CouponInput />
      </div>

      <div className="pt-3 border-t border-[#5E1724]/15 space-y-1.5 text-sm">
        <div className="flex justify-between text-[#3D3134]">
          <span>
            {t.subtotal} ({activeVatTag})
          </span>
          <span className="font-mono font-bold">
            {formatRawPrice(displaySubtotal)}
          </span>
        </div>
        {couponEffect.eligible &&
          activeCouponCode &&
          (discountIncl > 0 || couponEffect.freeShipping) && (
            <div className="flex justify-between text-[#176B4A] font-semibold">
              <span>
                {activeLang === "nl"
                  ? `Korting (${activeCouponCode})`
                  : activeLang === "en"
                    ? `Discount (${activeCouponCode})`
                    : activeLang === "de"
                      ? `Rabatt (${activeCouponCode})`
                      : `Remise (${activeCouponCode})`}
              </span>
              <span className="font-mono font-bold">
                {couponEffect.freeShipping && discountIncl === 0
                  ? t.free
                  : `-${formatRawPrice(displayDiscount)}`}
              </span>
            </div>
          )}
        <div className="flex justify-between text-[#3D3134]">
          <span>
            {t.shipping}
            {shippingIncl > 0 ? ` (${activeVatTag})` : ""}
          </span>
          <span
            className={`font-mono font-bold ${shippingIncl === 0 ? "text-[#176B4A]" : ""
              }`}
          >
            {shippingIncl === 0 ? t.free : formatRawPrice(displayShipping)}
          </span>
        </div>
        {vatMode === "excl" && (
          <div className="flex justify-between text-[#3D3134]">
            <span>{t.totalExcl}</span>
            <span className="font-mono font-bold">
              {formatRawPrice(totalExcl)}
            </span>
          </div>
        )}
        <div className="flex justify-between text-[#3D3134]">
          <span>{vatMode === "incl" ? t.vatIncludedLine : t.vatLine}</span>
          <span className="font-mono font-bold">
            {formatRawPrice(vatAmount)}
          </span>
        </div>
        <div className="flex justify-between items-baseline pt-2 border-t border-[#5E1724]/10">
          <span className="font-editorial text-xl font-bold text-[#190D10]">
            {t.total} ({t.vatInclTag})
          </span>
          <span className="font-mono text-xl font-black text-[#5E1724]">
            {formatRawPrice(totalIncl)}
          </span>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#FAF6F0] pt-6 sm:pt-10 pb-24">
      <div className="container mx-auto px-4 md:px-8 max-w-5xl space-y-6">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#5E1724]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.backShop}</span>
        </Link>

        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#190D10]">
          {t.pageTitle}
        </h1>

        {/* Clean 3-Step Horizontal Bar */}
        <div className="flex items-center justify-between bg-white rounded-xl border border-[#5E1724]/12 p-2 sm:p-3 shadow-2xs">
          {t.steps.map((label, idx) => {
            const num = (idx + 1) as CheckoutStep;
            const isCurrent = step === num;
            const isCompleted = step > num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (num === step) return;
                  if (num === 1) {
                    setFormError("");
                    goToStep(1);
                    return;
                  }
                  const step1Err = validateStep1();
                  if (num === 2) {
                    if (step1Err) {
                      goToStep(1);
                      setFormError(step1Err);
                      return;
                    }
                    setFormError("");
                    goToStep(2);
                    return;
                  }
                  if (step1Err) {
                    goToStep(1);
                    setFormError(step1Err);
                    return;
                  }
                  setFormError("");
                  goToStep(3);
                }}
                className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 px-2 rounded-lg transition-all cursor-pointer ${isCurrent
                  ? "bg-[#5E1724] text-white shadow-xs"
                  : isCompleted
                    ? "text-[#5E1724] hover:bg-[#FAF6F0]"
                    : "text-[#66585B] hover:bg-[#FAF6F0] hover:text-[#5E1724]"
                  }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-xs font-mono font-black flex items-center justify-center shrink-0 ${isCurrent
                    ? "bg-[#C8A253] text-[#140609]"
                    : isCompleted
                      ? "bg-[#5E1724] text-white"
                      : "bg-[#EFE7DA] text-[#5B4D50]"
                    }`}
                >
                  {num}
                </span>
                <span className="text-xs sm:text-sm font-bold">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Collapsible Mobile Order Summary (<lg) */}
        <div className="lg:hidden rounded-xl bg-white border border-[#5E1724]/12 overflow-hidden">
          <button
            type="button"
            aria-expanded={mobileSummaryOpen}
            onClick={() => setMobileSummaryOpen((prev) => !prev)}
            className="w-full px-4 py-3.5 min-h-[52px] flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#FAF6F0]/60 transition-colors"
          >
            <span className="flex items-center gap-2 min-w-0">
              <ShoppingBag className="w-4 h-4 text-[#5E1724] shrink-0" />
              <span className="text-sm font-bold text-[#190D10] whitespace-nowrap">
                {activeLang === "nl"
                  ? "Winkelmand"
                  : activeLang === "en"
                    ? "Cart"
                    : activeLang === "de"
                      ? "Warenkorb"
                      : "Panier"}
              </span>
              <span className="text-xs font-medium text-[#5B4D50] whitespace-nowrap">
                ({totalBottles})
              </span>
            </span>
            <span className="flex items-center gap-2 shrink-0">
              <span className="font-mono font-black text-base text-[#5E1724]">
                {formatRawPrice(displayLiveTotal)}
              </span>
              <span className="text-xs font-bold uppercase text-[#5B4D50]">
                {activeVatTag}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#5E1724] shrink-0 transition-transform duration-200 ${mobileSummaryOpen ? "rotate-180" : ""
                  }`}
              />
            </span>
          </button>

          {mobileSummaryOpen && (
            <div className="border-t border-[#5E1724]/10 p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#5E1724]">
                  {totalBottles} {bottleLabel} ·{" "}
                  <span className="font-mono">{totalKg.toFixed(1)} kg</span>
                </p>
                {renderVatToggle()}
              </div>
              {renderOrderSummaryBody()}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form Column */}
          <div className="lg:col-span-7 rounded-xl bg-white border border-[#5E1724]/12 p-6 sm:p-8 space-y-6 shadow-xs">
            {/* STEP 1: Contact Details + Optional B2B */}
            {step === 1 && (
              <>
                <h2 className="font-editorial text-2xl font-bold text-[#190D10]">
                  {t.step1Title}
                </h2>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                    <div className="flex flex-col justify-between gap-1.5 h-full">
                      <label
                        htmlFor="checkout-first-name"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]"
                      >
                        {t.firstName}
                      </label>
                      <input
                        id="checkout-first-name"
                        type="text"
                        required
                        autoComplete="given-name"
                        placeholder={t.firstNamePh}
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full h-12 px-4 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 text-base sm:text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724]"
                      />
                    </div>
                    <div className="flex flex-col justify-between gap-1.5 h-full">
                      <label
                        htmlFor="checkout-last-name"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]"
                      >
                        {t.lastName}
                      </label>
                      <input
                        id="checkout-last-name"
                        type="text"
                        required
                        autoComplete="family-name"
                        placeholder={t.lastNamePh}
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full h-12 px-4 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 text-base sm:text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                    <div className="flex flex-col justify-between gap-1.5 h-full">
                      <label
                        htmlFor="checkout-email"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]"
                      >
                        {t.email}
                      </label>
                      <input
                        id="checkout-email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder={t.emailPh}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-12 px-4 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 text-base sm:text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724]"
                      />
                    </div>
                    <div className="flex flex-col justify-between gap-1.5 h-full">
                      <label
                        htmlFor="checkout-phone"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]"
                      >
                        {t.phone}
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+32 4..."
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full h-12 px-4 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 text-base sm:text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724]"
                      />
                    </div>
                  </div>

                  {/* Address Fields inside Step 1 (known before choosing delivery) */}
                  <div className="border-t border-[#5E1724]/10 pt-4 space-y-4">
                    <div className="space-y-1.5" ref={countryRef}>
                      <label
                        id="checkout-country-label"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]"
                      >
                        {t.countryLabel}
                      </label>
                      <div className="relative">
                        <button
                          type="button"
                          aria-labelledby="checkout-country-label"
                          aria-expanded={countryOpen}
                          onClick={() => setCountryOpen((prev) => !prev)}
                          className="w-full h-12 px-3.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 hover:border-[#5E1724]/45 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer focus:outline-none focus:border-[#5E1724]"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <CountryFlag code={selectedCountry.code} />
                            <span className="text-base sm:text-sm font-semibold text-[#190D10] truncate">
                              {selectedCountry.label[activeLang]}
                            </span>
                          </span>
                          <span className="flex items-center gap-2 shrink-0">
                            <span className="text-xs font-mono font-semibold text-[#5E1724]">
                              €{selectedCountry.rate}/{t.parcelOne} · {selectedCountry.minDays}–{selectedCountry.maxDays}
                              {activeLang === "de" ? "T" : activeLang === "en" || activeLang === "nl" ? "d" : "j"}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-[#5E1724] transition-transform duration-200 shrink-0 ${countryOpen ? "rotate-180" : ""
                                }`}
                            />
                          </span>
                        </button>

                        {countryOpen && (
                          <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-white border border-[#5E1724]/15 shadow-xl max-h-72 overflow-y-auto z-30">
                            {SHIPPING_ZONE_ORDER.map((zone) => {
                              const zoneCountries = COUNTRY_OPTIONS.filter((c) => c.zone === zone);
                              if (zoneCountries.length === 0) return null;
                              const dayUnit = activeLang === "de" ? "T" : activeLang === "en" || activeLang === "nl" ? "d" : "j";
                              return (
                                <div key={zone}>
                                  <div className="sticky top-0 z-10 bg-[#FAF6F0]/95 backdrop-blur-xs px-4 py-1.5 border-y border-[#5E1724]/10 first:border-t-0">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#785719]">
                                      {SHIPPING_ZONE_LABELS[zone][activeLang]}
                                    </span>
                                  </div>
                                  <div className="divide-y divide-[#5E1724]/8">
                                    {zoneCountries.map((c) => {
                                      const isSelected = c.code === country;
                                      const option = getCountryOption(c.code, shippingConfig.shippingRatesEur);
                                      return (
                                        <button
                                          key={c.code}
                                          type="button"
                                          onClick={() => {
                                            setCountry(c.code);
                                            setCountryOpen(false);
                                          }}
                                          className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${isSelected
                                            ? "bg-[#5E1724]/[0.06] text-[#5E1724]"
                                            : "hover:bg-[#FAF6F0] text-[#190D10]"
                                            }`}
                                        >
                                          <span className="flex items-center gap-2.5 min-w-0">
                                            <CountryFlag code={c.code} />
                                            <span className="text-sm font-semibold truncate">
                                              {c.label[activeLang]}
                                            </span>
                                          </span>
                                          <span className="flex items-center gap-2 shrink-0">
                                            <span className="text-xs font-mono text-[#5B4D50]">
                                              €{option.rate}/{t.parcelOne} · {c.minDays}–{c.maxDays}{dayUnit}
                                            </span>
                                            {isSelected && (
                                              <Check className="w-4 h-4 text-[#5E1724] shrink-0" />
                                            )}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                      {!dpdPreview.freeShippingEligible && (
                        <NonCoreEuNotice
                          lang={activeLang}
                          thresholdFormatted={formatRawPrice(freeShippingThresholdEur)}
                        />
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="checkout-street"
                        className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]"
                      >
                        {t.streetLabel}
                      </label>
                      <input
                        id="checkout-street"
                        type="text"
                        required
                        autoComplete="street-address"
                        placeholder={t.streetPh}
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        className="w-full h-12 px-4 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 text-base sm:text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                      <div className="flex flex-col justify-between gap-1.5 h-full">
                        <label
                          htmlFor="checkout-postal-code"
                          className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]"
                        >
                          {t.postalLabel}
                        </label>
                        <input
                          id="checkout-postal-code"
                          type="text"
                          required
                          autoComplete="postal-code"
                          placeholder={t.postalPh}
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          className="w-full h-12 px-4 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 text-base sm:text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724]"
                        />
                      </div>
                      <div className="flex flex-col justify-between gap-1.5 h-full">
                        <label
                          htmlFor="checkout-city"
                          className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]"
                        >
                          {t.cityLabel}
                        </label>
                        <input
                          id="checkout-city"
                          type="text"
                          required
                          autoComplete="address-level2"
                          placeholder={t.cityPh}
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full h-12 px-4 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 text-base sm:text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Optional B2B / VAT Collapsible Section */}
                  <div className="border-t border-[#5E1724]/10 pt-5 space-y-4">
                    <button
                      type="button"
                      aria-expanded={showB2B}
                      onClick={() => setShowB2B((prev) => !prev)}
                      className="w-full min-h-[44px] flex items-center justify-between gap-3 text-left cursor-pointer group"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Building2 className="w-4 h-4 text-[#5E1724] shrink-0" />
                        <span>
                          <span className="block text-sm font-bold text-[#190D10] group-hover:text-[#5E1724] transition-colors">
                            {t.b2bToggle}
                          </span>
                          <span className="block text-xs text-[#5B4D50]">
                            {t.b2bHint}
                          </span>
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#5E1724] shrink-0 transition-transform duration-200 ${showB2B ? "rotate-180" : ""
                          }`}
                      />
                    </button>

                    {showB2B && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                        <div className="flex flex-col justify-between gap-1.5 h-full">
                          <label
                            htmlFor="checkout-company"
                            className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]"
                          >
                            {t.companyLabel}
                          </label>
                          <input
                            id="checkout-company"
                            type="text"
                            autoComplete="organization"
                            placeholder={t.companyPh}
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                            className="w-full h-12 px-4 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 text-base sm:text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724]"
                          />
                        </div>
                        <div className="flex flex-col justify-between gap-1.5 h-full">
                          <label
                            htmlFor="checkout-vat-number"
                            className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]"
                          >
                            {t.vatNumberLabel}
                          </label>
                          <input
                            id="checkout-vat-number"
                            type="text"
                            autoComplete="off"
                            placeholder={t.vatNumberPh}
                            value={vatNumber}
                            onChange={(e) => setVatNumber(e.target.value)}
                            onBlur={() =>
                              setVatNumber((v) => v.trim().replace(/\s+/g, " ").toUpperCase())
                            }
                            className="w-full h-12 px-4 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 text-base sm:text-sm font-mono text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm font-semibold text-red-800"
                  >
                    {formError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleStep1Next}
                  className="w-full h-12 px-6 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
                >
                  <span>{t.next}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}

            {/* STEP 2: Delivery Method Options (calculated from Step 1 Address) */}
            {step === 2 && (
              <>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-editorial text-2xl font-bold text-[#190D10]">
                    {t.step2Title}
                  </h2>
                </div>

                {/* Compact Destination Recap */}
                <div className="rounded-lg bg-[#FAF6F0] border border-[#5E1724]/12 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 min-w-0 text-[#2D2225]">
                    <CountryFlag code={selectedCountry.code} />
                    <span className="truncate font-medium">
                      {street}, {postalCode} {city} · {selectedCountry.label[activeLang]}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFormError("");
                      goToStep(1);
                    }}
                    className="font-bold text-[#5E1724] hover:underline shrink-0 cursor-pointer"
                  >
                    {t.edit}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <button
                    type="button"
                    onClick={() => setReceiveMethod("delivery")}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-3 ${receiveMethod === "delivery"
                      ? "bg-[#5E1724] text-white border-[#5E1724] shadow-sm"
                      : "bg-[#FAF6F0] text-[#190D10] border-[#5E1724]/15 hover:border-[#5E1724]/40"
                      }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <Truck
                        className={`w-5 h-5 shrink-0 mt-0.5 ${receiveMethod === "delivery"
                          ? "text-[#E8CFA0]"
                          : "text-[#5E1724]"
                          }`}
                      />
                      <div>
                        <p className="text-sm font-bold">
                          {t.deliveryOpt} · {selectedCountry.label[activeLang]}
                        </p>
                        <p
                          className={`text-xs mt-0.5 ${receiveMethod === "delivery"
                            ? "text-[#F2DA9C]"
                            : "text-[#5B4D50]"
                            }`}
                        >
                          {activeLang === "nl"
                            ? `Verzekerde verzending (${selectedCountry.minDays}–${selectedCountry.maxDays} werkdagen) in stevige wijndoos`
                            : activeLang === "en"
                              ? `Insured shipping (${selectedCountry.minDays}–${selectedCountry.maxDays} business days) in reinforced wine packaging`
                              : activeLang === "de"
                                ? `Versicherter Versand (${selectedCountry.minDays}–${selectedCountry.maxDays} Werktage) im verstärkten Weinkarton`
                                : `Expédition assurée (${selectedCountry.minDays}–${selectedCountry.maxDays} j ouvrés) en caisse renforcée`}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-sm font-extrabold shrink-0 ${receiveMethod === "delivery"
                        ? "text-[#DFC078]"
                        : dpdPreview.qualifiesFreeShipping
                          ? "text-[#176B4A]"
                          : "text-[#5E1724]"
                        }`}
                    >
                      {dpdPreview.qualifiesFreeShipping
                        ? t.free
                        : formatRawPrice(dpdPreviewDisplayShipping)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReceiveMethod("pickup")}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-3 ${receiveMethod === "pickup"
                      ? "bg-[#5E1724] text-white border-[#5E1724] shadow-sm"
                      : "bg-[#FAF6F0] text-[#190D10] border-[#5E1724]/15 hover:border-[#5E1724]/40"
                      }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <MapPin
                        className={`w-5 h-5 shrink-0 mt-0.5 ${receiveMethod === "pickup"
                          ? "text-[#E8CFA0]"
                          : "text-[#5E1724]"
                          }`}
                      />
                      <div>
                        <p className="text-sm font-bold">{t.pickupOpt}</p>
                        <p
                          className={`text-xs mt-0.5 ${receiveMethod === "pickup"
                            ? "text-[#F2DA9C]"
                            : "text-[#5B4D50]"
                            }`}
                        >
                          {t.pickupSub}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-sm font-extrabold shrink-0 ${receiveMethod === "pickup"
                        ? "text-[#DFC078]"
                        : "text-[#176B4A]"
                        }`}
                    >
                      {t.free}
                    </span>
                  </button>
                </div>

                {receiveMethod === "delivery" ? (
                  <div className="space-y-3 border-t border-[#5E1724]/10 pt-4">
                    {country === "NL" && (
                      <p className="flex items-start gap-2 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/15 px-3 py-2 text-xs text-[#2D2225] leading-snug">
                        <ShieldCheck className="w-4 h-4 text-[#5E1724] shrink-0 mt-0.5" />
                        <span>{t.nlAgeNotice}</span>
                      </p>
                    )}

                    {/* Single Merged DPD Rate + 20 kg Parcel Summary */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3 text-sm font-bold text-[#190D10]">
                        <span className="flex items-center gap-2 text-[#5E1724]">
                          <Package className="w-4 h-4 text-[#785719] shrink-0" />
                          <span>
                            DPD {selectedCountry.label[activeLang]} · {parcelCount}{" "}
                            {parcelLabel}
                          </span>
                        </span>
                        <span className="font-mono text-xs font-bold text-[#5E1724]">
                          {totalKg.toFixed(1)} / {parcelCount * DPD_MAX_KG} kg
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#EFE6D8] overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#5E1724] to-[#C8A253] transition-all duration-300"
                          style={{ width: `${parcelFillPct}%` }}
                        />
                      </div>
                      {qualifiesFreeShipping ? (
                        <p className="text-xs font-semibold text-[#176B4A] leading-relaxed flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {activeLang === "nl"
                              ? `Gratis levering vanaf ${formatRawPrice(freeShippingThresholdEur)} enkel in België.`
                              : activeLang === "en"
                                ? `Free delivery from ${formatRawPrice(freeShippingThresholdEur)} in Belgium only.`
                                : activeLang === "de"
                                  ? `Gratis Versand ab ${formatRawPrice(freeShippingThresholdEur)} nur in Belgien.`
                                  : `Gratuit dès ${formatRawPrice(freeShippingThresholdEur)} en Belgique uniquement.`}
                          </span>
                        </p>
                      ) : (
                        <div className="space-y-1">
                          <p className="text-xs text-[#3D3134] font-medium leading-relaxed">
                            {t.rateSummary(
                              selectedCountry.label[activeLang],
                              displayParcelRate,
                              parcelCount,
                              displayShipping,
                              activeVatTag
                            )}
                            {totalKg <= DPD_MAX_KG && extraBottlesFit > 0
                              ? ` · ${t.dpdExtraFit(extraBottlesFit)}`
                              : ""}
                          </p>
                          {freeShippingActive && amountToFreeEur > 0 && (
                            <p className="text-[11px] font-medium text-[#5E1724]">
                              {activeLang === "nl"
                                ? `Tip: gratis vanaf ${formatRawPrice(freeShippingThresholdEur)} enkel in België · Andere landen op aanvraag.`
                                : activeLang === "en"
                                  ? `Tip: free from ${formatRawPrice(freeShippingThresholdEur)} in Belgium only · Other countries on request.`
                                  : activeLang === "de"
                                    ? `Hinweis: gratis ab ${formatRawPrice(freeShippingThresholdEur)} nur in Belgien · Andere Länder auf Anfrage.`
                                    : `Gratuit dès ${formatRawPrice(freeShippingThresholdEur)} en Belgique uniquement · Autres pays sur demande.`}
                            </p>
                          )}
                          {!dpdPreview.freeShippingEligible && (
                            <NonCoreEuNotice
                              lang={activeLang}
                              thresholdFormatted={formatRawPrice(freeShippingThresholdEur)}
                              compact
                            />
                          )}
                        </div>
                      )}

                      {isOver20KgDelivery && (
                        <div className="rounded-xl bg-[#FDF6EC] border border-[#C8A253]/60 p-3.5 space-y-2.5 text-xs text-[#2D2225]">
                          <p className="font-semibold text-[#5E1724] leading-relaxed">
                            {over20KgAlertMsg}
                          </p>
                          <Link
                            href={over20KgContactHref}
                            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2.5 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white font-bold text-xs transition-colors no-underline"
                          >
                            <Mail className="w-3.5 h-3.5 text-[#DFC078]" />
                            <span>
                              {activeLang === "nl"
                                ? "Naar contactformulier (> 20 kg offerte)"
                                : activeLang === "en"
                                ? "Open contact form (> 20 kg quote)"
                                : activeLang === "de"
                                ? "Zum Kontaktformular (> 20 kg Angebot)"
                                : "Accéder au formulaire de contact (devis > 20 kg)"}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-[#5E1724]/10 pt-4 text-sm text-[#2D2225] flex items-start gap-3 leading-relaxed">
                    <MapPin className="w-5 h-5 text-[#5E1724] shrink-0 mt-0.5" />
                    <span>{t.pickupNote}</span>
                  </div>
                )}

                {/* Gift & Original Wooden Case (OWC) Packaging Options */}
                <div className="border-t border-[#5E1724]/10 pt-5 space-y-3.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5E1724]">
                    {t.giftSectionTitle}
                  </p>
                  <label className="group flex items-start gap-3 cursor-pointer select-none">
                    <WeVinoCheckbox
                      checked={isGift}
                      onChange={(next) => setIsGift(next)}
                    />
                    <span className="text-sm text-[#190D10] font-medium flex items-start gap-2">
                      <Gift className="w-4 h-4 text-[#5E1724] shrink-0 mt-0.5" />
                      <span>{t.giftCheckbox}</span>
                    </span>
                  </label>

                  {isGift && (
                    <div className="pl-8 space-y-1.5">
                      <label
                        htmlFor="checkout-gift-message"
                        className="block text-xs font-semibold text-[#5B4D50]"
                      >
                        {t.giftMessageLabel}
                      </label>
                      <textarea
                        id="checkout-gift-message"
                        rows={2}
                        maxLength={300}
                        placeholder={t.giftMessagePh}
                        value={giftMessage}
                        onChange={(e) => setGiftMessage(e.target.value)}
                        className="w-full p-3 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 text-base sm:text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724] resize-y"
                      />
                    </div>
                  )}

                  {totalBottles >= 6 && (
                    <label className="group flex items-start gap-3 cursor-pointer select-none pt-1">
                      <WeVinoCheckbox
                        checked={requestOwc}
                        onChange={(next) => setRequestOwc(next)}
                      />
                      <span className="text-sm text-[#3D3134] leading-snug flex items-start gap-2">
                        <PackageCheck className="w-4 h-4 text-[#785719] shrink-0 mt-0.5" />
                        <span>{t.owcCheckbox}</span>
                      </span>
                    </label>
                  )}
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm font-semibold text-red-800"
                  >
                    {formError}
                  </div>
                )}

                <div className="flex flex-col-reverse sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setFormError("");
                      goToStep(1);
                    }}
                    className="w-full sm:w-auto h-12 px-6 rounded-lg border border-[#5E1724]/20 bg-[#FAF6F0] text-[#5E1724] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>{t.back}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isOver20KgDelivery}
                    onClick={handleStep2Next}
                    className="w-full sm:w-auto sm:flex-1 h-12 px-6 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer shrink-0"
                  >
                    <span>{t.next}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}

            {/* STEP 3: Review, Payment Method Selector, Notes, +18 Terms & Confirm */}
            {step === 3 && (
              <>
                <h2 className="font-editorial text-2xl font-bold text-[#190D10]">
                  {t.step3Title}
                </h2>

                {/* Contact + Delivery Review (flat hairline layout) */}
                <div className="space-y-3 text-sm">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-[#190D10]">
                        {firstName} {lastName}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFormError("");
                          goToStep(1);
                        }}
                        className="text-xs font-bold text-[#5E1724] underline cursor-pointer"
                      >
                        {t.edit}
                      </button>
                    </div>
                    {(companyName.trim() || vatNumber.trim()) && (
                      <p className="text-xs font-semibold text-[#5E1724]">
                        {companyName.trim()}
                        {companyName.trim() && vatNumber.trim() ? " · " : ""}
                        {vatNumber.trim()
                          ? `${t.vatNumberLabel}: ${vatNumber.trim()}`
                          : ""}
                      </p>
                    )}
                    <p className="text-[#3D3134]">
                      {email} {phone ? `· ${phone}` : ""}
                    </p>
                  </div>

                  <div className="border-t border-[#5E1724]/10 pt-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-[#5E1724]">
                        {receiveMethod === "pickup"
                          ? t.pickupOpt
                          : `DPD ${selectedCountry.label[activeLang]} (${parcelCount} ${parcelLabel})`}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFormError("");
                          goToStep(2);
                        }}
                        className="text-xs font-bold text-[#5E1724] underline cursor-pointer"
                      >
                        {t.edit}
                      </button>
                    </div>
                    {receiveMethod === "delivery" && (
                      <p className="text-[#3D3134]">
                        {street}, {postalCode} {city} ({selectedCountry.label[activeLang]})
                      </p>
                    )}
                  </div>

                  {(isGift || (totalBottles >= 6 && requestOwc)) && (
                    <div className="border-t border-[#5E1724]/10 pt-3 space-y-1 text-xs text-[#5E1724]">
                      {isGift && (
                        <p className="flex items-center gap-1.5 font-semibold">
                          <Gift className="w-3.5 h-3.5 shrink-0" />
                          <span>{t.giftBadge}</span>
                        </p>
                      )}
                      {isGift && giftMessage.trim() && (
                        <p className="text-[#3D3134] pl-5">“{giftMessage.trim()}”</p>
                      )}
                      {totalBottles >= 6 && requestOwc && (
                        <p className="flex items-center gap-1.5 font-semibold">
                          <PackageCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>{t.owcBadge}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Explicit Payment Method Selector (stable radio list first, details below) */}
                <div className="border-t border-[#5E1724]/10 pt-5 space-y-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]">
                    {t.paymentMethodLabel}
                  </label>
                  <div className="space-y-2">
                    {stripeAvailable && totalIncl > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          userPickedPaymentRef.current = true;
                          setPaymentMethod("online");
                        }}
                        aria-pressed={paymentMethod === "online"}
                        className={`w-full p-3.5 sm:p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${paymentMethod === "online"
                          ? "bg-[#5E1724] text-white border-[#5E1724] shadow-sm"
                          : "bg-[#FAF6F0] text-[#190D10] border-[#5E1724]/15 hover:border-[#5E1724]/40"
                          }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-1 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            paymentMethod === "online"
                              ? "border-[#E8CFA0]"
                              : "border-[#5E1724]/35 bg-white"
                          }`}
                        >
                          {paymentMethod === "online" && (
                            <span className="w-2 h-2 rounded-full bg-[#E8CFA0]" />
                          )}
                        </span>
                        <CreditCard
                          className={`w-5 h-5 shrink-0 mt-0.5 ${paymentMethod === "online"
                            ? "text-[#E8CFA0]"
                            : "text-[#5E1724]"
                            }`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold">{t.onlineTitle}</p>
                          <p
                            className={`text-xs mt-0.5 leading-relaxed ${paymentMethod === "online"
                              ? "text-[#F2DA9C]"
                              : "text-[#5B4D50]"
                              }`}
                          >
                            {t.onlineDesc}
                          </p>
                        </div>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        userPickedPaymentRef.current = true;
                        setPaymentMethod("sepa");
                      }}
                      aria-pressed={paymentMethod === "sepa"}
                      className={`w-full p-3.5 sm:p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${paymentMethod === "sepa"
                        ? "bg-[#5E1724] text-white border-[#5E1724] shadow-sm"
                        : "bg-[#FAF6F0] text-[#190D10] border-[#5E1724]/15 hover:border-[#5E1724]/40"
                        }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-1 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          paymentMethod === "sepa"
                            ? "border-[#E8CFA0]"
                            : "border-[#5E1724]/35 bg-white"
                        }`}
                      >
                        {paymentMethod === "sepa" && (
                          <span className="w-2 h-2 rounded-full bg-[#E8CFA0]" />
                        )}
                      </span>
                      <Landmark
                        className={`w-5 h-5 shrink-0 mt-0.5 ${paymentMethod === "sepa"
                          ? "text-[#E8CFA0]"
                          : "text-[#5E1724]"
                          }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold">{t.sepaTitle}</p>
                        <p
                          className={`text-xs mt-0.5 leading-relaxed ${paymentMethod === "sepa"
                            ? "text-[#F2DA9C]"
                            : "text-[#5B4D50]"
                            }`}
                        >
                          {t.sepaDesc}
                        </p>
                      </div>
                    </button>

                    {receiveMethod === "pickup" && (
                      <button
                        type="button"
                        onClick={() => {
                          userPickedPaymentRef.current = true;
                          setPaymentMethod("pickup_pay");
                        }}
                        aria-pressed={paymentMethod === "pickup_pay"}
                        className={`w-full p-3.5 sm:p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${paymentMethod === "pickup_pay"
                          ? "bg-[#5E1724] text-white border-[#5E1724] shadow-sm"
                          : "bg-[#FAF6F0] text-[#190D10] border-[#5E1724]/15 hover:border-[#5E1724]/40"
                          }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-1 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            paymentMethod === "pickup_pay"
                              ? "border-[#E8CFA0]"
                              : "border-[#5E1724]/35 bg-white"
                          }`}
                        >
                          {paymentMethod === "pickup_pay" && (
                            <span className="w-2 h-2 rounded-full bg-[#E8CFA0]" />
                          )}
                        </span>
                        <Wallet
                          className={`w-5 h-5 shrink-0 mt-0.5 ${paymentMethod === "pickup_pay"
                            ? "text-[#E8CFA0]"
                            : "text-[#5E1724]"
                            }`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold">{t.pickupPayTitle}</p>
                          <p
                            className={`text-xs mt-0.5 leading-relaxed ${paymentMethod === "pickup_pay"
                              ? "text-[#F2DA9C]"
                              : "text-[#5B4D50]"
                              }`}
                          >
                            {t.pickupPayDesc}
                          </p>
                        </div>
                      </button>
                    )}
                  </div>

                  {/* Stable active payment details panel below selector (no button jumping) */}
                  {stripeAvailable && totalIncl > 0 && (paymentMethod === "online" || Boolean(stripeClientSecret)) && (
                    <div className={paymentMethod === "online" ? "block pt-1" : "hidden"}>
                      <WeVinoStripePaymentBox
                        ref={stripeBoxRef}
                        clientSecret={stripeClientSecret}
                        locale={activeLang}
                        loading={stripeInitLoading}
                        initError={stripeInitError}
                        acceptedTerms={acceptedTerms}
                        onTermsRequired={() => setFormError(t.errTerms)}
                        billingDetails={{
                          name: `${firstName.trim()} ${lastName.trim()}`.trim(),
                          email: email.trim(),
                          phone: phone.trim() || undefined,
                          address: {
                            line1: street.trim() || undefined,
                            city: city.trim() || undefined,
                            postal_code: postalCode.trim() || undefined,
                            country,
                          },
                        }}
                        returnUrl={stripeReturnUrl}
                        onBeforeExpressConfirm={prepareStripeBeforeConfirm}
                        onError={(msg) => setFormError(msg)}
                      />
                    </div>
                  )}

                  {paymentMethod === "sepa" && (
                    <div className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#5E1724]/15 text-xs text-[#3D3134] leading-relaxed flex items-start gap-2.5">
                      <Landmark className="w-4 h-4 text-[#5E1724] shrink-0 mt-0.5" />
                      <span>{t.sepaDesc}</span>
                    </div>
                  )}

                  {paymentMethod === "pickup_pay" && (
                    <div className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#5E1724]/15 text-xs text-[#3D3134] leading-relaxed flex items-start gap-2.5">
                      <Wallet className="w-4 h-4 text-[#5E1724] shrink-0 mt-0.5" />
                      <span>{t.pickupPayDesc}</span>
                    </div>
                  )}
                </div>

                {/* Optional Order Notes */}
                <div className="border-t border-[#5E1724]/10 pt-5 space-y-1.5">
                  <label
                    htmlFor="checkout-notes"
                    className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]"
                  >
                    {t.notesLabel}
                  </label>
                  <textarea
                    id="checkout-notes"
                    rows={3}
                    maxLength={600}
                    placeholder={t.notesPh}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full p-3.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 text-base sm:text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724] resize-y"
                  />
                </div>

                {/* +18 Age & Terms Agreement Checkbox */}
                <label className="group border-t border-[#5E1724]/10 pt-5 flex items-start gap-3 cursor-pointer select-none">
                  <WeVinoCheckbox
                    checked={acceptedTerms}
                    required
                    hasError={formError === t.errTerms}
                    onChange={(next) => {
                      setAcceptedTerms(next);
                      if (next && formError === t.errTerms) {
                        setFormError("");
                      }
                    }}
                  />
                  <span className="text-sm text-[#2D2225] leading-snug flex items-start gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#5E1724] shrink-0 mt-0.5" />
                    <span>{t.termsLabel}</span>
                  </span>
                </label>

                {formError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm font-semibold text-red-800"
                  >
                    {formError}
                  </div>
                )}

                <div className="space-y-3 pt-1">
                  {isOver20KgDelivery ? (
                    <div className="rounded-xl bg-[#FDF6EC] border border-[#C8A253]/60 p-4 space-y-3">
                      <p className="text-xs font-semibold text-[#5E1724] leading-relaxed">
                        {over20KgAlertMsg}
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <Link
                          href={over20KgContactHref}
                          className="w-full sm:flex-1 h-12 px-5 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors no-underline"
                        >
                          <Mail className="w-4 h-4 text-[#DFC078]" />
                          <span>
                            {activeLang === "nl"
                              ? "Offerte aanvragen (> 20 kg)"
                              : activeLang === "en"
                              ? "Request quote (> 20 kg)"
                              : activeLang === "de"
                              ? "Angebot anfragen (> 20 kg)"
                              : "Demander un devis (> 20 kg)"}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setFormError("");
                            goToStep(2);
                          }}
                          className="w-full sm:w-auto h-12 px-5 rounded-lg border border-[#5E1724]/20 bg-white text-[#5E1724] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shrink-0"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>{t.back}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col-reverse sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setFormError("");
                          goToStep(2);
                        }}
                        className="w-full sm:w-auto h-12 px-6 rounded-lg border border-[#5E1724]/20 bg-[#FAF6F0] text-[#5E1724] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shrink-0"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>{t.back}</span>
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleConfirmOrder}
                        className="w-full sm:flex-1 h-12 px-6 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#E8CFA0]" />
                        <span>
                          {submitting ? t.submittingOrder : t.confirmOrder}
                        </span>
                      </button>
                    </div>
                  )}

                  {stripeAvailable && (
                    <WeVinoPaymentBadges className="pt-0.5" />
                  )}

                  <div className="text-center">
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E1724] hover:underline"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>{t.contactHelp}</span>
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Order Summary (Desktop Sticky · Live Quantity Controls + Exact VAT/Shipping Math) */}
          <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-[104px] rounded-xl bg-white border border-[#5E1724]/12 p-6 space-y-4 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-editorial text-2xl font-bold text-[#190D10]">
                  {t.summary}
                </h2>
                <p className="text-xs font-semibold text-[#5E1724]">
                  {totalBottles} {bottleLabel} ·{" "}
                  <span className="font-mono">{totalKg.toFixed(1)} kg</span>
                </p>
              </div>
              {renderVatToggle()}
            </div>
            {renderOrderSummaryBody()}
          </div>
        </div>
      </div>
    </div>
  );
}
