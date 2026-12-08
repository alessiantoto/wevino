"use client";

import Image from "next/image";
import { Wine, Truck, MapPin, ShieldCheck, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import type { WeVinoLang } from "@/store/useWeVinoStore";
import { LocationLauncher } from "@/components/ui/LocationLauncher";

export function WeVinoBentoStory({ wineCount = 94 }: { wineCount?: number }) {
  const WINE_COUNT = String(wineCount > 0 ? wineCount : 94);
  const lang = useLocale() as WeVinoLang;

  const copy = {
    fr: {
      badge: "POURQUOI WEVINO · DEPUIS 2007",
      title: "Grands Crus Sans Intermédiaires",
      card1Title: "Prix directs de notre cave à votre table",
      card1Body:
        "Sans boutique physique coûteuse, WeVino négocie chaque lot à la source depuis 2007 pour répercuter chaque économie sur vos bouteilles.",
      stat1: "2007",
      stat1Label: "Liedekerke",
      stat2: WINE_COUNT,
      stat2Label: "Cuvées live",
      stat3: "100%",
      stat3Label: "Stock réel",
      pickupTitle: "Retrait Liedekerke",
      pickupPrice: "€0 · Sur rendez-vous",
      pickupSub: "Liedekerke · Paiement virement ou sur place.",
      shipTitle: "DPD Europe · 22 pays",
      shipPrice: "≤ 20 kg",
      shipRows: [
        { zone: "Belgique", price: "€12" },
        { zone: "Pays-Bas · Lux. · Allemagne", price: "€18" },
        { zone: "France", price: "€25" },
        { zone: "Autres pays UE (17)", price: "€29–€65" },
      ],
      shipFootnote: "Gratuit ≥ €250 en Belgique uniquement · Autres pays & > 20 kg sur demande.",
      cellarTitle: "Cave Climatisée & Conservation Optimale",
      cellarBody: "Chaque caisse est stockée à température et hygrométrie maîtrisées avant expédition.",
      ctaShop: "Voir la carte des vins",
    },
    nl: {
      badge: "WAAROM WEVINO · SINDS 2007",
      title: "Grands Crus Zonder Tussenpersonen",
      card1Title: "Rechtstreeks van onze kelder naar uw tafel",
      card1Body:
        "Zonder dure winkelpanden koopt WeVino sinds 2007 flexibel in aan de bron, rechtstreeks in het voordeel van uw flesprijs.",
      stat1: "2007",
      stat1Label: "Liedekerke",
      stat2: WINE_COUNT,
      stat2Label: "Op voorraad",
      stat3: "100%",
      stat3Label: "Echte stock",
      pickupTitle: "Afhaling Liedekerke",
      pickupPrice: "€0 · Op afspraak",
      pickupSub: "Liedekerke · Overschrijving of ter plaatse.",
      shipTitle: "DPD Europa · 22 landen",
      shipPrice: "≤ 20 kg",
      shipRows: [
        { zone: "België", price: "€12" },
        { zone: "Nederland · Lux. · Duitsland", price: "€18" },
        { zone: "Frankrijk", price: "€25" },
        { zone: "Overige EU-landen (17)", price: "€29–€65" },
      ],
      shipFootnote: "Gratis ≥ €250 enkel in België · Andere landen & > 20 kg op aanvraag.",
      cellarTitle: "Geconditioneerde Kelderbewaring",
      cellarBody: "Elke fles wordt onder ideale temperatuur en vochtigheid bewaard tot bij verzending.",
      ctaShop: "Bekijk de wijnlijst",
    },
    en: {
      badge: "WHY WEVINO · EST. 2007",
      title: "Grand Crus Without Markups",
      card1Title: "Direct from our Belgian cellar to your table",
      card1Body:
        "Operating without costly retail storefronts since 2007, WeVino sources rotating lots directly and passes every saving to you.",
      stat1: "2007",
      stat1Label: "Liedekerke",
      stat2: WINE_COUNT,
      stat2Label: "Live cuvées",
      stat3: "100%",
      stat3Label: "Real stock",
      pickupTitle: "Liedekerke Pickup",
      pickupPrice: "€0 · By appointment",
      pickupSub: "Liedekerke · Bank transfer or cash.",
      shipTitle: "DPD Europe · 22 EU Countries",
      shipPrice: "≤ 20 kg",
      shipRows: [
        { zone: "Belgium", price: "€12" },
        { zone: "Netherlands · Lux. · Germany", price: "€18" },
        { zone: "France", price: "€25" },
        { zone: "Continental EU (17)", price: "€29–€65" },
      ],
      shipFootnote: "Free ≥ €250 Belgium only · Other countries & > 20 kg on request.",
      cellarTitle: "Climate-Controlled Cellar Provenance",
      cellarBody: "Every case is aged under strict temperature and humidity control prior to dispatch.",
      ctaShop: "Explore wine list",
    },
    de: {
      badge: "WARUM WEVINO · SEIT 2007",
      title: "Grands Crus ohne Zwischenhändler",
      card1Title: "Direkt aus unserem Weinkeller auf Ihren Tisch",
      card1Body:
        "Ohne teure Ladenlokale handelt WeVino seit 2007 direkt an der Quelle und gibt jeden Preisvorteil an Ihre Flaschen weiter.",
      stat1: "2007",
      stat1Label: "Liedekerke",
      stat2: WINE_COUNT,
      stat2Label: "Weine live",
      stat3: "100%",
      stat3Label: "Echtbestand",
      pickupTitle: "Abholung Liedekerke",
      pickupPrice: "€0 · Nach Vereinbarung",
      pickupSub: "Liedekerke · Überweisung oder vor Ort.",
      shipTitle: "DPD Europa · 22 EU-Länder",
      shipPrice: "≤ 20 kg",
      shipRows: [
        { zone: "Belgien", price: "€12" },
        { zone: "Niederlande · Lux. · Deutschland", price: "€18" },
        { zone: "Frankreich", price: "€25" },
        { zone: "Übrige EU-Länder (17)", price: "€29–€65" },
      ],
      shipFootnote: "Gratis ≥ €250 nur Belgien · Andere Länder & > 20 kg auf Anfrage.",
      cellarTitle: "Klimatisierte Kellerlagerung",
      cellarBody: "Jede Kiste wird vor dem Versand unter kontrollierter Temperatur und Luftfeuchtigkeit gelagert.",
      ctaShop: "Weinkarte ansehen",
    },
  }[lang];

  return (
    <section className="py-10 sm:py-16 bg-[#FAF6F0] border-t border-[#5E1724]/10 overflow-hidden">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        {/* Compact Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 sm:mb-9 gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#5E1724] mb-1.5">
              {copy.badge}
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-bold text-[#190D10] leading-tight">
              {copy.title}
            </h2>
          </div>
          <Link
            href="/about"
            className="hidden md:inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:text-[#3D0E17]"
          >
            <span>
              {lang === "nl"
                ? "Ons verhaal"
                : lang === "en"
                ? "Our story"
                : lang === "de"
                ? "Unsere Geschichte"
                : "Notre histoire"}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5">
          {/* Primary Conversion + Trust Card */}
          <div className="lg:col-span-7 rounded-xl bg-white border border-[#5E1724]/12 shadow-xs p-5 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-[#5E1724]/10 flex items-center justify-center shrink-0">
                  <Wine className="w-5 h-5 text-[#5E1724]" />
                </div>
                <h3 className="font-editorial text-xl sm:text-3xl font-bold text-[#190D10] leading-snug">
                  {copy.card1Title}
                </h3>
              </div>
              <p className="text-sm sm:text-base text-[#3D3134] leading-relaxed">
                {copy.card1Body}
              </p>
            </div>

            {/* 3 Crisp Trust Metrics */}
            <div className="grid grid-cols-3 gap-2 py-3.5 border-y border-[#5E1724]/10">
              <div>
                <p className="font-sans tabular-nums text-2xl sm:text-3xl font-extrabold text-[#5E1724] leading-none">
                  {copy.stat1}
                </p>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#3D3134] mt-1.5">
                  {copy.stat1Label}
                </p>
              </div>
              <div>
                <p className="font-sans tabular-nums text-2xl sm:text-3xl font-extrabold text-[#785719] leading-none">
                  {copy.stat2}
                </p>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#3D3134] mt-1.5">
                  {copy.stat2Label}
                </p>
              </div>
              <div>
                <p className="font-sans tabular-nums text-2xl sm:text-3xl font-extrabold text-[#176B4A] leading-none">
                  {copy.stat3}
                </p>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#3D3134] mt-1.5">
                  {copy.stat3Label}
                </p>
              </div>
            </div>

            {/* Direct Conversion Action */}
            <div>
              <Link
                href="/shop"
                className="w-full sm:w-fit inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white text-sm font-bold tracking-tight transition-all shadow-xs"
              >
                <span>{copy.ctaShop}</span>
                <ArrowRight className="w-4 h-4 text-[#DFC078]" />
              </Link>
            </div>
          </div>

          {/* Right Column: Side-by-Side Logistics on Mobile + Compact Climate Cellar */}
          <div className="lg:col-span-5 flex flex-col gap-3.5 sm:gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {/* Pickup Card + Maps Launcher */}
              <div className="rounded-xl bg-[#F7EFE0] border border-[#C8A253]/50 p-4 sm:p-5 text-[#190D10] flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="w-8 h-8 rounded-lg bg-[#5E1724]/10 flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4 text-[#5E1724]" />
                    </span>
                    <span className="font-mono text-[11px] font-black text-[#5E1724] bg-white/80 border border-[#C8A253]/40 px-2.5 py-0.5 rounded-full">
                      {copy.pickupPrice}
                    </span>
                  </div>
                  <h3 className="font-sans text-base sm:text-lg font-bold leading-snug mb-1">
                    {copy.pickupTitle}
                  </h3>
                  <p className="text-[13px] text-[#2D2225] leading-snug">
                    {copy.pickupSub}
                  </p>
                </div>

                <LocationLauncher variant="button" className="w-full" />
              </div>

              {/* DPD Card */}
              <div className="rounded-xl bg-white border border-[#5E1724]/15 p-4 sm:p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="w-8 h-8 rounded-lg bg-[#5E1724]/10 flex items-center justify-center shrink-0">
                      <Truck className="w-4 h-4 text-[#5E1724]" />
                    </span>
                    <span className="font-mono text-[11px] font-black text-[#5E1724] bg-[#5E1724]/8 px-2.5 py-0.5 rounded-full">
                      {copy.shipPrice}
                    </span>
                  </div>
                  <h3 className="font-sans text-base sm:text-lg font-bold text-[#190D10] leading-snug mb-2">
                    {copy.shipTitle}
                  </h3>
                </div>

                <div className="divide-y divide-[#5E1724]/10 text-[13px] border-t border-[#5E1724]/10 pt-1">
                  {copy.shipRows.map((row) => (
                    <div key={row.zone} className="py-1.5 flex items-center justify-between gap-2">
                      <span className="text-[#2D2225] font-medium">{row.zone}</span>
                      <span className="font-mono font-bold text-[#190D10] shrink-0">
                        {row.price}
                      </span>
                    </div>
                  ))}
                  <p className="pt-2 text-[11px] font-semibold text-[#5B4D50] leading-snug">
                    {copy.shipFootnote}
                  </p>
                </div>
              </div>
            </div>

            {/* Compact Cellar Photo Strip */}
            <div className="rounded-xl bg-[#2A0E15] p-5 relative overflow-hidden min-h-[140px] sm:min-h-[165px] flex items-end text-white flex-1">
              <Image
                src="/images/wine/cellar-crates.jpg"
                alt="WeVino Cellar"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#19080C]/90 via-[#19080C]/40 to-transparent" />
              <div className="relative z-10 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#C8A253]/25 border border-[#E6C886]/50 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4 text-[#E8CFA0]" />
                </div>
                <div>
                  <h3 className="font-editorial text-xl font-bold text-white leading-snug mb-1">
                    {copy.cellarTitle}
                  </h3>
                  <p className="text-[13px] sm:text-sm text-[#FAF6F0] leading-snug">
                    {copy.cellarBody}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
