"use client";

import {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import {
  Elements,
  ExpressCheckoutElement,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { Lock } from "lucide-react";

let cachedStripePromise: Promise<Stripe | null> | null = null;

function getStripePromise(): Promise<Stripe | null> | null {
  const pk = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim();
  if (!pk) return null;
  if (!cachedStripePromise) {
    cachedStripePromise = loadStripe(pk);
  }
  return cachedStripePromise;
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
  acceptedTerms: boolean;
  onTermsRequired: () => void;
  billingDetails: WeVinoStripeBillingDetails;
  returnUrl: string;
  onBeforeExpressConfirm: () => Promise<boolean>;
  onError?: (message: string) => void;
}

const COPY = {
  fr: {
    loading: "Chargement des moyens de paiement sécurisés...",
    security: "Paiement crypté 256-bit via Stripe · Bancontact, Apple Pay, Google Pay, iDEAL & Cartes",
    genericErr: "Le paiement n'a pas pu être confirmé. Vérifiez vos informations.",
  },
  nl: {
    loading: "Beveiligde betaalmethoden laden...",
    security: "256-bit versleutelde betaling via Stripe · Bancontact, Apple Pay, Google Pay, iDEAL & Kaarten",
    genericErr: "De betaling kon niet worden bevestigd. Controleer uw gegevens.",
  },
  en: {
    loading: "Loading secure payment methods...",
    security: "256-bit encrypted payment via Stripe · Bancontact, Apple Pay, Google Pay, iDEAL & Cards",
    genericErr: "Payment could not be confirmed. Please check your details.",
  },
  de: {
    loading: "Sichere Zahlungsmethoden werden geladen...",
    security: "256-Bit-verschlüsselte Zahlung über Stripe · Bancontact, Apple Pay, Google Pay, iDEAL & Karten",
    genericErr: "Die Zahlung konnte nicht bestätigt werden. Bitte prüfen Sie Ihre Angaben.",
  },
};

const StripeElementsInner = forwardRef<WeVinoStripeBoxHandle, InnerProps>(
  function StripeElementsInner(
    {
      clientSecret,
      locale,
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
    const [inlineError, setInlineError] = useState("");
    const confirmingRef = useRef(false);
    const c = COPY[locale];

    const runConfirm = async (expressEvent?: any): Promise<WeVinoStripeConfirmResult> => {
      if (confirmingRef.current) {
        return { ok: false, error: c.genericErr };
      }
      if (!stripe || !elements) {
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

        const { error, paymentIntent } = await stripe.confirmPayment({
          elements,
          confirmParams: {
            return_url: returnUrl,
            ...(billingDetails.email ? { receipt_email: billingDetails.email.trim() } : {}),
            ...(hasFullAddress
              ? {
                  shipping: {
                    name: billingDetails.name || billingDetails.email || "WeVino Client",
                    ...(billingDetails.phone ? { phone: billingDetails.phone } : {}),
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
          )}&redirect_status=${encodeURIComponent(paymentIntent.status || "succeeded")}`;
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
          if (elements && typeof elements.fetchUpdates === "function") {
            await elements.fetchUpdates();
          }
        },
      }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [stripe, elements, clientSecret, returnUrl, billingDetails]
    );

    return (
      <div className="space-y-3">
        <div className="relative rounded-xl border border-[#5E1724]/15 bg-[#FAF6F0] p-3.5 sm:p-4 min-h-[220px]">
          {(!ready || !stripe || !elements) && (
            <div
              className="absolute inset-0 z-10 rounded-xl bg-[#FAF6F0] p-3.5 sm:p-4 space-y-2.5 animate-pulse"
              aria-label={c.loading}
            >
              <div className="h-10 rounded-lg bg-[#EFE6D8]" />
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

          <div className={ready ? "space-y-3" : "opacity-0 pointer-events-none space-y-3"}>
            <ExpressCheckoutElement
              options={{
                buttonHeight: 46,
                buttonTheme: {
                  applePay: "black",
                  googlePay: "white",
                },
                layout: {
                  maxColumns: 2,
                  maxRows: 1,
                },
              }}
              onClick={(e: any) => {
                if (!acceptedTerms) {
                  onTermsRequired();
                  e?.reject?.();
                  return;
                }
                e?.resolve?.();
              }}
              onConfirm={async (event: any) => {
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

            <PaymentElement
              onReady={() => {
                setReady(true);
                setInlineError("");
                window.setTimeout(() => {
                  window.dispatchEvent(new Event("resize"));
                }, 120);
                window.setTimeout(() => {
                  window.dispatchEvent(new Event("resize"));
                }, 450);
              }}
              onChange={() => {
                window.setTimeout(() => {
                  window.dispatchEvent(new Event("resize"));
                }, 80);
              }}
              options={{
                layout: {
                  type: "accordion",
                  defaultCollapsed: true,
                  radios: true,
                  spacedAccordionItems: true,
                  visibleAccordionItemsCount: 10,
                },
                paymentMethodOrder: ["bancontact", "card", "ideal", "revolut_pay"],
                defaultValues: {
                  billingDetails: {
                    name: billingDetails.name || undefined,
                    email: billingDetails.email || undefined,
                    phone: billingDetails.phone || undefined,
                    address: {
                      line1: billingDetails.address.line1 || undefined,
                      city: billingDetails.address.city || undefined,
                      postal_code: billingDetails.address.postal_code || undefined,
                      country: billingDetails.address.country || "BE",
                    },
                  },
                },
              }}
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

        <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#5B4D50]">
          <Lock className="w-3.5 h-3.5 text-[#5E1724] shrink-0" />
          <span>{c.security}</span>
        </p>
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

  if (initError) {
    return (
      <div
        role="alert"
        className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800"
      >
        {initError}
      </div>
    );
  }

  if (loading || !clientSecret || !stripePromise) {
    return (
      <div className="rounded-xl border border-[#5E1724]/15 bg-[#FAF6F0] p-4 space-y-2.5 animate-pulse">
        <div className="h-10 rounded-lg bg-[#EFE6D8]" />
        <div className="grid grid-cols-2 gap-2.5">
          <div className="h-10 rounded-lg bg-[#EFE6D8]" />
          <div className="h-10 rounded-lg bg-[#EFE6D8]" />
        </div>
        <p className="text-xs font-medium text-[#5B4D50]">{c.loading}</p>
      </div>
    );
  }

  return (
    <Elements
      key={clientSecret}
      stripe={stripePromise}
      options={{
        clientSecret,
        locale,
        appearance: {
          theme: "flat",
          variables: {
            colorPrimary: "#5E1724",
            colorBackground: "#FFFFFF",
            colorText: "#190D10",
            colorDanger: "#B91C1C",
            borderRadius: "10px",
            spacingAccordionItem: "8px",
            fontFamily: "system-ui, -apple-system, sans-serif",
          },
          rules: {
            ".AccordionItem": {
              backgroundColor: "#FFFFFF",
              border: "1px solid #E2D8CA",
              boxShadow: "none",
              padding: "12px 14px",
              marginBottom: "4px",
            },
            ".AccordionItem--selected": {
              border: "1.5px solid #5E1724",
              boxShadow: "none",
            },
            ".Input": {
              border: "1px solid #DFD4C4",
              boxShadow: "none",
            },
          },
        },
      }}
    >
      <StripeElementsInner
        ref={ref}
        clientSecret={clientSecret}
        locale={locale}
        acceptedTerms={acceptedTerms}
        onTermsRequired={onTermsRequired}
        billingDetails={billingDetails}
        returnUrl={returnUrl}
        onBeforeExpressConfirm={onBeforeExpressConfirm}
        onError={onError}
      />
    </Elements>
  );
});
