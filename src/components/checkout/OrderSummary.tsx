"use client";

import { useCartStore } from "@/store/useCartStore";
import { useRegionStore } from "@/store/useRegionStore";
import { useCheckoutStore } from "@/store/useCheckoutStore";
import { formatPrice } from "@/utils/currency";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import { ShieldCheck, Zap, ChevronDown, Ticket, Loader2, Plus, Minus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { getLocalized } from "@/lib/utils";
import { getShippingCost } from "@/lib/shipping-config";
import { getProductPrice } from "@/utils/pricing";

import { CouponInput } from "@/components/cart/CouponInput";

interface OrderSummaryProps {
  paymentMethod: 'online' | 'cod' | 'netopia';
  currentStep?: number;
}

export function OrderSummary({ paymentMethod, currentStep: propStep }: OrderSummaryProps) {
  const { items, getTotals, appliedCoupon } = useCartStore();
  const { currency } = useRegionStore();
  const { priorityProcessing, giftWrap, customRates } = useCheckoutStore();
  const locale = useLocale();
  const t = useTranslations("Checkout");

  // Detect if any cart item is a preorder product
  const hasPreorderItem = items.some((item) =>
    Boolean(
      (item as any).metadata?.is_preorder ||
      (item as any).badge?.toLowerCase().includes('precomand')
    )
  );


  const displayCurrency = 'RON';

  // Calculate total weight for shipping estimation (0.2kg fallback for accessories)
  const totalWeight = items.reduce((acc, item) => acc + (item.weight || 0.2) * item.quantity, 0);

  const [shippingParams, setShippingParams] = useState<{country: string, type: 'hd' | 'pudo'} | null>(null);
  const [shippingCost, setShippingCost] = useState(0);
  const [currentStep, setCurrentStep] = useState(propStep || 1);

  useEffect(() => {
    if (propStep) setCurrentStep(propStep);
  }, [propStep]);

  useEffect(() => {
    const handler = (e: any) => {
      const { country, shippingType, step } = e.detail;
      if (step) setCurrentStep(step);
      if (country && shippingType) {
        setShippingParams({ country, type: shippingType });
        setShippingCost(getShippingCost(country, shippingType, totalWeight, displayCurrency, undefined, customRates));
      }
    };

    window.addEventListener('checkout-shipping-change', handler);
    return () => window.removeEventListener('checkout-shipping-change', handler);
  }, [displayCurrency, totalWeight, customRates]);

  // Reactive Recalculation: Ensure shipping cost is always in the current display currency
  useEffect(() => {
    if (shippingParams) {
      setShippingCost(getShippingCost(shippingParams.country, shippingParams.type, totalWeight, displayCurrency, undefined, customRates));
    }
  }, [displayCurrency, shippingParams, totalWeight, customRates]);

  const isShippingPending = currentStep === 1;
  const rawShippingCost = isShippingPending ? 0 : shippingCost;
  
  // 🚀 PRE-CALCULATE SUBTOTAL TO DETERMINE IF WE EXCEED FREE SHIPPING THRESHOLD
  const rawSubtotal = items.reduce((acc, item) => acc + getProductPrice(item.price, displayCurrency) * item.quantity, 0);
  
  let tempCouponDiscount = 0;
  if (appliedCoupon?.type === 'percentage') {
    tempCouponDiscount = rawSubtotal * (appliedCoupon.value / 100);
    if (appliedCoupon.max_discount && tempCouponDiscount > appliedCoupon.max_discount) {
      tempCouponDiscount = appliedCoupon.max_discount;
    }
  } else if (appliedCoupon?.type === 'fixed_amount') {
    tempCouponDiscount = displayCurrency === 'RON' ? appliedCoupon.value : getProductPrice(appliedCoupon.value, displayCurrency);
  }

  const effectiveSubtotal = rawSubtotal - tempCouponDiscount;
  
  let thresholdFreeShipping = false;
  if (shippingParams?.country) {
    const isRo = shippingParams.country.toUpperCase() === 'RO';
    if (isRo) {
      const threshold = getProductPrice({ RON: 200 }, displayCurrency);
      if (effectiveSubtotal >= threshold) thresholdFreeShipping = true;
    } else {
      const intlThreshold = getProductPrice({ RON: 200 * 5.4 }, displayCurrency);
      if (effectiveSubtotal >= intlThreshold) thresholdFreeShipping = true;
    }
  }

  const isFreeShipping = appliedCoupon?.type === 'free_shipping' || thresholdFreeShipping;
  const finalShippingCost = isFreeShipping ? 0 : rawShippingCost;
  
  // 🚀 RE-CALCULATE EVERYTHING WITH NEW SHIPPING CONTEXT
  // We call getTotals with the final shipping cost so percentage coupons affect the correct total
  const totals = getTotals(displayCurrency, finalShippingCost);
  const { subtotal, discount, couponDiscount, shippingDiscount } = totals;
  
  // Calculate extras
  // We assume the prices for extras are in RON. If displayCurrency is EUR, we'd need conversion, but for now we'll stick to 6.90 and 14.90 as base (or convert if needed via getProductPrice). 
  // Let's use getProductPrice to convert 6.90 and 14.90.
  const priorityCost = priorityProcessing ? getProductPrice({ RON: 6.90 }, displayCurrency) : 0;
  const giftWrapCost = giftWrap ? getProductPrice({ RON: 14.90 }, displayCurrency) : 0;
  const cardDiscountValue = paymentMethod === 'netopia' ? getProductPrice({ RON: 5.00 }, displayCurrency) : 0;
  const extrasTotal = priorityCost + giftWrapCost - cardDiscountValue;

  // If it's a percentage coupon, the store already applied it to the shipping inside 'total'
  const finalDisplayTotal = Math.max(0, totals.total + extrasTotal);

  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) setIsExpanded(true);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className="bg-white border-2 border-zinc-200 rounded-[2.5rem] overflow-hidden shadow-lg transition-all duration-500">
      {/* Mobile Toggle & Header */}
      <button
        onClick={() => isMobile && setIsExpanded(!isExpanded)}
        className={`w-full px-8 py-6 flex items-center justify-between transition-colors ${isMobile ? 'hover:bg-zinc-50 cursor-pointer' : 'cursor-default'}`}
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <Ticket className="w-6 h-6 text-zinc-900" />
            <span className="absolute -top-2 -right-2 w-5 h-5 bg-[#4A5D23] text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-sm">
              {items.length}
            </span>
          </div>
          <span className="text-base font-black uppercase tracking-tight text-zinc-950 flex items-center gap-2">
            {t('order_summary')}
            {isMobile && (
              <motion.div
                animate={{ rotate: isExpanded ? 180 : 0 }}
                transition={{ duration: 0.3 }}
                className="ml-1.5 flex items-center text-[#4A5D23]"
              >
                <ChevronDown className="w-5 h-5 stroke-[3]" />
              </motion.div>
            )}
          </span>
        </div>
        <span className="text-2xl font-black text-zinc-950">
          {formatPrice(finalDisplayTotal, displayCurrency)}
        </span>
      </button>

      {/* ALWAYS VISIBLE DISCOUNT CODE INPUT */}
      <div className="px-4 sm:px-8 pb-6 pt-0">
        <CouponInput />
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ scaleY: 0.95, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            exit={{ scaleY: 0.95, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            style={{ willChange: "transform, opacity", originY: 0 }}
            className="overflow-hidden"
          >
            <div className="px-8 pb-8 pt-2">
              {/* Product List */}
              <div className="space-y-3 mb-6 max-h-[420px] overflow-y-auto pr-1 scrollbar-hide border-t-2 border-zinc-200 pt-6">
                <AnimatePresence initial={false}>
                  {items.map((item) => {
                    const variantKey = item.selectedVariant
                      ? (typeof (item.selectedVariant.name as any) === 'object'
                          ? (item.selectedVariant.name as any).ro
                          : item.selectedVariant.name)
                      : 'default';
                    const itemKey = `${item.id}-${variantKey}`;
                    const unitPrice = getProductPrice(item.price, displayCurrency);
                    const totalItemPrice = unitPrice * item.quantity;

                    return (
                      <motion.div
                        key={itemKey}
                        layout
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="flex gap-4 bg-zinc-50 rounded-2xl p-3.5 border border-zinc-200 shadow-sm"
                      >
                        {/* Image */}
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-zinc-300 shrink-0 bg-white shadow-xs">
                          <Image
                            src={(item.selectedVariant && item.images && item.images[item.selectedVariant.imageIndex]) || item.image}
                            alt={getLocalized(item.name, locale)}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>

                        {/* Info + Controls */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs md:text-sm font-bold text-zinc-950 leading-snug line-clamp-2">
                                {getLocalized(item.name, locale)}
                              </p>
                              {item.selectedVariant && (
                                <p className="text-[11px] font-bold text-[#4A5D23] uppercase tracking-wider mt-0.5">
                                  {getLocalized(item.selectedVariant.name, locale)}
                                </p>
                              )}
                            </div>
                            {/* Delete button */}
                            <button
                              type="button"
                              onClick={() => {
                                const variantName = item.selectedVariant?.name;
                                useCartStore.getState().removeItem(
                                  item.id,
                                  typeof variantName === 'object' ? (variantName as any).ro : variantName
                                );
                              }}
                              className="w-7 h-7 rounded-full bg-zinc-200 hover:bg-red-600 hover:text-white text-zinc-700 flex items-center justify-center transition-colors shrink-0 shadow-xs cursor-pointer"
                              title="Șterge produs din coș"
                              aria-label="Șterge produs"
                            >
                              <X className="w-4 h-4 stroke-[2.5]" />
                            </button>
                          </div>

                          {/* Quantity controls + price */}
                          <div className="flex items-center justify-between pt-1">
                            <div className="flex items-center gap-1.5 bg-white p-0.5 rounded-xl border border-zinc-200 shadow-xs">
                              <button
                                type="button"
                                onClick={() => {
                                  const variantName = item.selectedVariant?.name;
                                  const vName = typeof variantName === 'object' ? (variantName as any).ro : variantName;
                                  if (item.quantity <= 1) {
                                    useCartStore.getState().removeItem(item.id, vName);
                                  } else {
                                    useCartStore.getState().updateQuantity(item.id, item.quantity - 1, vName);
                                  }
                                }}
                                className="w-8 h-8 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 flex items-center justify-center transition-all cursor-pointer font-black"
                                title="Scade cantitatea"
                                aria-label="Scade cantitatea"
                              >
                                <Minus className="w-3.5 h-3.5 stroke-[3]" />
                              </button>
                              <span className="w-8 text-center text-sm font-black text-zinc-950">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const variantName = item.selectedVariant?.name;
                                  const vName = typeof variantName === 'object' ? (variantName as any).ro : variantName;
                                  useCartStore.getState().updateQuantity(item.id, item.quantity + 1, vName);
                                }}
                                className="w-8 h-8 rounded-lg bg-zinc-100 hover:bg-[#4A5D23] hover:text-white text-zinc-800 flex items-center justify-center transition-all cursor-pointer font-black"
                                title="Crește cantitatea"
                                aria-label="Crește cantitatea"
                              >
                                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                              </button>
                            </div>
                            <span className="text-base font-black text-zinc-950">
                              {formatPrice(totalItemPrice, displayCurrency)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {/* Totals */}
              <div className="space-y-3 pt-6 border-t-2 border-zinc-200 mt-6">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-zinc-700 text-xs md:text-sm">{t('subtotal')}</span>
                  <span className="font-black text-zinc-950 text-sm md:text-base">{formatPrice(subtotal, displayCurrency)}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between items-center text-sm text-[#C9A875]">
                    <span className="font-bold text-xs md:text-sm">{t('discount')}</span>
                    <span className="font-black text-sm md:text-base">-{formatPrice(discount, displayCurrency)}</span>
                  </div>
                )}

                {couponDiscount > 0 && (
                  <div className="flex justify-between items-center text-sm text-green-700 font-bold">
                    <span className="text-xs md:text-sm">
                      Cupon {appliedCoupon?.code} ({appliedCoupon?.type === 'percentage' ? `-${appliedCoupon.value}%` : ''})
                    </span>
                    <span className="font-black text-sm md:text-base">-{formatPrice(couponDiscount, displayCurrency)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-zinc-700 text-xs md:text-sm">{t('shipping_cost')}</span>
                  {isShippingPending ? (
                    <div className="flex items-center gap-1.5 text-zinc-600">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span className="text-xs font-bold italic">Calculare...</span>
                    </div>
                  ) : (shippingCost === 0 || shippingDiscount) ? (
                    <div className="flex flex-col items-end">
                      {isFreeShipping && (
                        <span className="text-xs font-bold text-zinc-500 line-through">
                          {formatPrice(rawShippingCost, displayCurrency)}
                        </span>
                      )}
                      <span className="font-black text-green-600 uppercase text-sm md:text-base">{t('free')}</span>
                    </div>
                  ) : (
                    <span className="font-black text-zinc-950 text-sm md:text-base">{formatPrice(shippingCost, displayCurrency)}</span>
                  )}
                </div>

                {priorityProcessing && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-bold text-zinc-700 text-xs md:text-sm">Procesare prioritară</span>
                    <span className="font-black text-zinc-950 text-sm md:text-base">{formatPrice(priorityCost, displayCurrency)}</span>
                  </div>
                )}

                {giftWrap && (
                  <div className="flex justify-between items-center py-2.5 px-4 rounded-2xl bg-zinc-50 border border-zinc-200">
                    <div className="flex flex-col">
                      <span className="font-bold text-zinc-900 text-xs md:text-sm">Împachetare Cadou</span>
                      <span className="text-xs font-semibold text-zinc-600">Ambalaj premium</span>
                    </div>
                    <span className="font-black text-[#4A5D23] text-sm md:text-base">
                      {formatPrice(giftWrapCost, displayCurrency)}
                    </span>
                  </div>
                )}

                {paymentMethod === 'netopia' && (
                  <div className="flex justify-between items-center py-2.5 px-4 rounded-2xl bg-[#4A5D23]/10 border border-[#4A5D23]/30">
                    <div className="flex flex-col">
                      <span className="font-bold text-[#4A5D23] text-xs md:text-sm">Reducere Plata Card</span>
                      <span className="text-xs font-semibold text-[#4A5D23]">Ofertă specială aplicată</span>
                    </div>
                    <span className="font-black text-[#4A5D23] text-sm md:text-base">
                      -{formatPrice(cardDiscountValue, displayCurrency)}
                    </span>
                  </div>
                )}

                <div className="pt-6 mt-4 border-t-2 border-zinc-300 flex justify-between items-center">
                  <span className="font-black uppercase tracking-tight text-xl md:text-2xl text-zinc-950">Total</span>
                  <div className="text-right">
                    <span className="text-3xl md:text-4xl font-black text-zinc-950 leading-none">{formatPrice(finalDisplayTotal, displayCurrency)}</span>
                  </div>
                </div>
              </div>

              {/* Preorder Delivery Notice */}
              {hasPreorderItem && (
                <div className="mt-6 p-4 bg-amber-50 border-2 border-amber-300 rounded-2xl flex items-start gap-3 shadow-xs">
                  <svg className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <div>
                    <p className="text-xs font-black uppercase tracking-wider text-amber-950 mb-1">Precomandă — Livrare 7-14 Zile</p>
                    <p className="text-xs font-medium text-amber-900 leading-relaxed">Comanda conține produse pe precomandă. Plata se face exclusiv cu cardul bancar.</p>
                  </div>
                </div>
              )}

              {/* Manual Trust Badges (Compact) */}
              <div className="mt-8 flex gap-3">
                <div className="flex-1 bg-zinc-100 flex items-center justify-center p-3 rounded-2xl border border-zinc-200 gap-2 shadow-xs">
                  <Zap className="w-4 h-4 text-[#C9A875]" />
                  <span className="text-xs font-bold text-zinc-800">Livrare Rapidă</span>
                </div>
                <div className="flex-1 bg-zinc-100 flex items-center justify-center p-3 rounded-2xl border border-zinc-200 gap-2 shadow-xs">
                  <ShieldCheck className="w-4 h-4 text-[#4A5D23]" />
                  <span className="text-xs font-bold text-zinc-800">Plată 100% Sigură</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

