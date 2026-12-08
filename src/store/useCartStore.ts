import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/api";
import { Coupon } from "@/types/coupon";
import { getProductPrice } from "@/utils/pricing";

export interface CartItem extends Product {
  quantity: number;
  selectedVariant?: {
    name: string;
    imageIndex: number;
  };
}

interface CartState {
  items: CartItem[];
  appliedCoupon: Coupon | null;
  setCartItems: (items: CartItem[]) => void;
  addItem: (product: Product, variant?: { name: string; imageIndex: number }) => void;
  removeItem: (productId: string, variantName?: string) => void;
  updateQuantity: (productId: string, quantity: number, variantName?: string) => void;
  clearCart: () => void;
  setCoupon: (coupon: Coupon | null) => void;
  isCartOpen: boolean;
  setCartOpen: (isOpen: boolean) => void;
  getTotals: (currency?: string, shippingCost?: number) => { 
    subtotal: number; 
    discount: number; 
    couponDiscount: number; 
    shippingDiscount: boolean; 
    total: number; 
    hasBundle: boolean; 
  };
}
type VariantName = string | Record<string, string> | undefined | null;

const areVariantNamesEqual = (name1: VariantName, name2: VariantName) => {
  if (name1 === name2) return true;
  if (!name1 || !name2) return false;
  const getRo = (n: NonNullable<VariantName>) => (typeof n === "object" ? n.ro : n);
  const getEn = (n: NonNullable<VariantName>) => (typeof n === "object" ? n.en : n);
  return getRo(name1) === getRo(name2) || getEn(name1) === getEn(name2);
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      appliedCoupon: null,
      isCartOpen: false,
      setCartOpen: (isOpen) => set({ isCartOpen: isOpen }),
      setCartItems: (items) => set({ items }),
      addItem: (product, variant) => {
        set((state) => {
          const stockLimit =
            typeof product.stock_quantity === "number" ? product.stock_quantity : 0;
          if (stockLimit <= 0) {
            return state;
          }

          const existing = state.items.find(
            (item) =>
              item.id === product.id &&
              areVariantNamesEqual(item.selectedVariant?.name, variant?.name)
          );
          if (existing) {
            const effectiveLimit =
              stockLimit > 0
                ? stockLimit
                : typeof existing.stock_quantity === "number" && existing.stock_quantity > 0
                ? existing.stock_quantity
                : Infinity;
            if (existing.quantity >= effectiveLimit) {
              return state;
            }
            return {
              items: state.items.map((item) =>
                item.id === product.id &&
                areVariantNamesEqual(item.selectedVariant?.name, variant?.name)
                  ? {
                      ...item,
                      stock_quantity: stockLimit,
                      quantity: Math.min(effectiveLimit, item.quantity + 1),
                    }
                  : item
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { ...product, quantity: 1, selectedVariant: variant },
            ],
          };
        });
      },
      removeItem: (productId, variantName) => {
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.id === productId && areVariantNamesEqual(item.selectedVariant?.name, variantName))
          ),
        }));
      },
      updateQuantity: (productId, quantity, variantName) => {
        set((state) => ({
          items: state.items.map((item) => {
            if (
              !(
                item.id === productId &&
                areVariantNamesEqual(item.selectedVariant?.name, variantName)
              )
            ) {
              return item;
            }
            const nextQty = Math.max(1, quantity);
            const cappedQty =
              typeof item.stock_quantity === "number"
                ? item.stock_quantity <= 0
                  ? Math.min(1, item.quantity)
                  : Math.min(item.stock_quantity, nextQty)
                : nextQty;
            return { ...item, quantity: cappedQty };
          }),
        }));
      },
      applyCoupon: (coupon: Coupon | null) => set({ appliedCoupon: coupon }),
      setCoupon: (coupon: Coupon | null) => set({ appliedCoupon: coupon }),
      clearCart: () => set({ items: [], appliedCoupon: null }),
      getTotals: (currency: string = 'EUR', shippingCost: number = 0) => {
        const state = get();
        const subtotal = state.items.reduce(
          (acc, item) => acc + getProductPrice(item.price, currency) * item.quantity,
          0
        );

        let shippingDiscount = false;
        const coupon = state.appliedCoupon;
        
        const subtotalSubunits = Math.round(subtotal * 100);
        let couponDiscountSubunits = 0;

        if (coupon) {
          if (coupon.type === 'percentage') {
            couponDiscountSubunits = Math.round(subtotalSubunits * (coupon.value / 100));
            if (coupon.max_discount && couponDiscountSubunits > Math.round(coupon.max_discount * 100)) {
              couponDiscountSubunits = Math.round(coupon.max_discount * 100);
            }
          } else if (coupon.type === 'fixed_amount') {
            const fixedAmount = (currency === 'EUR') ? coupon.value : getProductPrice(coupon.value, currency);
            couponDiscountSubunits = Math.round(fixedAmount * 100);
          } else if (coupon.type === 'free_shipping') {
            shippingDiscount = true;
          }
        }
        
        const shippingCostSubunits = Math.round(shippingCost * 100);
        const totalSubunits = Math.max(0, subtotalSubunits - couponDiscountSubunits + shippingCostSubunits);

        return {
          subtotal: subtotalSubunits / 100,
          discount: 0,
          couponDiscount: couponDiscountSubunits / 100,
          shippingDiscount,
          total: totalSubunits / 100,
          hasBundle: false
        };
      },
    }),
    {
      name: "wevino-cart",
      partialize: (state) => ({ items: state.items, appliedCoupon: state.appliedCoupon }),
    }
  )
);

