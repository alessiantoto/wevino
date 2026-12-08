'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { Star, Camera, Send, X, CheckCircle2, Loader2, Search, Filter, ThumbsUp, Share2, ArrowRight, MessageSquareQuote, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Review, getReviewsByProductId } from '@/lib/api';
import { submitReviewWithReward } from '@/app/actions/submit-review';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { useRegionStore } from '@/store/useRegionStore';
import { formatPrice } from '@/utils/currency';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations, useLocale } from 'next-intl';
import Image from 'next/image';

interface ReviewSectionProps {
  productId: string;
  productData?: {
    name: string;
    image: string;
    price: number;
    slug: string;
  };
}

export function ReviewSection({ productId, productData }: ReviewSectionProps) {
  const t = useTranslations("Review");
  const locale = useLocale();
  const reviewsLocale = (locale === 'nl' || locale === 'en' || locale === 'de' ? locale : 'fr') as 'fr' | 'nl' | 'en' | 'de';
  const rc = ({
    fr: {
      eyebrow: 'Avis Vérifiés · Retours Clients',
      verifiedResults: 'AVIS VÉRIFIÉS',
      addReview: 'Laisser un avis',
      firstToReview: 'Soyez le premier à donner votre avis',
      step1Badge: 'Laissez un avis et recevez -5 % de remise',
      step1Title: 'Comment évaluez-vous cette cuvée ?',
      step1Sub: 'Choisissez une note pour continuer.',
      step2Title: 'Qu\'avez-vous le plus apprécié ?',
      step2Placeholder: 'Décrivez vos notes de dégustation (arômes, équilibre, service)...',
      photoAttached: 'Photo ajoutée',
      addPhoto: 'Ajouter une photo (Optionnel)',
      back: 'Retour',
      next: 'Continuer',
      step3Title: 'Presque terminé !',
      step3Sub: 'Vos coordonnées pour recevoir votre remise :',
      namePlaceholder: 'Votre nom',
      emailPlaceholder: 'Votre adresse e-mail',
      submitting: 'ENVOI EN COURS...',
      submit: 'Publier l\'avis',
      thankYou: 'Merci !',
      thankYouSub: 'Votre avis compte énormément pour nous. Voici un cadeau de remerciement :',
      badgeOff: '-5 % DE REMISE',
      valid30: 'VALABLE 30 JOURS',
      copyClose: 'Copier le code & fermer',
      selectedBy: (n: string) => `Sélection de ${n}`,
      inStock: 'EN STOCK · LIVRAISON SOIGNÉE',
    },
    nl: {
      eyebrow: 'Geverifieerde Beoordelingen · Klantenreviews',
      verifiedResults: 'GEVERIFIEERDE REVIEWS',
      addReview: 'Beoordeling schrijven',
      firstToReview: 'Schrijf als eerste een beoordeling',
      step1Badge: 'Schrijf een beoordeling en ontvang 5% korting',
      step1Title: 'Hoe beoordeelt u deze wijn?',
      step1Sub: 'Selecteer een score om door te gaan.',
      step2Title: 'Wat waardeerde u het meest?',
      step2Placeholder: 'Beschrijf uw proefnotitie (aroma\'s, balans, gerecht)...',
      photoAttached: 'Foto toegevoegd',
      addPhoto: 'Foto toevoegen (Optioneel)',
      back: 'Terug',
      next: 'Doorgaan',
      step3Title: 'Bijna klaar!',
      step3Sub: 'Uw gegevens om de korting te ontvangen:',
      namePlaceholder: 'Uw naam',
      emailPlaceholder: 'Uw e-mailadres',
      submitting: 'VERZENDEN...',
      submit: 'Beoordeling versturen',
      thankYou: 'Bedankt!',
      thankYouSub: 'Uw feedback betekent veel voor ons. Als dank ontvangt u een geschenkcode:',
      badgeOff: '5% KORTING',
      valid30: '30 DAGEN GELDIG',
      copyClose: 'Code kopiëren & sluiten',
      selectedBy: (n: string) => `Selectie van ${n}`,
      inStock: 'OP VOORRAAD · SNELLE LEVERING',
    },
    en: {
      eyebrow: 'Verified Reviews · Customer Feedback',
      verifiedResults: 'VERIFIED REVIEWS',
      addReview: 'Write a Review',
      firstToReview: 'Be the first to review',
      step1Badge: 'Leave a review and get 5% off',
      step1Title: 'How would you rate this bottle?',
      step1Sub: 'Select a rating to continue.',
      step2Title: 'What did you like the most?',
      step2Placeholder: 'Describe your tasting experience (aroma, palate, pairing)...',
      photoAttached: 'Photo attached',
      addPhoto: 'Add a photo (Optional)',
      back: 'Back',
      next: 'Continue',
      step3Title: 'Almost done!',
      step3Sub: 'Your details to receive the discount:',
      namePlaceholder: 'Your name',
      emailPlaceholder: 'Email address',
      submitting: 'SUBMITTING...',
      submit: 'Submit Review',
      thankYou: 'Thank you!',
      thankYouSub: 'Your feedback means a lot to us. As a token of appreciation, here is a special gift:',
      badgeOff: '5% OFF',
      valid30: 'VALID FOR 30 DAYS',
      copyClose: 'Copy Code & Close',
      selectedBy: (n: string) => `${n}'s Selection`,
      inStock: 'IN STOCK · CLIMATE SHIPPING',
    },
    de: {
      eyebrow: 'Verifizierte Bewertungen · Kundenstimmen',
      verifiedResults: 'VERIFIZIERTE BEWERTUNGEN',
      addReview: 'Bewertung schreiben',
      firstToReview: 'Als Erster bewerten',
      step1Badge: 'Bewertung abgeben & 5 % Rabatt erhalten',
      step1Title: 'Wie bewerten Sie diesen Wein?',
      step1Sub: 'Wählen Sie eine Bewertung, um fortzufahren.',
      step2Title: 'Was hat Ihnen am besten gefallen?',
      step2Placeholder: 'Beschreiben Sie Ihren Eindruck (Aromen, Balance, Begleitung)...',
      photoAttached: 'Foto angehängt',
      addPhoto: 'Foto hinzufügen (Optional)',
      back: 'Zurück',
      next: 'Weiter',
      step3Title: 'Fast fertig!',
      step3Sub: 'Ihre Daten für den Rabattcode:',
      namePlaceholder: 'Ihr Name',
      emailPlaceholder: 'E-Mail-Adresse',
      submitting: 'WIRD GESENDET...',
      submit: 'Bewertung absenden',
      thankYou: 'Vielen Dank!',
      thankYouSub: 'Ihr Feedback bedeutet uns viel. Als Dankeschön haben wir ein kleines Geschenk für Sie:',
      badgeOff: '5 % RABATT',
      valid30: '30 TAGE GÜLTIG',
      copyClose: 'Code kopieren & schließen',
      selectedBy: (n: string) => `Auswahl von ${n}`,
      inStock: 'AUF LAGER · SCHNELLER VERSAND',
    },
  } as const)[locale === 'nl' || locale === 'en' || locale === 'de' ? locale : 'fr'];
  const { currency } = useRegionStore();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'photo' | 'recent'>('all');
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);

  const handlePageChange = (newPage: number) => {
    if (newPage === currentPage) return;
    setCurrentPage(newPage);
    const listEl = document.getElementById('review-list');
    if (listEl) {
      const rect = listEl.getBoundingClientRect();
      if (rect.top < -60) {
        listEl.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState(0); // start at 0 so they have to click
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(1);
  const [rewardCode, setRewardCode] = useState<string | null>(null);

  useEffect(() => {
    fetchReviews();

    // Adjust items per page based on device
    const handleResize = () => {
      setItemsPerPage(window.innerWidth < 768 ? 3 : 6);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [productId]);

  async function fetchReviews() {
    setIsLoading(true);
    try {
      const data = await getReviewsByProductId(productId);

      // Smart Priority Sorting (Photos first, then by comment length)
      const sortedData = [...data].sort((a, b) => {
        // 1. Photos first
        if (a.image_url && !b.image_url) return -1;
        if (!a.image_url && b.image_url) return 1;

        // 2. Length of comment (more detailed reviews first)
        if (a.comment.length !== b.comment.length) {
          return b.comment.length - a.comment.length;
        }

        // 3. Newest fallback
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });

      setReviews(sortedData);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setIsLoading(false);
    }
  }

  // Memoized stats calculation
  const stats = useMemo(() => {
    if (reviews.length === 0) return { avg: 0, count: 0, distribution: [0, 0, 0, 0, 0] };
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const dist = [0, 0, 0, 0, 0];
    reviews.forEach(r => dist[r.rating - 1]++);
    return {
      avg: Number((sum / reviews.length).toFixed(1)),
      count: reviews.length,
      distribution: dist.reverse() // 5 to 1 stars
    };
  }, [reviews]);

  // Filtered reviews
  // Filtered and Sorted reviews
  const filteredReviews = useMemo(() => {
    let result = reviews.filter(r => {
      const matchesSearch = r.comment.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.customer_name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = activeFilter === 'all' ||
        activeFilter === 'recent' ||
        (activeFilter === 'photo' && r.image_url);
      return matchesSearch && matchesFilter;
    });

    // Apply sorting based on filter
    return [...result].sort((a, b) => {
      if (activeFilter === 'recent') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }

      // Default Smart Sorting: Photos first, then length
      if (a.image_url && !b.image_url) return -1;
      if (!a.image_url && b.image_url) return 1;
      if (a.comment.length !== b.comment.length) return b.comment.length - a.comment.length;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [reviews, searchTerm, activeFilter]);

  // Pagination Logic
  const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);
  const paginatedReviews = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredReviews.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredReviews, currentPage, itemsPerPage]);

  // Reset to page 1 when filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeFilter]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !comment) return;

    setIsSubmitting(true);
    try {
      let imageUrl = '';
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${productId}-${Math.random()}.${fileExt}`;
        const filePath = `reviews/${fileName}`;
        const { error: uploadError } = await supabase.storage.from('media').upload(filePath, imageFile);
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(filePath);
        imageUrl = publicUrl;
      }

      const result = await submitReviewWithReward({
        product_id: productId,
        customer_name: name,
        rating,
        comment,
        image_url: imageUrl || undefined,
        email,
        locale: reviewsLocale,
      });

      if (result.success && result.couponCode) {
        setRewardCode(result.couponCode);
        setStep(4);
        fetchReviews();
      } else {
        setName('');
        setEmail('');
        setComment('');
        setRating(0);
        removeImage();
        setStep(1);
        fetchReviews();
      }
    } catch (error) {
      console.error('Error submitting review:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="mt-24 pt-20 border-t border-[#4A5D23]/10">
      {/* 1. Header & Stats Hub */}
      <div className="mb-10 md:mb-16">
        <div className="max-w-2xl mb-6 md:mb-10">
          <p className="text-[9px] font-bold text-[#4A5D23]/70 uppercase tracking-[0.2em] mb-1.5">
            {rc.eyebrow}
          </p>
          <h2 className="text-3xl md:text-5xl font-black text-zinc-900 tracking-tight mb-2 md:mb-4 leading-none">{t("title")}</h2>
          <p className="text-zinc-600 font-medium text-xs md:text-base">{t("subtitle")}</p>
        </div>

        {/* Quick Stats Hub (Ultra-Minimalist & Luxury) */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 md:p-10 border border-[#4A5D23]/10 shadow-sm max-w-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-6 md:gap-10">
            <div className="flex items-baseline gap-1 text-zinc-900">
              <span className="text-6xl md:text-7xl font-black leading-none tracking-tighter">{stats.avg}</span>
              <span className="text-xl md:text-2xl font-bold text-zinc-400">/5</span>
            </div>
            <div className="space-y-1.5 md:space-y-2">
              <div className="flex gap-1 md:gap-1.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={cn("w-5 h-5 md:w-6 md:h-6", i < Math.floor(stats.avg) ? "fill-[#C9A875] text-[#C9A875]" : "text-[#C9A875]/20")} />
                ))}
              </div>
              <p className="text-[10px] md:text-[12px] font-bold uppercase tracking-[0.2em] text-[#4A5D23]/60">
                <span className="text-[#3A4D13]">{stats.count}</span> {rc.verifiedResults}
              </p>
            </div>
          </div>
          
          <button 
            onClick={() => {
              setStep(1);
              document.getElementById('review-form-wizard')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full md:w-auto px-6 py-3 bg-[#4A5D23] hover:bg-[#3A4D13] text-white rounded-xl text-[11px] font-bold uppercase tracking-widest transition-colors whitespace-nowrap"
          >
            {rc.addReview}
          </button>
        </div>
      </div>

      {/* 2. Search & Filter Bar */}
      <div id="review-list" className="flex flex-col md:flex-row items-center gap-4 mb-10 pb-6 border-b border-zinc-50" suppressHydrationWarning>
        <div className="relative w-full md:w-64" suppressHydrationWarning>
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 h-12 bg-white border-zinc-100 rounded-full text-sm shadow-sm"
            placeholder={t("searchPlaceholder")}
            suppressHydrationWarning
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto scrollbar-hide no-scrollbar" suppressHydrationWarning>
          {(['all', 'photo', 'recent'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={cn(
                "px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap",
                activeFilter === filter
                  ? "bg-black text-white shadow-lg"
                  : "bg-white text-zinc-400 border border-zinc-100 hover:border-zinc-300"
              )}
              suppressHydrationWarning
            >
              {filter === 'all' && t("all")}
              {filter === 'photo' && t("withPhotos")}
              {filter === 'recent' && t("recent")}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Review List (Modern Grid) */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="bg-[#F8F5F0] rounded-[2rem] p-12 text-center border border-dashed border-[#C9A875]/30">
          <MessageSquareQuote className="w-12 h-12 text-[#C9A875]/40 mx-auto mb-4" />
          <p className="text-[#4A5D23]/70 font-bold uppercase tracking-widest text-[11px] mb-6">{t("noReviews")}</p>
          <button 
            onClick={() => {
              setStep(1);
              document.getElementById('review-form-wizard')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="px-8 py-3 bg-[#C9A875] hover:bg-[#B89764] text-white rounded-xl text-[11px] font-bold uppercase tracking-widest transition-colors"
          >
            {rc.firstToReview}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedReviews.map((review) => (
            <motion.div
              onClick={() => setSelectedReview(review)}
              key={review.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="group bg-white rounded-[2rem] p-6 border border-zinc-100 hover:shadow-xl transition-all cursor-pointer flex flex-col relative overflow-hidden will-change-transform"
            >
              {/* Image Thumbnail Backdrop (if exists) */}
              {review.image_url && (
                <div className="absolute right-[-10px] top-[-10px] w-24 h-24 rotate-12 opacity-5 pointer-events-none transition-transform group-hover:scale-125">
                  <Image src={review.image_url} fill className="object-cover rounded-2xl" alt="" sizes="96px" />
                </div>
              )}

              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 font-black text-sm uppercase">
                  {review.customer_name.slice(0, 2)}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-black text-black uppercase tracking-tight text-xs">{review.customer_name}</p>
                    <span className="text-[10px]">🇷🇴</span>
                  </div>
                  <Badge className="bg-green-500/10 text-green-600 border border-green-500/20 flex items-center gap-1 text-[8px] font-black tracking-widest uppercase py-0.5 px-2 rounded-full shadow-[0_0_15px_rgba(34,197,94,0.1)]">
                    <CheckCircle2 className="w-3 h-3" /> {t("verified")}
                  </Badge>
                </div>
              </div>

              <div className="flex gap-0.5 mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={cn("w-3 h-3", i < review.rating ? "fill-[#ff6b00] text-[#ff6b00]" : "text-zinc-200")} />
                ))}
              </div>

              <p className="text-zinc-600 text-sm mb-6 flex-1 italic line-clamp-3 leading-relaxed">
                "{review.comment}"
              </p>

              {/* Small Thumbnail (as requested) */}
              {review.image_url && (
                <div className="mb-6 w-20 h-20 rounded-2xl overflow-hidden border border-zinc-100 flex-shrink-0 animate-in fade-in zoom-in duration-500 relative">
                  <Image src={review.image_url} fill className="object-cover" alt="" sizes="80px" />
                </div>
              )}

              <div className="flex items-center justify-end mt-auto pt-4 border-t border-zinc-50">
                <span className="text-[10px] text-zinc-300 font-bold uppercase tracking-widest">
                  {new Date(review.created_at).toLocaleDateString()}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* 4. Modern Pagination Controls */}
      {totalPages > 1 && (
        <div className="mt-16 flex items-center justify-center gap-3">
          <Button
            variant="outline"
            className="w-10 h-10 rounded-xl p-0 border-zinc-100 disabled:opacity-30"
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            ←
          </Button>

          <div className="flex items-center gap-1.5">
            {[...Array(totalPages)].map((_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={cn(
                    "w-10 h-10 rounded-xl text-[10px] font-black transition-all",
                    currentPage === page
                      ? "bg-black text-white shadow-lg scale-110"
                      : "bg-white text-zinc-400 border border-zinc-100 hover:border-zinc-300"
                  )}
                >
                  {page}
                </button>
              );
            })}
          </div>

          <Button
            variant="outline"
            className="w-10 h-10 rounded-xl p-0 border-zinc-100 disabled:opacity-30"
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            →
          </Button>
        </div>
      )}

      {/* 5. Add Review Form (Multi-step Wizard) */}
      <div id="review-form-wizard" className="mt-24 max-w-3xl mx-auto">
        <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-[0_20px_60px_rgba(74,93,35,0.05)] border border-[#4A5D23]/10 relative overflow-hidden">
          
          <div className="relative z-10">
            {/* Step Indicators */}
            <div className="flex items-center justify-center gap-2 mb-10">
              {[1, 2, 3].map((s) => (
                <div 
                  key={s} 
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-500",
                    s === step ? "w-8 bg-[#4A5D23]" : s < step ? "w-4 bg-[#4A5D23]/40" : "w-4 bg-zinc-100"
                  )} 
                />
              ))}
            </div>

            <form onSubmit={handleSubmit} className="max-w-xl mx-auto">
              <AnimatePresence mode="wait">
                
                {/* STEP 1: RATING */}
                {step === 1 && (
                  <motion.div 
                    key="step1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex flex-col items-center text-center"
                  >
                    <div className="mb-6 inline-flex items-center gap-2 bg-[#C9A875]/10 text-[#B89764] px-4 py-2 rounded-full border border-[#C9A875]/20 shadow-sm animate-pulse">
                      <Gift className="w-4 h-4" />
                      <span className="text-[10px] md:text-xs font-black uppercase tracking-widest">
                        {rc.step1Badge}
                      </span>
                    </div>
                    
                    <h3 className="text-2xl md:text-3xl font-black text-[#3A4D13] mb-2">{rc.step1Title}</h3>
                    <p className="text-zinc-500 mb-8">{rc.step1Sub}</p>
                    
                    <div className="flex justify-center gap-2 md:gap-4 mb-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => {
                            setRating(star);
                            setTimeout(() => setStep(2), 300); // auto-advance
                          }}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="transform transition-transform active:scale-90"
                        >
                          <Star className={cn(
                            "w-12 h-12 md:w-14 md:h-14 transition-all duration-300", 
                            (hoverRating || rating) >= star 
                              ? "fill-[#C9A875] text-[#C9A875] scale-110 drop-shadow-md" 
                              : "text-zinc-200 hover:text-zinc-300"
                          )} />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* STEP 2: COMMENT & PHOTO */}
                {step === 2 && (
                  <motion.div 
                    key="step2"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex flex-col"
                  >
                    <h3 className="text-xl md:text-2xl font-black text-[#3A4D13] mb-6">{rc.step2Title}</h3>
                    
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="w-full bg-[#F8F5F0] border-none text-[#3A4D13] placeholder:text-zinc-400 rounded-[1.5rem] p-6 min-h-[160px] text-base focus:ring-2 focus:ring-[#4A5D23]/20 outline-none transition-all mb-6 resize-none shadow-inner"
                      placeholder={rc.step2Placeholder}
                      required
                    />

                    <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
                    {imagePreview ? (
                      <div className="relative h-16 rounded-2xl overflow-hidden border border-[#4A5D23]/20 bg-white flex items-center justify-between px-4 mb-8 shadow-sm">
                        <div className="flex items-center gap-3">
                          <img src={imagePreview} className="w-10 h-10 object-cover rounded-lg" alt="Preview" />
                          <span className="text-xs font-bold text-[#4A5D23] uppercase tracking-widest">{rc.photoAttached}</span>
                        </div>
                        <button type="button" onClick={removeImage} className="bg-red-50 text-red-500 rounded-full p-2 hover:bg-red-100 transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button type="button" onClick={() => fileInputRef.current?.click()} className="flex justify-center items-center gap-2 bg-white border border-[#4A5D23]/20 text-[#4A5D23] px-6 py-4 rounded-2xl h-14 transition-colors hover:bg-[#F8F5F0] mb-8 w-full font-bold text-sm">
                        <Camera className="w-5 h-5" /> <span>{rc.addPhoto}</span>
                      </button>
                    )}

                    <div className="flex gap-4">
                      <Button type="button" variant="outline" onClick={() => setStep(1)} className="h-14 px-6 rounded-2xl border-[#4A5D23]/20 text-[#4A5D23] hover:bg-[#F8F5F0]">
                        {rc.back}
                      </Button>
                      <Button 
                        type="button" 
                        disabled={comment.length < 5}
                        onClick={() => setStep(3)} 
                        className="flex-1 h-14 bg-[#4A5D23] hover:bg-[#3A4D13] text-white font-bold rounded-2xl"
                      >
                        {rc.next}
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3: SUBMIT */}
                {step === 3 && (
                  <motion.div 
                    key="step3"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex flex-col"
                  >
                    <h3 className="text-xl md:text-2xl font-black text-[#3A4D13] mb-2">{rc.step3Title}</h3>
                    <p className="text-zinc-500 mb-6">{rc.step3Sub}</p>
                    
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="bg-[#F8F5F0] border-none text-[#3A4D13] rounded-2xl h-14 md:h-16 px-6 focus:ring-2 focus:ring-[#4A5D23]/20 mb-4 shadow-inner text-lg"
                      placeholder={rc.namePlaceholder}
                      required
                    />

                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-[#F8F5F0] border-none text-[#3A4D13] rounded-2xl h-14 md:h-16 px-6 focus:ring-2 focus:ring-[#4A5D23]/20 mb-8 shadow-inner text-lg"
                      placeholder={rc.emailPlaceholder}
                      required
                    />

                    <div className="flex gap-4">
                      <Button type="button" variant="outline" onClick={() => setStep(2)} className="h-14 px-6 rounded-2xl border-[#4A5D23]/20 text-[#4A5D23] hover:bg-[#F8F5F0]">
                        {rc.back}
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitting || !name || !email}
                        className="flex-1 h-14 md:h-16 bg-[#C9A875] hover:bg-[#B89764] text-white font-bold uppercase tracking-widest text-sm rounded-2xl shadow-lg transform transition-transform active:scale-[0.98]"
                      >
                        {isSubmitting ? rc.submitting : rc.submit}
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 4: REWARD */}
                {step === 4 && (
                  <motion.div 
                    key="step4"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center text-center py-6"
                  >
                    <div className="w-16 h-16 bg-[#4A5D23]/10 rounded-full flex items-center justify-center mb-6">
                       <CheckCircle2 className="w-8 h-8 text-[#4A5D23]" />
                    </div>
                    <h3 className="text-2xl md:text-3xl font-black text-[#3A4D13] mb-2">{rc.thankYou}</h3>
                    <p className="text-[#4A5D23]/80 mb-8 max-w-sm mx-auto leading-relaxed">
                      {rc.thankYouSub}
                    </p>
                    
                    <div className="bg-[#F8F5F0] border-2 border-dashed border-[#C9A875] rounded-[2rem] p-8 w-full mb-8 relative shadow-inner">
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#C9A875] text-white text-[10px] font-black uppercase tracking-widest px-4 py-1 rounded-full shadow-sm whitespace-nowrap">
                         {rc.badgeOff}
                      </div>
                      <p className="font-mono text-3xl font-black text-[#3A4D13] tracking-widest mb-2 select-all">{rewardCode}</p>
                      <p className="text-[10px] text-[#4A5D23]/60 font-bold uppercase tracking-widest">
                         {rc.valid30}
                      </p>
                    </div>

                      <Button 
                      type="button" 
                      onClick={() => {
                        navigator.clipboard.writeText(rewardCode || '');
                        setName('');
                        setEmail('');
                        setComment('');
                        setRating(0);
                        removeImage();
                        setRewardCode(null);
                        setStep(1);
                      }} 
                      className="w-full h-14 bg-[#4A5D23] hover:bg-[#3A4D13] text-white font-bold uppercase tracking-widest text-xs rounded-2xl flex items-center justify-center gap-2 shadow-lg"
                    >
                      <span>{rc.copyClose}</span>
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {selectedReview && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 pointer-events-none">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setSelectedReview(null)}
              className="absolute inset-0 bg-black/82 pointer-events-auto cursor-crosshair"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              style={{ willChange: "transform, opacity" }}
              className="relative w-full max-w-2xl bg-white rounded-[2.5rem] overflow-hidden flex flex-col pointer-events-auto max-h-[90vh] shadow-2xl"
            >
              <button
                onClick={() => setSelectedReview(null)}
                className="absolute top-6 right-6 z-50 w-10 h-10 bg-black/5 hover:bg-black/10 backdrop-blur-xl rounded-full flex items-center justify-center text-black/50 hover:text-black transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Scrollable Content Area */}
              <div className="flex-1 overflow-y-auto p-8 md:p-12 pb-4 scrollbar-hide no-scrollbar">
                {/* 1. Identity & Review Text */}
                <div className="mb-10">
                  <div className="flex items-center gap-4 mb-6 pb-6 border-b border-zinc-50">
                    <div className="w-14 h-14 rounded-2xl bg-zinc-950 flex items-center justify-center text-white font-black text-lg">
                      {selectedReview.customer_name.slice(0, 2)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-heading font-black text-black uppercase tracking-tight text-xl">{selectedReview.customer_name}</p>
                        <span className="text-lg">🇷🇴</span>
                      </div>
                      <Badge className="bg-green-50 text-green-600 border-none flex items-center gap-1 text-[10px] font-black tracking-widest uppercase px-2 py-0.5 rounded-md">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {t("verified")}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={cn("w-5 h-5", i < selectedReview.rating ? "fill-[#ff6b00] text-[#ff6b00]" : "text-zinc-100")} />
                      ))}
                    </div>

                    <div className="space-y-4">
                      {selectedReview.title && (
                        <h4 className="text-2xl font-black uppercase tracking-tighter text-black leading-tight">
                          {selectedReview.title}
                        </h4>
                      )}
                      <p className="text-zinc-600 text-lg leading-relaxed italic">
                        "{selectedReview.comment}"
                      </p>
                    </div>
                  </div>
                </div>

                {/* 2. Photo (Below Text) */}
                {selectedReview.image_url && (
                  <div className="rounded-[2rem] overflow-hidden bg-[#f8f8f9] shadow-inner border border-zinc-50 relative aspect-[4/3]">
                    <Image src={selectedReview.image_url} alt="Review Photo" fill className="object-cover" sizes="(max-width: 768px) 100vw, 600px" />
                  </div>
                )}
              </div>

              {/* 3. STICKY PRODUCT CTA (Always Home) */}
              {productData && (
                <div className="p-4 md:p-6 bg-black border-t border-white/5 z-10">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-5 w-full sm:w-auto">
                      <div className="w-20 h-20 bg-zinc-900 rounded-2xl overflow-hidden relative flex items-center justify-center flex-shrink-0 border border-white/10 group">
                        <Image src={productData.image} fill className="object-contain p-2 group-hover:scale-110 transition-transform duration-500" alt={productData.name} sizes="80px" />
                        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1.5 opacity-80">
                          {rc.selectedBy(selectedReview.customer_name)}
                        </p>
                        <h5 className="font-heading font-black text-white uppercase tracking-tighter text-lg leading-none mb-2 truncate max-w-[200px]">{productData.name}</h5>
                        <div className="flex items-center gap-2">
                          <span className="text-xl font-black text-white tracking-tighter">{formatPrice(productData.price, currency)}</span>
                          <div className="w-1 h-1 rounded-full bg-primary/40" />
                          <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-primary text-primary" />)}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-4 w-full sm:w-auto">
                      <Button
                        onClick={() => window.location.href = `/product/${productData.slug}`}
                        className="bg-[#ff6b00] hover:bg-[#e65a00] text-black h-16 px-10 w-full flex items-center justify-center gap-3 group/btn rounded-2xl transition-all shadow-[0_10px_40px_rgba(255,107,0,0.2)] hover:shadow-[0_15px_50px_rgba(255,107,0,0.4)] hover:-translate-y-0.5 active:translate-y-0"
                      >
                        <span className="text-xs font-black uppercase tracking-[0.2em]">{t("getCta")}</span>
                        <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1.5 transition-transform" />
                      </Button>
                      <p className="text-[9px] font-black text-center text-zinc-400 uppercase tracking-widest flex items-center justify-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        {rc.inStock}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
