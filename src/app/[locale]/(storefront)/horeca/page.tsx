"use client";

import {
  ArrowRight,
  FileDown,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { useWeVinoStore, buildWhatsAppUrl } from "@/store/useWeVinoStore";
import { WEVINO_WINES, type WineEntry } from "@/lib/data/wines";
import { WineBottleVisual } from "@/components/product/WineBottleVisual";
import { LocationLauncher } from "@/components/ui/LocationLauncher";
import { formatRawPrice } from "@/utils/currency";
import { HorecaForm } from "./HorecaForm";

const WINE_COUNT = WEVINO_WINES.length;

function getTradeShowcaseWines(): WineEntry[] {
  const targetRegions = ["Champagne", "Bourgogne", "Bordeaux", "Italie"];
  const picks: WineEntry[] = [];
  for (const reg of targetRegions) {
    const match =
      WEVINO_WINES.find(
        (w) => w.region === reg && w.featured && w.stock >= 6
      ) || WEVINO_WINES.find((w) => w.region === reg && w.stock > 0);
    if (match) picks.push(match);
  }
  return picks;
}

export default function HorecaPage() {
  const { lang, setVatMode } = useWeVinoStore();
  const tradeWines = getTradeShowcaseWines();

  const copy = {
    fr: {
      eyebrow: "HoReCa & Privé",
      title: "Allocations & Tarifs HTVA",
      sub: `${WINE_COUNT} cuvées en cave climatisée · Facturation belge.`,
      ctaHtva: "Catalogue HTVA",
      ctaWa: "WhatsApp",
      waMsg: "Bonjour Jurgen, je souhaite obtenir une offre HTVA / allocation WeVino.",
      tradeTitle: "Extrait HTVA",
      stockUnit: "btl",
      htvaTag: "HTVA",
      viewAllTrade: `Toutes les cuvées HTVA (${WINE_COUNT})`,
      pdfTrade: "Télécharger la carte HTVA (PDF)",
      directEyebrow: "CONTACT DIRECT · LIEDEKERKE",
      directName: "Jurgen De Weghe",
      directNote: "Sur rendez-vous",
      directRoute: "Itinéraire",
    },
    nl: {
      eyebrow: "Horeca & Privé",
      title: "Allocaties & Excl. btw",
      sub: `${WINE_COUNT} wijnen op voorraad · Belgische facturatie.`,
      ctaHtva: "Wijnlijst Excl. btw",
      ctaWa: "WhatsApp",
      waMsg: "Dag Jurgen, ik wens graag een Horeca / B2B-offerte excl. btw.",
      tradeTitle: "Selectie Excl. btw",
      stockUnit: "fl.",
      htvaTag: "Excl. btw",
      viewAllTrade: `Volledige kaart Excl. btw (${WINE_COUNT})`,
      pdfTrade: "Wijnlijst Excl. btw downloaden (PDF)",
      directEyebrow: "DIRECT CONTACT · LIEDEKERKE",
      directName: "Jurgen De Weghe",
      directNote: "Op afspraak",
      directRoute: "Route",
    },
    en: {
      eyebrow: "Trade & Private",
      title: "Allocations & Excl. VAT",
      sub: `${WINE_COUNT} cellar cuvées in stock · Belgian VAT invoicing.`,
      ctaHtva: "Cellar Excl. VAT",
      ctaWa: "WhatsApp",
      waMsg: "Hello Jurgen, I would like an Excl. VAT allocation quote from WeVino.",
      tradeTitle: "Excl. VAT Extract",
      stockUnit: "btl",
      htvaTag: "Excl. VAT",
      viewAllTrade: `Full cellar Excl. VAT (${WINE_COUNT})`,
      pdfTrade: "Download trade list Excl. VAT (PDF)",
      directEyebrow: "DIRECT CONTACT · LIEDEKERKE",
      directName: "Jurgen De Weghe",
      directNote: "By appointment",
      directRoute: "Directions",
    },
    de: {
      eyebrow: "Gastronomie & Privat",
      title: "Allokationen & Nettopreise",
      sub: `${WINE_COUNT} Weine ab Lager · Belgische MwSt.-Rechnung.`,
      ctaHtva: "Keller Exkl. MwSt.",
      ctaWa: "WhatsApp",
      waMsg: "Hallo Jurgen, ich hätte gerne ein Netto-Angebot von WeVino.",
      tradeTitle: "Auszug Exkl. MwSt.",
      stockUnit: "Fl.",
      htvaTag: "Exkl. MwSt.",
      viewAllTrade: `Gesamter Keller (${WINE_COUNT})`,
      pdfTrade: "Netto-Weinkarte laden (PDF)",
      directEyebrow: "DIREKTKONTAKT · LIEDEKERKE",
      directName: "Jurgen De Weghe",
      directNote: "Nach Vereinbarung",
      directRoute: "Anfahrt",
    },
  }[lang];

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#190D10] pb-16 sm:pb-24">
      {/* Quiet Editorial Header */}
      <section className="pt-5 sm:pt-9 pb-5 sm:pb-7 border-b border-[#5E1724]/10">
        <div className="container mx-auto px-4 md:px-8 max-w-5xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#785719]">
                {copy.eyebrow}
              </p>
              <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#190D10] leading-[1.06]">
                {copy.title}
              </h1>
              <p className="text-sm text-[#4A3D40]">
                {copy.sub}
              </p>
            </div>

            <div className="flex flex-col gap-2 shrink-0">
              <div className="grid grid-cols-2 sm:inline-flex gap-2">
                <Link
                  href="/shop"
                  onClick={() => setVatMode("excl")}
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs font-bold tracking-wide transition-colors no-underline"
                >
                  <span>{copy.ctaHtva}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#DFC078]" />
                </Link>

                <a
                  href={buildWhatsAppUrl(copy.waMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-white border border-[#5E1724]/20 hover:border-[#5E1724]/45 text-[#190D10] text-xs font-bold transition-colors no-underline"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#176B4A]" />
                  <span>{copy.ctaWa}</span>
                </a>
              </div>

              <a
                href={`/api/wine-list?lang=${lang}&vat=excl`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-white/95 hover:bg-[#5E1724] border border-[#5E1724]/25 text-[#5E1724] hover:text-white text-xs font-bold transition-colors no-underline"
              >
                <FileDown className="w-3.5 h-3.5 shrink-0" />
                <span>{copy.pdfTrade}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 md:px-8 max-w-5xl pt-6 sm:pt-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-start">
          {/* Request Form (compact, first on mobile) */}
          <div id="quote-form" className="lg:col-span-7 lg:order-2">
            <HorecaForm />
          </div>

          {/* Concierge + Selected HTVA Extract */}
          <aside className="lg:col-span-5 lg:order-1 space-y-5">
            {/* Direct Concierge */}
            <div className="rounded-xl bg-[#4A0D18] border border-[#C8A253]/20 p-5 text-[#FAF6F0] space-y-4">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#DFC078]">
                  {copy.directEyebrow}
                </p>
                <h2 className="font-editorial text-2xl font-bold text-white mt-0.5 leading-tight">
                  {copy.directName}
                </h2>
              </div>

              <div className="space-y-1.5 text-xs sm:text-sm border-y border-white/10 py-3">
                <a
                  href="tel:+32475398755"
                  className="flex items-center gap-2 text-[#FAF6F0] hover:text-[#DFC078] transition-colors font-semibold no-underline"
                >
                  <Phone className="w-3.5 h-3.5 text-[#DFC078] shrink-0" />
                  <span className="font-mono">+32 475 39 87 55</span>
                </a>
                <div className="flex items-center gap-2 text-[#EFE8DC]/85">
                  <MapPin className="w-3.5 h-3.5 text-[#DFC078] shrink-0" />
                  <span>
                    Liedekerke · {copy.directNote}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <a
                  href="mailto:jdeweghe@wevino.be"
                  className="sm:col-span-7 inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg bg-[#C8A253] hover:bg-[#DFC078] text-[#190D10] text-xs font-extrabold transition-colors no-underline truncate"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">jdeweghe@wevino.be</span>
                </a>
                <div className="sm:col-span-5">
                  <LocationLauncher
                    variant="button"
                    label={copy.directRoute}
                    className="w-full h-10 sm:h-10 px-3 rounded-lg bg-white/10 hover:bg-white/18 border border-white/20 text-white text-xs font-bold shadow-none"
                  />
                </div>
              </div>
            </div>

            {/* Clean Live HTVA Extract */}
            <div className="rounded-xl bg-white border border-[#5E1724]/12 overflow-hidden">
              <div className="px-4 py-3 border-b border-[#5E1724]/10 flex items-center justify-between">
                <h2 className="font-editorial text-base font-bold text-[#190D10]">
                  {copy.tradeTitle}
                </h2>
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#66585B]">
                  {copy.htvaTag}
                </span>
              </div>

              <div className="divide-y divide-[#5E1724]/8">
                {tradeWines.map((wine) => (
                  <Link
                    key={wine.id}
                    href={`/product/${wine.slug}`}
                    onClick={() => setVatMode("excl")}
                    className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#FAF6F0] transition-colors group no-underline"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-6 h-10 shrink-0">
                        <WineBottleVisual
                          name={wine.name}
                          region={wine.region}
                          appellation={wine.appellation}
                          vintage={wine.vintage}
                          color={wine.color}
                          format={wine.format}
                          compact
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-editorial text-sm font-bold text-[#190D10] group-hover:text-[#5E1724] truncate">
                          {wine.name}
                        </p>
                        <p className="text-[11px] text-[#66585B] truncate">
                          {String(wine.vintage)} · {wine.stock} {copy.stockUnit}
                        </p>
                      </div>
                    </div>

                    <span className="font-mono text-sm font-black text-[#5E1724] shrink-0">
                      {formatRawPrice(wine.priceExclVat)}
                    </span>
                  </Link>
                ))}
              </div>

              <div className="px-4 py-2.5 border-t border-[#5E1724]/10 bg-[#FAF6F0]/45">
                <Link
                  href="/shop"
                  onClick={() => setVatMode("excl")}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5E1724] hover:underline no-underline"
                >
                  <span>{copy.viewAllTrade}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
