"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";
import {
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
  Wine,
  Clock,
  FileText,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { WeVinoLogo } from "./WeVinoLogo";
import { subscribeToNewsletter } from "@/app/actions/newsletter";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { WEVINO_COPY } from "@/lib/i18n-wevino";
import { LocationLauncher } from "@/components/ui/LocationLauncher";
import { WEVINO_WINES } from "@/lib/data/wines";

const WINE_COUNT = WEVINO_WINES.length;

export function Footer() {
  const lang = useWeVinoStore((s) => s.lang);
  const vatMode = useWeVinoStore((s) => s.vatMode);
  const shippingConfig = useWeVinoStore((s) => s.shippingConfig);
  const pdfLabel =
    lang === "nl"
      ? "Wijnlijst downloaden (PDF)"
      : lang === "en"
      ? "Download wine list (PDF)"
      : lang === "de"
      ? "Weinkarte laden (PDF)"
      : "Télécharger la carte (PDF)";
  const t = WEVINO_COPY[lang].footer;
  const nav = WEVINO_COPY[lang].nav;

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || status === "submitting") return;
    setStatus("submitting");
    try {
      const result = await subscribeToNewsletter(
        "WeVino",
        email,
        "en",
        `footer-${lang}`,
        true
      );
      if (result.success) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  const guidesLabel =
    lang === "nl"
      ? "Wijngidsen"
      : lang === "en"
      ? "Wine Guides"
      : lang === "de"
      ? "Weinratgeber"
      : "Guides & Accords";

  const journalLabel =
    lang === "nl"
      ? "Het Journaal"
      : lang === "en"
      ? "The Journal"
      : lang === "de"
      ? "Das Journal"
      : "Le Journal";

  const ordersLabel =
    lang === "nl"
      ? "Mijn Bestellingen"
      : lang === "en"
      ? "My Orders"
      : lang === "de"
      ? "Meine Bestellungen"
      : "Mes Commandes";

  const navLinks = [
    { label: nav.home, href: "/" },
    { label: nav.catalog, href: "/shop" },
    { label: nav.rare, href: "/shop?rare=1" },
    { label: guidesLabel, href: "/guides" },
    { label: journalLabel, href: "/blog" },
    { label: nav.horeca, href: "/horeca" },
    { label: nav.about, href: "/about" },
    { label: ordersLabel, href: "/orders" },
    { label: nav.contact, href: "/contact" },
  ];

  const legalLinks = [
    {
      label:
        lang === "nl"
          ? "Verkoopsvoorwaarden"
          : lang === "en"
          ? "Sales Conditions"
          : lang === "de"
          ? "Verkaufsbedingungen"
          : "Conditions de vente",
      href: "/termeni-si-conditii",
    },
    {
      label:
        lang === "nl"
          ? "Privacybeleid"
          : lang === "en"
          ? "Privacy Policy"
          : lang === "de"
          ? "Datenschutz"
          : "Confidentialité",
      href: "/politica-de-confidentialitate",
    },
    {
      label:
        lang === "nl"
          ? "Cookiebeleid"
          : lang === "en"
          ? "Cookie Policy"
          : lang === "de"
          ? "Cookie-Richtlinie"
          : "Politique Cookies",
      href: "/politica-cookie",
    },
    {
      label:
        lang === "nl"
          ? "Retourbeleid"
          : lang === "en"
          ? "Returns Policy"
          : lang === "de"
          ? "Widerrufsrecht"
          : "Politique de retour",
      href: "/politica-de-retur",
    },
  ];

  const trustItems = [
    {
      icon: Wine,
      title:
        lang === "nl"
          ? "Grands Crus & Zeldzame Wijnen"
          : lang === "en"
          ? "Curated Grand Crus & Rarities"
          : lang === "de"
          ? "Grands Crus & Raritäten"
          : "Grands Crus & Pépites Rares",
      desc:
        lang === "nl"
          ? `${WINE_COUNT} wijnen rechtstreeks op voorraad`
          : lang === "en"
          ? `${WINE_COUNT} cuvées in climate-controlled stock`
          : lang === "de"
          ? `${WINE_COUNT} Cuvées im klimatisierten Echtbestand`
          : `${WINE_COUNT} cuvées en stock réel climatisé`,
    },
    {
      icon: Truck,
      title:
        shippingConfig.freeShippingEnabled &&
        shippingConfig.freeShippingThresholdEur > 0
          ? lang === "nl"
            ? `DPD ~48u · Gratis vanaf €${shippingConfig.freeShippingThresholdEur}`
            : lang === "en"
            ? `DPD ~48h · Free over €${shippingConfig.freeShippingThresholdEur}`
            : lang === "de"
            ? `DPD ~48 Std. · Gratis ab €${shippingConfig.freeShippingThresholdEur}`
            : `DPD ~48h · Offert dès ${shippingConfig.freeShippingThresholdEur} €`
          : lang === "nl"
          ? "DPD Verzending (~48u)"
          : lang === "en"
          ? "DPD Insured (~48h)"
          : lang === "de"
          ? "DPD-Versand (~48 Std.)"
          : "Livraison DPD (~48h)",
      desc: `BE €${shippingConfig.shippingRatesEur.BE} · NL/LU/DE €${shippingConfig.shippingRatesEur.NL} · FR €${shippingConfig.shippingRatesEur.FR} (≤20 kg)`,
    },
    {
      icon: ShieldCheck,
      title:
        lang === "nl"
          ? "Gratis Afhaling · Liedekerke"
          : lang === "en"
          ? "Free Pickup · Liedekerke"
          : lang === "de"
          ? "Kostenlose Abholung · Liedekerke"
          : "Retrait gratuit · Liedekerke",
      desc:
        lang === "nl"
          ? "Op afspraak"
          : lang === "en"
          ? "By appointment"
          : lang === "de"
          ? "Nach Vereinbarung"
          : "Sur rendez-vous",
    },
  ];

  const bcePlaceholder =
    lang === "nl"
      ? "In te vullen"
      : lang === "en"
      ? "To be completed"
      : lang === "de"
      ? "Wird ergänzt"
      : "À compléter";
  const bceValue = process.env.NEXT_PUBLIC_WEVINO_BCE || bcePlaceholder;
  const bceLabel =
    lang === "nl"
      ? "KBO-nummer :"
      : lang === "en"
      ? "Company Reg. (BCE) :"
      : lang === "de"
      ? "Unternehmensnr. (ZDU) :"
      : "N° BCE / KBO :";

  return (
    <footer className="relative overflow-hidden bg-[#EFE7DA] text-[#190D10] border-t border-[#5E1724]/15">
      <div className="relative z-10">
        {/* Grand Cru Burgundy Trust Bar */}
        <div className="bg-[#4B121D] text-[#FAF6F0] border-b border-[#C8A253]/30">
          <div className="container mx-auto px-4 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E8CFA0]/15">
              {trustItems.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 py-4 sm:py-5 md:px-6 first:md:pl-0 last:md:pr-0"
                >
                  <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-white/[0.06] border border-[#E8CFA0]/30">
                    <item.icon className="w-4 h-4 text-[#E8CFA0]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-white tracking-wide">
                      {item.title}
                    </p>
                    <p className="text-xs font-medium mt-0.5 text-[#F2DA9C]/90">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Light Limestone Footer Grid — Effortless Daytime Legibility */}
        <div className="container mx-auto px-4 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            {/* Brand + Newsletter */}
            <div className="lg:col-span-4">
              <Link href="/" className="group inline-block mb-6">
                <WeVinoLogo variant="light" size="lg" />
              </Link>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#2D2225] mb-7 max-w-sm">
                {t.tagline}
              </p>

              <div>
                <h3 className="text-[11px] font-black uppercase tracking-[0.22em] mb-3 text-[#5E1724]">
                  {t.newsletterTitle}
                </h3>
                <AnimatePresence mode="wait">
                  {status === "success" ? (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-lg p-4 text-center bg-white border border-[#5E1724]/25"
                    >
                      <p className="font-bold text-[#190D10] text-sm">{t.newsletterOk}</p>
                    </motion.div>
                  ) : (
                    <div className="space-y-2">
                      <form onSubmit={handleSubmit} className="flex gap-2">
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (status === "error") setStatus("idle");
                          }}
                          placeholder={t.newsletterPlaceholder}
                          disabled={status === "submitting"}
                          className="flex-1 rounded-lg px-4 py-3 text-sm text-[#190D10] placeholder-[#5B4D50] bg-white border border-[#5E1724]/20 focus:outline-none focus:border-[#5E1724]"
                        />
                        <button
                          type="submit"
                          disabled={status === "submitting"}
                          className="px-5 py-3 rounded-lg font-black uppercase tracking-widest text-xs bg-[#5E1724] hover:bg-[#3D0E17] text-white transition-all cursor-pointer shrink-0 shadow-xs"
                        >
                          OK
                        </button>
                      </form>
                      {status === "error" && (
                        <p className="text-xs font-semibold text-[#5E1724]">
                          {lang === "nl"
                            ? "Gelieve een geldig e-mailadres in te vullen."
                            : lang === "en"
                            ? "Please enter a valid email address."
                            : lang === "de"
                            ? "Bitte geben Sie eine gültige E-Mail-Adresse ein."
                            : "Veuillez saisir une adresse e-mail valide."}
                        </p>
                      )}
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Navigation */}
            <div className="lg:col-span-2">
              <h4 className="text-[11px] font-black uppercase tracking-[0.22em] mb-5 text-[#5E1724]">
                {t.pages}
              </h4>
              <ul className="space-y-3.5">
                {navLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href as any}
                      className="text-[15px] font-semibold transition-colors hover:text-[#5E1724] text-[#2D2225]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a
                    href={`/api/wine-list?lang=${lang}&vat=${vatMode}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[15px] font-semibold transition-colors hover:text-[#5E1724] text-[#2D2225]"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#5E1724] shrink-0" />
                    <span>{pdfLabel}</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div className="lg:col-span-3">
              <h4 className="text-[11px] font-black uppercase tracking-[0.22em] mb-5 text-[#5E1724]">
                {t.legal}
              </h4>
              <ul className="space-y-3.5">
                {legalLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href as any}
                      className="text-[15px] font-semibold transition-colors hover:text-[#5E1724] text-[#2D2225]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div className="lg:col-span-3">
              <h4 className="text-[11px] font-black uppercase tracking-[0.22em] mb-5 text-[#5E1724]">
                {t.contact}
              </h4>
              <ul className="space-y-3.5 text-[15px]">
                <li className="flex items-start gap-3">
                  <Mail className="w-4 h-4 mt-1 shrink-0 text-[#5E1724]" />
                  <a
                    href="mailto:jdeweghe@wevino.be"
                    className="text-[#190D10] font-medium hover:text-[#5E1724] transition-colors"
                  >
                    jdeweghe@wevino.be
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="w-4 h-4 mt-1 shrink-0 text-[#5E1724]" />
                  <a
                    href="tel:+32475398755"
                    className="text-[#190D10] hover:text-[#5E1724] transition-colors font-bold"
                  >
                    +32 475 39 87 55
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 mt-1 shrink-0 text-[#5E1724]" />
                  <span className="text-[#2D2225] font-medium">
                    Jurgen De Weghe · WEVINO
                    <br />
                    <LocationLauncher
                      variant="link"
                      label="Liedekerke"
                    />
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="w-4 h-4 mt-1 shrink-0 text-[#5E1724]" />
                  <span className="text-[#2D2225] font-medium">
                    {lang === "nl"
                      ? "Afhaling op afspraak · DPD verzending ~48u"
                      : lang === "en"
                      ? "Pickup by appointment · DPD shipping ~48h"
                      : lang === "de"
                      ? "Abholung nach Vereinbarung · DPD ~48 Std."
                      : "Retrait sur RDV · Expédition DPD ~48h"}
                  </span>
                </li>
                <li className="flex items-center gap-3 pt-1">
                  <svg
                    className="w-4 h-4 shrink-0 text-[#5E1724]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <a
                    href="https://www.instagram.com/wevino.be"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#190D10] font-semibold hover:text-[#5E1724] transition-colors"
                  >
                    @wevino.be
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="border-t border-[#5E1724]/15 bg-[#E6DDD0]/75">
          <div className="container mx-auto px-4 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="space-y-1">
              <p className="text-xs text-[#2D2225] font-semibold">
                © {new Date().getFullYear()} WEVINO · Liedekerke,{" "}
                {lang === "en"
                  ? "Belgium"
                  : lang === "de"
                  ? "Belgien"
                  : lang === "fr"
                  ? "Belgique"
                  : "België"}{" "}
                · {bceLabel} {bceValue}
              </p>
              <p className="text-[11.5px] text-[#5E1724] font-medium">
                {t.alcoholWarning}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 px-4 py-1.5 shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8A253]" aria-hidden="true" />
              <span className="text-[11px] uppercase tracking-[0.14em] text-[#5B4D50] font-semibold">
                {lang === "nl"
                  ? "Gemaakt door"
                  : lang === "en"
                  ? "Created by"
                  : lang === "de"
                  ? "Erstellt von"
                  : "Créé par"}
              </span>
              <span className="font-editorial text-sm font-bold text-[#5E1724] tracking-wide">
                Alessian
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
