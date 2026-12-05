"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCartStore } from "@/store/useCartStore";
import { ChevronRight, Truck, MapPin, ShieldCheck, Check, Lock } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter, Link } from "@/i18n/routing";
import {
  getShippingServices,
  getLocalizedServiceName,
  getShippingCost,
  isServiceAvailable,
  ParcelMetrics,
} from "@/lib/shipping-config";
import { useRegionStore } from "@/store/useRegionStore";
import { useCheckoutStore } from "@/store/useCheckoutStore";
import { formatPrice } from "@/utils/currency";
import { getProductPrice } from "@/utils/pricing";
import Image from "next/image";
import { trackCheckoutSession } from "@/app/actions/checkout-tracking";
import { LegalGuaranteeNotice } from "@/components/ui/LegalGuaranteeNotice";

const COUNTIES_LIST = [
  "Alba",
  "Arad",
  "Argeș",
  "Bacău",
  "Bihor",
  "Bistrița-Năsăud",
  "Botoșani",
  "Brăila",
  "Brașov",
  "București",
  "Buzău",
  "Călărași",
  "Caraș-Severin",
  "Cluj",
  "Constanța",
  "Covasna",
  "Dâmbovița",
  "Dolj",
  "Galați",
  "Giurgiu",
  "Gorj",
  "Harghita",
  "Hunedoara",
  "Ialomița",
  "Iași",
  "Ilfov",
  "Maramureș",
  "Mehedinți",
  "Mureș",
  "Neamț",
  "Olt",
  "Prahova",
  "Sălaj",
  "Satu Mare",
  "Sibiu",
  "Suceava",
  "Teleorman",
  "Timiș",
  "Tulcea",
  "Vâlcea",
  "Vaslui",
  "Vrancea",
];

const COUNTRY_DATA: Record<
  string,
  { name: string; flag: string; prefix: string; placeholder: string }
> = {
  RO: {
    name: "România",
    flag: "https://flagcdn.com/w40/ro.png",
    prefix: "+40",
    placeholder: "07XX XXX XXX",
  },
  HU: {
    name: "Ungaria",
    flag: "https://flagcdn.com/w40/hu.png",
    prefix: "+36",
    placeholder: "20 XXX XXXX",
  },
  BG: {
    name: "Bulgaria",
    flag: "https://flagcdn.com/w40/bg.png",
    prefix: "+359",
    placeholder: "8X XXX XXXX",
  },
  CZ: {
    name: "Cehia",
    flag: "https://flagcdn.com/w40/cz.png",
    prefix: "+420",
    placeholder: "XXX XXX XXX",
  },
  SK: {
    name: "Slovacia",
    flag: "https://flagcdn.com/w40/sk.png",
    prefix: "+421",
    placeholder: "9XX XXX XXX",
  },
  PL: {
    name: "Polonia",
    flag: "https://flagcdn.com/w40/pl.png",
    prefix: "+48",
    placeholder: "XXX XXX XXX",
  },
  DE: {
    name: "Germania",
    flag: "https://flagcdn.com/w40/de.png",
    prefix: "+49",
    placeholder: "1XX XXXXXXX",
  },
  AT: {
    name: "Austria",
    flag: "https://flagcdn.com/w40/at.png",
    prefix: "+43",
    placeholder: "6XX XXXXXXX",
  },
  IT: {
    name: "Italia",
    flag: "https://flagcdn.com/w40/it.png",
    prefix: "+39",
    placeholder: "3XX XXXXXXX",
  },
  FR: {
    name: "Franța",
    flag: "https://flagcdn.com/w40/fr.png",
    prefix: "+33",
    placeholder: "06 12 34 56 78",
  },
  GR: {
    name: "Grecia",
    flag: "https://flagcdn.com/w40/gr.png",
    prefix: "+30",
    placeholder: "69X XXX XXXX",
  },
  BE: {
    name: "Belgia",
    flag: "https://flagcdn.com/w40/be.png",
    prefix: "+32",
    placeholder: "04XX XX XX XX",
  },
  NL: {
    name: "Olanda",
    flag: "https://flagcdn.com/w40/nl.png",
    prefix: "+31",
    placeholder: "06 1234 5678",
  },
  HR: {
    name: "Croația",
    flag: "https://flagcdn.com/w40/hr.png",
    prefix: "+385",
    placeholder: "09X XXX XXXX",
  },
  SI: {
    name: "Slovenia",
    flag: "https://flagcdn.com/w40/si.png",
    prefix: "+386",
    placeholder: "0XX XXX XXX",
  },
  ES: {
    name: "Spania",
    flag: "https://flagcdn.com/w40/es.png",
    prefix: "+34",
    placeholder: "6XX XXX XXX",
  },
  PT: {
    name: "Portugalia",
    flag: "https://flagcdn.com/w40/pt.png",
    prefix: "+351",
    placeholder: "9XX XXX XXX",
  },
  GB: {
    name: "UK",
    flag: "https://flagcdn.com/w40/gb.png",
    prefix: "+44",
    placeholder: "7XXX XXXXXX",
  },
  SE: {
    name: "Suedia",
    flag: "https://flagcdn.com/w40/se.png",
    prefix: "+46",
    placeholder: "7X XXX XX XX",
  },
  FI: {
    name: "Finlanda",
    flag: "https://flagcdn.com/w40/fi.png",
    prefix: "+358",
    placeholder: "4X XXX XX XX",
  },
  EE: {
    name: "Estonia",
    flag: "https://flagcdn.com/w40/ee.png",
    prefix: "+372",
    placeholder: "5X XXX XXX",
  },
  LV: {
    name: "Letonia",
    flag: "https://flagcdn.com/w40/lv.png",
    prefix: "+371",
    placeholder: "2X XXX XXX",
  },
  LT: {
    name: "Lituania",
    flag: "https://flagcdn.com/w40/lt.png",
    prefix: "+370",
    placeholder: "6X XXX XXX",
  },
  LU: {
    name: "Luxemburg",
    flag: "https://flagcdn.com/w40/lu.png",
    prefix: "+352",
    placeholder: "6XX XXX XXX",
  },
  CY: {
    name: "Cipru",
    flag: "https://flagcdn.com/w40/cy.png",
    prefix: "+357",
    placeholder: "9X XXX XXX",
  },
};

declare global {
  interface Window {
    Packeta: any;
    google: any;
  }
}

interface CustomSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string; icon?: string }[];
  placeholder?: string;
  error?: boolean;
}

