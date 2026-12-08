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

type ModalLocale = "fr" | "nl" | "en" | "de";

const COPY: Record<ModalLocale, {
  imageTooLarge: string;
  fillRequired: string;
  genericError: string;
  writeReview: string;
  discountHint: string;
  thankYou: string;
  thankYouBody: string;
  couponLabel: string;
  copied: string;
  copyCode: string;
  close: string;
  rateTitle: string;
  yourName: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  commentLabel: string;
  commentPlaceholder: string;
  photoLabel: string;
  uploadPhoto: string;
  sending: string;
  submit: string;
  ratings: Record<number, string>;
}> = {
  fr: {
    imageTooLarge: "Image trop volumineuse (8 Mo max).",
    fillRequired: "Veuillez renseigner votre nom et votre avis.",
    genericError: "Une erreur est survenue. Veuillez réessayer.",
    writeReview: "Laisser un avis",
    discountHint: "Recevez -5 % de remise immédiate",
    thankYou: "Merci pour votre avis !",
    thankYouBody: "Votre retour aide notre communauté d'amateurs de vin. Voici votre code de remise de 5 % :",
    couponLabel: "Code promotionnel",
    copied: "Copié !",
    copyCode: "Copier le code",
    close: "Fermer",
    rateTitle: "Comment évaluez-vous cette cuvée ?",
    yourName: "Votre nom *",
    namePlaceholder: "Ex : Marc D.",
    emailLabel: "E-mail (pour votre code -5 %)",
    emailPlaceholder: "nom@exemple.be",
    commentLabel: "Votre avis & accord mets-vin *",
    commentPlaceholder: "Partagez vos notes de dégustation et avec quel plat vous l'avez servi...",
    photoLabel: "Ajouter une photo (Optionnel)",
    uploadPhoto: "Télécharger une photo",
    sending: "Envoi...",
    submit: "Publier l'avis & recevoir -5 %",
    ratings: { 1: "Décevant", 2: "Correct", 3: "Bon", 4: "Très bon", 5: "Exceptionnel !" },
  },
  nl: {
    imageTooLarge: "Afbeelding te groot (max. 8 MB).",
    fillRequired: "Vul uw naam en uw beoordeling in.",
    genericError: "Er is iets misgegaan. Probeer het opnieuw.",
    writeReview: "Beoordeling schrijven",
    discountHint: "Ontvang direct 5% korting",
    thankYou: "Bedankt voor uw beoordeling!",
    thankYouBody: "Uw feedback helpt andere wijnliefhebbers. Hier is uw 5%-kortingscode voor uw volgende bestelling:",
    couponLabel: "Kortingscode",
    copied: "Gekopieerd!",
    copyCode: "Code kopiëren",
    close: "Venster sluiten",
    rateTitle: "Hoe beoordeelt u deze wijn?",
    yourName: "Uw naam *",
    namePlaceholder: "Bijv. Jan P.",
    emailLabel: "E-mail (voor 5% korting)",
    emailPlaceholder: "naam@voorbeeld.be",
    commentLabel: "Uw proefnotitie & aanbeveling *",
    commentPlaceholder: "Vertel ons wat u van de wijn vond en bij welk gerecht hij paste...",
    photoLabel: "Foto toevoegen (Optioneel)",
    uploadPhoto: "Foto uploaden",
    sending: "Verzenden...",
    submit: "Beoordeling versturen & 5% korting ontvangen",
    ratings: { 1: "Matig", 2: "Redelijk", 3: "Goed", 4: "Zeer goed", 5: "Uitstekend!" },
  },
  en: {
    imageTooLarge: "Image too large (max 8MB).",
    fillRequired: "Please fill in your name and review.",
    genericError: "Something went wrong. Please try again.",
    writeReview: "Write a Review",
    discountHint: "Get 5% instant discount",
    thankYou: "Thank You for Your Review!",
    thankYouBody: "Your feedback helps our wine community. Here is your 5% discount code for your next order:",
    couponLabel: "Discount Coupon Code",
    copied: "Copied!",
    copyCode: "Copy Code",
    close: "Close window",
    rateTitle: "How would you rate this bottle?",
    yourName: "Your Name *",
    namePlaceholder: "e.g. Thomas D.",
    emailLabel: "Email (for 5% discount)",
    emailPlaceholder: "name@example.be",
    commentLabel: "Your Tasting Note & Recommendation *",
    commentPlaceholder: "Share your tasting notes and what dish this wine paired best with...",
    photoLabel: "Add a Photo (Optional)",
    uploadPhoto: "Upload photo",
    sending: "Sending...",
    submit: "Submit Review & Get 5% Off",
    ratings: { 1: "Poor", 2: "Fair", 3: "Good", 4: "Very Good", 5: "Excellent / Highly Recommend!" },
  },
  de: {
    imageTooLarge: "Bild zu groß (max. 8 MB).",
    fillRequired: "Bitte geben Sie Ihren Namen und Ihre Bewertung ein.",
    genericError: "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.",
    writeReview: "Bewertung schreiben",
    discountHint: "Sofort 5 % Rabatt erhalten",
    thankYou: "Vielen Dank für Ihre Bewertung!",
    thankYouBody: "Ihr Feedback hilft unserer Wein-Community. Hier ist Ihr 5-%-Rabattcode für Ihre nächste Bestellung:",
    couponLabel: "Gutscheincode",
    copied: "Kopiert!",
    copyCode: "Code kopieren",
    close: "Fenster schließen",
    rateTitle: "Wie bewerten Sie diesen Wein?",
    yourName: "Ihr Name *",
    namePlaceholder: "z. B. Lukas M.",
    emailLabel: "E-Mail (für 5 % Rabatt)",
    emailPlaceholder: "name@beispiel.be",
    commentLabel: "Ihre Verkostungsnotiz & Empfehlung *",
    commentPlaceholder: "Erzählen Sie uns, wie Ihnen der Wein geschmeckt hat und wozu Sie ihn serviert haben...",
    photoLabel: "Foto hinzufügen (Optional)",
    uploadPhoto: "Foto hochladen",
    sending: "Wird gesendet...",
    submit: "Bewertung senden & 5 % Rabatt erhalten",
    ratings: { 1: "Schwach", 2: "Ordentlich", 3: "Gut", 4: "Sehr gut", 5: "Ausgezeichnet!" },
  },
};

