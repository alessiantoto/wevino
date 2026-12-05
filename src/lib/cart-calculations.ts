import { getShippingCost } from "@/lib/shipping-config";
import { getProductPrice } from "@/utils/pricing";

export interface CartItem {
  id: string;
  quantity: number;
  weight?: number;
  price: any; // Supabase price (number or JSONB)
}

export interface CalculationResult {
  currency: string;
  subtotal: number;       // All values in subunits (cents/bani)
  bundleDiscount: number;
  couponDiscount: number;
  cardDiscount: number;
  shippingCost: number;
  total: number;
  totalWeight: number;
  itemCount: number;
  optionsCost?: number;
}

/**
 * 🧮 ELITE CART CALCULATIONS
 * Centralized logic for calculating order totals with zero-tolerance for floating point errors.
 */
export function calculateOrderTotal(
  items: CartItem[],
  currency: string,
  country?: string,
  shippingType?: 'hd' | 'pudo',
  coupon?: { type: 'percentage' | 'fixed_amount' | 'free_shipping'; value: number; is_stackable?: boolean } | null,
  serviceId?: string,
  options?: { priority_processing?: boolean; gift_packaging?: boolean; payment_method?: string },
  shippingConfig?: { free_shipping_ro_ron?: number; free_shipping_intl_eur?: number }
): CalculationResult {
  const targetCurrency = typeof currency === 'string' ? currency.toUpperCase() : 'RON';
  
  const ZERO_DECIMAL_CURRENCIES = ['HUF', 'JPY', 'KRW', 'BIF', 'CLP', 'PYG', 'VND', 'XAF', 'XOF', 'XPF'];
  const isZeroDecimal = ZERO_DECIMAL_CURRENCIES.includes(targetCurrency);
  const multiplier = isZeroDecimal ? 1 : 100;

  let subtotalSubunits = 0;
  let totalWeight = 0;
  let totalItemsCount = 0;

  // 1. Calculate base subtotal & weights
  items.forEach(item => {
    const itemPrice = getProductPrice(item.price, targetCurrency);
    const itemSubunits = Math.round(itemPrice * multiplier);
    subtotalSubunits += itemSubunits * item.quantity;
    totalWeight += (item.weight || 0.5) * item.quantity;
    totalItemsCount += item.quantity;
  });

  // 2. Bundle discount is DISABLED — never applied automatically
  const bundleDiscountSubunits = 0;

  // 3. Calculate Coupon Discounts
  let couponDiscountSubunits = 0;
  if (coupon) {
    if (coupon.type === 'percentage') {
      const remainingSubtotal = subtotalSubunits - bundleDiscountSubunits;
      couponDiscountSubunits = Math.round(remainingSubtotal * (coupon.value / 100));
    } else if (coupon.type === 'fixed_amount') {
      const localizedValue = getProductPrice(coupon.value, targetCurrency);
      couponDiscountSubunits = Math.round(localizedValue * multiplier);
    }
  }

  // 5. Calculate Shipping (EXCLUDED from discount)
  let shippingSubunits = 0;
  if (country && shippingType) {
    const shippingPrice = getShippingCost(country, shippingType, totalWeight, targetCurrency, serviceId);
    shippingSubunits = Math.round(shippingPrice * multiplier);
    
    // Free Shipping Thresholds (dynamic from admin, fallback 200 RON RO, 200 EUR INTL)
    const isRo = country.toUpperCase() === 'RO';
    const effectiveSubtotalMajor = (
      subtotalSubunits - bundleDiscountSubunits - couponDiscountSubunits
    ) / multiplier;
    
    let isFreeShipping = false;
    if (isRo) {
      const roThreshold = getProductPrice(shippingConfig?.free_shipping_ro_ron ?? 200, targetCurrency);
      if (effectiveSubtotalMajor >= roThreshold) isFreeShipping = true;
    } else {
      const intlThresholdRon = (shippingConfig?.free_shipping_intl_eur ?? 200) * 5.4;
      const intlThreshold = getProductPrice(intlThresholdRon, targetCurrency);
      if (effectiveSubtotalMajor >= intlThreshold) isFreeShipping = true;
    }

    if (coupon?.type === 'free_shipping' || isFreeShipping) {
      shippingSubunits = 0;
    }
  }

  // 5.1 Calculate Options
  let optionsSubunits = 0;
  if (options?.priority_processing) {
    optionsSubunits += Math.round(getProductPrice({ RON: 6.90 }, targetCurrency) * multiplier);
  }
  if (options?.gift_packaging) {
    optionsSubunits += Math.round(getProductPrice({ RON: 14.90 }, targetCurrency) * multiplier);
  }

  // 5.2 Card discount (5 RON base converted dynamically to target currency)
  let cardDiscountSubunits = 0;
  if (options?.payment_method === 'online') {
    const cardDiscountMajor = getProductPrice({ RON: 5 }, targetCurrency);
    cardDiscountSubunits = Math.round(cardDiscountMajor * multiplier);
  }

  // 6. Final Total
  const discountTotal = bundleDiscountSubunits + couponDiscountSubunits;
  const minAmount = isZeroDecimal ? 100 : 200; // Safe minimum for Stripe
  const totalSubunits = Math.max(minAmount, subtotalSubunits - discountTotal - cardDiscountSubunits + shippingSubunits + optionsSubunits);

  return {
    currency: targetCurrency,
    subtotal: subtotalSubunits,
    bundleDiscount: bundleDiscountSubunits,
    couponDiscount: couponDiscountSubunits,
    cardDiscount: cardDiscountSubunits,
    shippingCost: shippingSubunits,
    optionsCost: optionsSubunits,
    total: totalSubunits,
    totalWeight,
    itemCount: totalItemsCount
  };
}
