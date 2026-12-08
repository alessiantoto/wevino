"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import {
  Wine,
  Package,
  Truck,
  MapPin,
  Download,
  Search,
  Send,
  CheckCircle2,
  Mail,
  ArrowLeft,
  Gift,
  Trash2,
  Clock,
  CreditCard,
  Landmark,
  Wallet,
} from "lucide-react";

type OrdersLang = "fr" | "nl" | "en" | "de";

interface LocalOrderHistoryEntry {
  orderRef: string;
  dateIso: string;
  totalFormatted: string;
  vatMode: "incl" | "excl";
  receiveMethod: "delivery" | "pickup";
  paymentMethod: "sepa" | "pickup_pay" | "online";
  items: { name: string; quantity: number; lineTotal: string }[];
  isGift?: boolean;
  requestOwc?: boolean;
  country?: string;
  couponCode?: string | null;
  couponFreeShipping?: boolean;
  subtotalIncl?: number;
  subtotalExcl?: number;
  discountIncl?: number;
  discountExcl?: number;
  shippingIncl?: number;
  shippingExcl?: number;
  totalExcl?: number;
  vatAmount?: number;
  totalIncl?: number;
}

const ORDER_HISTORY_STORAGE_KEY = "wevino-order-history";

const COPY: Record<
  OrdersLang,
  {
    backShop: string;
    eyebrow: string;
    pageTitle: string;
    pageSubtitle: string;
    section1Title: string;
    section1Sub: string;
    clearHistory: string;
    emptyTitle: string;
    emptyDesc: string;
    browseCatalog: string;
    pickupLabel: string;
    deliveryLabel: string;
    sepaLabel: string;
    pickupPayLabel: string;
    onlineLabel: string;
    vatInclTag: string;
    vatExclTag: string;
    giftBadge: string;
    owcBadge: string;
    trackBtn: string;
    downloadBtn: string;
    downloadingBtn: string;
    section2Title: string;
    section2Sub: string;
    refLabel: string;
    refPh: string;
    nameLabel: string;
    namePh: string;
    emailLabel: string;
    emailPh: string;
    messageLabel: string;
    messagePh: string;
    submitBtn: string;
    submittingBtn: string;
    contactLinkBtn: string;
    successTitle: string;
    successDesc: string;
    sendAnother: string;
    errMissing: string;
    errEmail: string;
    errSend: string;
    errNetwork: string;
  }
