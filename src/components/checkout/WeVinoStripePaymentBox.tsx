"use client";

import {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  loadStripe,
  type PaymentIntentResult,
  type Stripe,
} from "@stripe/stripe-js";
import {
  Elements,
  ExpressCheckoutElement,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { CreditCard, Lock, ShieldCheck } from "lucide-react";

export type StripeSubMethod = "bancontact" | "card" | "revolut_pay" | "ideal";

const globalForStripe = globalThis as typeof globalThis & {
  __wevinoStripePromise?: Promise<Stripe | null>;
  __wevinoStripePk?: string;
};

function getStripePromise(): Promise<Stripe | null> | null {
  const pk = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim();
  if (!pk) return null;
  if (
    !globalForStripe.__wevinoStripePromise ||
    globalForStripe.__wevinoStripePk !== pk
  ) {
    globalForStripe.__wevinoStripePk = pk;
    globalForStripe.__wevinoStripePromise = loadStripe(pk);
  }
  return globalForStripe.__wevinoStripePromise;
}

export interface WeVinoStripeBillingDetails {
  name: string;
  email: string;
  phone?: string;
  address: {
    line1?: string;
    city?: string;
    postal_code?: string;
    country: string;
  };
}

export interface WeVinoStripeConfirmResult {
  ok: boolean;
  error?: string;
  paymentIntentId?: string;
  status?: string;
}

export interface WeVinoStripeBoxHandle {
  confirmPayment: () => Promise<WeVinoStripeConfirmResult>;
  fetchUpdates: () => Promise<void>;
}

interface WeVinoStripePaymentBoxProps {
  clientSecret: string | null;
  locale: "fr" | "nl" | "en" | "de";
  country: string;
  activeSubMethod: StripeSubMethod;
  onSubMethodChange: (method: StripeSubMethod) => void;
  loading?: boolean;
  initError?: string;
  acceptedTerms: boolean;
  onTermsRequired: () => void;
  billingDetails: WeVinoStripeBillingDetails;
  returnUrl: string;
  onBeforeExpressConfirm: () => Promise<boolean>;
  onError?: (message: string) => void;
}

interface InnerProps {
  clientSecret: string;
  locale: "fr" | "nl" | "en" | "de";
  activeSubMethod: StripeSubMethod;
  acceptedTerms: boolean;
  onTermsRequired: () => void;
  billingDetails: WeVinoStripeBillingDetails;
  returnUrl: string;
  onBeforeExpressConfirm: () => Promise<boolean>;
  onError?: (message: string) => void;
}

const COPY = {
  fr: {
    loading: "Chargement du paiement sécurisé...",
    security:
      "Paiement crypté 256-bit via Stripe · Bancontact, Carte, Revolut Pay, Apple Pay & Google Pay",
    genericErr:
      "Le paiement n'a pas pu être confirmé. Vérifiez vos informations.",
    cardLabel: "Carte",
    cardSub: "Apple / Google Pay",
    bancontactDesc:
      "Paiement instantané par carte Bancontact ou application Payconiq. Après validation de votre commande, vous serez redirigé en toute sécurité pour confirmer le paiement.",
    idealDesc:
      "Paiement bancaire instantané iDEAL. Après validation, vous serez redirigé en toute sécurité pour choisir votre banque.",
  },
  nl: {
    loading: "Beveiligde betaling laden...",
    security:
      "256-bit versleutelde betaling via Stripe · Bancontact, Kaart, Revolut Pay, iDEAL, Apple Pay & Google Pay",
    genericErr:
      "De betaling kon niet worden bevestigd. Controleer uw gegevens.",
    cardLabel: "Kaart",
    cardSub: "Apple / Google Pay",
    bancontactDesc:
      "Directe betaling via Bancontact-kaart of Payconiq-app. Na bevestiging wordt u veilig doorgestuurd om de betaling af te ronden.",
    idealDesc:
      "Directe bankbetaling via iDEAL. Na bevestiging kiest u veilig uw bank.",
  },
  en: {
    loading: "Loading secure payment...",
    security:
      "256-bit encrypted payment via Stripe · Bancontact, Card, Revolut Pay, Apple Pay & Google Pay",
    genericErr: "Payment could not be confirmed. Please check your details.",
    cardLabel: "Card",
    cardSub: "Apple / Google Pay",
    bancontactDesc:
      "Instant payment with Bancontact card or Payconiq app. After confirming your order, you will be redirected securely to authorize payment.",
    idealDesc:
      "Instant iDEAL bank transfer. After confirming, you will be redirected securely to select your bank.",
  },
  de: {
    loading: "Sichere Zahlung wird geladen...",
    security:
      "256-Bit-verschlüsselte Zahlung über Stripe · Bancontact, Karte, Revolut Pay, Apple Pay & Google Pay",
    genericErr:
      "Die Zahlung konnte nicht bestätigt werden. Bitte prüfen Sie Ihre Angaben.",
    cardLabel: "Karte",
    cardSub: "Apple / Google Pay",
    bancontactDesc:
      "Sofortige Zahlung per Bancontact-Karte oder Payconiq-App. Nach Bestätigung werden Sie sicher weitergeleitet.",
    idealDesc:
      "Sofortüberweisung via iDEAL. Nach Bestätigung wählen Sie sicher Ihre Bank aus.",
  },
};

const StripeElementsInner = forwardRef<WeVinoStripeBoxHandle, InnerProps>(
  function StripeElementsInner(
    {
      clientSecret,
      locale,
      activeSubMethod,
      acceptedTerms,
      onTermsRequired,
      billingDetails,
      returnUrl,
      onBeforeExpressConfirm,
      onError,
    },
    ref
  ) {
    const stripe = useStripe();
    const elements = useElements();
    const [ready, setReady] = useState(false);
    const [hasExpress, setHasExpress] = useState(false);
    const [inlineError, setInlineError] = useState("");
    const confirmingRef = useRef(false);
    const c = COPY[locale];

    const isDirectRedirectMethod =
      activeSubMethod === "bancontact" || activeSubMethod === "ideal";

    const runConfirm = async (expressEvent?: {
      paymentFailed?: (details: { reason: "fail"; message?: string }) => void;
    }): Promise<WeVinoStripeConfirmResult> => {
      if (confirmingRef.current) {
        return { ok: false, error: c.genericErr };
      }
      if (!stripe) {
        const msg = c.loading;
        setInlineError(msg);
        expressEvent?.paymentFailed?.({ reason: "fail", message: msg });
        return { ok: false, error: msg };
      }

      confirmingRef.current = true;
      setInlineError("");
      try {
        const hasFullAddress =
          Boolean(billingDetails.address.line1?.trim()) &&
          Boolean(billingDetails.address.postal_code?.trim()) &&
          Boolean(billingDetails.address.city?.trim());

        const sharedBillingDetails = {
          name: billingDetails.name || billingDetails.email || "WeVino Client",
          ...(billingDetails.email ? { email: billingDetails.email.trim() } : {}),
          ...(billingDetails.phone ? { phone: billingDetails.phone } : {}),
          address: {
            country: billingDetails.address.country || "BE",
            ...(hasFullAddress
              ? {
                  line1: billingDetails.address.line1!.trim(),
                  city: billingDetails.address.city!.trim(),
                  postal_code: billingDetails.address.postal_code!.trim(),
                }
              : {}),
          },
        };

        let result: PaymentIntentResult;

        if (!expressEvent && activeSubMethod === "bancontact") {
          result = await stripe.confirmBancontactPayment(clientSecret, {
            payment_method: {
              billing_details: sharedBillingDetails,
            },
            return_url: returnUrl,
          });
        } else if (!expressEvent && activeSubMethod === "ideal") {
          result = await stripe.confirmIdealPayment(clientSecret, {
            payment_method: {
              ideal: {},
              billing_details: sharedBillingDetails,
            },
            return_url: returnUrl,
          });
        } else {
          if (!elements) {
            const msg = c.loading;
            setInlineError(msg);
            expressEvent?.paymentFailed?.({ reason: "fail", message: msg });
            return { ok: false, error: msg };
          }
          result = await stripe.confirmPayment({
            elements,
            confirmParams: {
              return_url: returnUrl,
              ...(billingDetails.email
                ? { receipt_email: billingDetails.email.trim() }
                : {}),
              ...(!expressEvent
                ? {
                    payment_method_data: {
                      billing_details: sharedBillingDetails,
                    },
                  }
                : {}),
              ...(hasFullAddress
                ? {
                    shipping: {
                      name: sharedBillingDetails.name,
                      ...(billingDetails.phone
                        ? { phone: billingDetails.phone }
                        : {}),
                      address: {
                        line1: billingDetails.address.line1!.trim(),
                        city: billingDetails.address.city!.trim(),
                        postal_code: billingDetails.address.postal_code!.trim(),
                        country: billingDetails.address.country || "BE",
                      },
                    },
                  }
                : {}),
            },
            redirect: "if_required",
          });
        }

        const { error, paymentIntent } = result;

        if (error) {
          const errText = error.message || c.genericErr;
          setInlineError(errText);
          onError?.(errText);
          expressEvent?.paymentFailed?.({ reason: "fail", message: errText });
          return { ok: false, error: errText };
        }

        if (paymentIntent?.id) {
          const secret = paymentIntent.client_secret || clientSecret;
          const sep = returnUrl.includes("?") ? "&" : "?";
          window.location.href = `${returnUrl}${sep}payment_intent=${encodeURIComponent(
            paymentIntent.id
          )}&payment_intent_client_secret=${encodeURIComponent(
            secret
          )}&redirect_status=${encodeURIComponent(
            paymentIntent.status || "succeeded"
          )}`;
          return {
            ok: true,
            paymentIntentId: paymentIntent.id,
            status: paymentIntent.status,
          };
        }

        return { ok: true };
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : c.genericErr;
        setInlineError(msg);
        onError?.(msg);
        expressEvent?.paymentFailed?.({ reason: "fail", message: msg });
        return { ok: false, error: msg };
      } finally {
        confirmingRef.current = false;
      }
    };

    useImperativeHandle(
      ref,
      () => ({
        confirmPayment: () => runConfirm(),
        fetchUpdates: async () => {
          if (
            !isDirectRedirectMethod &&
            elements &&
            typeof elements.fetchUpdates === "function"
          ) {
            await elements.fetchUpdates();
          }
        },
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [
        stripe,
        elements,
        clientSecret,
        returnUrl,
        billingDetails,
        activeSubMethod,
      ]
    );

    const paymentElementOptions = useMemo(
      () => ({
        layout: {
          type: "tabs" as const,
          defaultCollapsed: false,
        },
        fields: {
          billingDetails: {
            name: "never" as const,
            email: "never" as const,
            phone: "never" as const,
            address: "never" as const,
          },
        },
      }),
      []
    );

    if (activeSubMethod === "bancontact") {
      return (
        <div className="space-y-3">
          <div className="rounded-xl bg-white border border-[#5E1724]/15 p-4 flex items-start gap-3 text-sm text-[#2D2225] leading-relaxed">
            <ShieldCheck className="w-5 h-5 text-[#5E1724] shrink-0 mt-0.5" />
            <p>{c.bancontactDesc}</p>
          </div>
          {inlineError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-800"
            >
              {inlineError}
            </div>
          )}
        </div>
      );
    }

    if (activeSubMethod === "ideal") {
      return (
        <div className="space-y-3">
          <div className="rounded-xl bg-white border border-[#5E1724]/15 p-4 flex items-start gap-3 text-sm text-[#2D2225] leading-relaxed">
            <ShieldCheck className="w-5 h-5 text-[#5E1724] shrink-0 mt-0.5" />
            <p>{c.idealDesc}</p>
          </div>
          {inlineError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-800"
            >
              {inlineError}
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="relative rounded-xl border border-[#5E1724]/15 bg-white p-3.5 sm:p-4">
          {(!ready || !stripe || !elements) && (
            <div
              className="absolute inset-0 z-10 rounded-xl bg-white p-3.5 sm:p-4 space-y-2.5 animate-pulse"
              aria-label={c.loading}
            >
              <div className="h-10 rounded-lg bg-[#EFE6D8]" />
              <div className="grid grid-cols-2 gap-2.5">
                <div className="h-10 rounded-lg bg-[#EFE6D8]" />
                <div className="h-10 rounded-lg bg-[#EFE6D8]" />
              </div>
              <p className="text-xs font-medium text-[#5B4D50] pt-1">
                {c.loading}
              </p>
            </div>
          )}

          <div
            className={
              ready ? "block" : "opacity-0 pointer-events-none min-h-[135px]"
            }
          >
            {activeSubMethod === "card" && (
              <div className={hasExpress ? "mb-3" : ""}>
                <ExpressCheckoutElement
                  options={{
                    buttonHeight: 44,
                    buttonTheme: {
                      applePay: "black",
                      googlePay: "white",
                    },
                    layout: {
                      maxColumns: 2,
                      maxRows: 1,
                    },
                  }}
                  onReady={(ev) => {
                    const avail = ev?.availablePaymentMethods;
                    setHasExpress(
                      Boolean(
                        avail && (avail.applePay || avail.googlePay || avail.link)
                      )
                    );
                  }}
                  onClick={(e) => {
                    if (!acceptedTerms) {
                      onTermsRequired();
                      return;
                    }
                    e.resolve();
                  }}
                  onConfirm={async (event) => {
                    if (!acceptedTerms) {
                      onTermsRequired();
                      event?.paymentFailed?.({ reason: "fail" });
                      return;
                    }
                    const prepared = await onBeforeExpressConfirm();
                    if (!prepared) {
                      event?.paymentFailed?.({ reason: "fail" });
                      return;
                    }
                    await runConfirm(event);
                  }}
                />
              </div>
            )}

            <PaymentElement
              onReady={() => {
                setReady(true);
                setInlineError("");
                window.setTimeout(() => {
                  window.dispatchEvent(new Event("resize"));
                }, 120);
              }}
              onChange={() => {
                window.setTimeout(() => {
                  window.dispatchEvent(new Event("resize"));
                }, 100);
              }}
              options={paymentElementOptions}
            />
          </div>
        </div>

        {inlineError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-800"
          >
            {inlineError}
          </div>
        )}
      </div>
    );
  }
);

export const WeVinoStripePaymentBox = forwardRef<
  WeVinoStripeBoxHandle,
  WeVinoStripePaymentBoxProps
>(function WeVinoStripePaymentBox(
  {
    clientSecret,
    locale,
    country,
    activeSubMethod,
    onSubMethodChange,
    loading = false,
    initError = "",
    acceptedTerms,
    onTermsRequired,
    billingDetails,
    returnUrl,
    onBeforeExpressConfirm,
    onError,
  },
  ref
) {
  const stripePromise = useMemo(() => getStripePromise(), []);
  const c = COPY[locale];
  const showIdeal = country === "NL";

  const elementsOptions = useMemo(
    () => ({
      clientSecret: clientSecret || "",
      locale,
      appearance: {
        theme: "stripe" as const,
        variables: {
          colorPrimary: "#5E1724",
          colorBackground: "#FFFFFF",
          colorText: "#190D10",
          colorDanger: "#B91C1C",
          borderRadius: "8px",
          fontSizeBase: "14px",
        },
        rules: {
          ".Input": {
            borderColor: "#DFD4C4",
            boxShadow: "none",
          },
        },
      },
    }),
    [clientSecret, locale]
  );

  const tabs: Array<{ id: StripeSubMethod; label: string; sub?: string }> = [
    ...(showIdeal ? [{ id: "ideal" as const, label: "iDEAL" }] : []),
    { id: "bancontact", label: "Bancontact" },
    { id: "card", label: c.cardLabel, sub: c.cardSub },
    { id: "revolut_pay", label: "Revolut Pay" },
  ];

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-[#5E1724]/15 bg-[#FAF6F0] p-3 sm:p-4 space-y-3">
        {/* Crisp native WeVino payment method tabs — zero Stripe dropdown or clipping */}
        <div
          className={`grid gap-2 ${
            tabs.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"
          }`}
          role="tablist"
          aria-label="Online payment method"
        >
          {tabs.map((tab) => {
            const isSelected = activeSubMethod === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSubMethodChange(tab.id)}
                className={`min-h-[54px] px-2.5 py-2 rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  isSelected
                    ? "bg-white border-[#5E1724] ring-1 ring-[#5E1724] text-[#5E1724] shadow-2xs"
                    : "bg-white/80 border-[#5E1724]/15 text-[#2D2225] hover:border-[#5E1724]/40"
                }`}
              >
                {tab.id === "bancontact" && (
                  <svg viewBox="0 0 18 12" className="w-5 h-3.5 shrink-0" aria-hidden="true">
                    <rect x="0.5" y="1" width="10" height="4.5" rx="2.25" fill="#005498" />
                    <rect x="7.5" y="6.5" width="10" height="4.5" rx="2.25" fill="#FFD800" />
                  </svg>
                )}
                {tab.id === "card" && (
                  <CreditCard className="w-4 h-4 shrink-0" />
                )}
                {tab.id === "revolut_pay" && (
                  <span className="w-4 h-4 rounded-[3px] bg-[#191C1F] text-white text-[10px] font-black inline-flex items-center justify-center leading-none">
                    R
                  </span>
                )}
                {tab.id === "ideal" && (
                  <span className="px-1.5 py-0.5 rounded bg-[#CC0066] text-white text-[9px] font-black leading-none">
                    iDEAL
                  </span>
                )}
                <span className="text-xs font-extrabold leading-tight">
                  {tab.label}
                </span>
                {tab.sub && (
                  <span className="text-[9.5px] font-semibold text-[#66585B] leading-none hidden sm:inline">
                    {tab.sub}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {initError ? (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800"
          >
            {initError}
          </div>
        ) : loading || !clientSecret || !stripePromise ? (
          <div className="rounded-xl border border-[#5E1724]/10 bg-white p-4 space-y-2.5 animate-pulse">
            <div className="h-9 rounded-lg bg-[#EFE6D8]" />
            <div className="grid grid-cols-2 gap-2.5">
              <div className="h-9 rounded-lg bg-[#EFE6D8]" />
              <div className="h-9 rounded-lg bg-[#EFE6D8]" />
            </div>
            <p className="text-xs font-medium text-[#5B4D50]">{c.loading}</p>
          </div>
        ) : (
          <Elements
            key={`${clientSecret}-${activeSubMethod}`}
            stripe={stripePromise}
            options={elementsOptions}
          >
            <StripeElementsInner
              ref={ref}
              clientSecret={clientSecret}
              locale={locale}
              activeSubMethod={activeSubMethod}
              acceptedTerms={acceptedTerms}
              onTermsRequired={onTermsRequired}
              billingDetails={billingDetails}
              returnUrl={returnUrl}
              onBeforeExpressConfirm={onBeforeExpressConfirm}
              onError={onError}
            />
          </Elements>
        )}
      </div>

      <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#5B4D50]">
        <Lock className="w-3.5 h-3.5 text-[#5E1724] shrink-0" />
        <span>{c.security}</span>
      </p>
    </div>
  );
});
