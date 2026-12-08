"use client";

import { useState } from "react";
import { Plus, Mail, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";
import { COUNTRY_OPTIONS } from "@/utils/shipping";

interface FaqItem {
  q: string;
  a: string;
  link?: { label: string; href: string };
}

export function WeVinoFaq() {
  const lang = useLocale() as WeVinoLang;
  const shippingConfig = useWeVinoStore((s) => s.shippingConfig);
  const rates = shippingConfig.shippingRatesEur;
  const threshold = shippingConfig.freeShippingThresholdEur;
  const freeEnabled = shippingConfig.freeShippingEnabled && threshold > 0;
  const nonCoreRates = COUNTRY_OPTIONS.filter((o) => !o.freeShippingEligible).map(
    (o) => rates[o.code] ?? o.rate
  );
  const euMin = Math.min(...nonCoreRates);
  const euMax = Math.max(...nonCoreRates);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqsByLang: Record<WeVinoLang, FaqItem[]> = {
    fr: [
      {
        q: "Comment passer commande sur WeVino ?",
        a: "Ajoutez vos bouteilles à votre panier puis finalisez votre commande en 3 étapes simples, ou contactez notre équipe via notre formulaire de contact pour un conseil personnalisé.",
        link: { label: "Via notre formulaire de contact", href: "/contact" },
      },
      {
        q: "Quels sont les tarifs DPD et comment fonctionne la limite de 20 kg ?",
        a: `Nous expédions depuis la Belgique par colis assuré jusqu'à 20 kg (env. 12–15 bouteilles) dans 23 pays de l'UE : Belgique €${rates.BE}, Pays-Bas €${rates.NL}, Luxembourg €${rates.LU}, Allemagne €${rates.DE}, France €${rates.FR} TVAC${freeEnabled ? ` (offert dès €${threshold} pour BE/NL/LU/DE/FR)` : ""}, et Europe continentale €${euMin}–€${euMax} (AT, DK, IT, PL €${rates.AT} ; CZ, SK, HU, SI €${rates.CZ} ; ES, PT, HR €${rates.ES} ; IE €${rates.IE} ; RO, BG, EE, LV, LT, GR €${rates.RO}). Royaume-Uni, Suisse, Norvège, Finlande, Suède et îles sur devis via notre formulaire de contact. En cas de casse, envoyez une photo sous 48h pour remplacement ou remboursement.`,
        link: { label: "Demander un devis hors zone", href: "/contact?subject=shipping_quote" },
      },
      {
        q: "Puis-je retirer ma commande gratuitement à Liedekerke ?",
        a: "Oui. Le retrait est gratuit sur rendez-vous à Liedekerke, avec règlement par virement anticipé ou sur place (Bancontact / Payconiq / espèces).",
      },
      {
        q: "Proposez-vous des tarifs HTVA et une facturation B2B pour l'Horeca ?",
        a: "Oui. Basculez l'affichage sur HTVA en haut du site et renseignez votre numéro de TVA au checkout. Les professionnels bénéficient d'une facturation belge avec TVA 21% déductible.",
        link: { label: "Découvrir l'espace Horeca & B2B", href: "/horeca" },
      },
      {
        q: "Comment garantissez-vous la conservation des vins ?",
        a: "Fondé en 2007, WeVino conserve chaque caisse en cave climatisée entre 12 et 14 °C. Toutes les quantités affichées reflètent notre stock réel.",
      },
    ],
    nl: [
      {
        q: "Hoe plaats ik een bestelling bij WeVino?",
        a: "Voeg uw wijnen toe aan uw winkelmand en rond uw bestelling af in 3 duidelijke stappen, of neem contact op met ons team via het contactformulier voor persoonlijk advies.",
        link: { label: "Via ons contactformulier", href: "/contact" },
      },
      {
        q: "Wat zijn de DPD-tarieven en hoe werkt de limiet van 20 kg?",
        a: `Wij verzenden vanuit België per verzekerd pakket tot 20 kg (ca. 12–15 flessen) naar 23 EU-landen: België €${rates.BE}, Nederland €${rates.NL}, Luxemburg €${rates.LU}, Duitsland €${rates.DE}, Frankrijk €${rates.FR} incl. 21% btw${freeEnabled ? ` (gratis vanaf €${threshold} voor BE/NL/LU/DE/FR)` : ""}, en overige EU-landen €${euMin}–€${euMax} (AT, DK, IT, PL €${rates.AT}; CZ, SK, HU, SI €${rates.CZ}; ES, PT, HR €${rates.ES}; IE €${rates.IE}; RO, BG, EE, LV, LT, GR €${rates.RO}). VK, Zwitserland, Noorwegen, Finland, Zweden en eilanden op offerte via ons contactformulier. Bij transportschade bezorgt u binnen 48u een foto voor snelle vervanging of terugbetaling.`,
        link: { label: "Offerte buiten EU-zone aanvragen", href: "/contact?subject=shipping_quote" },
      },
      {
        q: "Kan ik mijn wijn gratis afhalen in Liedekerke?",
        a: "Ja, afhaling is gratis op afspraak in Liedekerke, met betaling vooraf of ter plaatse (Bancontact / Payconiq / contant).",
      },
      {
        q: "Biedt WeVino prijzen excl. BTW en B2B-facturatie voor Horeca?",
        a: "Ja. Zet de schakelaar bovenaan op Excl. btw en vul uw btw-nummer in bij het afrekenen. Horeca en bedrijven ontvangen een Belgische factuur met aftrekbare 21% BTW.",
        link: { label: "Naar Horeca & B2B", href: "/horeca" },
      },
      {
        q: "Hoe worden de wijnen bewaard?",
        a: "WeVino werd opgericht in 2007 en bewaart elke fles in een geconditioneerde kelder tussen 12 en 14 °C, met uitsluitend actuele voorraad.",
      },
    ],
    en: [
      {
        q: "How do I place an order on WeVino?",
        a: "Add bottles to your bag and complete our clear 3-step checkout, or contact our team via the contact form for tailored cellar advice.",
        link: { label: "Contact our team", href: "/contact" },
      },
      {
        q: "What are the DPD rates and how does the 20 kg parcel limit work?",
        a: `Flat insured rates apply from Belgium per parcel up to 20 kg (approx. 12–15 bottles) across 23 EU countries: Belgium €${rates.BE}, Netherlands €${rates.NL}, Luxembourg €${rates.LU}, Germany €${rates.DE}, France €${rates.FR} incl. 21% VAT${freeEnabled ? ` (free over €${threshold} for BE/NL/LU/DE/FR)` : ""}, and continental EU €${euMin}–€${euMax} (AT, DK, IT, PL €${rates.AT}; CZ, SK, HU, SI €${rates.CZ}; ES, PT, HR €${rates.ES}; IE €${rates.IE}; RO, BG, EE, LV, LT, GR €${rates.RO}). UK, Switzerland, Norway, Finland, Sweden & islands on quote via our contact page. In case of transit damage, send photos within 48h for prompt replacement or refund.`,
        link: { label: "Request an international quote", href: "/contact?subject=shipping_quote" },
      },
      {
        q: "Is free pickup in Liedekerke available?",
        a: "Yes, collection is free by appointment in Liedekerke, with advance bank transfer or on-site payment (Bancontact / Payconiq / cash).",
      },
      {
        q: "Do you offer Excl. VAT pricing and B2B invoicing?",
        a: "Yes. Switch the top toggle to Excl. VAT and enter your VAT number during checkout for proper Belgian B2B invoicing and tailored HoReCa allocations.",
        link: { label: "Visit HoReCa & Trade", href: "/horeca" },
      },
      {
        q: "How are the wines stored?",
        a: "Established in 2007, WeVino stores every bottle in a temperature-controlled cellar at 12–14 °C, with live real stock.",
      },
    ],
    de: [
      {
        q: "Wie bestelle ich bei WeVino?",
        a: "Legen Sie Ihre Flaschen in den Warenkorb und schließen Sie die Bestellung in 3 klaren Schritten ab, oder kontaktieren Sie unser Team über das Kontaktformular für eine persönliche Beratung.",
        link: { label: "Zum Kontaktformular", href: "/contact" },
      },
      {
        q: "Wie hoch sind die DPD-Tarife und wie funktioniert das 20-kg-Limit?",
        a: `Wir versenden ab Belgien versichert bis 20 kg (ca. 12–15 Flaschen) in 23 EU-Länder: Belgien €${rates.BE}, Niederlande €${rates.NL}, Luxemburg €${rates.LU}, Deutschland €${rates.DE}, Frankreich €${rates.FR} inkl. 21% MwSt.${freeEnabled ? ` (gratis ab €${threshold} für BE/NL/LU/DE/FR)` : ""} sowie übrige EU €${euMin}–€${euMax} (AT, DK, IT, PL €${rates.AT}; CZ, SK, HU, SI €${rates.CZ}; ES, PT, HR €${rates.ES}; IE €${rates.IE}; RO, BG, EE, LV, LT, GR €${rates.RO}). UK, Schweiz, Norwegen, Finnland, Schweden & Inseln auf Anfrage über unser Kontaktformular. Bei Bruch genügt ein Foto binnen 48 Std. für Ersatz oder Erstattung.`,
        link: { label: "Versandangebot anfordern", href: "/contact?subject=shipping_quote" },
      },
      {
        q: "Kann ich meine Bestellung kostenlos in Liedekerke abholen?",
        a: "Ja. Die Abholung nach Vereinbarung in Liedekerke ist kostenfrei (Vorabüberweisung oder vor Ort).",
      },
      {
        q: "Bieten Sie Preise exkl. MwSt. und B2B-Rechnungen an?",
        a: "Ja. Schalten Sie oben auf Exkl. MwSt. um und geben Sie im Checkout Ihre USt-IdNr. an. Gastronomie und Unternehmen erhalten eine korrekte belgische Rechnung.",
        link: { label: "Zum HoReCa- & B2B-Bereich", href: "/horeca" },
      },
      {
        q: "Wie werden die Weine gelagert?",
        a: "Seit 2007 lagert WeVino alle Flaschen im klimatisierten Keller bei 12 bis 14 °C. Sämtliche Mengen sind Echtbestände.",
      },
    ],
  };

  const faqs = faqsByLang[lang];
  const heading =
    lang === "nl"
      ? {
          badge: "VEELGESTELDE VRAGEN",
          title: "Alles over bestellen & leveren",
          sub: "Duidelijke antwoorden over verzending, afhaling in Liedekerke en facturatie.",
          contactPrompt: "Nog vragen over een wijn of levering?",
          contactCta: "Via ons contactformulier",
        }
      : lang === "en"
      ? {
          badge: "FAQ",
          title: "Ordering, Cellar & Delivery",
          sub: "Clear answers on insured DPD shipping, Liedekerke collection and VAT options.",
          contactPrompt: "Need advice on a vintage or pairing?",
          contactCta: "Contact our team",
        }
      : lang === "de"
      ? {
          badge: "HÄUFIGE FRAGEN",
          title: "Bestellung, Keller & Versand",
          sub: "Klare Antworten zu versichertem DPD-Versand, Abholung in Liedekerke und MwSt.-Anzeige.",
          contactPrompt: "Fragen zu einem Jahrgang oder Speisenbegleiter?",
          contactCta: "Zum Kontaktformular",
        }
      : {
          badge: "QUESTIONS FRÉQUENTES",
          title: "Tout savoir sur la cave WeVino",
          sub: "Livraison DPD sécurisée, retrait gratuit à Liedekerke et facturation HTVA/TVAC.",
          contactPrompt: "Une question sur un millésime ou un accord ?",
          contactCta: "Via notre formulaire de contact",
        };

  return (
    <section className="py-12 md:py-18 bg-[#F4EDE2] border-t border-[#5E1724]/10">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Header + Concierge Card */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.22em] text-[#5E1724] mb-2">
                {heading.badge}
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#190D10] leading-tight">
                {heading.title}
              </h2>
              <p className="text-sm sm:text-[15px] text-[#3D3134] mt-2.5 leading-relaxed">
                {heading.sub}
              </p>
            </div>

            <div className="hidden lg:block rounded-xl bg-[#4B121D] text-[#FAF6F0] p-5 space-y-3.5 shadow-sm">
              <p className="text-sm font-medium text-[#FAF6F0] leading-snug">
                {heading.contactPrompt}
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-[#E5C67D] hover:bg-[#DFC078] text-[#140609] text-xs font-extrabold uppercase tracking-wider transition-all no-underline"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{heading.contactCta}</span>
              </Link>
            </div>
          </div>

          {/* Right Editorial Numbered Hairline Ledger */}
          <div className="lg:col-span-8">
            <div className="rounded-xl bg-white border border-[#5E1724]/12 shadow-[0_10px_30px_-16px_rgba(20,6,9,0.1)] divide-y divide-[#5E1724]/10 overflow-hidden">
              {faqs.map((faq, idx) => {
                const isOpen = openIndex === idx;
                const num = String(idx + 1).padStart(2, "0");
                return (
                  <div
                    key={idx}
                    className={`transition-colors ${
                      isOpen ? "bg-[#FAF6F0]/55" : "bg-white hover:bg-[#FAF6F0]/35"
                    }`}
                  >
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-start justify-between gap-4 p-4 sm:p-6 text-left cursor-pointer"
                    >
                      <div className="flex items-baseline gap-3.5 min-w-0">
                        <span
                          className={`font-mono text-xs font-bold shrink-0 transition-colors ${
                            isOpen ? "text-[#5E1724]" : "text-[#785719]"
                          }`}
                        >
                          {num}
                        </span>
                        <span
                          className={`font-editorial text-lg sm:text-xl font-bold leading-snug transition-colors ${
                            isOpen ? "text-[#5E1724]" : "text-[#190D10]"
                          }`}
                        >
                          {faq.q}
                        </span>
                      </div>

                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-all duration-200 ${
                          isOpen
                            ? "bg-[#5E1724] text-[#E8CFA0] rotate-45"
                            : "bg-[#EFE6D8] text-[#190D10]"
                        }`}
                      >
                        <Plus className="w-4 h-4" />
                      </span>
                    </button>

                    {isOpen && (
                      <div className="overflow-hidden">
                        <div className="pl-11 sm:pl-14 pr-5 sm:pr-12 pb-5 text-sm sm:text-[15px] text-[#2D2225] leading-relaxed space-y-2.5">
                          <p>{faq.a}</p>
                          {faq.link && (
                            <Link
                              href={faq.link.href as any}
                              className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:text-[#3D0E17] underline underline-offset-4"
                            >
                              <span>{faq.link.label}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Mobile Contact Bar */}
            <div className="mt-4 lg:hidden rounded-xl bg-[#4B121D] text-[#FAF6F0] p-4 flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-[#FAF6F0] leading-snug">
                {heading.contactPrompt}
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#E5C67D] hover:bg-[#DFC078] text-[#140609] text-xs font-extrabold uppercase tracking-wider shrink-0 no-underline"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{heading.contactCta}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