> = {
  fr: {
    backShop: "Retour au catalogue",
    eyebrow: "ESPACE CLIENT · SUIVI DE COMMANDE",
    pageTitle: "Mes Commandes",
    pageSubtitle:
      "Retrouvez vos commandes passées depuis cet appareil ou contactez l'équipe WeVino pour suivre ou modifier une commande.",
    section1Title: "Commandes récentes sur cet appareil",
    section1Sub: "Historique local enregistré sans données personnelles sensibles.",
    clearHistory: "Effacer l'historique",
    emptyTitle: "Aucune commande enregistrée sur cet appareil",
    emptyDesc:
      "Si vous avez commandé depuis un autre appareil ou navigateur, utilisez le formulaire ci-contre avec votre référence WV-...",
    browseCatalog: "Découvrir la cave",
    pickupLabel: "Retrait à Liedekerke",
    deliveryLabel: "Livraison DPD",
    sepaLabel: "Virement SEPA",
    pickupPayLabel: "Paiement sur place",
    onlineLabel: "Paiement en ligne",
    vatInclTag: "TVAC",
    vatExclTag: "HTVA",
    giftBadge: "Commande cadeau",
    owcBadge: "Option OWC",
    trackBtn: "Voir / Suivre",
    downloadBtn: "Télécharger le récapitulatif",
    downloadingBtn: "Génération...",
    section2Title: "Suivre ou modifier une commande",
    section2Sub:
      "Envoyez une demande à l'équipe WeVino (référence WV-... et adresse e-mail de commande).",
    refLabel: "Référence de commande *",
    refPh: "WV-2026-1234",
    nameLabel: "Votre nom (optionnel)",
    namePh: "Jean Dupont",
    emailLabel: "E-mail utilisé lors de la commande *",
    emailPh: "nom@exemple.be",
    messageLabel: "Votre demande ou question *",
    messagePh:
      "Ex : connaître l'état d'avancement, convenir d'un créneau de retrait, modifier l'adresse...",
    submitBtn: "Envoyer la demande",
    submittingBtn: "Envoi en cours...",
    contactLinkBtn: "Autre question ? Via notre formulaire de contact",
    successTitle: "Demande transmise à WeVino",
    successDesc:
      "Merci. Notre équipe vérifiera votre référence et vous répondra très rapidement par e-mail.",
    sendAnother: "Envoyer une autre demande",
    errMissing: "Veuillez indiquer votre référence WV-..., votre e-mail et votre message.",
    errEmail: "Veuillez saisir une adresse e-mail valide.",
    errSend: "Erreur lors de l'envoi. Veuillez réessayer ou utiliser notre formulaire de contact.",
    errNetwork: "Erreur réseau. Veuillez réessayer.",
  },
  nl: {
    backShop: "Terug naar wijnlijst",
    eyebrow: "KLANTENRUIMTE · BESTELOPVOLGING",
    pageTitle: "Mijn Bestellingen",
    pageSubtitle:
      "Bekijk uw recente bestellingen op dit apparaat of neem contact op met het WeVino-team om een bestelling te volgen of te wijzigen.",
    section1Title: "Recente bestellingen op dit apparaat",
    section1Sub: "Lokaal overzicht opgeslagen zonder gevoelige persoonsgegevens.",
    clearHistory: "Geschiedenis wissen",
    emptyTitle: "Geen bestellingen opgeslagen op dit apparaat",
    emptyDesc:
      "Heeft u vanaf een ander toestel besteld? Gebruik dan het formulier hiernaast met uw WV-... referentie.",
    browseCatalog: "Bekijk de wijnkelder",
    pickupLabel: "Afhaling in Liedekerke",
    deliveryLabel: "DPD-levering",
    sepaLabel: "SEPA-overschrijving",
    pickupPayLabel: "Betaling ter plaatse",
    onlineLabel: "Online betaling",
    vatInclTag: "Incl. btw",
    vatExclTag: "Excl. btw",
    giftBadge: "Cadeaubestelling",
    owcBadge: "OWC-optie",
    trackBtn: "Bekijken / Volgen",
    downloadBtn: "Overzicht downloaden",
    downloadingBtn: "Aanmaken...",
    section2Title: "Een bestelling volgen of wijzigen",
    section2Sub:
      "Stuur een bericht naar het WeVino-team (met uw referentie WV-... en e-mailadres).",
    refLabel: "Bestelreferentie *",
    refPh: "WV-2026-1234",
    nameLabel: "Uw naam (optioneel)",
    namePh: "Jan Peeters",
    emailLabel: "E-mailadres van de bestelling *",
    emailPh: "naam@voorbeeld.be",
    messageLabel: "Uw vraag of verzoek *",
    messagePh:
      "Bv. status van mijn bestelling opvragen, afhaalmoment afspreken, adres wijzigen...",
    submitBtn: "Aanvraag versturen",
    submittingBtn: "Verzenden...",
    contactLinkBtn: "Andere vraag? Via ons contactformulier",
    successTitle: "Bericht verzonden naar WeVino",
    successDesc:
      "Bedankt. Ons team bekijkt uw referentie en antwoordt u zo spoedig mogelijk per e-mail.",
    sendAnother: "Nog een bericht sturen",
    errMissing: "Vul uw referentie WV-..., e-mailadres en bericht in.",
    errEmail: "Vul een geldig e-mailadres in.",
    errSend: "Fout bij het verzenden. Probeer opnieuw of gebruik ons contactformulier.",
    errNetwork: "Netwerkfout. Probeer het opnieuw.",
  },
  en: {
    backShop: "Back to wine list",
    eyebrow: "CLIENT PORTAL · ORDER TRACKING",
    pageTitle: "My Orders",
    pageSubtitle:
      "View recent orders saved on this device or contact the WeVino team to track or update an order.",
    section1Title: "Recent orders on this device",
    section1Sub: "Local receipt history stored without sensitive personal details.",
    clearHistory: "Clear history",
    emptyTitle: "No orders saved on this device",
    emptyDesc:
      "If you placed an order from another device or browser, use the inquiry form with your WV-... reference.",
    browseCatalog: "Explore the cellar",
    pickupLabel: "Cellar pickup in Liedekerke",
    deliveryLabel: "DPD Delivery",
    sepaLabel: "SEPA transfer",
    pickupPayLabel: "On-site payment",
    onlineLabel: "Online payment",
    vatInclTag: "Incl. VAT",
    vatExclTag: "Excl. VAT",
    giftBadge: "Gift order",
    owcBadge: "OWC option",
    trackBtn: "View / Track",
    downloadBtn: "Download summary",
    downloadingBtn: "Generating...",
    section2Title: "Track or update an order",
    section2Sub:
      "Send a request to the WeVino team (with your WV-... reference and order email).",
    refLabel: "Order reference *",
    refPh: "WV-2026-1234",
    nameLabel: "Your name (optional)",
    namePh: "John Smith",
    emailLabel: "Order email address *",
    emailPh: "name@example.com",
    messageLabel: "Your question or request *",
    messagePh:
      "E.g. check dispatch status, arrange a pickup slot, update delivery details...",
    submitBtn: "Send inquiry",
    submittingBtn: "Sending...",
    contactLinkBtn: "Another question? Use our contact form",
    successTitle: "Request sent to WeVino",
    successDesc:
      "Thank you. Our team will review your reference and get back to you promptly by email.",
    sendAnother: "Send another request",
    errMissing: "Please enter your WV-... reference, email address, and message.",
    errEmail: "Please enter a valid email address.",
    errSend: "Failed to send request. Please try again or use our contact form.",
    errNetwork: "Network error. Please try again.",
  },
  de: {
    backShop: "Zurück zum Katalog",
    eyebrow: "KUNDENBEREICH · BESTELLVERFOLGUNG",
    pageTitle: "Meine Bestellungen",
    pageSubtitle:
      "Sehen Sie Ihre auf diesem Gerät gespeicherten Bestellungen ein oder kontaktieren Sie das WeVino-Team, um eine Bestellung zu verfolgen oder zu ändern.",
    section1Title: "Letzte Bestellungen auf diesem Gerät",
    section1Sub: "Lokal gespeicherte Bestellhistorie ohne sensible personenbezogene Daten.",
    clearHistory: "Verlauf löschen",
    emptyTitle: "Keine Bestellungen auf diesem Gerät gespeichert",
    emptyDesc:
      "Wenn Sie von einem anderen Gerät aus bestellt haben, nutzen Sie bitte das Formular mit Ihrer WV-... Referenz.",
    browseCatalog: "Weinkeller entdecken",
    pickupLabel: "Abholung in Liedekerke",
    deliveryLabel: "DPD-Lieferung",
    sepaLabel: "SEPA-Überweisung",
    pickupPayLabel: "Zahlung vor Ort",
    onlineLabel: "Online-Zahlung",
    vatInclTag: "MwSt. inkl.",
    vatExclTag: "Exkl. MwSt.",
    giftBadge: "Geschenkbestellung",
    owcBadge: "OWC-Option",
    trackBtn: "Ansehen / Verfolgen",
    downloadBtn: "Zusammenfassung laden",
    downloadingBtn: "Wird erstellt...",
    section2Title: "Bestellung verfolgen oder ändern",
    section2Sub:
      "Senden Sie eine Anfrage an das WeVino-Team (mit Ihrer WV-... Referenz und Bestell-E-Mail).",
    refLabel: "Bestellreferenz *",
    refPh: "WV-2026-1234",
    nameLabel: "Ihr Name (optional)",
    namePh: "Max Mustermann",
    emailLabel: "Bei der Bestellung verwendete E-Mail *",
    emailPh: "name@beispiel.de",
    messageLabel: "Ihre Anfrage oder Frage *",
    messagePh:
      "Z. B. Versandstatus abfragen, Abholtermin vereinbaren, Lieferadresse ändern...",
    submitBtn: "Anfrage senden",
    submittingBtn: "Wird gesendet...",
    contactLinkBtn: "Weitere Frage? Zum Kontaktformular",
    successTitle: "Anfrage an WeVino gesendet",
    successDesc:
      "Vielen Dank. Unser Team prüft Ihre Referenz und meldet sich zeitnah per E-Mail.",
    sendAnother: "Weitere Anfrage senden",
    errMissing: "Bitte geben Sie Ihre WV-... Referenz, E-Mail-Adresse und Nachricht an.",
    errEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    errSend: "Fehler beim Senden. Bitte versuchen Sie es erneut oder nutzen Sie unser Kontaktformular.",
    errNetwork: "Netzwerkfehler. Bitte versuchen Sie es erneut.",
  },
};

