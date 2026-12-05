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
import { useCartStore } from "@/store/useCartStore";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { useSearchParams } from "next/navigation";

function OrderSuccessContent() {
  const clearCart = useCartStore((state) => state.clearCart);
  const { lang } = useWeVinoStore();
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

  const copy = {
    fr: {
      verifyingTitle: "Vérification de votre commande...",
      verifyingDesc: "Merci de patienter quelques instants.",
      successLine1: "Commande",
      successLine2: "Enregistrée",
      successMessage:
        "Merci pour votre confiance. Jurgen De Weghe confirmera la disponibilité de vos bouteilles par e-mail et vous transmettra les informations de virement SEPA ou le rendez-vous de retrait à Liedekerke.",
      continueShopping: "Retour au catalogue",
      myOrders: "Mes commandes",
      goHome: "Accueil",
      verifiedFooter: "WeVino · Commande enregistrée",
      errorLine1: "Commande",
      errorLine2: "Non confirmée",
      errorMessage:
        "La confirmation de votre commande n'a pas pu être finalisée. Aucun montant n'a été débité. Vous pouvez réessayer ou nous contacter directement.",
      retryOrder: "Retour au paiement",
      supportFooter: "WeVino · Assistance : jdeweghe@wevino.be",
    },
    nl: {
      verifyingTitle: "Bestelling controleren...",
      verifyingDesc: "Een ogenblik geduld alstublieft.",
      successLine1: "Bestelling",
      successLine2: "Geregistreerd",
      successMessage:
        "Bedankt voor uw vertrouwen. Jurgen De Weghe bevestigt de beschikbaarheid van uw wijnen per e-mail en bezorgt u de SEPA-overschrijvingsgegevens of het afhaalmoment in Liedekerke.",
      continueShopping: "Terug naar wijnlijst",
      myOrders: "Mijn bestellingen",
      goHome: "Startpagina",
      verifiedFooter: "WeVino · Bestelling geregistreerd",
      errorLine1: "Bestelling",
      errorLine2: "Niet bevestigd",
      errorMessage:
        "De bevestiging van uw bestelling kon niet worden afgerond. Er werd geen bedrag aangerekend. Probeer het opnieuw of neem contact met ons op.",
      retryOrder: "Opnieuw proberen",
      supportFooter: "WeVino · Ondersteuning: jdeweghe@wevino.be",
    },
    en: {
      verifyingTitle: "Verifying your order...",
      verifyingDesc: "Please wait a few seconds.",
      successLine1: "Order",
      successLine2: "Recorded",
      successMessage:
        "Thank you for your order. Jurgen De Weghe will confirm bottle availability by email and send SEPA bank transfer details or your pickup appointment in Liedekerke.",
      continueShopping: "Back to cellar",
      myOrders: "My orders",
      goHome: "Home",
      verifiedFooter: "WeVino · Order recorded",
      errorLine1: "Order",
      errorLine2: "Unconfirmed",
      errorMessage:
        "Your order confirmation could not be completed. No charge was made. Please try again or contact us directly.",
      retryOrder: "Return to checkout",
      supportFooter: "WeVino · Support: jdeweghe@wevino.be",
    },
    de: {
      verifyingTitle: "Ihre Bestellung wird überprüft...",
      verifyingDesc: "Bitte warten Sie einen kurzen Moment.",
      successLine1: "Bestellung",
      successLine2: "Erfasst",
      successMessage:
        "Vielen Dank für Ihr Vertrauen. Jurgen De Weghe bestätigt die Verfügbarkeit Ihrer Weine per E-Mail und sendet Ihnen die SEPA-Bankdaten oder Ihren Abholtermin in Liedekerke.",
      continueShopping: "Zurück zum Katalog",
      myOrders: "Meine Bestellungen",
      goHome: "Startseite",
      verifiedFooter: "WeVino · Bestellung erfasst",
      errorLine1: "Bestellung",
      errorLine2: "Nicht bestätigt",
      errorMessage:
        "Die Bestätigung Ihrer Bestellung konnte nicht abgeschlossen werden. Es wurde kein Betrag abgebucht. Bitte versuchen Sie es erneut oder kontaktieren Sie uns direkt.",
      retryOrder: "Zurück zur Kasse",
      supportFooter: "WeVino · Support: jdeweghe@wevino.be",
    },
  }[activeLang];

  useEffect(() => {
    let isMounted = true;
    let timerId: NodeJS.Timeout | null = null;

    const type = searchParams.get("type");
    const mollieOrder = searchParams.get("order");
    const orderId =
      mollieOrder ||
      searchParams.get("order_id") ||
      searchParams.get("orderId") ||
      searchParams.get("orderID") ||
      searchParams.get("id");
    const cancelled =
      searchParams.get("cancelled") ||
      searchParams.get("status") === "cancelled";

    if (cancelled) {
      if (orderId) setPaymentIntentId(orderId);
      setStatus("error");
      return;
    }

    if ((mollieOrder && /^WV-\d{4}-\d+$/i.test(mollieOrder)) || (type === "cod" && orderId)) {
      setPaymentIntentId(mollieOrder || orderId || "");
      setStatus("success");
      clearCart();
      return;
    }

    if (orderId) {
      setPaymentIntentId(orderId);

      let attempts = 0;
      const maxAttempts = 20;

      const checkStatus = () => {
        if (!isMounted) return;

        fetch(
          `/api/checkout/netopia/verify?orderId=${encodeURIComponent(orderId)}`
        )
          .then((res) => res.json())
          .then((data) => {
            if (!isMounted) return;
            const currentStatus = data.status;

            if (
              currentStatus === "processing" ||
              currentStatus === "paid" ||
              currentStatus === "shipped" ||
              currentStatus === "completed"
            ) {
              setStatus("success");
              clearCart();
            } else if (
              currentStatus === "cancelled" ||
              currentStatus === "failed"
            ) {
              setStatus("error");
            } else if (currentStatus === "pending") {
              attempts++;
              if (attempts < maxAttempts) {
                timerId = setTimeout(checkStatus, 2000);
              } else {
                setStatus("error");
              }
            } else {
              setStatus("error");
            }
          })
          .catch(() => {
            if (!isMounted) return;
            attempts++;
            if (attempts < maxAttempts) {
              timerId = setTimeout(checkStatus, 2000);
            } else {
              setStatus("error");
            }
          });
      };

      checkStatus();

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
                    {copy.successLine1}
                  </h1>
                  <h2 className="font-editorial text-4xl font-bold text-[#5E1724] mb-5">
                    {copy.successLine2}
                  </h2>

                  <p className="text-[#3D3134] text-sm md:text-base leading-relaxed mb-5 max-w-sm mx-auto">
                    {copy.successMessage}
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
