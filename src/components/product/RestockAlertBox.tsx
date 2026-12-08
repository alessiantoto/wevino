"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { Bell, Check, ChevronDown, Loader2 } from "lucide-react";
import type { WeVinoLang } from "@/store/useWeVinoStore";

interface RestockAlertBoxProps {
  wineSlug: string;
  wineName: string;
  stock: number;
  isRare?: boolean;
}

const ALERT_COPY: Record<
  WeVinoLang | "de",
  {
    trigger: string;
    helper: string;
    placeholder: string;
    submit: string;
    submitting: string;
    success: string;
    invalidEmail: string;
    errorFallback: string;
  }
> = {
  fr: {
    trigger: "M'avertir du prochain arrivage",
    helper:
      "Allocation limitée — recevez un e-mail direct de notre cave dès le prochain réassort.",
    placeholder: "votre@email.be",
    submit: "M'avertir",
    submitting: "Envoi...",
    success:
      "Alerte enregistrée — nous vous préviendrons dès le prochain arrivage.",
    invalidEmail: "Veuillez saisir une adresse e-mail valide.",
    errorFallback: "Impossible d'enregistrer votre alerte. Veuillez réessayer.",
  },
  nl: {
    trigger: "Waarschuw mij bij nieuwe voorraad",
    helper:
      "Beperkte allocatie — ontvang direct een e-mail zodra deze wijn weer beschikbaar is.",
    placeholder: "uw@email.be",
    submit: "Waarschuw mij",
    submitting: "Verzenden...",
    success:
      "Melding geregistreerd — u ontvangt bericht zodra de nieuwe voorraad binnenkomt.",
    invalidEmail: "Gelieve een geldig e-mailadres in te voeren.",
    errorFallback: "Kon uw melding niet registreren. Probeer opnieuw.",
  },
  en: {
    trigger: "Notify me on next allocation",
    helper:
      "Limited cellar allocation — receive a direct email as soon as new bottles arrive.",
    placeholder: "your@email.com",
    submit: "Notify me",
    submitting: "Sending...",
    success:
      "Alert registered — we will notify you as soon as the next allocation arrives.",
    invalidEmail: "Please enter a valid email address.",
    errorFallback: "Unable to register your alert. Please try again.",
  },
  de: {
    trigger: "Bei nächster Zuteilung benachrichtigen",
    helper:
      "Limitierte Zuteilung — erhalten Sie direkt eine E-Mail aus unserem Keller, sobald neue Flaschen eintreffen.",
    placeholder: "ihre@email.de",
    submit: "Benachrichtigen",
    submitting: "Wird gesendet...",
    success:
      "Benachrichtigung registriert — wir informieren Sie, sobald die nächste Zuteilung eintrifft.",
    invalidEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    errorFallback:
      "Ihre Benachrichtigung konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.",
  },
};

export function RestockAlertBox({
  wineSlug,
  wineName,
  stock,
  isRare = false,
}: RestockAlertBoxProps) {
  const lang = useLocale() as "fr" | "nl" | "en" | "de";
  const copy = ALERT_COPY[lang] ?? ALERT_COPY.fr;

  const [isOpen, setIsOpen] = useState(stock <= 0);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState("");

  if (!(stock <= 3 || isRare || stock <= 0)) {
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setStatus("error");
      setErrorMsg(copy.invalidEmail);
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/wevino-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleaned,
          wineSlug,
          wineName,
          lang,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrorMsg(data.error || copy.errorFallback);
        return;
      }
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
      setErrorMsg(copy.errorFallback);
    }
  };

  return (
    <div className="rounded-xl bg-white border border-[#5E1724]/15 shadow-xs overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full min-h-[44px] px-4 py-3 flex items-center justify-between gap-3 bg-[#FAF6F0] hover:bg-[#F3ECE1] transition-colors text-left cursor-pointer"
      >
        <span className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#5E1724]">
          <span className="w-7 h-7 rounded-lg bg-[#5E1724]/10 flex items-center justify-center shrink-0">
            <Bell className="w-3.5 h-3.5 text-[#5E1724]" />
          </span>
          <span>{copy.trigger}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#785719] shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="p-4 border-t border-[#5E1724]/10 bg-white space-y-3">
          {status === "success" ? (
            <div className="flex items-start gap-2.5 rounded-lg bg-[#176B4A]/10 border border-[#176B4A]/25 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#176B4A]">
              <Check className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{copy.success}</span>
            </div>
          ) : (
            <>
              <p className="text-xs text-[#3D3134] leading-relaxed">
                {copy.helper}
              </p>
              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") setStatus("idle");
                  }}
                  placeholder={copy.placeholder}
                  aria-label={copy.placeholder}
                  className="flex-1 min-w-0 h-11 px-3.5 rounded-lg border border-[#5E1724]/20 bg-[#FAF6F0] text-xs sm:text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724]"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="h-11 px-4 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  {status === "loading" && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>
                    {status === "loading" ? copy.submitting : copy.submit}
                  </span>
                </button>
              </form>
              {status === "error" && errorMsg && (
                <p className="text-xs font-semibold text-red-700">{errorMsg}</p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
