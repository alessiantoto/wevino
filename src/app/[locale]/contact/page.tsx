"use client";

import { useState, useRef, useEffect } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Send,
  Truck,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";
import { LocationLauncher } from "@/components/ui/LocationLauncher";
import { WeVinoSelect } from "@/components/ui/WeVinoSelect";
import { COUNTRY_OPTIONS } from "@/utils/shipping";

type ContactSubject = "general" | "shipping_quote" | "pickup" | "advice" | "other";

export default function ContactPage() {
  const { shippingConfig, businessConfig } = useWeVinoStore();
  const lang = useLocale() as WeVinoLang;
  const formRef = useRef<HTMLDivElement | null>(null);

  const threshold = shippingConfig.freeShippingThresholdEur;
  const freeShippingEnabled = shippingConfig.freeShippingEnabled && threshold > 0;
  const rates = shippingConfig.shippingRatesEur;
  const nonCoreRates = COUNTRY_OPTIONS.filter((o) => o.zone !== "core").map(
    (o) => rates[o.code] ?? o.rate
  );
  const euMin = Math.min(...nonCoreRates);
  const euMax = Math.max(...nonCoreRates);
  const googleReviewsUrl = process.env.NEXT_PUBLIC_GOOGLE_REVIEWS_URL?.trim();

  const [subject, setSubject] = useState<ContactSubject>("general");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [bottlesEstimate, setBottlesEstimate] = useState("");
  const [message, setMessage] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const copy = {
    fr: {
      eyebrow: "CONTACT",
      title: "Nous contacter",
      sub: "Cave à Liedekerke · Réponse rapide de l'équipe WeVino.",
      directEyebrow: "CAVE & SERVICE CLIENT",
      directName: "Équipe Sommelier WeVino",
      directPickup: "Liedekerke (sur RDV)",
      responseNote: "Réponse sous 24h ouvrées par notre équipe sommelier.",
      routeBtn: "Itinéraire",
      shippingTitle: "Livraison DPD (22 pays UE) & Retrait",
      shippingPickup: "Retrait Liedekerke : Gratuit (sur RDV)",
      shippingDpd: `BE €${rates.BE} · NL/LU/DE €${rates.NL} · FR €${rates.FR} · UE €${euMin}–€${euMax} (≤20 kg)`,
      shippingFree: freeShippingEnabled ? `Gratuit dès ${threshold} € en Belgique uniquement · Autres pays sur demande` : "Assuré · 22 pays UE",
      otherQuote: "UK / CH / NO / FI / SE / îles ou > 20 kg",
      horecaLink: "Espace HoReCa & B2B",
      reviewsCta: "Avis Google",
      formTitle: "Envoyer un message",
      subjectLabel: "Sujet",
      subjects: [
        { id: "general" as const, label: "Question générale / Commande" },
        { id: "shipping_quote" as const, label: "Devis livraison internationale / > 20 kg" },
        { id: "pickup" as const, label: "Rendez-vous retrait à Liedekerke" },
        { id: "advice" as const, label: "Conseil vin / Millésime" },
        { id: "other" as const, label: "Autre demande" },
      ],
      nameLabel: "Nom *",
      namePh: "Votre nom",
      emailLabel: "E-mail *",
      emailPh: "nom@exemple.be",
      phoneLabel: "Téléphone (optionnel)",
      phonePh: "+32 ...",
      countryLabel: "Pays *",
      countryPh: "Suisse, Italie, Royaume-Uni...",
      bottlesLabel: "Bouteilles estimées",
      bottlesPh: "Ex: 12 bouteilles",
      msgLabel: "Message *",
      msgPh: "Votre question, cuvées souhaitées ou créneau de retrait...",
      msgQuoteDefault:
        "Bonjour, je souhaite un devis de livraison pour ma sélection de bouteilles.",
      submitBtn: "Envoyer le message",
      sending: "Envoi...",
      missingErr: "Indiquez votre nom, un e-mail valide et votre message.",
      countryMissingErr: "Indiquez le pays de destination pour votre devis.",
      genericErr: `Erreur d'envoi. Contactez ${businessConfig.contactEmail}.`,
      okTitle: "Message envoyé",
      okBody: "Merci {name}. Notre équipe vous répondra rapidement par e-mail.",
      okAgain: "Nouveau message",
    },
    nl: {
      eyebrow: "CONTACT",
      title: "Contacteer WeVino",
      sub: "Wijnkelder te Liedekerke · Snel antwoord van het WeVino-team.",
      directEyebrow: "KELDER & KLANTENSERVICE",
      directName: "WeVino Sommelierteam",
      directPickup: "Liedekerke (op afspraak)",
      responseNote: "Antwoord binnen 24 uur op werkdagen door ons sommelierteam.",
      routeBtn: "Route",
      shippingTitle: "DPD-levering (22 EU-landen) & Afhaling",
      shippingPickup: "Afhaling Liedekerke: Gratis (op afspraak)",
      shippingDpd: `BE €${rates.BE} · NL/LU/DE €${rates.NL} · FR €${rates.FR} · EU €${euMin}–€${euMax} (≤20 kg)`,
      shippingFree: freeShippingEnabled ? `Gratis vanaf €${threshold} enkel in België · Andere landen op aanvraag` : "Verzekerd · 22 EU-landen",
      otherQuote: "VK / CH / NO / FI / SE / eilanden of > 20 kg",
      horecaLink: "Horeca & B2B",
      reviewsCta: "Google Reviews",
      formTitle: "Stuur een bericht",
      subjectLabel: "Onderwerp",
      subjects: [
        { id: "general" as const, label: "Algemene vraag / Bestelling" },
        { id: "shipping_quote" as const, label: "Offerte internationale verzending / > 20 kg" },
        { id: "pickup" as const, label: "Afspraak afhaling in Liedekerke" },
        { id: "advice" as const, label: "Wijnadvies / Jaargang" },
        { id: "other" as const, label: "Andere vraag" },
      ],
      nameLabel: "Naam *",
      namePh: "Uw naam",
      emailLabel: "E-mail *",
      emailPh: "naam@voorbeeld.be",
      phoneLabel: "Telefoon (optioneel)",
      phonePh: "+32 ...",
      countryLabel: "Land *",
      countryPh: "Zwitserland, Italië, VK...",
      bottlesLabel: "Aantal flessen",
      bottlesPh: "Bv. 12 flessen",
      msgLabel: "Bericht *",
      msgPh: "Uw vraag, gewenste wijnen of afhaalmoment...",
      msgQuoteDefault:
        "Dag, ik wens graag een verzendofferte voor mijn selectie flessen.",
      submitBtn: "Bericht versturen",
      sending: "Verzenden...",
      missingErr: "Vul uw naam, geldig e-mailadres en bericht in.",
      countryMissingErr: "Vul het land van bestemming in voor uw offerte.",
      genericErr: `Verzenden mislukt. Mail naar ${businessConfig.contactEmail}.`,
      okTitle: "Bericht verzonden",
      okBody: "Bedankt {name}. Ons team neemt spoedig per e-mail contact met u op.",
      okAgain: "Nieuw bericht",
    },
    en: {
      eyebrow: "CONTACT",
      title: "Get in touch",
      sub: "Liedekerke cellar · Prompt reply from the WeVino team.",
      directEyebrow: "CELLAR & CLIENT SERVICE",
      directName: "WeVino Sommelier Team",
      directPickup: "Liedekerke (by appointment)",
      responseNote: "Reply within 24 business hours from our sommelier team.",
      routeBtn: "Directions",
      shippingTitle: "DPD Shipping (22 EU Countries) & Pickup",
      shippingPickup: "Liedekerke pickup: Free (by appointment)",
      shippingDpd: `BE €${rates.BE} · NL/LU/DE €${rates.NL} · FR €${rates.FR} · EU €${euMin}–€${euMax} (≤20 kg)`,
      shippingFree: freeShippingEnabled ? `Free from €${threshold} in Belgium only · Other countries on request` : "Insured · 22 EU countries",
      otherQuote: "UK / CH / NO / FI / SE / islands or > 20 kg",
      horecaLink: "HoReCa & Trade",
      reviewsCta: "Google Reviews",
      formTitle: "Send a message",
      subjectLabel: "Subject",
      subjects: [
        { id: "general" as const, label: "General inquiry / Order" },
        { id: "shipping_quote" as const, label: "International shipping / > 20 kg quote" },
        { id: "pickup" as const, label: "Liedekerke pickup appointment" },
        { id: "advice" as const, label: "Sommelier / Vintage advice" },
        { id: "other" as const, label: "Other" },
      ],
      nameLabel: "Name *",
      namePh: "Your name",
      emailLabel: "Email *",
      emailPh: "name@example.com",
      phoneLabel: "Phone (optional)",
      phonePh: "+32 ...",
      countryLabel: "Country *",
      countryPh: "Switzerland, Italy, UK...",
      bottlesLabel: "Estimated bottles",
      bottlesPh: "e.g. 12 bottles",
      msgLabel: "Message *",
      msgPh: "Your question, wines of interest, or pickup availability...",
      msgQuoteDefault:
        "Hello, I would like a shipping quote for my wine selection.",
      submitBtn: "Send message",
      sending: "Sending...",
      missingErr: "Please enter your name, valid email and message.",
      countryMissingErr: "Please specify the destination country for your quote.",
      genericErr: `Failed to send. Email ${businessConfig.contactEmail} directly.`,
      okTitle: "Message sent",
      okBody: "Thank you {name}. Our team will reply to you shortly by email.",
      okAgain: "New message",
    },
    de: {
      eyebrow: "KONTAKT",
      title: "Kontakt aufnehmen",
      sub: "Weinkeller Liedekerke · Schnelle Antwort vom WeVino-Team.",
      directEyebrow: "WEINKELLER & KUNDENSERVICE",
      directName: "WeVino Sommelier-Team",
      directPickup: "Liedekerke (nach Termin)",
      responseNote: "Antwort innerhalb von 24 Std. werktags durch unser Sommelier-Team.",
      routeBtn: "Anfahrt",
      shippingTitle: "DPD-Versand (22 EU-Länder) & Abholung",
      shippingPickup: "Abholung Liedekerke: Kostenlos (nach Termin)",
      shippingDpd: `BE €${rates.BE} · NL/LU/DE €${rates.NL} · FR €${rates.FR} · EU €${euMin}–€${euMax} (≤20 kg)`,
      shippingFree: freeShippingEnabled ? `Gratis ab €${threshold} nur in Belgien · Andere Länder auf Anfrage` : "Versichert · 22 EU-Länder",
      otherQuote: "UK / CH / NO / FI / SE / Inseln oder > 20 kg",
      horecaLink: "HoReCa & B2B",
      reviewsCta: "Google-Bewertungen",
      formTitle: "Nachricht senden",
      subjectLabel: "Betreff",
      subjects: [
        { id: "general" as const, label: "Allgemeine Frage / Bestellung" },
        { id: "shipping_quote" as const, label: "Internationaler Versand / Angebot > 20 kg" },
        { id: "pickup" as const, label: "Abholtermin in Liedekerke" },
        { id: "advice" as const, label: "Sommelier- / Jahrgangsberatung" },
        { id: "other" as const, label: "Sonstiges" },
      ],
      nameLabel: "Name *",
      namePh: "Ihr Name",
      emailLabel: "E-Mail *",
      emailPh: "name@beispiel.de",
      phoneLabel: "Telefon (optional)",
      phonePh: "+32 / +49 ...",
      countryLabel: "Land *",
      countryPh: "Schweiz, Österreich, Italien...",
      bottlesLabel: "Flaschenanzahl",
      bottlesPh: "z. B. 12 Flaschen",
      msgLabel: "Nachricht *",
      msgPh: "Ihre Frage, gewünschte Weine oder Abholtermin...",
      msgQuoteDefault:
        "Hallo, ich hätte gerne ein Versandangebot für meine Weinauswahl.",
      submitBtn: "Nachricht senden",
      sending: "Wird gesendet...",
      missingErr: "Bitte Name, gültige E-Mail und Nachricht angeben.",
      countryMissingErr: "Bitte geben Sie das Zielland für Ihr Angebot an.",
      genericErr: `Fehler beim Senden. Mail an ${businessConfig.contactEmail}.`,
      okTitle: "Nachricht gesendet",
      okBody: "Vielen Dank {name}. Unser Team meldet sich in Kürze per E-Mail bei Ihnen.",
      okAgain: "Neue Nachricht",
    },
  }[lang];

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const param = sp.get("subject");
    if (
      param === "general" ||
      param === "shipping_quote" ||
      param === "pickup" ||
      param === "advice" ||
      param === "other"
    ) {
      setSubject(param);
    }
    const countryParam = sp.get("country");
    if (countryParam) setCountry(countryParam);
    const bottlesParam = sp.get("bottles");
    const kgParam = sp.get("kg");
    if (bottlesParam) {
      setBottlesEstimate(
        `${bottlesParam}${kgParam ? ` (~${kgParam} kg)` : ""}`
      );
    }
    if (param === "shipping_quote" && (kgParam || bottlesParam)) {
      const msgByLang: Record<WeVinoLang, string> = {
        fr: `Bonjour, ma commande dépasse 20 kg (${bottlesParam || "?"} bouteilles${kgParam ? `, ~${kgParam} kg` : ""}). Je souhaite recevoir un devis pour la livraison.`,
        nl: `Dag, mijn bestelling is zwaarder dan 20 kg (${bottlesParam || "?"} flessen${kgParam ? `, ~${kgParam} kg` : ""}). Graag een verzendofferte.`,
        en: `Hello, my order exceeds 20 kg (${bottlesParam || "?"} bottles${kgParam ? `, ~${kgParam} kg` : ""}). I would like a tailored shipping quote.`,
        de: `Hallo, meine Bestellung überschreitet 20 kg (${bottlesParam || "?"} Flaschen${kgParam ? `, ~${kgParam} kg` : ""}). Ich bitte um ein Versandangebot.`,
      };
      setMessage((prev) => prev || msgByLang[lang]);
      setTimeout(() => {
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  }, [lang]);

  const handleRequestInternationalQuote = () => {
    setSubject("shipping_quote");
    setSuccess(false);
    if (!message.trim()) {
      setMessage(copy.msgQuoteDefault);
    }
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const selectedSubjectLabel =
    copy.subjects.find((s) => s.id === subject)?.label || subject;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !name.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      !message.trim()
    ) {
      setError(copy.missingErr);
      return;
    }

    if (subject === "shipping_quote" && !country.trim()) {
      setError(copy.countryMissingErr);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/horeca-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "contact",
          lang,
          subject: selectedSubjectLabel,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          country: subject === "shipping_quote" ? country.trim() : "",
          bottlesEstimate: subject === "shipping_quote" ? bottlesEstimate.trim() : "",
          message: message.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || copy.genericErr);
      }
      setSuccess(true);
    } catch (err: any) {
      setError(err?.message || copy.genericErr);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#190D10] pb-16 sm:pb-24">
      {/* Compact Header */}
      <section className="pt-5 sm:pt-9 pb-5 sm:pb-7 border-b border-[#5E1724]/10">
        <div className="container mx-auto px-4 md:px-8 max-w-5xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#785719] mb-1">
            {copy.eyebrow}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#190D10] leading-[1.06]">
            {copy.title}
          </h1>
          <p className="text-sm text-[#4A3D40] mt-1.5">{copy.sub}</p>
        </div>
      </section>

      {/* Main Content: Form first on mobile, Concierge beside on desktop */}
      <section className="container mx-auto px-4 md:px-8 max-w-5xl pt-6 sm:pt-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-start">
          {/* Contact Form (Primary on mobile) */}
          <div
            ref={formRef}
            id="contact-form"
            className="lg:col-span-7 lg:order-2 rounded-xl bg-white border border-[#5E1724]/12 p-5 sm:p-7"
          >
            {success ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-11 h-11 rounded-lg bg-[#176B4A]/10 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-5 h-5 text-[#176B4A]" />
                </div>
                <h2 className="font-editorial text-2xl font-bold text-[#190D10]">
                  {copy.okTitle}
                </h2>
                <p className="text-sm text-[#3D3134] max-w-md mx-auto">
                  {copy.okBody.replace("{name}", name)}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSuccess(false);
                    setError(null);
                    setMessage("");
                  }}
                  className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  {copy.okAgain}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-editorial text-2xl font-bold text-[#190D10]">
                  {copy.formTitle}
                </h2>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-bold text-[#190D10] mb-1.5"
                  >
                    {copy.subjectLabel}
                  </label>
                  <WeVinoSelect
                    id="contact-subject"
                    value={subject}
                    onChange={(val) => setSubject(val as ContactSubject)}
                    options={copy.subjects.map((opt) => ({
                      value: opt.id,
                      label: opt.label,
                    }))}
                    menuClassName="w-full"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-bold text-[#190D10] mb-1.5"
                    >
                      {copy.nameLabel}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={copy.namePh}
                      className="w-full h-11 px-3.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/18 text-base sm:text-sm text-[#190D10] placeholder-[#7A6B6E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-bold text-[#190D10] mb-1.5"
                    >
                      {copy.emailLabel}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={copy.emailPh}
                      className="w-full h-11 px-3.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/18 text-base sm:text-sm text-[#190D10] placeholder-[#7A6B6E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                    />
                  </div>

                  <div className={subject === "shipping_quote" ? "" : "sm:col-span-2"}>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-bold text-[#190D10] mb-1.5"
                    >
                      {copy.phoneLabel}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={copy.phonePh}
                      className="w-full h-11 px-3.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/18 text-base sm:text-sm text-[#190D10] placeholder-[#7A6B6E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                    />
                  </div>

                  {subject === "shipping_quote" && (
                    <>
                      <div>
                        <label
                          htmlFor="contact-country"
                          className="block text-xs font-bold text-[#190D10] mb-1.5"
                        >
                          {copy.countryLabel}
                        </label>
                        <input
                          id="contact-country"
                          type="text"
                          required
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          placeholder={copy.countryPh}
                          className="w-full h-11 px-3.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/18 text-base sm:text-sm text-[#190D10] placeholder-[#7A6B6E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="contact-bottles"
                          className="block text-xs font-bold text-[#190D10] mb-1.5"
                        >
                          {copy.bottlesLabel}
                        </label>
                        <input
                          id="contact-bottles"
                          type="text"
                          value={bottlesEstimate}
                          onChange={(e) => setBottlesEstimate(e.target.value)}
                          placeholder={copy.bottlesPh}
                          className="w-full h-11 px-3.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/18 text-base sm:text-sm text-[#190D10] placeholder-[#7A6B6E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                        />
                      </div>
                    </>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-bold text-[#190D10] mb-1.5"
                  >
                    {copy.msgLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={copy.msgPh}
                    className="w-full p-3.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/18 text-base sm:text-sm text-[#190D10] placeholder-[#7A6B6E] focus:outline-none focus:bg-white focus:border-[#5E1724] resize-y"
                  />
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-[#5E1724]/8 border border-[#5E1724]/25 text-xs font-semibold text-[#5E1724]">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs sm:text-sm font-bold tracking-wide transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#DFC078]" />
                      <span>{copy.sending}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5 text-[#DFC078]" />
                      <span>{copy.submitBtn}</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Left Column: Cellar Service + Compact Shipping Summary */}
          <aside className="lg:col-span-5 lg:order-1 space-y-4">
            {/* Cellar & Client Service Card */}
            <div className="rounded-xl bg-[#4A0D18] border border-[#C8A253]/20 p-5 text-[#FAF6F0] space-y-4">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#DFC078]">
                  {copy.directEyebrow}
                </p>
                <h2 className="font-editorial text-2xl font-bold text-white mt-0.5 leading-tight">
                  {copy.directName}
                </h2>
              </div>

              <div className="space-y-2 text-xs sm:text-sm border-y border-white/10 py-3">
                <a
                  href={`mailto:${businessConfig.contactEmail}`}
                  className="flex items-center gap-2 text-[#FAF6F0] hover:text-[#DFC078] transition-colors font-medium no-underline"
                >
                  <Mail className="w-3.5 h-3.5 text-[#DFC078] shrink-0" />
                  <span>{businessConfig.contactEmail}</span>
                </a>
                <div className="flex items-start gap-2 text-[#EFE8DC]/85">
                  <MapPin className="w-3.5 h-3.5 text-[#DFC078] shrink-0 mt-0.5" />
                  <span>{businessConfig.city} · {copy.directPickup}</span>
                </div>
                <div className="flex items-start gap-2 text-[#EFE8DC]/85">
                  <Clock className="w-3.5 h-3.5 text-[#DFC078] shrink-0 mt-0.5" />
                  <span>{copy.responseNote}</span>
                </div>
              </div>

              <LocationLauncher
                variant="button"
                label={copy.routeBtn}
                className="w-full h-10 sm:h-10 px-3 rounded-lg bg-white/10 hover:bg-white/18 border border-white/20 text-white text-xs font-bold shadow-none"
              />
            </div>

            {/* Compact Live Shipping & Pickup Card */}
            <div className="rounded-xl bg-white border border-[#5E1724]/12 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-editorial text-lg font-bold text-[#190D10] flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#5E1724] shrink-0" />
                  <span>{copy.shippingTitle}</span>
                </h2>
                <span className="text-[11px] font-bold text-[#176B4A]">
                  {copy.shippingFree}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-[#3D3134] leading-relaxed">
                <p>{copy.shippingPickup}</p>
                <p className="font-mono text-[#190D10]">{copy.shippingDpd}</p>
              </div>

              <div className="pt-2 border-t border-[#5E1724]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={handleRequestInternationalQuote}
                  className="font-bold text-[#5E1724] hover:underline cursor-pointer"
                >
                  {copy.otherQuote} →
                </button>
                <Link
                  href="/horeca"
                  className="inline-flex items-center gap-1 font-bold text-[#5E1724] hover:underline no-underline"
                >
                  <span>{copy.horecaLink}</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {googleReviewsUrl && (
              <div className="flex justify-end">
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
          </aside>
        </div>
      </section>
    </div>
  );
}