export default function OrdersPage() {
  const lang = useLocale();
  const activeLang: OrdersLang =
    (lang as string) === "de"
      ? "de"
      : lang === "nl" || lang === "en"
      ? lang
      : "fr";
  const t = COPY[activeLang];

  const [history, setHistory] = useState<LocalOrderHistoryEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [downloadingRef, setDownloadingRef] = useState<string | null>(null);

  const [orderRefInput, setOrderRefInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const formSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(ORDER_HISTORY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setHistory(parsed.filter((item) => item && typeof item.orderRef === "string"));
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  const formatOrderDate = (iso: string) => {
    const localeTag =
      activeLang === "nl"
        ? "nl-BE"
        : activeLang === "en"
        ? "en-GB"
        : activeLang === "de"
        ? "de-DE"
        : "fr-BE";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat(localeTag, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(d);
  };

  const handleSelectOrderToTrack = (entry: LocalOrderHistoryEntry) => {
    setOrderRefInput(entry.orderRef);
    setSubmitted(false);
    setFormError("");
    formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDownloadSummaryPdf = async (entry: LocalOrderHistoryEntry) => {
    if (downloadingRef) return;
    setDownloadingRef(entry.orderRef);
    try {
      const { generateOrderInvoicePdf } = await import("@/lib/invoice-pdf");
      const fmtEur = (n?: number) =>
        typeof n === "number" && Number.isFinite(n)
          ? `€${n.toFixed(2).replace(".", ",")}`
          : undefined;
      const isExclMode = entry.vatMode === "excl";
      const subVal = isExclMode ? entry.subtotalExcl : entry.subtotalIncl;
      const discVal = isExclMode ? entry.discountExcl : entry.discountIncl;
      const shipVal = isExclMode ? entry.shippingExcl : entry.shippingIncl;

      const pdfBytes = await generateOrderInvoicePdf({
        orderRef: entry.orderRef,
        lang: activeLang,
        dateIso: entry.dateIso,
        firstName: "Client",
        lastName: "WeVino",
        email: "-",
        receiveMethod: entry.receiveMethod,
        country: entry.country || "BE",
        paymentMethod: entry.paymentMethod,
        vatMode: entry.vatMode,
        subtotalFormatted: fmtEur(subVal),
        discountFormatted:
          typeof discVal === "number" && discVal > 0 ? `-${fmtEur(discVal)}` : undefined,
        couponCode: entry.couponCode || undefined,
        couponFreeShipping: entry.couponFreeShipping,
        shippingFormatted:
          typeof entry.shippingIncl === "number"
            ? entry.shippingIncl === 0
              ? "€0,00"
              : fmtEur(shipVal)
            : undefined,
        totalExclFormatted: fmtEur(entry.totalExcl),
        vatFormatted: fmtEur(entry.vatAmount),
        totalInclEur: entry.totalIncl,
        totalFormatted: entry.totalFormatted,
        isGift: Boolean(entry.isGift),
        requestOwc: Boolean(entry.requestOwc),
        items: (entry.items || []).map((it) => ({
          name: it.name,
          quantity: it.quantity,
          lineTotal: it.lineTotal,
        })),
      });
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `WeVino-${entry.orderRef}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // Ignore PDF generation failure
    } finally {
      setDownloadingRef(null);
    }
  };

  const handleClearHistory = () => {
    try {
      window.localStorage.removeItem(ORDER_HISTORY_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setHistory([]);
  };

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanRef = orderRefInput.trim();
    const cleanEmail = emailInput.trim();
    const cleanMessage = messageInput.trim();

    if (!cleanRef || !cleanEmail || !cleanMessage) {
      setFormError(t.errMissing);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError(t.errEmail);
      return;
    }

    setSubmitting(true);
    setFormError("");
    try {
      const res = await fetch("/api/horeca-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "order-status",
          lang: activeLang,
          inquiryType: "order-status",
          company: cleanRef,
          subject: `Order tracking ${cleanRef}`,
          name: nameInput.trim() || cleanEmail.split("@")[0] || "Client",
          email: cleanEmail,
          message: `[Lang: ${activeLang.toUpperCase()}] [Ref: ${cleanRef}]\n${cleanMessage}`,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || t.errSend);
        return;
      }
      setSubmitted(true);
      setMessageInput("");
    } catch {
      setFormError(t.errNetwork);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] pt-6 sm:pt-10 pb-20">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl space-y-6 sm:space-y-8">
        {/* Clean Editorial Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#5E1724]/12">
          <div className="space-y-1.5">
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5E1724] hover:underline mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.backShop}</span>
            </Link>
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#785719]">
              {t.eyebrow}
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#190D10] leading-tight">
              {t.pageTitle}
            </h1>
            <p className="text-sm text-[#4A3B3E] max-w-2xl leading-relaxed">
              {t.pageSubtitle}
            </p>
          </div>
          {hydrated && history.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              className="self-start sm:self-end inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#5B4D50] hover:text-red-700 bg-white border border-[#5E1724]/12 hover:border-red-200 transition-colors cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.clearHistory}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* SECTION 1: Local Device Order History */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#190D10]">
                {t.section1Title}
              </h2>
              <span className="text-[11px] font-medium text-[#66585B] shrink-0">
                {hydrated && history.length > 0 ? `${history.length}` : ""}
              </span>
            </div>

            {!hydrated ? (
              <div className="rounded-2xl bg-white border border-[#5E1724]/12 p-8 text-center text-sm text-[#5B4D50]">
                ...
              </div>
            ) : history.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#5E1724]/12 p-8 text-center space-y-4 shadow-xs">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#FAF6F0] text-[#5E1724]">
                  <Wine className="w-7 h-7" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="font-editorial text-xl font-bold text-[#190D10]">
                    {t.emptyTitle}
                  </h3>
                  <p className="text-sm text-[#5B4D50] leading-relaxed">
                    {t.emptyDesc}
                  </p>
                </div>
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center h-11 px-6 rounded-xl bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <span>{t.browseCatalog}</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((entry) => (
                  <div
                    key={entry.orderRef}
                    className="rounded-2xl bg-white border border-[#5E1724]/12 p-5 sm:p-6 space-y-4 shadow-xs"
                  >
                    {/* Card Header: Reference & Total */}
                    <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#5E1724]/10">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-3 py-1 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/20 font-mono text-xs font-bold text-[#5E1724]">
                            {entry.orderRef}
                          </span>
                          {entry.isGift && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#FDF6EC] border border-[#C8A253]/50 text-[11px] font-bold text-[#785719]">
                              <Gift className="w-3 h-3" />
                              {t.giftBadge}
                            </span>
                          )}
                          {entry.requestOwc && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#FAF6F0] border border-[#5E1724]/15 text-[11px] font-semibold text-[#5E1724]">
                              <Package className="w-3 h-3" />
                              {t.owcBadge}
                            </span>
                          )}
                          {entry.couponCode && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#176B4A]/10 border border-[#176B4A]/25 font-mono text-[11px] font-bold text-[#176B4A]">
                              {entry.couponCode}
                            </span>
                          )}
                        </div>
                        <p className="flex items-center gap-1.5 text-xs text-[#66585B]">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>{formatOrderDate(entry.dateIso)}</span>
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-mono text-lg sm:text-xl font-black text-[#5E1724] leading-none">
                          {entry.vatMode === "excl" &&
                          typeof entry.totalExcl === "number" &&
                          entry.totalExcl > 0
                            ? `${entry.totalExcl.toFixed(2).replace(".", ",")} €`
                            : entry.totalFormatted}
                        </p>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#66585B] mt-1">
                          {entry.vatMode === "excl" ? t.vatExclTag : t.vatInclTag}
                        </p>
                      </div>
                    </div>

                    {/* Method Chips */}
                    <div className="flex flex-wrap gap-2 text-xs text-[#2D2225]">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/10">
                        {entry.receiveMethod === "pickup" ? (
                          <MapPin className="w-3.5 h-3.5 text-[#5E1724] shrink-0" />
                        ) : (
                          <Truck className="w-3.5 h-3.5 text-[#5E1724] shrink-0" />
                        )}
                        <span className="font-semibold">
                          {entry.receiveMethod === "pickup"
                            ? t.pickupLabel
                            : `${t.deliveryLabel}${entry.country ? ` (${entry.country})` : ""}`}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/10">
                        {entry.paymentMethod === "online" ? (
                          <CreditCard className="w-3.5 h-3.5 text-[#5E1724] shrink-0" />
                        ) : entry.paymentMethod === "pickup_pay" ? (
                          <Wallet className="w-3.5 h-3.5 text-[#5E1724] shrink-0" />
                        ) : (
                          <Landmark className="w-3.5 h-3.5 text-[#5E1724] shrink-0" />
                        )}
                        <span className="font-semibold">
                          {entry.paymentMethod === "online"
                            ? t.onlineLabel
                            : entry.paymentMethod === "pickup_pay"
                            ? t.pickupPayLabel
                            : t.sepaLabel}
                        </span>
                      </span>
                    </div>

                    {/* Bottle Summary */}
                    {Array.isArray(entry.items) && entry.items.length > 0 && (
                      <div className="divide-y divide-[#5E1724]/8 border-y border-[#5E1724]/10 text-sm">
                        {entry.items.map((item, idx) => (
                          <div
                            key={`${entry.orderRef}-${idx}`}
                            className="py-2.5 flex items-center justify-between gap-3"
                          >
                            <span className="text-[#190D10] font-medium">
                              <strong className="text-[#5E1724]">{item.quantity}×</strong>{" "}
                              {item.name}
                            </span>
                            <span className="font-mono font-bold text-[#3D3134] shrink-0">
                              {item.lineTotal}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Proper Full-Height Mobile + Desktop Action Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSelectOrderToTrack(entry)}
                        className="w-full h-11 px-4 rounded-xl bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.trackBtn}</span>
                      </button>
                      <button
                        type="button"
                        disabled={downloadingRef === entry.orderRef}
                        onClick={() => handleDownloadSummaryPdf(entry)}
                        className="w-full h-11 px-4 rounded-xl border border-[#C8A253] bg-[#FDF6EC] hover:bg-[#F5E9D3] disabled:opacity-60 text-[#5E1724] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {downloadingRef === entry.orderRef
                            ? t.downloadingBtn
                            : t.downloadBtn}
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SECTION 2: Track or Modify Order Inquiry Form */}
          <div
            ref={formSectionRef}
            className="lg:col-span-5 lg:sticky lg:top-28 rounded-2xl bg-white border border-[#5E1724]/12 p-5 sm:p-7 space-y-5 shadow-xs"
          >
            <div>
              <h2 className="font-editorial text-2xl font-bold text-[#190D10]">
                {t.section2Title}
              </h2>
              <p className="text-xs sm:text-sm text-[#5B4D50] mt-1 leading-relaxed">
                {t.section2Sub}
              </p>
            </div>

            {submitted ? (
              <div className="rounded-2xl bg-[#FAF6F0] border border-[#C8A253] p-5 space-y-3 text-center">
                <CheckCircle2 className="w-10 h-10 text-[#176B4A] mx-auto" />
                <h3 className="font-editorial text-xl font-bold text-[#190D10]">
                  {t.successTitle}
                </h3>
                <p className="text-sm text-[#3D3134] leading-relaxed">
                  {t.successDesc}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#5E1724] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {t.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitInquiry} className="space-y-4">
                {formError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm font-semibold text-red-800">
                    {formError}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]">
                    {t.refLabel}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={t.refPh}
                    value={orderRefInput}
                    onChange={(e) => setOrderRefInput(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl bg-[#FAF6F0] border border-[#5E1724]/20 font-mono text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]">
                    {t.nameLabel}
                  </label>
                  <input
                    type="text"
                    placeholder={t.namePh}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl bg-[#FAF6F0] border border-[#5E1724]/20 text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]">
                    {t.emailLabel}
                  </label>
                  <input
                    type="email"
                    required
                    placeholder={t.emailPh}
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl bg-[#FAF6F0] border border-[#5E1724]/20 text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#2D2225]">
                    {t.messageLabel}
                  </label>
                  <textarea
                    rows={4}
                    required
                    maxLength={2000}
                    placeholder={t.messagePh}
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    className="w-full p-3.5 rounded-xl bg-[#FAF6F0] border border-[#5E1724]/20 text-sm text-[#190D10] placeholder:text-[#66585B] focus:outline-none focus:border-[#5E1724] resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 px-6 rounded-xl bg-[#5E1724] hover:bg-[#3D0E17] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#E8CFA0]" />
                  <span>{submitting ? t.submittingBtn : t.submitBtn}</span>
                </button>
              </form>
            )}

            <div className="pt-2 border-t border-[#5E1724]/10 text-center">
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E1724] hover:underline"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{t.contactLinkBtn}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
