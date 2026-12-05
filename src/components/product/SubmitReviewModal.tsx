"use client";

import { useState, useRef } from "react";
import { Star, Camera, X, CheckCircle2, Loader2, Gift, Copy, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocale } from "next-intl";
import { submitReviewWithReward } from "@/app/actions/submit-review";
import { supabase } from "@/lib/supabase";
import Image from "next/image";

interface SubmitReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
}

export function SubmitReviewModal({ isOpen, onClose, productId, productName }: SubmitReviewModalProps) {
  const locale = useLocale();
  const isRo = locale === "ro";

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rewardCode, setRewardCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        setErrorMsg(isRo ? "Imaginea este prea mare (maxim 8MB)." : "Image too large (max 8MB).");
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setErrorMsg(null);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) {
      setErrorMsg(isRo ? "Te rugăm să completezi numele și părerea ta." : "Please fill in your name and review.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      let imageUrl = "";
      if (imageFile) {
        const fileExt = imageFile.name.split(".").pop();
        const fileName = `${productId}-${Date.now()}.${fileExt}`;
        const filePath = `reviews/${fileName}`;
        const { error: uploadError } = await supabase.storage.from("media").upload(filePath, imageFile);
        if (!uploadError) {
          const { data: { publicUrl } } = supabase.storage.from("media").getPublicUrl(filePath);
          imageUrl = publicUrl;
        }
      }

      const result = await submitReviewWithReward({
        product_id: productId,
        customer_name: name.trim(),
        rating,
        comment: comment.trim(),
        image_url: imageUrl || undefined,
        email: email.trim(),
        locale: isRo ? "ro" : "en"
      });

      if (result.success && result.couponCode) {
        setRewardCode(result.couponCode);
      } else {
        setRewardCode("THX-PREMIUM-5");
      }
    } catch (err: any) {
      console.error("Error submitting review:", err);
      setErrorMsg(isRo ? "A apărut o problemă. Te rugăm să încerci din nou." : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    if (rewardCode) {
      navigator.clipboard.writeText(rewardCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleResetAndClose = () => {
    setName("");
    setEmail("");
    setComment("");
    setRating(5);
    removeImage();
    setRewardCode(null);
    setErrorMsg(null);
    onClose();
  };

  if (!isOpen) return null;

  const ratingLabels: Record<number, { ro: string; en: string }> = {
    1: { ro: "Nesatisfăcător", en: "Poor" },
    2: { ro: "Acceptabil", en: "Fair" },
    3: { ro: "Bun", en: "Good" },
    4: { ro: "Foarte Bun", en: "Very Good" },
    5: { ro: "Excelent / Recomand!", en: "Excellent / Highly Recommend!" }
  };

  const activeStarCount = hoverRating || rating;

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md"
        onClick={handleResetAndClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="relative max-w-lg w-full bg-[#FAF8F3] rounded-3xl overflow-hidden shadow-2xl border border-[#C9A875]/30 max-h-[92vh] flex flex-col"
        >
          {/* Header Bar */}
          <div className="p-4 sm:p-6 bg-white border-b border-[#4A5D23]/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#4A5D23]/10 text-[#4A5D23] flex items-center justify-center">
                <Gift className="w-4 h-4 text-[#4A5D23]" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-[#3A4D13] leading-tight">
                  {isRo ? "Lasă o Recenzie" : "Write a Review"}
                </h3>
                <p className="text-[10px] sm:text-xs text-[#8A714A] font-bold">
                  {isRo ? "Primești 5% reducere pe loc" : "Get 5% instant discount"}
                </p>
              </div>
            </div>
            <button
              onClick={handleResetAndClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-4 sm:p-6 overflow-y-auto">
            {rewardCode ? (
              /* Success / Reward Screen */
              <div className="py-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle2 size={36} strokeWidth={2.5} />
                </div>
                <h4 className="text-xl font-black text-[#3A4D13]">
                  {isRo ? "Mulțumim pentru recenzie!" : "Thank You for Your Review!"}
                </h4>
                <p className="text-xs sm:text-sm text-[#4A5D23]/80 max-w-sm mx-auto leading-relaxed font-medium">
                  {isRo 
                    ? "Părerea ta ne ajută comunitatea de gurmanzi. Iată voucherul tău de 5% reducere pentru următoarea comandă:"
                    : "Your feedback helps our gourmet community. Here is your 5% discount code for your next order:"}
                </p>

                {/* Voucher Box */}
                <div className="p-4 rounded-2xl bg-white border-2 border-dashed border-[#C9A875] max-w-xs mx-auto shadow-sm space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#8A714A] block">
                    {isRo ? "Cod Cupon Reducere" : "Discount Coupon Code"}
                  </span>
                  <div className="text-xl font-black tracking-wider text-[#3A4D13] font-mono selection:bg-[#4A5D23] selection:text-white">
                    {rewardCode}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="w-full h-9 rounded-xl bg-[#4A5D23] hover:bg-[#3B4A1C] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copied ? (isRo ? "Copiat!" : "Copied!") : (isRo ? "Copiază Codul" : "Copy Code")}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="text-xs font-bold text-[#4A5D23] hover:underline pt-2 block mx-auto"
                >
                  {isRo ? "Închide fereastra" : "Close window"}
                </button>
              </div>
            ) : (
              /* Submission Form */
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Rating selection */}
                <div className="text-center py-2 bg-white rounded-2xl border border-[#4A5D23]/10 shadow-2xs">
                  <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">
                    {isRo ? "Cum evaluezi acest produs?" : "How would you rate this product?"}
                  </label>
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                        className="p-1 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star 
                          size={28} 
                          className={star <= activeStarCount ? "fill-[#C9A875] text-[#C9A875]" : "text-slate-300"} 
                        />
                      </button>
                    ))}
                  </div>
                  <span className="text-xs font-bold text-[#3A4D13]">
                    {ratingLabels[activeStarCount]?.[isRo ? "ro" : "en"]}
                  </span>
                </div>

                {/* Name & Email inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                      {isRo ? "Numele Tău *" : "Your Name *"}
                    </label>
                    <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex: Marius D."
                      required
                      className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                      {isRo ? "Email (pentru cuponul 5%)" : "Email (for 5% discount)"}
                    </label>
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="adresa@exemplu.ro"
                      className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23]"
                    />
                  </div>
                </div>

                {/* Comment */}
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                    {isRo ? "Părerea Ta & Recomandare Culinară *" : "Your Feedback & Recommendation *"}
                  </label>
                  <textarea 
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={isRo ? "Spune-ne cum ai folosit uleiul și cu ce preparate s-a potrivit cel mai bine..." : "Tell us how you used the oil and what dish it paired with..."}
                    required
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23] resize-none leading-relaxed"
                  />
                </div>

                {/* Photo upload (Optional) */}
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                    {isRo ? "Adaugă o Poză cu Preparatul (Opțional)" : "Add a Photo of Your Dish (Optional)"}
                  </label>

                  {imagePreview ? (
                    <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-[#4A5D23] shadow-xs group">
                      <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-12 border-2 border-dashed border-slate-300 hover:border-[#4A5D23] rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-slate-600 hover:text-[#4A5D23] transition-colors bg-white/70"
                    >
                      <Camera size={16} />
                      <span>{isRo ? "Încarcă o poză cu farfuria ta" : "Upload photo of your dish"}</span>
                    </button>
                  )}
                  <input 
                    ref={fileInputRef}
                    type="file" 
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
                    {errorMsg}
                  </p>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 sm:h-12 rounded-full bg-[#4A5D23] hover:bg-[#3B4A1C] text-white text-xs sm:text-sm font-black uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer active:scale-98"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>{isRo ? "Se trimite..." : "Sending..."}</span>
                    </>
                  ) : (
                    <>
                      <span>{isRo ? "Trimite Recenzia & Primește 5% Reducere" : "Submit Review & Get 5% Off"}</span>
                      <Star size={14} className="fill-current text-amber-300" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
