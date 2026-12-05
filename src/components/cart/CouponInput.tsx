"use client";

import { useState } from "react";
import { useCartStore } from "@/store/useCartStore";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { validateCoupon } from "@/app/actions/coupons";
import { useTranslations } from "next-intl";
import { Loader2, Check, X, Ticket } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function CouponInput() {
  const t = useTranslations("Checkout");
  const { getTotals, setCoupon, appliedCoupon } = useCartStore();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { subtotal } = getTotals();

  const handleApply = async () => {
    if (!code) return;
    setLoading(true);
    setError(null);

    try {
      const result = await validateCoupon(code, subtotal);
      if (result.isValid && result.coupon) {
        setCoupon(result.coupon);
        setCode("");
      } else {
        setError(result.message || t('invalid_coupon'));
      }
    } catch (err) {
      setError(t('invalid_coupon'));
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setCoupon(null);
    setError(null);
  };

  if (appliedCoupon) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between p-3.5 bg-green-50 border-2 border-green-200 rounded-2xl shadow-xs w-full"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center">
            <Ticket className="w-5 h-5 text-green-700" />
          </div>
          <div>
            <p className="text-sm font-black uppercase tracking-wider text-green-900">
              {appliedCoupon.code}
            </p>
            <p className="text-xs font-bold text-green-700">
              {t('coupon_applied')}
            </p>
          </div>
        </div>
        <button 
          onClick={handleRemove}
          className="p-2 hover:bg-red-100 rounded-xl transition-colors text-zinc-600 hover:text-red-700 cursor-pointer"
          title="Elimină cupon"
          aria-label="Elimină cupon"
        >
          <X className="w-5 h-5 stroke-[2.5]" />
        </button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-2 w-full">
      <div className="flex gap-2 p-1.5 bg-white rounded-2xl border-2 border-zinc-200 transition-all focus-within:border-zinc-800 shadow-xs">
        <Input 
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && handleApply()}
          placeholder={t('discount_placeholder')} 
          className="bg-transparent border-none h-12 text-sm font-black tracking-wider focus-visible:ring-0 placeholder:text-zinc-500 placeholder:font-medium text-zinc-950"
          disabled={loading}
        />
        <Button 
          onClick={handleApply}
          disabled={loading || !code}
          className="h-12 px-6 rounded-xl bg-zinc-950 hover:bg-[#4A5D23] text-white text-xs font-black uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer shadow-xs"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : t('apply')}
        </Button>
      </div>
      
      <AnimatePresence>
        {error && (
          <motion.p 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-xs font-bold text-red-600 px-2 pt-1"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