const CustomSelect = ({
  value,
  onChange,
  options,
  placeholder,
  error,
  label,
}: CustomSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const sortedOptions = useMemo(() => {
    return [...options].sort((a, b) =>
      a.label.localeCompare(b.label, "ro", { sensitivity: "base" }),
    );
  }, [options]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === "Escape") {
      setIsOpen(false);
      return;
    }

    // Jump-to-letter logic
    if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
      const char = e.key.toLowerCase();
      const nextSearchTerm = searchTerm + char;
      setSearchTerm(nextSearchTerm);

      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = setTimeout(() => setSearchTerm(""), 1000);

      const matchIndex = sortedOptions.findIndex((opt) =>
        opt.label.toLowerCase().startsWith(nextSearchTerm),
      );

      if (matchIndex !== -1 && scrollRef.current) {
        const itemElement = scrollRef.current.querySelector(
          `[data-index="${matchIndex}"]`,
        ) as HTMLElement;
        if (itemElement) {
          itemElement.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }
      }
    }
  };

  const selectedOption = sortedOptions.find((opt) => opt.value === value);

  return (
    <div className="space-y-2" ref={containerRef} onKeyDown={handleKeyDown}>
      {label && (
        <Label
          className={`text-xs md:text-sm font-bold uppercase tracking-wider ml-1 transition-colors ${error ? "text-red-600" : "text-zinc-800"}`}
        >
          {label}
        </Label>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full h-14 md:h-15 px-5 bg-white border-2 rounded-2xl text-sm font-bold flex items-center justify-between transition-all outline-none cursor-pointer ${error ? "border-red-500 bg-red-50 text-red-900" : "border-zinc-200 hover:border-zinc-300 focus:border-[#4A5D23] shadow-xs"}`}
        >
          <div className="flex items-center gap-2.5 overflow-hidden text-left">
            {selectedOption?.icon && (
              <Image
                src={selectedOption.icon}
                alt=""
                width={22}
                height={16}
                className="w-5.5 h-auto rounded-[2px] shadow-2xs shrink-0"
                style={{ height: "auto" }}
                unoptimized
              />
            )}
            <span
              className={!selectedOption ? "text-zinc-500 font-medium" : "text-zinc-950 font-bold"}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </div>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="text-zinc-600"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M19 9l-7 7-7-7"
              ></path>
            </svg>
          </motion.div>
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute z-[100] w-full mt-2 bg-white border-2 border-zinc-200 rounded-2xl shadow-2xl overflow-hidden max-h-72 overflow-y-auto premium-scrollbar"
              ref={scrollRef}
            >
              <div className="p-1.5">
                {sortedOptions.map((opt, idx) => (
                  <button
                    key={opt.value}
                    data-index={idx}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm font-bold transition-all rounded-xl hover:bg-zinc-100 text-left cursor-pointer ${value === opt.value ? "bg-[#4A5D23]/10 text-[#4A5D23] font-black" : "text-zinc-800"}`}
                  >
                    {opt.icon && (
                      <Image
                        src={opt.icon}
                        alt=""
                        width={22}
                        height={16}
                        className="w-5.5 h-auto rounded-[2px] shadow-xs shrink-0"
                        style={{ height: "auto" }}
                        unoptimized
                      />
                    )}
                    <span className="truncate">{opt.label}</span>
                    {value === opt.value && (
                      <div className="ml-auto w-2 h-2 rounded-full bg-[#4A5D23] flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const CustomPrefixSelect = ({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: any[];
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const sortedOptions = useMemo(() => {
    return [...options].sort((a, b) =>
      a.label.localeCompare(b.label, "ro", { sensitivity: "base" }),
    );
  }, [options]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
      const char = e.key.toLowerCase();
      const nextSearchTerm = searchTerm + char;
      setSearchTerm(nextSearchTerm);

      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = setTimeout(() => setSearchTerm(""), 1000);

      const matchIndex = sortedOptions.findIndex((opt) =>
        opt.label.toLowerCase().startsWith(nextSearchTerm),
      );

      if (matchIndex !== -1 && scrollRef.current) {
        const itemElement = scrollRef.current.querySelector(
          `[data-index="${matchIndex}"]`,
        ) as HTMLElement;
        if (itemElement) {
          itemElement.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }
      }
    }
  };

  return (
    <div
      className="h-full relative"
      ref={containerRef}
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 px-4 h-full cursor-pointer hover:bg-zinc-100 transition-colors rounded-l-2xl outline-none border-r-2 border-zinc-200"
      >
        <div className="w-6 shadow-xs rounded-[2px] overflow-hidden border border-black/10">
          {selectedOption?.icon && (
            <Image
              src={selectedOption.icon}
              alt=""
              width={24}
              height={18}
              className="w-full h-auto block"
              style={{ height: "auto" }}
              unoptimized
            />
          )}
        </div>
        <span className="text-sm font-black text-zinc-950 leading-none">
          {selectedOption?.label}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          className="text-zinc-600"
        >
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
              d="M19 9l-7 7-7-7"
            ></path>
          </svg>
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute left-0 bottom-full mb-2 w-52 bg-white border-2 border-zinc-200 rounded-2xl shadow-2xl overflow-hidden z-[110] max-h-64 overflow-y-auto premium-scrollbar"
            ref={scrollRef}
          >
            <div className="p-1.5">
              {sortedOptions.map((opt, idx) => (
                <button
                  key={opt.value}
                  data-index={idx}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 text-xs font-bold transition-all rounded-xl hover:bg-zinc-100 text-left cursor-pointer ${value === opt.value ? "bg-[#4A5D23]/10 text-[#4A5D23] font-black" : "text-zinc-800"}`}
                >
                  <Image
                    src={opt.icon}
                    alt=""
                    width={22}
                    height={16}
                    className="w-5.5 h-auto rounded-[2px] shadow-xs shrink-0"
                    style={{ height: "auto" }}
                    unoptimized
                  />
                  <span>
                    {opt.value} ({opt.label})
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface CheckoutFormProps {
  currentStep: number;
  setCurrentStep: (step: number) => void;
  setIsStep1Valid: (valid: boolean) => void;
  setIsStep2Valid: (valid: boolean) => void;
  paymentMethod: "cod" | "netopia";
  setPaymentMethod: (method: "cod" | "netopia") => void;
  csrfToken: string;
  checkoutControls?: {
    enable_home_delivery: boolean;
    enable_locker: boolean;
    enable_cod: boolean;
    enable_card: boolean;
    enable_ro_sameday?: boolean;
    enable_ro_sameday_locker?: boolean;
    enable_ro_fan?: boolean;
    enable_ro_fanbox?: boolean;
    enable_ro_cargus?: boolean;
    disabled_intl_countries?: string[];
  };
}

export default function CheckoutForm({
  currentStep,
  setCurrentStep,
  setIsStep1Valid,
  setIsStep2Valid,
  paymentMethod,
  setPaymentMethod,
  csrfToken,
  checkoutControls = {
    enable_home_delivery: true,
    enable_locker: false,
    enable_cod: true,
    enable_card: false,
    enable_ro_sameday: true,
    enable_ro_sameday_locker: true,
    enable_ro_fan: false,
    enable_ro_fanbox: false,
    enable_ro_cargus: false,
    disabled_intl_countries: [],
  },
}: CheckoutFormProps) {
  const t = useTranslations("Checkout");
  const locale = useLocale();
  const router = useRouter();
  // Hooks removed from here - will be used in StripePaymentSection
  const { items, appliedCoupon } = useCartStore();

  // Detect if any cart item is a preorder product
  const hasPreorderItem = items.some((item) =>
    Boolean(
      (item as any).metadata?.is_preorder ||
      (item as any).badge?.toLowerCase().includes('precomand')
    )
  );
  const { currency } = useRegionStore();

  const {
    email,
    setEmail,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    line1,
    setLine1,
    line2,
    setLine2,
    city,
    setCity,
    state,
    setState,
    postalCode,
    setPostalCode,
    phone,
    setPhone,
    country,
    setCountry,
    phoneCountry,
    setPhoneCountry,
    shippingType,
    setShippingType,
    selectedServiceId,
    setSelectedServiceId,
    selectedBranches,
    setSelectedBranch,
    priorityProcessing,
    setPriorityProcessing,
    giftWrap,
    setGiftWrap,
    giftMessage,
    setGiftMessage,
  } = useCheckoutStore();

  const [loading, setLoading] = useState(false);
  const isFirstRender = useRef(true);
  const [isUpdatingPaymentInfo, setIsUpdatingPaymentInfo] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [agreedToMarketing, setAgreedToMarketing] = useState(false);
  const [animateTerms, setAnimateTerms] = useState(false);

  const triggerTermsError = useCallback(() => {
    setAnimateTerms(true);
    setTimeout(() => setAnimateTerms(false), 500);
  }, []);

  // Custom Autocomplete State
  const addressInputRef = useRef<HTMLInputElement>(null);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const autocompleteServiceRef = useRef<any>(null);
  const placesServiceRef = useRef<any>(null);

  const [errors, setErrors] = useState<{
    email?: boolean;
    address?: boolean;
    phone?: boolean;
    name?: boolean;
    state?: boolean;
  }>({});

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("checkout-shipping-change", {
          detail: { country, shippingType, step: currentStep },
        }),
      );
    }
  }, [country, shippingType, currentStep]);

  const pacStyles = `
    .pac-container { z-index: 10000 !important; border-radius: 16px !important; }
  `;

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://widget.packeta.com/v6/www/js/library.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Ensure extra options are ALWAYS opted-out by default when starting checkout
  useEffect(() => {
    setPriorityProcessing(false);
    setGiftWrap(false);
    setGiftMessage("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    const isNameValid =
      firstName.trim().length > 1 && lastName.trim().length > 1;
    const isAddressValid =
      line1.trim().length > 3 &&
      city.trim().length > 1 &&
      phone.trim().length > 5;

    setIsStep1Valid(!!(isEmailValid && isNameValid && isAddressValid));

    const isStep2Valid =
      !!selectedServiceId &&
      (shippingType === "hd" ||
        (shippingType === "pudo" && !!selectedBranches[selectedServiceId]));
    setIsStep2Valid(isStep2Valid);
  }, [
    email,
    firstName,
    lastName,
    line1,
    city,
    phone,
    selectedServiceId,
    shippingType,
    selectedBranches,
    setIsStep1Valid,
    setIsStep2Valid,
  ]);

  useEffect(() => {
    // Skip clearing on initial mount so we don't wipe out persisted state from useCheckoutStore
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setLine1("");
    setLine2("");
    setCity("");
    setState("");
    setPostalCode("");
    setPhoneCountry(country);
  }, [
    country,
    setLine1,
    setLine2,
    setCity,
    setState,
    setPostalCode,
    setPhoneCountry,
  ]);

  useEffect(() => {
    if (country !== "RO" && paymentMethod === "cod") {
      setPaymentMethod("netopia");
    }
    // Preorder items require card payment only
    if (hasPreorderItem && paymentMethod === "cod") {
      setPaymentMethod("netopia");
    }
  }, [country, paymentMethod, setPaymentMethod, hasPreorderItem]);

  useEffect(() => {
    if (currentStep === 2) {
      const hdServices = getShippingServices(country, "hd");
      if (
        hdServices.length > 0 &&
        (!selectedServiceId || (shippingType === "pudo" && !process.env.NEXT_PUBLIC_PACKETA_API_KEY))
      ) {
        setShippingType("hd");
        setSelectedServiceId(hdServices[0].id);
      }
    }
  }, [currentStep, country, selectedServiceId, shippingType, setSelectedServiceId, setShippingType]);

  // 🚀 PROACTIVE ABANDONED CART TRACKING: Track as soon as customer provides valid email or phone
  const trackSessionSilently = useCallback(() => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || items.length === 0) {
      return;
    }
    try {
      const cartItemsPayload = items.map((item) => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        image: item.image,
        selectedVariant: item.selectedVariant || null,
      }));

      const totalAmount = items.reduce((acc, item) => {
        const itemPrice =
          typeof item.price === "number"
            ? item.price
            : Number(item.price[currency]) || Number(item.price["RON"]) || 0;
        return acc + itemPrice * item.quantity;
      }, 0);

      const formattedPhone = phone
        ? (COUNTRY_DATA[phoneCountry]?.prefix || "") + phone.replace(/^0/, "")
        : "";

      trackCheckoutSession({
        email: email.trim(),
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        phone: formattedPhone || undefined,
        line1: line1.trim() || undefined,
        line2: line2 || undefined,
        city: city.trim() || undefined,
        state: state || undefined,
        postalCode: postalCode.trim() || undefined,
        country,
        shippingType,
        carrierId: selectedServiceId || undefined,
        branchId: selectedBranches[selectedServiceId]?.id || undefined,
        branchName: selectedBranches[selectedServiceId]?.name || undefined,
        items: cartItemsPayload,
        totalAmount,
        currency,
      }).catch(() => {});
    } catch {
      // Non-blocking
    }
  }, [
    email,
    firstName,
    lastName,
    phone,
    phoneCountry,
    line1,
    line2,
    city,
    state,
    postalCode,
    country,
    shippingType,
    selectedServiceId,
    selectedBranches,
    items,
    currency,
  ]);

  useEffect(() => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return;
    const timer = setTimeout(() => {
      trackSessionSilently();
    }, 2000);
    return () => clearTimeout(timer);
  }, [email, trackSessionSilently]);

  const handlePredictionSelect = useCallback(
    (prediction: any) => {
      if (!window.google?.maps?.places) return;

      if (!placesServiceRef.current) {
        placesServiceRef.current = new window.google.maps.places.PlacesService(
          document.createElement("div"),
        );
      }

      placesServiceRef.current.getDetails(
        {
          placeId: prediction.place_id,
          fields: ["address_components", "formatted_address"],
        },
        (place: any) => {
          if (!place?.address_components) return;

          let streetNumber = "";
          let route = "";
          let locality = "";
          let postalTown = "";
          let adminArea = "";
          let postCode = "";

          for (const component of place.address_components) {
            const types = component.types;
            if (types.includes("street_number"))
              streetNumber = component.long_name;
            if (types.includes("route")) route = component.long_name;
            if (types.includes("locality")) locality = component.long_name;
            if (types.includes("postal_town")) postalTown = component.long_name;
            if (types.includes("administrative_area_level_1"))
              adminArea = component.long_name;
            if (
              types.includes("postal_code") ||
              types.includes("postal_code_prefix")
            )
              postCode = component.long_name;
          }

          // Safe Fallback: Extract from formatted_address for RO only if a clear 6-digit pattern is found
          if (!postCode && country === "RO") {
            const zipMatch = place.formatted_address.match(/,?\s?(\d{6})\b/);
            if (zipMatch) postCode = zipMatch[1];
          }

          // Use the first part of the formatted address for line1 (more complete than reconstructing route+number)
          const addressParts = place.formatted_address.split(",");
          setLine1(addressParts[0]);

          setCity(postalTown || locality);
          if (adminArea) {
            if (country === "RO") {
              const matchedCounty = COUNTIES_LIST.find(
                (c) =>
                  adminArea.toLowerCase().includes(c.toLowerCase()) ||
                  c.toLowerCase().includes(adminArea.toLowerCase()),
              );
              if (matchedCounty) setState(matchedCounty);
            } else {
              setState(adminArea);
            }
          }
          if (postCode) setPostalCode(postCode);
          setShowSuggestions(false);
          setPredictions([]); // Clear predictions to ensure dropdown closes
        },
      );
    },
    [country],
  );

  const fetchPredictions = useCallback(
    (input: string) => {
      if (!input || input.length < 3 || !window.google?.maps?.places) {
        setPredictions([]);
        return;
      }

      if (!autocompleteServiceRef.current) {
        autocompleteServiceRef.current =
          new window.google.maps.places.AutocompleteService();
      }

      autocompleteServiceRef.current.getPlacePredictions(
        {
          input,
          componentRestrictions: { country: country.toLowerCase() },
          types: ["address"],
        },
        (results: any) => {
          setPredictions(results || []);
          setShowSuggestions(!!results && results.length > 0);
        },
      );
    },
    [country],
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        addressInputRef.current &&
        !addressInputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
      currentStep !== 1
    )
      return;

    // Check if script is already in the document
    const SCRIPT_ID = "google-maps-script";
    if (document.getElementById(SCRIPT_ID)) return;

    if (!window.google?.maps?.places) {
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places`;
      script.async = true;
      document.head.appendChild(script);
    }
  }, [currentStep]);

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 250, behavior: "smooth" });
    }
  };

  const openPacketaWidget = (forcedId?: string) => {
    if (!window.Packeta) {
      setMessage(t("loading_shipping"));
      return;
    }
    const countryToUse = country.toLowerCase();
    const carrierIdToUse = forcedId || selectedServiceId;
    const languageToUse =
      countryToUse === "ro"
        ? "ro"
        : countryToUse === "de"
          ? "de"
          : countryToUse === "hu"
            ? "hu"
            : countryToUse === "cz"
              ? "cs"
              : countryToUse === "sk"
                ? "sk"
                : "en";

    // Target courier/service ID (7455 = Sameday Easybox, 32428 = FANbox)
    const targetCarrierId = carrierIdToUse || (countryToUse === "ro" ? "7455" : undefined);
    const isPacketaSpecificCarrier = targetCarrierId === "7455" || targetCarrierId === "32428";

    // Configure Packeta Widget:
    // 1. 'carriers': directly instructs Packeta WPS backend to query ONLY points belonging to this carrier network
    // 2. 'vendors': configures the widget UI to filter strictly by this carrier and mark it selected
    const options: any = {
      apiKey: process.env.NEXT_PUBLIC_PACKETA_API_KEY,
      language: languageToUse,
      country: countryToUse,
    };

    if (isPacketaSpecificCarrier) {
      options.carriers = String(targetCarrierId);
      options.vendors = [
        {
          country: countryToUse,
          carrierId: String(targetCarrierId),
          selected: true,
        },
      ];
    } else if (countryToUse === "ro") {
      options.carriers = "7455";
      options.vendors = [
        {
          country: "ro",
          carrierId: "7455",
          selected: true,
        },
      ];
    } else {
      options.vendors = [
        {
          country: countryToUse,
          selected: true,
        },
      ];
    }

    // Lock body scroll while widget is open
    document.body.style.overflow = "hidden";

    window.Packeta.Widget.pick(
      options.apiKey,
      (point: any) => {
        // Unlock body scroll when widget closes
        document.body.style.overflow = "";

        if (point) {
          console.log("Selected PUDO point:", point, "for targetCarrierId:", targetCarrierId);

          // 🛡️ STRICT LOCKER CARRIER VALIDATION
          // Guarantee that only lockers belonging to the selected courier network can be selected
          if (targetCarrierId === "7455") {
            const isSameday = point.carrierId && String(point.carrierId) === "7455";
            if (!isSameday) {
              setMessage(
                "Ați selectat Sameday Easybox. Vă rugăm să alegeți un locker din rețeaua Sameday Easybox."
              );
              return;
            }
          } else if (targetCarrierId === "32428") {
            const isFanbox = point.carrierId && String(point.carrierId) === "32428";
            if (!isFanbox) {
              setMessage(
                "Ați selectat FANbox. Vă rugăm să alegeți un locker din rețeaua FANbox."
              );
              return;
            }
          }

          if (targetCarrierId && targetCarrierId !== selectedServiceId) {
            setSelectedServiceId(targetCarrierId);
          }

          setSelectedBranch(targetCarrierId!, {
            id: point.carrierPickupPoint
              ? String(point.carrierPickupPoint)
              : String(point.id),
            name: point.name,
          });
          setMessage(null);
        }
      },
      options,
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (currentStep === 1) {
      const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
      const isNameValid =
        firstName.trim().length > 1 && lastName.trim().length > 1;
      const isAddressValid = line1.trim().length > 3 && city.trim().length > 1;
      const isPhoneValid = phone.trim().length > 5;
      const isStateValid = country !== "RO" || !!state;

      const newErrors = {
        email: !isEmailValid,
        name: !isNameValid,
        address: !isAddressValid,
        phone: !isPhoneValid,
        state: !isStateValid,
      };
      setErrors(newErrors);

      if (Object.values(newErrors).some((v) => v)) {
        setMessage(t("validation_error"));
        return;
      }
      setErrors({});
      setMessage(null);

      // 🚀 GDPR COMPLIANT ABANDONED CART TRACKING
      // Validate and send tracking request to Supabase asynchronously
      try {
        const cartItemsPayload = items.map((item) => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          image: item.image,
          selectedVariant: item.selectedVariant || null,
        }));

        const totalAmount = items.reduce((acc, item) => {
          const itemPrice =
            typeof item.price === "number"
              ? item.price
              : Number(item.price[currency]) || Number(item.price["RON"]) || 0;
          return acc + itemPrice * item.quantity;
        }, 0);

        trackCheckoutSession({
          email: email.trim(),
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone:
            (COUNTRY_DATA[phoneCountry]?.prefix || "") +
            phone.replace(/^0/, ""),
          line1: line1.trim(),
          line2: line2 || "",
          city: city.trim(),
          state: state || "",
          postalCode: postalCode.trim(),
          country,
          shippingType,
          carrierId: selectedServiceId || undefined,
          branchId: selectedBranches[selectedServiceId]?.id || undefined,
          branchName: selectedBranches[selectedServiceId]?.name || undefined,
          items: cartItemsPayload,
          totalAmount,
          currency,
        }).catch((err) => {
          console.warn(
            "⚠️ [GDPR Abandoned Cart] background track failed:",
            err,
          );
        });
      } catch (trackErr) {
        console.warn(
          "⚠️ [GDPR Abandoned Cart] Failed preparing track data:",
          trackErr,
        );
      }

      setCurrentStep(2);
      window.scrollTo({ top: 250, behavior: "smooth" });
      return;
    }

    if (currentStep === 2) {
      const hasPacketa = Boolean(process.env.NEXT_PUBLIC_PACKETA_API_KEY);
      if (shippingType === "pudo") {
        if (!hasPacketa) {
          setMessage("Momentan livrarea la Locker / Easybox este în curs de activare. Vă rugăm să alegeți Livrare prin Curier la Adresă.");
          setShippingType("hd");
          return;
        }
        if (!selectedBranches[selectedServiceId]) {
          setMessage(t("choose_pickup"));
          return;
        }
      }

      // ⚡ INSTANT TRANSITION
      setCurrentStep(3);
      window.scrollTo({ top: 250, behavior: "smooth" });
      setMessage(null);

      return;
    }

    if (currentStep === 3) {
      // ⚡ INSTANT TRANSITION
      setCurrentStep(4);
      window.scrollTo({ top: 250, behavior: "smooth" });
      setMessage(null);

      return;
    }

    if (paymentMethod === "netopia") {
      if (!agreedToTerms) {
        triggerTermsError();
        return;
      }
      setLoading(true);
      try {
        const res = await fetch("/api/checkout/netopia", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-csrf-token": csrfToken || "",
          },
          body: JSON.stringify({
            email,
            firstName,
            lastName,
            phone:
              (COUNTRY_DATA[phoneCountry]?.prefix || "") +
              phone.replace(/^0/, ""),
            line1,
            line2,
            city,
            state,
            postal_code: postalCode,
            country,
            shipping_type: shippingType,
            carrier_id: selectedServiceId,
            branch_id: selectedBranches[selectedServiceId]?.id || "",
            branch_name: selectedBranches[selectedServiceId]?.name || "",
            items: items.map((i) => ({
              id: i.id,
              name: i.name,
              quantity: i.quantity,
              image: i.image,
              price: (i as any).price,
              selectedVariant: i.selectedVariant,
              variant: (i as any).variant,
            })),
            currency: "RON",
            locale,
            couponCode: appliedCoupon?.code?.trim()?.toUpperCase(),
            priority_processing: priorityProcessing,
            gift_packaging: giftWrap,
            gift_message: giftWrap ? giftMessage.trim() : "",
          }),
        });
        const data = await res.json();
        if (res.ok && data.paymentUrl) {
          sessionStorage.removeItem("primeratop_checkout_form");
          window.location.href = data.paymentUrl;
        } else {
          setMessage(
            `Eroare plată card: ${data.error || "Te rugăm să încerci din nou."}`,
          );
        }
      } catch (err) {
        setMessage(
          `Eroare sistem: ${err instanceof Error ? err.message : "Te rugăm să încerci din nou."}`,
        );
      }
      setLoading(false);
      return;
    }

    setLoading(true);

    if (country === "RO" && paymentMethod === "cod") {
      try {
        const res = await fetch("/api/checkout/cod", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-csrf-token": csrfToken || "",
          },
          body: JSON.stringify({
            email,
            firstName,
            lastName,
            phone:
              (COUNTRY_DATA[phoneCountry]?.prefix || "") +
              phone.replace(/^0/, ""),
            line1,
            line2,
            city,
            state,
            postal_code: postalCode,
            country,
            shipping_type: shippingType,
            carrier_id: selectedServiceId,
            branch_id: selectedBranches[selectedServiceId]?.id || "",
            branch_name: selectedBranches[selectedServiceId]?.name || "",
            items: items.map((i) => ({
              id: i.id,
              name: i.name,
              quantity: i.quantity,
              image: i.image,
              price: (i as any).price,
              selectedVariant: i.selectedVariant,
              variant: (i as any).variant,
            })),
            currency: "RON",
            locale,
            couponCode: appliedCoupon?.code?.trim()?.toUpperCase(),
            priority_processing: priorityProcessing,
            gift_packaging: giftWrap,
            gift_message: giftWrap ? giftMessage.trim() : "",
          }),
        });

        if (res.ok) {
          const data = await res.json();
          sessionStorage.removeItem("primeratop_checkout_form");
          router.push(`/checkout/success?type=cod&order_id=${data.orderId}`);
        } else {
          const errData = await res.json().catch(() => ({}));
          setMessage(
            `Eroare Backend: ${errData.error || t("error_processing")}`,
          );
        }
      } catch (err) {
        setMessage(
          `Eroare Sistem: ${err instanceof Error ? err.message : t("error_processing")}`,
        );
      }
      setLoading(false);
      return;
    }
  };

  const stepVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
  };

  return (
    <form onSubmit={handleSubmit} className="w-full" noValidate>
      <style dangerouslySetInnerHTML={{ __html: pacStyles }} />

      <AnimatePresence mode="wait">
        {currentStep === 1 && (
          <motion.div
            key="step1"
            variants={stepVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="space-y-6 bg-white p-6 md:p-8 rounded-[2.5rem] border-2 border-zinc-200 shadow-md"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-zinc-950">
                {t("shipping_title")}
              </h3>
              <span className="text-xs md:text-sm font-black uppercase tracking-wider text-[#4A5D23]">
                {t("step_label", { current: 1, total: 4 })}
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs md:text-sm font-bold uppercase tracking-wider text-zinc-800 ml-1">
                  Email <span className="text-red-600">*</span>
                </Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={trackSessionSilently}
                  placeholder="exemplu: alex@gmail.com"
                  className="rounded-2xl h-14 md:h-15 bg-white border-2 border-zinc-200 hover:border-zinc-300 focus:border-[#4A5D23] text-sm md:text-base font-medium text-zinc-950 shadow-xs px-5"
                />
                <p className="text-xs text-zinc-600 font-semibold leading-normal px-2 mt-1 select-none flex items-center gap-1.5">
                  <Lock size={12} className="shrink-0 text-zinc-500" />
                  <span>{t("abandoned_cart_disclosure")}</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs md:text-sm font-bold uppercase tracking-wider text-zinc-800 ml-1">
                    {t("first_name")} <span className="text-red-600">*</span>
                  </Label>
                  <Input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Prenume (ex: Andrei)"
                    className="rounded-2xl h-14 md:h-15 bg-white border-2 border-zinc-200 hover:border-zinc-300 focus:border-[#4A5D23] text-sm md:text-base font-medium text-zinc-950 shadow-xs px-5"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs md:text-sm font-bold uppercase tracking-wider text-zinc-800 ml-1">
                    {t("last_name")} <span className="text-red-600">*</span>
                  </Label>
                  <Input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Nume (ex: Popescu)"
                    className="rounded-2xl h-14 md:h-15 bg-white border-2 border-zinc-200 hover:border-zinc-300 focus:border-[#4A5D23] text-sm md:text-base font-medium text-zinc-950 shadow-xs px-5"
                  />
                </div>
              </div>

              <CustomSelect
                label={t("country_label")}
                value={country}
                onChange={setCountry}
                options={Object.keys(COUNTRY_DATA)
                  .filter(code => code === 'RO' || !checkoutControls.disabled_intl_countries?.includes(code))
                  .map((code) => ({
                    label: COUNTRY_DATA[code].name,
                    value: code,
                    icon: COUNTRY_DATA[code].flag,
                  }))}
              />

              <div className="space-y-2 relative">
                <Label className="text-xs md:text-sm font-bold uppercase tracking-wider text-zinc-800 ml-1">
                  {t("address")} <span className="text-red-600">*</span>
                </Label>
                <input
                  ref={addressInputRef}
                  value={line1}
                  onChange={(e) => {
                    setLine1(e.target.value);
                    fetchPredictions(e.target.value);
                  }}
                  onFocus={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    line1.length >= 3 && setShowSuggestions(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.stopPropagation();
                    }
                  }}
                  placeholder={t("street_placeholder")}
                  className="w-full h-14 md:h-15 px-5 bg-white border-2 border-zinc-200 hover:border-zinc-300 rounded-2xl text-sm md:text-base font-medium text-zinc-950 focus:border-[#4A5D23] outline-none shadow-xs"
                  autoComplete="off"
                />

                <AnimatePresence>
                  {showSuggestions && predictions.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 right-0 z-[1000] mt-2 bg-white border-2 border-zinc-200 rounded-3xl shadow-2xl overflow-hidden"
                    >
                      {predictions.map((p, idx) => (
                        <div
                          key={p.place_id}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handlePredictionSelect(p);
                          }}
                          className={`p-4 flex items-start gap-3 cursor-pointer hover:bg-zinc-50 ${idx !== predictions.length - 1 ? "border-b border-zinc-100" : ""}`}
                        >
                          <MapPin className="w-5 h-5 text-[#4A5D23] shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-zinc-950 truncate">
                              {p.structured_formatting.main_text}
                            </p>
                            <p className="text-xs text-zinc-600 font-semibold truncate">
                              {p.structured_formatting.secondary_text}
                            </p>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {country === "RO" && (
                <CustomSelect
                  label={t("county")}
                  value={state}
                  onChange={setState}
                  options={COUNTIES_LIST.map((c) => ({ label: c, value: c }))}
                  placeholder={t("select_county")}
                  error={errors.state}
                />
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs md:text-sm font-bold uppercase tracking-wider text-zinc-800 ml-1">
                    {t("city_label")} <span className="text-red-600">*</span>
                  </Label>
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Localitate / Oraș"
                    className="rounded-2xl h-14 md:h-15 bg-white border-2 border-zinc-200 hover:border-zinc-300 focus:border-[#4A5D23] text-sm md:text-base font-medium text-zinc-950 shadow-xs px-5"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs md:text-sm font-bold uppercase tracking-wider text-zinc-800 ml-1">
                    {t("postal_code_label")}
                  </Label>
                  <Input
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="Cod poștal (opțional)"
                    className="rounded-2xl h-14 md:h-15 bg-white border-2 border-zinc-200 hover:border-zinc-300 focus:border-[#4A5D23] text-sm md:text-base font-medium text-zinc-950 shadow-xs px-5"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs md:text-sm font-bold uppercase tracking-wider text-zinc-800 ml-1">
                  {t("phone_label")} <span className="text-red-600">*</span>
                </Label>
                <div className="flex h-14 md:h-15 bg-white border-2 border-zinc-200 hover:border-zinc-300 focus-within:border-[#4A5D23] rounded-2xl relative shadow-xs">
                  <CustomPrefixSelect
                    value={phoneCountry}
                    onChange={setPhoneCountry}
                    options={Object.keys(COUNTRY_DATA).map((code) => ({
                      label: COUNTRY_DATA[code].prefix,
                      value: code,
                      icon: COUNTRY_DATA[code].flag,
                    }))}
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/[^0-9]/g, ""))
                    }
                    placeholder={COUNTRY_DATA[phoneCountry].placeholder}
                    className="flex-1 px-4 bg-transparent text-sm md:text-base font-medium text-zinc-950 outline-none rounded-r-2xl placeholder:text-zinc-400"
                  />
                </div>
              </div>
            </div>

            {message && (
              <div className="p-4 bg-red-50 text-red-700 rounded-2xl text-xs md:text-sm font-bold border-2 border-red-200">
                {message}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-[#4A5D23] hover:bg-[#3d4d1d] text-white h-15 md:h-16 rounded-2xl font-black uppercase tracking-wider text-sm md:text-base shadow-lg shadow-[#4A5D23]/25 flex items-center justify-center transition-all cursor-pointer"
            >
              {t("continue_to_shipping")}
              <ChevronRight className="w-6 h-6 ml-2 stroke-[3]" />
            </Button>
          </motion.div>
        )}

        {currentStep === 2 && (
          <motion.div
            key="step2"
            variants={stepVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="space-y-6 bg-white p-6 md:p-8 rounded-[2.5rem] border-2 border-zinc-200 shadow-md"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-zinc-950">
                {t("delivery_method_title")}
              </h3>
              <span className="text-xs md:text-sm font-black uppercase tracking-wider text-[#4A5D23]">
                {t("step_label", { current: 2, total: 4 })}
              </span>
            </div>

            <div className="space-y-4">
              {(() => {
                const totalWeight = items.reduce(
                  (acc, item) => acc + (item.weight || 0.2) * item.quantity,
                  0,
                );
                const maxL = Math.max(
                  100,
                  ...items.map((i) => i.length_mm || 150),
                );
                const maxW = Math.max(
                  70,
                  ...items.map((i) => i.width_mm || 100),
                );

                // Smart Stacking: Max height of largest item + 25% height of others (assuming nesting)
                const tallestItem = Math.max(
                  20,
                  ...items.map((i) => i.height_mm || 50),
                );
                const otherHeights =
                  items.reduce(
                    (acc, i) => acc + (i.height_mm || 50) * i.quantity,
                    0,
                  ) - tallestItem;
                const sumH = Math.max(20, tallestItem + otherHeights * 0.25);

                const sumLWH = maxL + maxW + sumH;
                const maxSide = Math.max(maxL, maxW, sumH);

                const metrics: ParcelMetrics = {
                  weight: totalWeight,
                  length: maxL,
                  width: maxW,
                  height: sumH,
                  maxSide,
                  sumLWH,
                };
                
                const rawSubtotal = items.reduce((acc, item) => acc + getProductPrice(item.price, currency) * item.quantity, 0);
                let tempCouponDiscount = 0;
                if (appliedCoupon?.type === 'percentage') {
                  tempCouponDiscount = rawSubtotal * (appliedCoupon.value / 100);
                  if (appliedCoupon.max_discount && tempCouponDiscount > appliedCoupon.max_discount) {
                    tempCouponDiscount = appliedCoupon.max_discount;
                  }
                } else if (appliedCoupon?.type === 'fixed_amount') {
                  tempCouponDiscount = currency === 'RON' ? appliedCoupon.value : getProductPrice(appliedCoupon.value, currency);
                }
                const effectiveSubtotal = rawSubtotal - tempCouponDiscount;
                let thresholdFreeShipping = false;
                if (country === 'RO') {
                  if (effectiveSubtotal >= getProductPrice({ RON: 200 }, currency)) thresholdFreeShipping = true;
                } else {
                  if (effectiveSubtotal >= getProductPrice({ RON: 200 * 5.4 }, currency)) thresholdFreeShipping = true;
                }
                const isFreeShipping = appliedCoupon?.type === 'free_shipping' || thresholdFreeShipping;

                let baseHd = checkoutControls.enable_home_delivery !== false ? getShippingServices(country, "hd") : [];
                if (country === 'RO') {
                   baseHd = baseHd.filter(s => {
                      if (s.id === '7397' && checkoutControls.enable_ro_sameday === false) return false;
                      if (s.id === '762' && checkoutControls.enable_ro_fan === false) return false;
                      if (s.id === '590' && checkoutControls.enable_ro_cargus === false) return false;
                      return true;
                   });
                }
                const hdServices = baseHd.filter((s) => isServiceAvailable(s, country, metrics));

                let basePudo = checkoutControls.enable_locker ? getShippingServices(country, "pudo") : [];
                if (country === 'RO') {
                   basePudo = basePudo.filter(s => {
                      if (s.id === '7455' && checkoutControls.enable_ro_sameday_locker === false) return false;
                      if (s.id === '32428' && checkoutControls.enable_ro_fanbox === false) return false;
                      return true;
                   });
                }
                const pudoServices = basePudo.filter((s) => isServiceAvailable(s, country, metrics));

                if (hdServices.length === 0 && pudoServices.length === 0) {
                  return (
                    <div className="p-8 bg-zinc-50 border-2 border-dashed border-zinc-300 rounded-[2rem] text-center">
                      <Truck className="w-12 h-12 text-zinc-400 mx-auto mb-4" />
                      <p className="text-sm font-bold text-zinc-900 leading-relaxed mb-4">
                        {t("shipping_special_case")}
                      </p>
                      <a
                        href="mailto:office@primeratop.ro"
                        className="inline-block px-8 py-4 bg-black text-white rounded-2xl text-xs font-black uppercase tracking-wider hover:bg-[#4A5D23] transition-all shadow-md"
                      >
                        {t("contact_us_cta", {
                          defaultValue: "Contactează-ne",
                        })}
                      </a>
                    </div>
                  );
                }

                return (
                  <>
                    {hdServices.map((service) => (
                      <div
                        key={service.id}
                        onClick={() => {
                          setShippingType("hd");
                          setSelectedServiceId(service.id);
                        }}
                        className={`p-6 rounded-3xl border-2 transition-all cursor-pointer ${shippingType === "hd" && selectedServiceId === service.id ? "border-[#4A5D23] bg-[#4A5D23]/5 shadow-sm ring-1 ring-[#4A5D23]" : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50"}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${shippingType === "hd" && selectedServiceId === service.id ? "bg-[#4A5D23] text-white" : "bg-zinc-100 text-zinc-600"}`}>
                              <Truck className="w-6 h-6 stroke-[2.5]" />
                            </div>
                            <div>
                              <p className="text-base font-black uppercase text-zinc-950">
                                {getLocalizedServiceName(service, locale, t)}
                              </p>
                            </div>
                          </div>
                          <span className="font-black text-base md:text-lg text-zinc-950">
                            {isFreeShipping
                              ? t("free")
                              : formatPrice(
                                  getShippingCost(
                                    country,
                                    "hd",
                                    totalWeight,
                                    currency,
                                  ),
                                  currency,
                                )}
                          </span>
                        </div>
                      </div>
                    ))}

                    {pudoServices.map((service) => {
                      const hasPacketa = Boolean(process.env.NEXT_PUBLIC_PACKETA_API_KEY);
                      return (
                        <div
                          key={service.id}
                          onClick={() => {
                            if (!hasPacketa) {
                              setMessage("Momentan livrarea la Locker este în curs de activare. Am selectat automat Livrarea la Adresă prin Curier.");
                              setShippingType("hd");
                              if (hdServices[0]) setSelectedServiceId(hdServices[0].id);
                              return;
                            }
                            setShippingType("pudo");
                            setSelectedServiceId(service.id);
                            openPacketaWidget(service.id);
                          }}
                          className={`p-6 rounded-3xl border-2 transition-all cursor-pointer ${
                            !hasPacketa
                              ? "opacity-75 border-zinc-200 bg-zinc-50 hover:border-zinc-300"
                              : shippingType === "pudo" && selectedServiceId === service.id
                                ? "border-[#4A5D23] bg-[#4A5D23]/5 shadow-sm ring-1 ring-[#4A5D23]"
                                : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${shippingType === "pudo" && selectedServiceId === service.id ? "bg-[#4A5D23] text-white" : "bg-zinc-100 text-zinc-600"}`}>
                                <MapPin className="w-6 h-6 stroke-[2.5]" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="text-base font-black uppercase text-zinc-950">
                                    {getLocalizedServiceName(service, locale, t)}
                                  </p>
                                  {!hasPacketa && (
                                    <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                                      În curând
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs font-bold text-zinc-700 mt-0.5">
                                  {!hasPacketa ? (
                                    "În curs de activare (alegeți livrare la adresă)"
                                  ) : selectedBranches[service.id]?.name ? (
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="text-[#4A5D23] font-black">
                                        <Check size={13} className="shrink-0 text-[#4A5D23] inline-block mr-1" />{selectedBranches[service.id]?.name}
                                      </span>
                                      <span className="text-[11px] font-semibold text-zinc-500 underline hover:text-zinc-800">
                                        (Schimbă)
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="text-amber-700 font-extrabold flex items-center gap-1">
                                      <MapPin size={13} className="shrink-0 text-amber-700" />
                                      <span>{t("choose_pickup")}</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <span className="font-black text-base md:text-lg text-zinc-950">
                              {isFreeShipping
                                ? t("free")
                                : formatPrice(
                                    getShippingCost(
                                      country,
                                      "pudo",
                                      totalWeight,
                                      currency,
                                    ),
                                    currency,
                                  )}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </>
                );
              })()}
            </div>

            {message && (
              <div className="p-4 bg-red-50 text-red-700 rounded-2xl text-xs md:text-sm font-bold border-2 border-red-200 mb-4">
                {message}
              </div>
            )}

            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                className="flex-1 h-15 md:h-16 rounded-2xl border-2 border-zinc-300 font-bold uppercase tracking-wider text-xs md:text-sm text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                {t("back")}
              </Button>
              <Button
                type="submit"
                disabled={!selectedServiceId}
                className="flex-[1.5] bg-[#4A5D23] hover:bg-[#3d4d1d] text-white h-15 md:h-16 rounded-2xl font-black uppercase tracking-wider text-sm md:text-base shadow-lg shadow-[#4A5D23]/25 transition-all cursor-pointer disabled:opacity-50"
              >
                Continuă
              </Button>
            </div>
          </motion.div>
        )}

        {currentStep === 3 && (
          <motion.div
            key="step3"
            variants={stepVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="space-y-6 bg-white p-6 md:p-8 rounded-[2.5rem] border-2 border-zinc-200 shadow-md"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-zinc-950">
                Opțiuni Extra
              </h3>
              <span className="text-xs md:text-sm font-black uppercase tracking-wider text-[#4A5D23]">
                Pasul 3 din 4
              </span>
            </div>

            <div className="space-y-4">
              <label className={`flex items-center justify-between p-6 rounded-3xl border-2 cursor-pointer transition-all ${priorityProcessing ? 'border-[#4A5D23] bg-[#4A5D23]/5 shadow-sm ring-1 ring-[#4A5D23]' : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50'}`}>
                <div className="flex items-center gap-4">
                  <div className={`relative flex items-center justify-center w-7 h-7 rounded-full border-2 transition-colors ${priorityProcessing ? 'bg-[#4A5D23] border-[#4A5D23]' : 'bg-white border-zinc-400'}`}>
                     <input
                      type="checkbox"
                      checked={priorityProcessing}
                      onChange={(e) => setPriorityProcessing(e.target.checked)}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    {priorityProcessing && <Check className="w-4 h-4 text-white stroke-[3]" />}
                  </div>
                  <div>
                    <span className="block text-base font-black text-zinc-950">Procesare Prioritară</span>
                    <span className="block text-xs md:text-sm font-semibold text-zinc-600 mt-0.5">Comanda ta sare rândul și este ambalată prima</span>
                  </div>
                </div>
                <span className="text-base font-black text-[#4A5D23]">+ 6.90 Lei</span>
              </label>

              <div className="flex flex-col gap-3">
                <label className={`flex items-center justify-between p-6 rounded-3xl border-2 cursor-pointer transition-all ${giftWrap ? 'border-[#4A5D23] bg-[#4A5D23]/5 shadow-sm ring-1 ring-[#4A5D23]' : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50'}`}>
                  <div className="flex items-center gap-4">
                    <div className={`relative flex items-center justify-center w-7 h-7 rounded-full border-2 transition-colors ${giftWrap ? 'bg-[#4A5D23] border-[#4A5D23]' : 'bg-white border-zinc-400'}`}>
                       <input
                        type="checkbox"
                        checked={giftWrap}
                        onChange={(e) => setGiftWrap(e.target.checked)}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      {giftWrap && <Check className="w-4 h-4 text-white stroke-[3]" />}
                    </div>
                    <div>
                      <span className="block text-base font-black text-zinc-950">Împachetare Cadou</span>
                      <span className="block text-xs md:text-sm font-semibold text-zinc-600 mt-0.5">Ambalaj premium, gata de oferit</span>
                    </div>
                  </div>
                  <span className="text-base font-black text-[#4A5D23]">+ 14.90 Lei</span>
                </label>

                <AnimatePresence>
                  {giftWrap && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-6 rounded-3xl border-2 border-[#4A5D23]/30 bg-[#4A5D23]/5 flex flex-col gap-3">
                        <label htmlFor="giftMessage" className="text-xs font-black uppercase tracking-wider text-[#4A5D23]">
                          Mesajul tău pe felicitare (opțional)
                        </label>
                        <textarea
                          id="giftMessage"
                          value={giftMessage}
                          onChange={(e) => setGiftMessage(e.target.value)}
                          placeholder="Scrie aici mesajul pe care dorești să-l tipărim pe cartonaș..."
                          className="w-full min-h-[90px] p-4 rounded-2xl border-2 border-zinc-200 bg-white text-sm md:text-base font-medium text-zinc-950 focus:border-[#4A5D23] focus:ring-0 transition-all outline-none resize-none shadow-xs"
                          maxLength={150}
                        />
                        <span className="text-xs text-zinc-600 font-bold self-end">
                          {giftMessage.length} / 150
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                className="flex-1 h-15 md:h-16 rounded-2xl border-2 border-zinc-300 font-bold uppercase tracking-wider text-xs md:text-sm text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                {t("back")}
              </Button>
              <Button
                type="submit"
                className="flex-[1.5] bg-[#4A5D23] hover:bg-[#3d4d1d] text-white h-15 md:h-16 rounded-2xl font-black uppercase tracking-wider text-sm md:text-base shadow-lg shadow-[#4A5D23]/25 transition-all cursor-pointer"
              >
                {t("continue_to_payment")}
              </Button>
            </div>
          </motion.div>
        )}

        {currentStep === 4 && (
          <motion.div
            key="step4"
            variants={stepVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="space-y-6 bg-white p-6 md:p-8 rounded-[2.5rem] border-2 border-zinc-200 shadow-md"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-zinc-950">
                {t("payment_method_title")}
              </h3>
              <span className="text-xs md:text-sm font-black uppercase tracking-wider text-[#4A5D23]">
                {t("step_label", { current: 4, total: 4 })}
              </span>
            </div>

            {/* Preorder Notice */}
            {hasPreorderItem ? (
              <div className="mb-6 p-5 bg-amber-50 border-2 border-amber-300 rounded-3xl flex items-start gap-4 shadow-xs">
                <div className="w-10 h-10 rounded-2xl bg-amber-200 flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-5 h-5 text-amber-800" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <div>
                  <p className="text-sm font-black uppercase tracking-wider text-amber-950 mb-1">Produse pe Precomandă</p>
                  <p className="text-xs md:text-sm font-medium text-amber-900 leading-relaxed">
                    Coșul tău conține produse pe precomandă. Acestea necesită <strong>plată securizată cu cardul</strong> — plata ramburs nu este disponibilă pentru precomenzi.
                    Termenul estimat de livrare este de <strong>7-14 zile lucrătoare</strong>.
                  </p>
                </div>
              </div>
            ) : null}

            {country === "RO" && (
              <div
                className={`grid ${
                  checkoutControls.enable_card && checkoutControls.enable_cod && !hasPreorderItem
                    ? "grid-cols-2"
                    : "grid-cols-1"
                } gap-4 mb-8`}
              >
                {checkoutControls.enable_card && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("netopia")}
                    className={`flex flex-col items-center justify-center gap-3 p-5 rounded-3xl border-2 transition-all cursor-pointer ${paymentMethod === "netopia" ? "border-[#C9A875] bg-[#FDFBF7] shadow-sm ring-1 ring-[#C9A875]" : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50"}`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center ${paymentMethod === "netopia" ? "bg-[#C9A875] text-white" : "bg-zinc-100 text-zinc-600"}`}
                    >
                      <ShieldCheck className="w-6 h-6 stroke-[2.5]" />
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-sm md:text-base font-black uppercase tracking-wider text-zinc-950">
                        Plată Card
                      </span>
                      <span className="text-xs font-black text-[#4A5D23] uppercase bg-[#4A5D23]/15 px-2 py-0.5 rounded-md flex items-center gap-1">
                        -5 Lei Reducere
                      </span>
                    </div>
                  </button>
                )}

                {checkoutControls.enable_cod && !hasPreorderItem && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`flex flex-col items-center justify-center gap-3 p-5 rounded-3xl border-2 transition-all cursor-pointer ${paymentMethod === "cod" ? "border-[#4A5D23] bg-[#4A5D23]/5 shadow-sm ring-1 ring-[#4A5D23]" : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50"}`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center ${paymentMethod === "cod" ? "bg-[#4A5D23] text-white" : "bg-zinc-100 text-zinc-600"}`}
                    >
                      <Truck className="w-6 h-6 stroke-[2.5]" />
                    </div>
                    <span className="text-sm md:text-base font-black uppercase tracking-wider text-zinc-950">
                      Ramburs la Curier
                    </span>
                  </button>
                )}
              </div>
            )}

            {paymentMethod === "netopia" ? (
              <div className="space-y-6">
                <div className="bg-[#FBF7EE] p-6 rounded-3xl border-2 border-[#C9A875]/40 text-center">
                  <ShieldCheck className="w-10 h-10 text-[#C9A875] mx-auto mb-3" />
                  <p className="text-sm md:text-base font-black uppercase tracking-wider text-zinc-950 mb-1">
                    Plată Securizată cu Cardul (Netopia)
                  </p>
                  <p className="text-xs md:text-sm font-medium text-zinc-700 leading-relaxed">
                    Vei fi redirecționat în siguranță către procesatorul de plăți. <br className="hidden md:block" /> Acceptăm <strong>Apple Pay</strong>, <strong>Google Pay</strong>, și orice card <strong>Visa / Mastercard</strong>.
                  </p>
                </div>

                <div className="space-y-3 py-2 px-2">
                  <motion.div
                    animate={
                      animateTerms
                        ? {
                            x: [-10, 10, -10, 10, 0],
                            border: "1px solid #ef4444",
                          }
                        : { x: 0, border: "1px solid transparent" }
                    }
                    transition={{ duration: 0.4 }}
                    className="p-3 rounded-2xl transition-all"
                    style={{
                      backgroundColor: animateTerms
                        ? "rgba(239,68,68,0.08)"
                        : "transparent",
                    }}
                  >
                    <label className="flex items-start gap-3.5 cursor-pointer group">
                      <div className={`relative flex items-center justify-center min-w-[24px] w-6 h-6 rounded-lg border-2 transition-colors mt-0.5 ${agreedToTerms ? 'bg-[#C9A875] border-[#C9A875]' : 'bg-white border-zinc-400'}`}>
                        <input
                          type="checkbox"
                          checked={agreedToTerms}
                          onChange={(e) => setAgreedToTerms(e.target.checked)}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                        {agreedToTerms && <Check className="w-4 h-4 text-white stroke-[3]" />}
                      </div>
                      <span className="text-xs md:text-sm font-semibold text-zinc-800 group-hover:text-black leading-snug">
                        <span className="text-red-600 font-bold mr-1">*</span>
                        {t.rich("i_agree_to_terms", {
                          terms: (chunks: React.ReactNode) => (
                            <Link
                              href="/termeni-si-conditii"
                              target="_blank"
                              className="text-[#C9A875] font-bold underline hover:text-black"
                            >
                              {chunks}
                            </Link>
                          ),
                          privacy: (chunks: React.ReactNode) => (
                            <Link
                              href="/politica-de-confidentialitate"
                              target="_blank"
                              className="text-[#C9A875] font-bold underline hover:text-black"
                            >
                              {chunks}
                            </Link>
                          ),
                        })}
                        <span className="text-red-600 ml-1 text-xs font-bold">
                          ({t("required_label")})
                        </span>
                      </span>
                    </label>
                  </motion.div>
                </div>

                {!agreedToTerms && (
                  <motion.p
                    initial={{ opacity: 0, y: 5 }}
                    animate={{
                      opacity: animateTerms ? 1 : 0.8,
                      y: 0,
                      scale: animateTerms ? [1, 1.05, 1] : 1,
                    }}
                    className={`text-xs font-bold uppercase tracking-wider text-center mb-2 transition-colors ${animateTerms ? "text-red-600 font-black" : "text-red-600/80"}`}
                  >
                    {t("accept_terms_to_proceed")}
                  </motion.p>
                )}

                {message && (
                  <div className="p-4 bg-red-50 text-red-700 rounded-2xl text-xs md:text-sm font-bold border-2 border-red-200">
                    {message}
                  </div>
                )}

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex-1 h-15 md:h-16 rounded-2xl border-2 border-zinc-300 font-bold uppercase tracking-wider text-xs md:text-sm text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
                  >
                    {t("back")}
                  </button>
                  <button
                    type="submit"
                    onClick={(e) => {
                      if (!agreedToTerms) {
                        e.preventDefault();
                        triggerTermsError();
                      }
                    }}
                    disabled={loading}
                    className="flex-[1.6] bg-[#C9A875] hover:bg-[#b89460] text-white h-15 md:h-16 rounded-2xl font-black uppercase tracking-wider text-sm md:text-base shadow-lg shadow-[#C9A875]/30 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? "Se procesează..." : "Plătește cu Cardul →"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-zinc-50 p-6 rounded-3xl border-2 border-dashed border-zinc-300 text-center mb-6">
                  <Truck className="w-10 h-10 text-zinc-400 mx-auto mb-3" />
                  <p className="text-xs md:text-sm font-bold text-zinc-800 uppercase leading-relaxed">
                    {t("cod_notice")}
                  </p>
                </div>

                <div className="space-y-3 mb-6">
                  <motion.div
                    animate={
                      animateTerms
                        ? {
                            x: [-10, 10, -10, 10, 0],
                            border: "1px solid #ef4444",
                          }
                        : { x: 0, border: "1px solid transparent" }
                    }
                    transition={{ duration: 0.4 }}
                    className="p-3 rounded-2xl transition-all"
                    style={{
                      backgroundColor: animateTerms
                        ? "rgba(239, 68, 68, 0.08)"
                        : "transparent",
                    }}
                  >
                    <label className="flex items-start gap-3.5 cursor-pointer group">
                      <div className={`relative flex items-center justify-center min-w-[24px] w-6 h-6 rounded-lg border-2 transition-colors mt-0.5 ${agreedToTerms ? 'bg-[#4A5D23] border-[#4A5D23]' : 'bg-white border-zinc-400'}`}>
                        <input
                          type="checkbox"
                          checked={agreedToTerms}
                          onChange={(e) => setAgreedToTerms(e.target.checked)}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                        {agreedToTerms && <Check className="w-4 h-4 text-white stroke-[3]" />}
                      </div>
                      <span className="text-xs md:text-sm font-semibold text-zinc-800 group-hover:text-black leading-snug">
                        <span className="text-red-600 font-bold mr-1">*</span>
                        {t.rich("i_agree_to_terms", {
                          terms: (chunks: React.ReactNode) => (
                            <Link
                              href="/termeni-si-conditii"
                              target="_blank"
                              className="text-[#4A5D23] font-bold underline hover:text-black"
                            >
                              {chunks}
                            </Link>
                          ),
                          privacy: (chunks: React.ReactNode) => (
                            <Link
                              href="/politica-de-confidentialitate"
                              target="_blank"
                              className="text-[#4A5D23] font-bold underline hover:text-black"
                            >
                              {chunks}
                            </Link>
                          ),
                        })}
                        <span className="text-red-600 ml-1 text-xs font-bold">
                          ({t("required_label")})
                        </span>
                      </span>
                    </label>
                  </motion.div>

                  <label className="flex items-start gap-3.5 cursor-pointer group px-3">
                    <div className={`relative flex items-center justify-center min-w-[24px] w-6 h-6 rounded-lg border-2 transition-colors mt-0.5 ${agreedToMarketing ? 'bg-[#4A5D23] border-[#4A5D23]' : 'bg-white border-zinc-400'}`}>
                      <input
                        type="checkbox"
                        checked={agreedToMarketing}
                        onChange={(e) => setAgreedToMarketing(e.target.checked)}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      {agreedToMarketing && <Check className="w-4 h-4 text-white stroke-[3]" />}
                    </div>
                    <span className="text-xs md:text-sm font-semibold text-zinc-800 group-hover:text-black leading-snug">
                      {t("newsletter_opt_in")}
                    </span>
                  </label>
                </div>

                {!agreedToTerms && (
                  <motion.p
                    initial={{ opacity: 0, y: 5 }}
                    animate={{
                      opacity: animateTerms ? 1 : 0.8,
                      y: 0,
                      scale: animateTerms ? [1, 1.05, 1] : 1,
                    }}
                    className={`text-xs font-bold uppercase tracking-wider text-center mb-4 transition-colors ${animateTerms ? "text-red-600 font-black" : "text-red-600/80"}`}
                  >
                    {t("accept_terms_to_proceed")}
                  </motion.p>
                )}

                {message && (
                  <div className="p-4 bg-red-50 text-red-700 rounded-2xl text-xs md:text-sm font-bold border-2 border-red-200 mb-4">
                    {message}
                  </div>
                )}

                <div className="w-full flex justify-center py-2">
                  <LegalGuaranteeNotice />
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    className="flex-1 h-15 md:h-16 rounded-2xl border-2 border-zinc-300 font-bold uppercase tracking-wider text-xs md:text-sm text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
                  >
                    {t("back")}
                  </Button>
                  <Button
                    type="submit"
                    onClick={(e) => {
                      if (!agreedToTerms) {
                        e.preventDefault();
                        triggerTermsError();
                      }
                    }}
                    disabled={loading}
                    className="flex-[1.6] bg-[#4A5D23] hover:bg-[#3d4d1d] text-white h-15 md:h-16 rounded-2xl font-black uppercase tracking-wider text-sm md:text-base shadow-lg shadow-[#4A5D23]/30 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? t("processing") : "Plasează Comanda"}
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}



