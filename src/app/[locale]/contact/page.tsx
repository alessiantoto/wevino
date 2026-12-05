"use client";

import { useState, useRef } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Truck,
  MessageCircle,
  Clock,
  ShieldCheck,
  Send,
  Loader2,
  CheckCircle2,
  ArrowRight,
  Building2,
  ExternalLink,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { useWeVinoStore, buildWhatsAppUrl } from "@/store/useWeVinoStore";
import { LocationLauncher } from "@/components/ui/LocationLauncher";
import { WeVinoSelect } from "@/components/ui/WeVinoSelect";

type ContactSubject = "general" | "shipping_quote" | "pickup" | "advice";

export default function ContactPage() {
  const lang = useWeVinoStore((s) => s.lang);
  const formRef = useRef<HTMLDivElement | null>(null);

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
      eyebrow: "CONTACT & CONDITIONS",
      title: "Parlons de votre cave",
      sub: "Boutique digitale basée à Liedekerke. Commandez en ligne, par WhatsApp ou par e-mail. Expédition sous 2 jours via DPD ou retrait gratuit sur rendez-vous.",
      paymentTitle: "Paiement & Enlèvement",
      paymentDesc: "Règlement par virement bancaire ou en espèces lors du retrait sur place à Liedekerke.",
      shippingTitle: "Tarifs d'expédition DPD (≤ 20 kg)",
      waBtn: "Contacter sur WhatsApp (+32 475 39 87 55)",
      otherCountries: "Autres pays",
      quoteCta: "Demander un devis →",
      horecaBanner: "Vous commandez pour un restaurant, un bar à vins ou un cadeau d'affaires ?",
      horecaLink: "Espace HoReCa & B2B",
      formEyebrow: "MESSAGE DIRECT · RÉPONSE RAPIDE",
      formTitle: "Envoyer un message ou demander un devis",
      formSub: "Votre message arrive directement chez Jurgen De Weghe (jdeweghe@wevino.be).",
      subjectLabel: "Sujet",
      subjects: [
        { id: "general" as const, label: "Question générale / Commande" },
        { id: "shipping_quote" as const, label: "Devis livraison internationale / > 20 kg" },
        { id: "pickup" as const, label: "Rendez-vous retrait à Liedekerke" },
        { id: "advice" as const, label: "Conseil sommelier / Millésime" },
      ],
      nameLabel: "Nom & Prénom *",
      namePh: "Votre nom",
      emailLabel: "E-mail *",
      emailPh: "vous@exemple.be",
      phoneLabel: "Téléphone (optionnel)",
      phonePh: "+32 ...",
      countryLabel: "Pays de destination *",
      countryPh: "Ex: Suisse, Italie, Royaume-Uni...",
      bottlesLabel: "Nombre de bouteilles estimé",
      bottlesPh: "Ex: 12 bouteilles",
      msgLabel: "Votre message *",
      msgPh: "Précisez votre question, les cuvées souhaitées ou vos disponibilités de retrait...",
      msgQuoteDefault:
        "Bonjour, je souhaite un devis de livraison DPD/transporteur pour ma sélection de bouteilles.",
      submitBtn: "Envoyer le message",
      sending: "Envoi en cours...",
      missingErr: "Veuillez remplir votre nom, un e-mail valide et votre message.",
      genericErr: "Erreur lors de l'envoi. Vous pouvez écrire directement à jdeweghe@wevino.be.",
      okTitle: "Message envoyé avec succès",
      okBody: "Merci {name}. Nous avons bien reçu votre message et reviendrons vers vous rapidement.",
      okAgain: "Envoyer un autre message",
    },
    nl: {
      eyebrow: "CONTACT & VOORWAARDEN",
      title: "Contacteer WeVino Liedekerke",
      sub: "Online wijnhandel te Liedekerke. Bestel eenvoudig via de site, WhatsApp of e-mail. Verzending doorgaans binnen 2 dagen via DPD of gratis afhaling na afspraak.",
      paymentTitle: "Betaling & Afhaling",
      paymentDesc: "Betalen kan via overschrijving of contant bij afhaling na afspraak in Liedekerke.",
      shippingTitle: "DPD Verzendtarieven (tot 20 kg)",
      waBtn: "Chat via WhatsApp (+32 475 39 87 55)",
      otherCountries: "Andere landen",
      quoteCta: "Offerte aanvragen →",
      horecaBanner: "Bestelt u voor een restaurant, wijnbar of als relatiegeschenk?",
      horecaLink: "Horeca & B2B-portaal",
      formEyebrow: "DIRECT BERICHT · SNEL ANTWOORD",
      formTitle: "Stuur een bericht of vraag een offerte aan",
      formSub: "Uw bericht komt rechtstreeks bij Jurgen De Weghe (jdeweghe@wevino.be) terecht.",
      subjectLabel: "Onderwerp",
      subjects: [
        { id: "general" as const, label: "Algemene vraag / Bestelling" },
        { id: "shipping_quote" as const, label: "Offerte internationale verzending / > 20 kg" },
        { id: "pickup" as const, label: "Afspraak afhaling in Liedekerke" },
        { id: "advice" as const, label: "Wijnadvies / Jaargang" },
      ],
      nameLabel: "Naam *",
      namePh: "Uw naam",
      emailLabel: "E-mail *",
      emailPh: "u@voorbeeld.be",
      phoneLabel: "Telefoon (optioneel)",
      phonePh: "+32 ...",
      countryLabel: "Land van bestemming *",
      countryPh: "Bv. Zwitserland, Italië, Verenigd Koninkrijk...",
      bottlesLabel: "Geschat aantal flessen",
      bottlesPh: "Bv. 12 flessen",
      msgLabel: "Uw bericht *",
      msgPh: "Vermeld uw vraag, gewenste wijnen of voorkeurstijdstip voor afhaling...",
      msgQuoteDefault:
        "Dag, ik wens graag een verzendofferte voor mijn selectie flessen buiten de standaardzones.",
      submitBtn: "Bericht versturen",
      sending: "Verzenden...",
      missingErr: "Vul uw naam, een geldig e-mailadres en uw bericht in.",
      genericErr: "Verzenden mislukt. Mail gerust rechtstreeks naar jdeweghe@wevino.be.",
      okTitle: "Bericht goed verzonden",
      okBody: "Bedankt {name}. We hebben uw bericht ontvangen en nemen snel contact met u op.",
      okAgain: "Nieuw bericht sturen",
    },
    en: {
      eyebrow: "CONTACT & LOGISTICS",
      title: "Get in touch with WeVino",
      sub: "Online wine cellar in Liedekerke, Belgium. Order online, via WhatsApp or email. Shipped within ~2 days via DPD or free collection by appointment.",
      paymentTitle: "Payment & Pickup",
      paymentDesc: "Payment accepted via bank transfer or cash upon collection in Liedekerke.",
      shippingTitle: "DPD Shipping Rates (up to 20 kg)",
      waBtn: "Message on WhatsApp (+32 475 39 87 55)",
      otherCountries: "Other countries",
      quoteCta: "Request quote →",
      horecaBanner: "Ordering for a restaurant, wine bar or corporate gifting?",
      horecaLink: "HoReCa & Trade Desk",
      formEyebrow: "DIRECT MESSAGE · FAST RESPONSE",
      formTitle: "Send a message or request a shipping quote",
      formSub: "Your inquiry goes directly to Jurgen De Weghe (jdeweghe@wevino.be).",
      subjectLabel: "Subject",
      subjects: [
        { id: "general" as const, label: "General inquiry / Order" },
        { id: "shipping_quote" as const, label: "International shipping / > 20 kg quote" },
        { id: "pickup" as const, label: "Liedekerke pickup appointment" },
        { id: "advice" as const, label: "Sommelier / Vintage advice" },
      ],
      nameLabel: "Full Name *",
      namePh: "Your name",
      emailLabel: "Email *",
      emailPh: "you@example.com",
      phoneLabel: "Phone (optional)",
      phonePh: "+32 ...",
      countryLabel: "Destination Country *",
      countryPh: "e.g. Switzerland, Italy, UK...",
      bottlesLabel: "Estimated Bottles",
      bottlesPh: "e.g. 12 bottles",
      msgLabel: "Your Message *",
      msgPh: "Share your question, selected cuvées, or preferred Liedekerke pickup time...",
      msgQuoteDefault:
        "Hello, I would like a shipping quote for my wine order outside the standard DPD zones.",
      submitBtn: "Send Message",
      sending: "Sending...",
      missingErr: "Please enter your name, a valid email address and your message.",
      genericErr: "Could not send message. Please email jdeweghe@wevino.be directly.",
      okTitle: "Message Sent Successfully",
      okBody: "Thank you {name}. We received your message and will reply shortly.",
      okAgain: "Send another message",
    },
    de: {
      eyebrow: "KONTAKT & BEDINGUNGEN",
      title: "Sprechen wir über Ihren Weinkeller",
      sub: "Online-Weinhandel mit Sitz in Liedekerke. Bestellen Sie online, per WhatsApp oder E-Mail. Versand innerhalb von ~2 Tagen per DPD oder kostenlose Abholung nach Vereinbarung.",
      paymentTitle: "Zahlung & Abholung",
      paymentDesc: "Zahlung per Banküberweisung oder bar bei der Abholung vor Ort in Liedekerke.",
      shippingTitle: "DPD-Versandtarife (≤ 20 kg)",
      waBtn: "Auf WhatsApp schreiben (+32 475 39 87 55)",
      otherCountries: "Andere Länder",
      quoteCta: "Angebot anfordern →",
      horecaBanner: "Bestellen Sie für ein Restaurant, eine Weinbar oder als Firmengeschenk?",
      horecaLink: "HoReCa & B2B-Bereich",
      formEyebrow: "DIREKTE NACHRICHT · SCHNELLE ANTWORT",
      formTitle: "Nachricht senden oder Versandangebot anfragen",
      formSub: "Ihre Nachricht geht direkt an Jurgen De Weghe (jdeweghe@wevino.be).",
      subjectLabel: "Betreff",
      subjects: [
        { id: "general" as const, label: "Allgemeine Frage / Bestellung" },
        { id: "shipping_quote" as const, label: "Internationaler Versand / Angebot > 20 kg" },
        { id: "pickup" as const, label: "Abholtermin in Liedekerke" },
        { id: "advice" as const, label: "Sommelier- / Jahrgangsberatung" },
      ],
      nameLabel: "Vor- und Nachname *",
      namePh: "Ihr Name",
      emailLabel: "E-Mail *",
      emailPh: "sie@beispiel.de",
      phoneLabel: "Telefon (optional)",
      phonePh: "+32 / +49 ...",
      countryLabel: "Zielland *",
      countryPh: "z. B. Schweiz, Österreich, Italien...",
      bottlesLabel: "Geschätzte Flaschenanzahl",
      bottlesPh: "z. B. 12 Flaschen",
      msgLabel: "Ihre Nachricht *",
      msgPh: "Nennen Sie uns Ihre Frage, gewünschte Weine oder bevorzugte Abholzeiten...",
      msgQuoteDefault:
        "Hallo, ich hätte gerne ein Versandangebot für meine Weinauswahl außerhalb der Standardzonen.",
      submitBtn: "Nachricht senden",
      sending: "Wird gesendet...",
      missingErr: "Bitte geben Sie Ihren Namen, eine gültige E-Mail-Adresse und Ihre Nachricht ein.",
      genericErr: "Fehler beim Senden. Schreiben Sie direkt an jdeweghe@wevino.be.",
      okTitle: "Nachricht erfolgreich gesendet",
      okBody: "Vielen Dank {name}. Wir haben Ihre Nachricht erhalten und melden uns umgehend.",
      okAgain: "Weitere Nachricht senden",
    },
  }[lang];

  const googleReviewsUrl = process.env.NEXT_PUBLIC_GOOGLE_REVIEWS_URL?.trim();
  const reviewsBlock =
    lang === "nl"
      ? {
          title: googleReviewsUrl ? "Google Reviews" : "Google Reviews · In te vullen",
          badge: googleReviewsUrl ? "Geverifieerd profiel" : "In te vullen / Binnenkort beschikbaar",
          desc: googleReviewsUrl
            ? "Bekijk de geverifieerde klantervaringen over WeVino rechtstreeks op Google."
            : "De officiële link naar de Google-beoordelingen van WeVino (Liedekerke) wordt hier binnenkort gepubliceerd.",
          cta: "Bekijk op Google",
        }
      : lang === "en"
      ? {
          title: googleReviewsUrl ? "Google Reviews" : "Google Reviews · To be completed",
          badge: googleReviewsUrl ? "Verified listing" : "To be completed / Coming soon",
          desc: googleReviewsUrl
            ? "Read verified customer reviews for WeVino directly on Google."
            : "The official link to WeVino Google Business reviews in Liedekerke will be published here soon.",
          cta: "View on Google",
        }
      : lang === "de"
      ? {
          title: googleReviewsUrl ? "Google-Bewertungen" : "Google-Bewertungen · Wird ergänzt",
          badge: googleReviewsUrl ? "Verifiziertes Profil" : "Wird ergänzt / Demnächst verfügbar",
          desc: googleReviewsUrl
            ? "Lesen Sie verifizierte Kundenbewertungen über WeVino direkt bei Google."
            : "Der offizielle Link zu den Google-Bewertungen von WeVino (Liedekerke) wird hier in Kürze veröffentlicht.",
          cta: "Auf Google ansehen",
        }
      : {
          title: googleReviewsUrl ? "Avis Google" : "Avis Google · À compléter",
          badge: googleReviewsUrl ? "Fiche officielle" : "À compléter / Bientôt disponible",
          desc: googleReviewsUrl
            ? "Consultez les avis clients vérifiés sur WeVino directement sur Google."
            : "Le lien officiel vers les avis Google de la cave WeVino à Liedekerke sera prochainement publié ici.",
          cta: "Consulter sur Google",
        };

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

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError(copy.missingErr);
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
    <div className="min-h-screen bg-[#FAF6F0] text-[#190D10] pb-20">
      <section className="pt-6 md:pt-10 pb-8 border-b border-[#5E1724]/10">
        <div className="container mx-auto px-4 md:px-8 max-w-5xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#5E1724] mb-2">
            {copy.eyebrow}
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl font-bold text-[#190D10] leading-none mb-4">
            {copy.title}
          </h1>
          <p className="text-sm sm:text-base text-[#2D2225] max-w-2xl leading-relaxed">
            {copy.sub}
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-8 max-w-5xl py-10 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Direct Details */}
          <div className="rounded-3xl bg-white border border-[#5E1724]/12 p-7 space-y-5 shadow-xs">
            <h2 className="font-editorial text-3xl font-bold text-[#190D10]">
              WeVino · Jurgen De Weghe
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#5E1724] mt-0.5 shrink-0" />
                <div className="space-y-2">
                  <div>
                    <p className="font-bold">Vijfhoekstraat 55</p>
                    <p className="text-[#4A3D40]">
                      1770 Liedekerke,{" "}
                      {lang === "en"
                        ? "Belgium"
                        : lang === "de"
                        ? "Belgien"
                        : lang === "fr"
                        ? "Belgique"
                        : "België"}
                    </p>
                  </div>
                  <LocationLauncher variant="button" />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#5E1724] shrink-0" />
                <a href="tel:+32475398755" className="font-mono font-bold hover:text-[#5E1724]">
                  +32 475 39 87 55
                </a>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#5E1724] shrink-0" />
                <a href="mailto:jdeweghe@wevino.be" className="font-bold hover:text-[#5E1724]">
                  jdeweghe@wevino.be
                </a>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#5E1724] mt-0.5 shrink-0" />
                <p className="text-[#2D2225]">{copy.paymentDesc}</p>
              </div>
            </div>

            <a
              href={buildWhatsAppUrl(
                lang === "nl"
                  ? "Dag Jurgen, ik heb een vraag over WeVino."
                  : lang === "en"
                  ? "Hello Jurgen, I have a question regarding WeVino."
                  : lang === "de"
                  ? "Hallo Jurgen, ich habe eine Frage zu WeVino."
                  : "Bonjour Jurgen, j'ai une question concernant WeVino."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 px-5 rounded-2xl bg-[#0B6B5F] hover:bg-[#085249] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{copy.waBtn}</span>
            </a>
          </div>

          {/* Shipping Rates */}
          <div className="rounded-3xl bg-white border border-[#5E1724]/12 p-7 space-y-5 shadow-xs">
            <div className="flex items-center gap-2.5">
              <Truck className="w-5 h-5 text-[#5E1724]" />
              <h2 className="font-editorial text-3xl font-bold text-[#190D10]">
                {copy.shippingTitle}
              </h2>
            </div>

            <div className="divide-y divide-[#5E1724]/10 text-sm">
              {[
                {
                  zone:
                    lang === "nl"
                      ? "Liedekerke (Gratis afhaling op afspraak)"
                      : lang === "en"
                      ? "Liedekerke (Free pickup by appointment)"
                      : lang === "de"
                      ? "Liedekerke (Kostenlose Abholung nach Vereinbarung)"
                      : "Liedekerke (Retrait gratuit sur RDV)",
                  price: "€ 0,00",
                },
                {
                  zone:
                    lang === "nl"
                      ? "België"
                      : lang === "en"
                      ? "Belgium"
                      : lang === "de"
                      ? "Belgien"
                      : "Belgique",
                  price:
                    lang === "en"
                      ? "€ 12.00 incl. VAT"
                      : lang === "nl"
                      ? "€ 12,00 incl. BTW"
                      : lang === "de"
                      ? "€ 12,00 inkl. MwSt."
                      : "€ 12,00 TVAC",
                },
                {
                  zone:
                    lang === "de"
                      ? "Niederlande · Luxemburg · Deutschland"
                      : "Nederland · Luxembourg · Deutschland",
                  price:
                    lang === "en"
                      ? "€ 18.00 incl. VAT"
                      : lang === "nl"
                      ? "€ 18,00 incl. BTW"
                      : lang === "de"
                      ? "€ 18,00 inkl. MwSt."
                      : "€ 18,00 TVAC",
                },
                {
                  zone:
                    lang === "nl"
                      ? "Frankrijk"
                      : lang === "de"
                      ? "Frankreich"
                      : "France",
                  price:
                    lang === "en"
                      ? "€ 25.00 incl. VAT"
                      : lang === "nl"
                      ? "€ 25,00 incl. BTW"
                      : lang === "de"
                      ? "€ 25,00 inkl. MwSt."
                      : "€ 25,00 TVAC",
                },
              ].map((row) => (
                <div key={row.zone} className="py-3 flex items-center justify-between gap-4">
                  <span className="font-medium text-[#190D10]">{row.zone}</span>
                  <span className="font-mono font-black text-[#5E1724] shrink-0">{row.price}</span>
                </div>
              ))}

              {/* Clickable "Autres pays / Andere landen" Quote CTA Row */}
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="font-medium text-[#190D10]">{copy.otherCountries}</span>
                <button
                  type="button"
                  onClick={handleRequestInternationalQuote}
                  className="font-mono text-xs sm:text-sm font-black text-[#5E1724] hover:text-[#3D0E17] bg-[#F7EFE0] hover:bg-[#EFE2C8] border border-[#C8A253]/50 px-3 py-1.5 rounded-full transition-colors cursor-pointer shrink-0"
                >
                  {copy.quoteCta}
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#5E1724]/10 flex items-start gap-2.5 text-sm text-[#2D2225]">
              <ShieldCheck className="w-4 h-4 text-[#5E1724] mt-0.5 shrink-0" />
              <span>
                {lang === "nl"
                  ? "Alle prijzen worden weergegeven excl. en incl. 21% BTW, per fles, zolang de voorraad strekt."
                  : lang === "en"
                  ? "All prices are shown Excl. & Incl. 21% VAT, per bottle, while stocks last."
                  : lang === "de"
                  ? "Alle Preise werden exkl. und inkl. 21% MwSt., pro Flasche und solange der Vorrat reicht angezeigt."
                  : "Tous les prix sont indiqués hors TVA et incluant 21% de TVA, par bouteille, jusqu'à épuisement des stocks."}
              </span>
            </div>
          </div>
        </div>

        {/* Google Reviews Factual Block */}
        <div className="rounded-3xl bg-white border border-[#5E1724]/12 p-6 sm:p-7 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#190D10]">
                {reviewsBlock.title}
              </h2>
              <span className="text-[10.5px] font-black uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-[#F7EFE0] border border-[#C8A253]/45 text-[#5E1724]">
                {reviewsBlock.badge}
              </span>
            </div>
            <p className="text-sm text-[#3D3134] leading-relaxed">
              {reviewsBlock.desc}
            </p>
          </div>
          {googleReviewsUrl && (
            <a
              href={googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs font-extrabold uppercase tracking-wider shrink-0 transition-colors"
            >
              <span>{reviewsBlock.cta}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#E8CFA0]" />
            </a>
          )}
        </div>

        {/* Inline Contact & International Shipping Quote Form */}
        <div
          ref={formRef}
          id="contact-form"
          className="rounded-3xl bg-white border border-[#5E1724]/12 p-7 sm:p-9 shadow-xs"
        >
          {success ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#0B6B5F]/12 border border-[#0B6B5F]/30 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7 text-[#0B6B5F]" />
              </div>
              <h2 className="font-editorial text-3xl font-bold text-[#190D10]">
                {copy.okTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#2D2225] max-w-md mx-auto">
                {copy.okBody.replace("{name}", name)}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSuccess(false);
                  setMessage("");
                }}
                className="inline-flex items-center justify-center h-11 px-6 rounded-xl bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-colors"
              >
                {copy.okAgain}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#5E1724] mb-1.5">
                  {copy.formEyebrow}
                </p>
                <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#190D10] leading-tight">
                  {copy.formTitle}
                </h2>
                <p className="text-sm text-[#3D3134] mt-1">{copy.formSub}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#190D10] mb-1.5">
                    {copy.subjectLabel}
                  </label>
                  <WeVinoSelect
                    value={subject}
                    onChange={(val) => setSubject(val as ContactSubject)}
                    options={copy.subjects.map((opt) => ({
                      value: opt.id,
                      label: opt.label,
                    }))}
                    triggerClassName="rounded-xl"
                    menuClassName="w-full"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#190D10] mb-1.5">
                    {copy.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={copy.namePh}
                    className="w-full h-11 px-4 rounded-xl bg-[#FAF6F0] border border-[#5E1724]/20 text-sm text-[#190D10] placeholder-[#6B5B5E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#190D10] mb-1.5">
                    {copy.emailLabel}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={copy.emailPh}
                    className="w-full h-11 px-4 rounded-xl bg-[#FAF6F0] border border-[#5E1724]/20 text-sm text-[#190D10] placeholder-[#6B5B5E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#190D10] mb-1.5">
                    {copy.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={copy.phonePh}
                    className="w-full h-11 px-4 rounded-xl bg-[#FAF6F0] border border-[#5E1724]/20 text-sm text-[#190D10] placeholder-[#6B5B5E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                  />
                </div>

                {subject === "shipping_quote" && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-[#190D10] mb-1.5">
                        {copy.countryLabel}
                      </label>
                      <input
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder={copy.countryPh}
                        className="w-full h-11 px-4 rounded-xl bg-[#FAF6F0] border border-[#5E1724]/20 text-sm text-[#190D10] placeholder-[#6B5B5E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[#190D10] mb-1.5">
                        {copy.bottlesLabel}
                      </label>
                      <input
                        type="text"
                        value={bottlesEstimate}
                        onChange={(e) => setBottlesEstimate(e.target.value)}
                        placeholder={copy.bottlesPh}
                        className="w-full h-11 px-4 rounded-xl bg-[#FAF6F0] border border-[#5E1724]/20 text-sm text-[#190D10] placeholder-[#6B5B5E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
                      />
                    </div>
                  </>
                )}

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#190D10] mb-1.5">
                    {copy.msgLabel}
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={copy.msgPh}
                    className="w-full p-4 rounded-2xl bg-[#FAF6F0] border border-[#5E1724]/20 text-sm text-[#190D10] placeholder-[#6B5B5E] focus:outline-none focus:bg-white focus:border-[#5E1724] resize-y"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-[#5E1724]/8 border border-[#5E1724]/25 text-xs sm:text-sm font-semibold text-[#5E1724]">
                  {error}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-xl bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-sm transition-all disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#E8CFA0]" />
                      <span>{copy.sending}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-[#E8CFA0]" />
                      <span>{copy.submitBtn}</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2 text-xs text-[#3D3134]">
                  <Building2 className="w-4 h-4 text-[#5E1724] shrink-0" />
                  <span>{copy.horecaBanner}</span>
                  <Link
                    href="/horeca"
                    className="inline-flex items-center gap-1 font-extrabold text-[#5E1724] hover:underline shrink-0"
                  >
                    <span>{copy.horecaLink}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
