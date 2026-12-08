"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import {
  Mail,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Truck,
  Wine,
  Clock,
  FileText,
  ArrowUpRight,
} from "lucide-react";
import { WeVinoLogo } from "./WeVinoLogo";
import { subscribeToNewsletter } from "@/app/actions/newsletter";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";
import { WEVINO_COPY } from "@/lib/i18n-wevino";
import { LocationLauncher } from "@/components/ui/LocationLauncher";
import { WeVinoPaymentBadges } from "@/components/ui/WeVinoPaymentBadges";
import { COUNTRY_OPTIONS } from "@/utils/shipping";

const DEFAULT_WINE_COUNT = 94;

export function Footer({ wineCount }: { wineCount?: number }) {
  const WINE_COUNT = wineCount && wineCount > 0 ? wineCount : DEFAULT_WINE_COUNT;
  const lang = useLocale() as WeVinoLang;
  const vatMode = useWeVinoStore((s) => s.vatMode);
  const shippingConfig = useWeVinoStore((s) => s.shippingConfig);
  const biz = useWeVinoStore((s) => s.businessConfig);
  const instaHandle = (() => {
    try {
      const u = new URL(biz.instagramUrl || "https://www.instagram.com/wevino.be");
      const seg = u.pathname.replace(/^\/+|\/+$/g, "");
      return seg ? `@${seg}` : "@wevino.be";
    } catch {
      return "@wevino.be";
    }
  })();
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
        lang,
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

  const exploreLinks = [
    { label: nav.home, href: "/" },
    { label: nav.catalog, href: "/shop" },
    { label: nav.rare, href: "/shop?rare=1" },
    { label: guidesLabel, href: "/guides" },
    { label: journalLabel, href: "/blog" },
    { label: nav.horeca, href: "/horeca" },
  ];

  const clientTitle =
    lang === "nl"
      ? "Klant & Voorwaarden"
      : lang === "en"
        ? "House & Legal"
        : lang === "de"
          ? "Service & Recht"
          : "Maison & Légal";

  const exploreTitle =
    lang === "nl"
      ? "De Kelder"
      : lang === "en"
        ? "Explore Cellar"
        : lang === "de"
          ? "Weinkeller"
          : "Explorer";

  const clientAndLegalLinks = [
    { label: nav.about, href: "/about" },
    { label: ordersLabel, href: "/orders" },
    { label: nav.contact, href: "/contact" },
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
            ? `DPD 23 EU-landen · Gratis vanaf €${shippingConfig.freeShippingThresholdEur} (BE/NL/LU/DE/FR)`
            : lang === "en"
              ? `DPD 23 EU Countries · Free ≥ €${shippingConfig.freeShippingThresholdEur} (BE/NL/LU/DE/FR)`
              : lang === "de"
                ? `DPD 23 EU-Länder · Gratis ab €${shippingConfig.freeShippingThresholdEur} (BE/NL/LU/DE/FR)`
                : `DPD 23 pays UE · Offert dès ${shippingConfig.freeShippingThresholdEur} € (BE/NL/LU/DE/FR)`
          : lang === "nl"
            ? "DPD Verzending · 23 EU-landen"
            : lang === "en"
              ? "DPD Insured · 23 EU Countries"
              : lang === "de"
                ? "DPD-Versand · 23 EU-Länder"
                : "Livraison DPD · 23 pays UE",
      desc: (() => {
        const euRates = COUNTRY_OPTIONS.filter((o) => !o.freeShippingEligible).map(
          (o) => shippingConfig.shippingRatesEur[o.code] ?? o.rate
        );
        const euMin = Math.min(...euRates);
        const euMax = Math.max(...euRates);
        return `BE €${shippingConfig.shippingRatesEur.BE} · NL/LU/DE €${shippingConfig.shippingRatesEur.NL} · FR €${shippingConfig.shippingRatesEur.FR} · EU €${euMin}–€${euMax} (≤20 kg)`;
      })(),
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
  const bceValue = biz.bceNumber || process.env.NEXT_PUBLIC_WEVINO_BCE || bcePlaceholder;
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

        {/* Main Light Limestone Footer Grid — Balanced Desktop & Compact Mobile */}
        <div className="container mx-auto px-4 lg:px-8 py-10 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Column 1: Brand + Newsletter + Payment Badges */}
            <div className="lg:col-span-4 space-y-5">
              <div>
                <Link href="/" className="group inline-block mb-4">
                  <WeVinoLogo variant="light" size="lg" />
                </Link>
                <p className="text-sm leading-relaxed text-[#2D2225] max-w-sm">
                  {t.tagline}
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#5E1724]">
                  {t.newsletterTitle}
                </h3>
                {status === "success" ? (
                  <div className="rounded-xl p-3.5 text-center bg-white border border-[#5E1724]/25">
                    <p className="font-bold text-[#190D10] text-sm">{t.newsletterOk}</p>
                  </div>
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
                        className="flex-1 min-w-0 rounded-xl px-4 py-2.5 text-sm text-[#190D10] placeholder-[#5B4D50] bg-white border border-[#5E1724]/20 focus:outline-none focus:border-[#5E1724]"
                      />
                      <button
                        type="submit"
                        disabled={status === "submitting"}
                        className="px-5 py-2.5 rounded-xl font-black uppercase tracking-widest text-xs bg-[#5E1724] hover:bg-[#3D0E17] text-white transition-all cursor-pointer shrink-0 shadow-xs"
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
              </div>

              <WeVinoPaymentBadges variant="footer" align="start" className="pt-1" />
            </div>

            {/* Columns 2 & 3: Balanced 2-Column Link Directory on Mobile & Desktop */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-6 sm:gap-8">
              <div>
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] mb-4 text-[#5E1724]">
                  {exploreTitle}
                </h4>
                <ul className="space-y-2.5">
                  {exploreLinks.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href as any}
                        className="text-sm font-semibold transition-colors hover:text-[#5E1724] text-[#2D2225] inline-block py-0.5"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] mb-4 text-[#5E1724]">
                  {clientTitle}
                </h4>
                <ul className="space-y-2.5">
                  {clientAndLegalLinks.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href as any}
                        className="text-sm font-semibold transition-colors hover:text-[#5E1724] text-[#2D2225] inline-block py-0.5"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Column 4: Structured Cave & Retrait Contact Card + PDF Wine List CTA */}
            <div className="lg:col-span-3">
              <div className="rounded-2xl bg-[#FAF6F0]/90 border border-[#5E1724]/12 p-5 space-y-4">
                <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-[#5E1724]">
                  {t.contact}
                </h4>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start gap-2.5">
                    <Mail className="w-4 h-4 mt-0.5 shrink-0 text-[#5E1724]" />
                    <a
                      href={`mailto:${biz.contactEmail}`}
                      className="text-[#190D10] font-medium hover:text-[#5E1724] transition-colors break-all"
                    >
                      {biz.contactEmail}
                    </a>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <MessageSquare className="w-4 h-4 mt-0.5 shrink-0 text-[#5E1724]" />
                    <Link
                      href="/contact"
                      className="text-[#190D10] hover:text-[#5E1724] transition-colors font-bold"
                    >
                      {lang === "nl"
                        ? "Contactformulier · Ons wijnteam"
                        : lang === "en"
                          ? "Contact form · Cellar team"
                          : lang === "de"
                            ? "Kontaktformular · Kellerteam"
                            : "Formulaire · Équipe caviste"}
                    </Link>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#5E1724]" />
                    <span className="text-[#2D2225] font-medium leading-snug">
                      {lang === "nl"
                        ? `Kelder ${biz.brandName}`
                        : lang === "en"
                          ? `${biz.brandName} Cellar`
                          : lang === "de"
                            ? `Weinkeller ${biz.brandName}`
                            : `Cave ${biz.brandName}`}
                      <br />
                      <LocationLauncher variant="link" label={biz.city} />
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 mt-0.5 shrink-0 text-[#5E1724]" />
                    <span className="text-xs text-[#3D3134] font-medium leading-snug">
                      {lang === "nl"
                        ? "Afhaling op afspraak · DPD ~48u"
                        : lang === "en"
                          ? "Pickup by appointment · DPD ~48h"
                          : lang === "de"
                            ? "Abholung nach Vereinbarung · DPD ~48 Std."
                            : "Retrait sur RDV · DPD ~48h"}
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5">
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
                      href={biz.instagramUrl || "https://www.instagram.com/wevino.be"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#190D10] font-semibold hover:text-[#5E1724] transition-colors"
                    >
                      {instaHandle}
                    </a>
                  </li>
                </ul>

                <a
                  href={`/api/wine-list?lang=${lang}&vat=${vatMode}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#5E1724] border border-[#5E1724]/20 text-xs font-bold text-[#5E1724] hover:text-white transition-colors no-underline"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{pdfLabel}</span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="border-t border-[#5E1724]/15 bg-[#E6DDD0]/75">
          <div className="container mx-auto px-4 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="space-y-1">
              <p className="text-xs text-[#2D2225] font-semibold">
                © {new Date().getFullYear()} {biz.brandName} · {biz.city},{" "}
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
