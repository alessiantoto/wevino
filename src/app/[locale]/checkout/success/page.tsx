"use client";

import { Link } from "@/i18n/routing";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  ShoppingBag,
  Home,
  AlertCircle,
  Wine,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { useCartStore } from "@/store/useCartStore";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";
import { useSearchParams } from "next/navigation";

function OrderSuccessContent() {
  const clearCart = useCartStore((state) => state.clearCart);
  const { businessConfig } = useWeVinoStore();
  const lang = useLocale() as WeVinoLang;
  const activeLang: "fr" | "nl" | "en" | "de" =
    (lang as string) === "de"
      ? "de"
      : lang === "nl" || lang === "en"
      ? lang
      : "fr";
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [paymentIntentId, setPaymentIntentId] = useState<string>("");
  const [isOnlinePaid, setIsOnlinePaid] = useState(false);

  const copy = {
    fr: {
      verifyingTitle: "Vérification de votre commande...",
      verifyingDesc: "Merci de patienter quelques instants.",
      successLine1: "Commande",
      successLine2: "Enregistrée",
      paidLine1: "Paiement",
      paidLine2: "Confirmé",
      successMessage:
        "Merci pour votre confiance. L'équipe WeVino confirmera la disponibilité de vos bouteilles par e-mail et vous transmettra les informations de virement SEPA ou le rendez-vous de retrait à Liedekerke.",
      paidMessage:
        "Merci pour votre confiance. Votre règlement par Stripe est confirmé et votre confirmation de commande vous a été envoyée par e-mail (pour les clients B2B, la facture fiscale est émise via Kyte / Peppol). L'équipe WeVino prépare vos bouteilles.",
      continueShopping: "Retour au catalogue",
      myOrders: "Mes commandes",
      goHome: "Accueil",
      verifiedFooter: "WeVino · Commande enregistrée",
      errorLine1: "Commande",
      errorLine2: "Non confirmée",
      errorMessage:
        "La confirmation de votre commande n'a pas pu être finalisée. Aucun montant n'a été débité. Vous pouvez réessayer ou nous contacter directement.",
      retryOrder: "Retour au paiement",
      supportFooter: `${businessConfig.brandName} · Assistance : ${businessConfig.contactEmail}`,
    },
    nl: {
      verifyingTitle: "Bestelling controleren...",
      verifyingDesc: "Een ogenblik geduld alstublieft.",
      successLine1: "Bestelling",
      successLine2: "Geregistreerd",
      paidLine1: "Betaling",
      paidLine2: "Bevestigd",
      successMessage:
        "Bedankt voor uw vertrouwen. Het WeVino-team bevestigt de beschikbaarheid van uw wijnen per e-mail en bezorgt u de SEPA-overschrijvingsgegevens of het afhaalmoment in Liedekerke.",
      paidMessage:
        "Bedankt voor uw vertrouwen. Uw Stripe-betaling is bevestigd en uw bestelbon werd per e-mail verzonden (voor B2B-klanten wordt de officiële factuur bezorgd via Kyte / Peppol). Het WeVino-team maakt uw wijnen klaar.",
      continueShopping: "Terug naar wijnlijst",
      myOrders: "Mijn bestellingen",
      goHome: "Startpagina",
      verifiedFooter: "WeVino · Bestelling geregistreerd",
      errorLine1: "Bestelling",
      errorLine2: "Niet bevestigd",
      errorMessage:
        "De bevestiging van uw bestelling kon niet worden afgerond. Er werd geen bedrag aangerekend. Probeer het opnieuw of neem contact met ons op.",
      retryOrder: "Opnieuw proberen",
      supportFooter: `${businessConfig.brandName} · Ondersteuning: ${businessConfig.contactEmail}`,
    },
    en: {
      verifyingTitle: "Verifying your order...",
      verifyingDesc: "Please wait a few seconds.",
      successLine1: "Order",
      successLine2: "Recorded",
      paidLine1: "Payment",
      paidLine2: "Confirmed",
      successMessage:
        "Thank you for your order. The WeVino team will confirm bottle availability by email and send SEPA bank transfer details or your pickup appointment in Liedekerke.",
      paidMessage:
        "Thank you for your order. Your Stripe payment is confirmed and your order confirmation has been emailed to you (for B2B clients, the official VAT invoice is issued via Kyte / Peppol). The WeVino team is preparing your bottles.",
      continueShopping: "Back to cellar",
      myOrders: "My orders",
      goHome: "Home",
      verifiedFooter: "WeVino · Order recorded",
      errorLine1: "Order",
      errorLine2: "Unconfirmed",
      errorMessage:
        "Your order confirmation could not be completed. No charge was made. Please try again or contact us directly.",
      retryOrder: "Return to checkout",
      supportFooter: `${businessConfig.brandName} · Support: ${businessConfig.contactEmail}`,
    },
    de: {
      verifyingTitle: "Ihre Bestellung wird überprüft...",
      verifyingDesc: "Bitte warten Sie einen kurzen Moment.",
      successLine1: "Bestellung",
      successLine2: "Erfasst",
      paidLine1: "Zahlung",
      paidLine2: "Bestätigt",
      successMessage:
        "Vielen Dank für Ihr Vertrauen. Das WeVino-Team bestätigt die Verfügbarkeit Ihrer Weine per E-Mail und sendet Ihnen die SEPA-Bankdaten oder Ihren Abholtermin in Liedekerke.",
      paidMessage:
        "Vielen Dank für Ihr Vertrauen. Ihre Stripe-Zahlung wurde bestätigt und Ihre Bestellbestätigung per E-Mail versandt (für B2B-Kunden erfolgt die offizielle Rechnung über Kyte / Peppol). Das WeVino-Team bereitet Ihre Weine vor.",
      continueShopping: "Zurück zum Katalog",
      myOrders: "Meine Bestellungen",
      goHome: "Startseite",
      verifiedFooter: "WeVino · Bestellung erfasst",
      errorLine1: "Bestellung",
      errorLine2: "Nicht bestätigt",
      errorMessage:
        "Die Bestätigung Ihrer Bestellung konnte nicht abgeschlossen werden. Es wurde kein Betrag abgebucht. Bitte versuchen Sie es erneut oder kontaktieren Sie uns direkt.",
      retryOrder: "Zurück zur Kasse",
      supportFooter: `${businessConfig.brandName} · Support: ${businessConfig.contactEmail}`,
    },
  }[activeLang];

  useEffect(() => {
    let isMounted = true;
    let timerId: NodeJS.Timeout | null = null;

    const persistLocalPaidHistory = (piId: string, orderRef: string) => {
      try {
        const pendingRaw = window.sessionStorage.getItem(`wevino-pending-stripe-${piId}`);
        if (!pendingRaw || !orderRef) return;
        const pending = JSON.parse(pendingRaw);
        const raw = window.localStorage.getItem("wevino-order-history");
        const existing = raw ? JSON.parse(raw) : [];
        const list = Array.isArray(existing) ? existing : [];
        const nextEntry = { ...pending, orderRef };
        const deduped = [
          nextEntry,
          ...list.filter((item: any) => item?.orderRef !== orderRef),
        ].slice(0, 15);
        window.localStorage.setItem("wevino-order-history", JSON.stringify(deduped));
        window.sessionStorage.removeItem(`wevino-pending-stripe-${piId}`);
      } catch {
        // Ignore storage errors
      }
    };

    const type = searchParams.get("type");
    const stripePi = searchParams.get("payment_intent");
    const stripeClientSecret = searchParams.get("payment_intent_client_secret");
    const redirectStatus = searchParams.get("redirect_status");
    const mollieOrder = searchParams.get("order");
    const statusToken = searchParams.get("st");
    const orderId =
      mollieOrder ||
      searchParams.get("order_id") ||
      searchParams.get("orderId") ||
      searchParams.get("orderID") ||
      searchParams.get("id");
    const cancelled =
      searchParams.get("cancelled") ||
      searchParams.get("status") === "cancelled";

    if (cancelled || redirectStatus === "failed") {
      if (orderId) setPaymentIntentId(orderId);
      setStatus("error");
      return;
    }

    // Stripe return URL verification (card, Bancontact, Apple Pay, Google Pay, iDEAL)
    if (stripePi && stripePi.startsWith("pi_") && stripeClientSecret) {
      setPaymentIntentId(stripePi);
      let attempts = 0;

      const verifyStripePayment = async () => {
        if (!isMounted) return;
        attempts += 1;
        try {
          const res = await fetch("/api/wevino-stripe/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              paymentIntentId: stripePi,
              clientSecret: stripeClientSecret,
            }),
            cache: "no-store",
          });
          if (!res.ok) {
            if (isMounted) setStatus("error");
            return;
          }
          const data = await res.json();
          const st = String(data?.status || "").toLowerCase();

          if (st === "succeeded") {
            const finalRef = String(data?.orderRef || stripePi);
            persistLocalPaidHistory(stripePi, finalRef);
            if (isMounted) {
              setPaymentIntentId(finalRef);
              setIsOnlinePaid(true);
              setStatus("success");
              clearCart();
            }
            return;
          }
          if (st === "requires_payment_method" || st === "canceled") {
            if (isMounted) setStatus("error");
            return;
          }
          // Processing (e.g. bank settlement delay): poll up to 6 times (~12s)
          if (attempts < 6) {
            timerId = setTimeout(verifyStripePayment, 2000);
          } else if (isMounted) {
            setStatus("error");
          }
        } catch {
          if (isMounted) setStatus("error");
        }
      };

      verifyStripePayment();
      return () => {
        isMounted = false;
        if (timerId) clearTimeout(timerId);
      };
    }

    // Direct offline orders (SEPA / Pickup) confirm directly via order reference
    if (type === "cod" && orderId) {
      setPaymentIntentId(orderId);
      setStatus("success");
      clearCart();
      return;
    }

    // Legacy Mollie fallback verification if a customer returns on an open Mollie session
    if (mollieOrder && /^WV-\d{4}-\d+$/i.test(mollieOrder) && statusToken) {
      setPaymentIntentId(mollieOrder);
      let attempts = 0;

      const verifyMolliePayment = async () => {
        if (!isMounted) return;
        attempts += 1;
        try {
          const res = await fetch(
            `/api/wevino-mollie/status?order=${encodeURIComponent(mollieOrder)}&st=${encodeURIComponent(statusToken)}`,
            { cache: "no-store" }
          );
          if (!res.ok) {
            if (isMounted) setStatus("error");
            return;
          }
          const data = await res.json();
          const st = String(data?.status || "").toLowerCase();

          if (st === "paid") {
            if (isMounted) {
              setIsOnlinePaid(true);
              setStatus("success");
              clearCart();
            }
            return;
          }
          if (st === "canceled" || st === "cancelled" || st === "failed" || st === "expired") {
            if (isMounted) setStatus("error");
            return;
          }
          if (attempts < 5) {
            timerId = setTimeout(verifyMolliePayment, 2000);
          } else if (isMounted) {
            setStatus("error");
          }
        } catch {
          if (isMounted) setStatus("error");
        }
      };

      verifyMolliePayment();
      return () => {
        isMounted = false;
        if (timerId) clearTimeout(timerId);
      };
    }

    setStatus("error");
    return () => {
      isMounted = false;
      if (timerId) clearTimeout(timerId);
    };
  }, [searchParams, clearCart]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-[#FAF6F0]">
      <div className="max-w-lg w-full relative z-10">
        <AnimatePresence mode="wait">
          {/* LOADING */}
          {status === "loading" && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center"
            >
              <div className="relative inline-flex items-center justify-center mb-8">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-20 h-20 border-4 border-[#EFE6D8] rounded-full"
                  style={{ borderTopColor: "#5E1724" }}
                />
                <Wine className="absolute w-8 h-8 text-[#5E1724]" />
              </div>
              <h1 className="text-xl font-bold uppercase tracking-widest text-[#190D10] mb-2">
                {copy.verifyingTitle}
              </h1>
              <p className="text-sm text-[#5B4D50] font-medium">
                {copy.verifyingDesc}
              </p>
            </motion.div>
          )}

          {/* SUCCESS */}
          {status === "success" && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="rounded-3xl overflow-hidden shadow-xl bg-white border border-[#5E1724]/15">
                <div
                  className="h-1.5 w-full"
                  style={{
                    background:
                      "linear-gradient(90deg, #5E1724, #C8A253, #5E1724)",
                  }}
                />

                <div className="p-8 md:p-12 text-center">
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 bg-[#5E1724]/10">
                    <CheckCircle2 className="w-12 h-12 text-[#176B4A]" />
                  </div>

                  <h1 className="font-editorial text-4xl font-bold text-[#190D10]">
                    {isOnlinePaid ? copy.paidLine1 : copy.successLine1}
                  </h1>
                  <h2 className="font-editorial text-4xl font-bold text-[#5E1724] mb-5">
                    {isOnlinePaid ? copy.paidLine2 : copy.successLine2}
                  </h2>

                  <p className="text-[#3D3134] text-sm md:text-base leading-relaxed mb-5 max-w-sm mx-auto">
                    {isOnlinePaid ? copy.paidMessage : copy.successMessage}
                  </p>

                  {paymentIntentId && (
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 bg-[#FAF6F0] border border-[#5E1724]/20">
                      <Wine className="w-3.5 h-3.5 text-[#5E1724]" />
                      <span className="text-xs font-mono font-bold tracking-wider uppercase text-[#5E1724]">
                        {paymentIntentId}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
                    <Link
                      href="/shop"
                      className="group flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl font-bold uppercase tracking-wider text-xs bg-[#5E1724] hover:bg-[#3D0E17] text-white transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{copy.continueShopping}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>

                    <Link
                      href="/orders"
                      className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl font-bold uppercase tracking-wider text-xs bg-[#FAF6F0] border border-[#5E1724]/20 hover:bg-[#EFE6D8] text-[#5E1724] transition-colors"
                    >
                      <Wine className="w-4 h-4" />
                      <span>{copy.myOrders}</span>
                    </Link>

                    <Link
                      href="/"
                      className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl font-bold uppercase tracking-wider text-xs bg-[#EFE6D8] hover:bg-[#E6DDD0] text-[#190D10] transition-colors"
                    >
                      <Home className="w-4 h-4" />
                      <span>{copy.goHome}</span>
                    </Link>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 px-8 py-4 bg-[#FAF6F0] border-t border-[#5E1724]/10">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5E1724]">
                    {copy.verifiedFooter}
                  </span>
                </div>
              </div>
            </motion.div>
          )}

          {/* ERROR */}
          {status === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="rounded-3xl overflow-hidden shadow-xl bg-white border border-[#5E1724]/15">
                <div
                  className="h-1.5 w-full"
                  style={{
                    background:
                      "linear-gradient(90deg, #b45309, #C8A253, #b45309)",
                  }}
                />

                <div className="p-8 md:p-12 text-center">
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 bg-amber-50">
                    <AlertCircle className="w-12 h-12 text-amber-700" />
                  </div>

                  <h1 className="font-editorial text-3xl md:text-4xl font-bold text-[#190D10]">
                    {copy.errorLine1}
                  </h1>
                  <h2 className="font-editorial text-3xl md:text-4xl font-bold text-[#8a6230] mb-5">
                    {copy.errorLine2}
                  </h2>

                  {paymentIntentId && (
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-4 bg-amber-50 border border-amber-200">
                      <Wine className="w-3.5 h-3.5 text-amber-800" />
                      <span className="text-xs font-mono font-bold tracking-wider uppercase text-amber-900">
                        {paymentIntentId}
                      </span>
                    </div>
                  )}

                  <p className="text-[#3D3134] text-sm md:text-base leading-relaxed mb-8 max-w-sm mx-auto">
                    {copy.errorMessage}
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                      href="/checkout"
                      className="group flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold uppercase tracking-wider text-xs bg-[#5E1724] hover:bg-[#3D0E17] text-white transition-colors"
                    >
                      <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                      <span>{copy.retryOrder}</span>
                    </Link>

                    <Link
                      href="/shop"
                      className="flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold uppercase tracking-wider text-xs bg-[#EFE6D8] hover:bg-[#E6DDD0] text-[#190D10] transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{copy.continueShopping}</span>
                    </Link>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 px-8 py-4 bg-[#FAF6F0] border-t border-[#5E1724]/10">
                  <Wine className="w-3.5 h-3.5 text-[#5E1724]" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5E1724]">
                    {copy.supportFooter}
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={null}>
      <OrderSuccessContent />
    </Suspense>
  );
}