export function SubmitReviewModal({ isOpen, onClose, productId }: SubmitReviewModalProps) {
  const rawLocale = useLocale();
  const locale: ModalLocale = rawLocale === "nl" || rawLocale === "en" || rawLocale === "de" ? rawLocale : "fr";
  const t = COPY[locale];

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
        setErrorMsg(t.imageTooLarge);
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
      setErrorMsg(t.fillRequired);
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
        locale,
      });

      if (result.success && result.couponCode) {
        setRewardCode(result.couponCode);
      } else {
        setRewardCode("MERCI-WEVINO-5");
      }
    } catch (err: any) {
      console.error("Error submitting review:", err);
      setErrorMsg(t.genericError);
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

  const activeStarCount = hoverRating || rating;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6 bg-black/82"
        onClick={handleResetAndClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          style={{ willChange: "transform, opacity" }}
          onClick={(e) => e.stopPropagation()}
          className="relative max-w-lg w-full bg-[#FAF8F3] rounded-3xl overflow-hidden shadow-2xl border border-[#C9A875]/30 max-h-[92vh] flex flex-col"
        >
          <div className="p-4 sm:p-6 bg-white border-b border-[#4A5D23]/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#4A5D23]/10 text-[#4A5D23] flex items-center justify-center">
                <Gift className="w-4 h-4 text-[#4A5D23]" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-[#3A4D13] leading-tight">
                  {t.writeReview}
                </h3>
                <p className="text-[10px] sm:text-xs text-[#8A714A] font-bold">
                  {t.discountHint}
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
              <div className="py-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle2 size={36} strokeWidth={2.5} />
                </div>
                <h4 className="text-xl font-black text-[#3A4D13]">{t.thankYou}</h4>
                <p className="text-xs sm:text-sm text-[#4A5D23]/80 max-w-sm mx-auto leading-relaxed font-medium">
                  {t.thankYouBody}
                </p>

                <div className="p-4 rounded-2xl bg-white border-2 border-dashed border-[#C9A875] max-w-xs mx-auto shadow-sm space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#8A714A] block">
                    {t.couponLabel}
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
                    <span>{copied ? t.copied : t.copyCode}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="text-xs font-bold text-[#4A5D23] hover:underline pt-2 block mx-auto"
                >
                  {t.close}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="text-center py-2 bg-white rounded-2xl border border-[#4A5D23]/10 shadow-2xs">
                  <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">
                    {t.rateTitle}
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
                    {t.ratings[activeStarCount]}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                      {t.yourName}
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      required
                      className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                      {t.emailLabel}
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t.emailPlaceholder}
                      className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                    {t.commentLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={t.commentPlaceholder}
                    required
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23] resize-none leading-relaxed"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                    {t.photoLabel}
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
                      <span>{t.uploadPhoto}</span>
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

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 sm:h-12 rounded-full bg-[#4A5D23] hover:bg-[#3B4A1C] text-white text-xs sm:text-sm font-black uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer active:scale-98"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>{t.sending}</span>
                    </>
                  ) : (
                    <>
                      <span>{t.submit}</span>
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
