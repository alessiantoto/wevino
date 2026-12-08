"use client";

import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import {
  ArrowRight,
  ExternalLink,
  Mail,
  MapPin,
  Truck,
  Wine,
} from "lucide-react";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";
import { LocationLauncher } from "@/components/ui/LocationLauncher";
import { COUNTRY_OPTIONS } from "@/utils/shipping";

const WINE_COUNT = 94;

export default function AboutPage() {
  const { shippingConfig } = useWeVinoStore();
  const lang = useLocale() as WeVinoLang;
  const threshold = shippingConfig.freeShippingThresholdEur;
  const freeShippingEnabled = shippingConfig.freeShippingEnabled && threshold > 0;
  const rates = shippingConfig.shippingRatesEur;
  const nonCoreRates = COUNTRY_OPTIONS.filter((o) => o.zone !== "core").map(
    (o) => rates[o.code] ?? o.rate
  );
  const euMin = Math.min(...nonCoreRates);
  const euMax = Math.max(...nonCoreRates);
  const googleReviewsUrl = process.env.NEXT_PUBLIC_GOOGLE_REVIEWS_URL?.trim();

  const copy = {
    fr: {
      eyebrow: "DEPUIS 2007 · LIEDEKERKE",
      h1: "Une passion devenue cave d'exception",
      lead: "Grands Crus et cuvées de terroir en direct de notre cave climatisée, sans coûts de boutique physique.",
      p1: "Fondé en 2007 après plus de 25 ans de dégustations et d'allocations, WeVino sélectionne librement des vins de Bordeaux, Bourgogne, Italie, Espagne et du Nouveau Monde — prêts à boire ou à garder.",
      p2: "Sans vitrine traditionnelle ni intermédiaires superflus, chaque économie structurelle reste directement dans le prix juste de chaque bouteille.",
      ctaShop: "La Cave",
      ctaContact: "Nous contacter",
      stats: [
        { val: "2007", label: "Fondé" },
        { val: String(WINE_COUNT), label: "Cuvées" },
        { val: "0%", label: "Intermédiaires" },
      ],
      pillars: [
        {
          icon: Wine,
          title: `${WINE_COUNT} cuvées en stock réel`,
          desc: "Stock conservé à température constante à Liedekerke.",
          href: "/horeca" as const,
          linkLabel: "Tarifs HoReCa & B2B",
        },
        {
          icon: MapPin,
          title: "Retrait gratuit · Liedekerke",
          desc: "Liedekerke · Sur rendez-vous.",
          isLocation: true,
          linkLabel: "Itinéraire",
        },
        {
          icon: Truck,
          title: freeShippingEnabled
            ? `DPD 22 pays UE · Offert dès ${threshold} € (BE)`
            : "DPD Europe · 22 pays UE",
          desc: `BE €${rates.BE}${freeShippingEnabled ? ` (offert ≥ €${threshold})` : ""} · NL/LU/DE €${rates.NL} · FR €${rates.FR} · UE €${euMin}–€${euMax} (≤20 kg). >20 kg & autres pays sur demande.`,
          href: "/contact" as const,
          linkLabel: "Devis & contact",
        },
      ],
      reviewsCta: "Avis Google",
    },
    nl: {
      eyebrow: "SINDS 2007 · LIEDEKERKE",
      h1: "Van passie tot referentie in topwijnen",
      lead: "Grands Crus en terroirwijnen rechtstreeks uit onze geklimatiseerde kelder, zonder dure winkelkosten.",
      p1: "Opgericht in 2007 vanuit meer dan 25 jaar wijnpassie, selecteert WeVino onafhankelijk wijnen uit Bordeaux, Bourgogne, Italië, Spanje en Napa Valley — zowel drinkklaar als zeldzame jaargangen.",
      p2: "Omdat we volledig digitaal werken zonder klassiek winkelpand of tussenpersonen, gaat elke besparing rechtstreeks naar een eerlijke flesprijs.",
      ctaShop: "De Wijnkelder",
      ctaContact: "Contacteer ons",
      stats: [
        { val: "2007", label: "Opgericht" },
        { val: String(WINE_COUNT), label: "Wijnen" },
        { val: "0%", label: "Tussenhandel" },
      ],
      pillars: [
        {
          icon: Wine,
          title: `${WINE_COUNT} wijnen op echte stock`,
          desc: "Bewaard op constante keldertemperatuur in Liedekerke.",
          href: "/horeca" as const,
          linkLabel: "Horeca & B2B-tarieven",
        },
        {
          icon: MapPin,
          title: "Gratis afhaling · Liedekerke",
          desc: "Liedekerke · Op afspraak.",
          isLocation: true,
          linkLabel: "Route",
        },
        {
          icon: Truck,
          title: freeShippingEnabled
            ? `DPD 22 EU-landen · Gratis vanaf €${threshold} (BE)`
            : "DPD Europa · 22 EU-landen",
          desc: `BE €${rates.BE}${freeShippingEnabled ? ` (gratis ≥ €${threshold})` : ""} · NL/LU/DE €${rates.NL} · FR €${rates.FR} · EU €${euMin}–€${euMax} (≤20 kg). >20 kg & andere landen op aanvraag.`,
          href: "/contact" as const,
          linkLabel: "Offerte & contact",
        },
      ],
      reviewsCta: "Google Reviews",
    },
    en: {
      eyebrow: "EST. 2007 · LIEDEKERKE",
      h1: "A passion turned into a fine wine cellar",
      lead: "Classified Grands Crus and terroir bottles straight from our climate-controlled cellar, with zero retail markup.",
      p1: "Founded in 2007 after 25+ years collecting great wines, WeVino curates independent allocations from Bordeaux, Burgundy, Italy, Spain, and Napa Valley — both ready-to-drink and cellar vintages.",
      p2: "Operating digitally without expensive physical storefronts allows us to keep pricing transparent and direct on every bottle.",
      ctaShop: "Explore Cellar",
      ctaContact: "Contact us",
      stats: [
        { val: "2007", label: "Founded" },
        { val: String(WINE_COUNT), label: "Cuvées" },
        { val: "0%", label: "Middlemen" },
      ],
      pillars: [
        {
          icon: Wine,
          title: `${WINE_COUNT} bottles in live stock`,
          desc: "Stored in climate-controlled conditions in Liedekerke.",
          href: "/horeca" as const,
          linkLabel: "HoReCa & Trade pricing",
        },
        {
          icon: MapPin,
          title: "Free pickup · Liedekerke",
          desc: "Liedekerke · By appointment.",
          isLocation: true,
          linkLabel: "Directions",
        },
        {
          icon: Truck,
          title: freeShippingEnabled
            ? `DPD 22 EU Countries · Free ≥ €${threshold} (BE)`
            : "DPD Europe · 22 EU Countries",
          desc: `BE €${rates.BE}${freeShippingEnabled ? ` (free ≥ €${threshold})` : ""} · NL/LU/DE €${rates.NL} · FR €${rates.FR} · EU €${euMin}–€${euMax} (≤20 kg). >20 kg & other destinations on request.`,
          href: "/contact" as const,
          linkLabel: "Quote & contact",
        },
      ],
      reviewsCta: "Google Reviews",
    },
    de: {
      eyebrow: "SEIT 2007 · LIEDEKERKE",
      h1: "Aus Leidenschaft entstand ein Spitzenweinkeller",
      lead: "Grands Crus und Terroirweine direkt aus unserem klimatisierten Weinkeller, ohne Ladengeschäft-Aufschläge.",
      p1: "2007 nach über 25 Jahren Weinleidenschaft gegründet, kuratiert WeVino unabhängig Weine aus Bordeaux, Burgund, Italien, Spanien und Kalifornien — vom trinkreifen Jahrgang bis zur Rarität.",
      p2: "Ohne kostspielige Ladenflächen und Zwischenhändler geben wir den strukturellen Preisvorteil direkt an die Flasche weiter.",
      ctaShop: "Zum Weinkeller",
      ctaContact: "Kontakt",
      stats: [
        { val: "2007", label: "Gegründet" },
        { val: String(WINE_COUNT), label: "Weine" },
        { val: "0%", label: "Zwischenhandel" },
      ],
      pillars: [
        {
          icon: Wine,
          title: `${WINE_COUNT} Weine ab Lager`,
          desc: "Temperaturkontrollierte Lagerung in Liedekerke.",
          href: "/horeca" as const,
          linkLabel: "HoReCa & B2B-Preise",
        },
        {
          icon: MapPin,
          title: "Kostenlose Abholung · Liedekerke",
          desc: "Liedekerke · Nach Vereinbarung.",
          isLocation: true,
          linkLabel: "Anfahrt",
        },
        {
          icon: Truck,
          title: freeShippingEnabled
            ? `DPD 22 EU-Länder · Gratis ab €${threshold} (BE)`
            : "DPD Europa · 22 EU-Länder",
          desc: `BE €${rates.BE}${freeShippingEnabled ? ` (gratis ≥ €${threshold})` : ""} · NL/LU/DE €${rates.NL} · FR €${rates.FR} · EU €${euMin}–€${euMax} (≤20 kg). >20 kg & weitere Länder auf Anfrage.`,
          href: "/contact" as const,
          linkLabel: "Angebot & Kontakt",
        },
      ],
      reviewsCta: "Google-Bewertungen",
    },
  }[lang];

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#190D10] pb-16 sm:pb-24">
      {/* Compact Editorial Header */}
      <section className="pt-5 sm:pt-9 pb-5 sm:pb-8 border-b border-[#5E1724]/10">
        <div className="container mx-auto px-4 md:px-8 max-w-5xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#785719] mb-1.5">
            {copy.eyebrow}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#190D10] leading-[1.06] max-w-3xl">
            {copy.h1}
          </h1>
          <p className="text-sm sm:text-base text-[#4A3D40] mt-2.5 max-w-2xl leading-relaxed">
            {copy.lead}
          </p>
        </div>
      </section>

      {/* Main Split: Photo + Story + 2 Balanced CTAs */}
      <section className="container mx-auto px-4 md:px-8 max-w-5xl pt-6 sm:pt-10 pb-8 sm:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Cellar Visual */}
          <div className="lg:col-span-6 lg:order-2">
            <div className="relative aspect-[16/10] sm:aspect-[4/3] rounded-xl overflow-hidden border border-[#5E1724]/12">
              <Image
                src="/images/wine/cellar-crates.jpg"
                alt="WeVino · Liedekerke"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* Editorial Copy + Heritage Metrics + Clean 2-Button Row */}
          <div className="lg:col-span-6 lg:order-1 space-y-5">
            <div className="space-y-3.5 text-sm sm:text-[15.5px] text-[#2D2225] leading-relaxed">
              <p>{copy.p1}</p>
              <p>{copy.p2}</p>
            </div>

            <div className="grid grid-cols-3 gap-3 py-4 border-y border-[#5E1724]/12">
              {copy.stats.map((s) => (
                <div key={s.label}>
                  <p className="font-sans tabular-nums text-2xl sm:text-3xl font-extrabold text-[#5E1724] leading-none">
                    {s.val}
                  </p>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B4D50] mt-1.5">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:inline-flex items-center gap-2.5">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs sm:text-sm font-bold tracking-wide transition-colors no-underline"
              >
                <span>{copy.ctaShop}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#DFC078]" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-white border border-[#5E1724]/20 hover:border-[#5E1724]/45 text-[#190D10] text-xs sm:text-sm font-bold transition-colors no-underline"
              >
                <Mail className="w-4 h-4 text-[#5E1724]" />
                <span>{copy.ctaContact}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Unified Practical Strip (zero giant rounded-3xl boxes or placeholders) */}
      <section className="container mx-auto px-4 md:px-8 max-w-5xl">
        <div className="rounded-xl bg-white border border-[#5E1724]/12 divide-y lg:divide-y-0 lg:divide-x divide-[#5E1724]/10 grid grid-cols-1 lg:grid-cols-3 overflow-hidden">
          {copy.pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-4 sm:p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-[#5E1724] shrink-0" />
                    <h2 className="font-editorial text-lg font-bold text-[#190D10]">
                      {item.title}
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4A3D40] leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                {item.isLocation || !item.href ? (
                  <LocationLauncher
                    variant="link"
                    label={item.linkLabel}
                    className="text-xs font-bold text-[#5E1724] no-underline hover:underline"
                  />
                ) : (
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5E1724] hover:underline no-underline w-fit"
                  >
                    <span>{item.linkLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        {googleReviewsUrl && (
          <div className="mt-4 flex justify-end">
            <a
              href={googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5E1724] hover:underline no-underline"
            >
              <span>{copy.reviewsCta}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </section>
    </div>
  );
}
