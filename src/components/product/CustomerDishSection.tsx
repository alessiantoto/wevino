"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ArrowRight, X, ChefHat, Maximize2, ChevronLeft, ChevronRight, Gift } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { CUSTOMER_PHOTOS, CustomerPhoto, resolveBottleImage, getCustomerPhotosForProduct } from "@/lib/data/customer-photos";
import { cn } from "@/lib/utils";
import { SubmitReviewModal } from "./SubmitReviewModal";

const ITEMS_PER_PAGE = 4; // Exactly 4 review photos per page (1 row on desktop, 2x2 on mobile)

interface CustomerDishSectionProps {
  productId?: string;
  productSlug: string;
  productName?: string;
}

export function CustomerDishSection({ productId, productSlug, productName }: CustomerDishSectionProps) {
  const locale = useLocale();
  const isRo = locale === "ro";
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPhoto, setSelectedPhoto] = useState<CustomerPhoto | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  // Lock body scroll when popup is open so background doesn't scroll
  useEffect(() => {
    if (selectedPhoto) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [selectedPhoto]);

  // Order photos: match current product first, then remaining community dishes
  const allOrderedPhotos = useMemo(() => {
    const directMatches = getCustomerPhotosForProduct(productSlug);
    const directIds = new Set(directMatches.map(p => p.id));
    const others = CUSTOMER_PHOTOS.filter(p => !directIds.has(p.id));
    return [...directMatches, ...others];
  }, [productSlug]);

  const totalPages = Math.ceil(allOrderedPhotos.length / ITEMS_PER_PAGE);

  const paginatedPhotos = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return allOrderedPhotos.slice(start, start + ITEMS_PER_PAGE);
  }, [allOrderedPhotos, currentPage]);

  const goToPage = (page: number) => {
    if (page === currentPage) return;
    setCurrentPage(page);
    if (sectionRef.current) {
      const rect = sectionRef.current.getBoundingClientRect();
      // Only gently scroll if the user has scrolled well past the section
      if (rect.top < -80) {
        window.scrollTo({ top: window.scrollY + rect.top - 70, behavior: "smooth" });
      }
    }
  };

  return (
    <section ref={sectionRef} className="w-full bg-[#FAF8F3] py-12 sm:py-20 md:py-24 border-t border-[#4A5D23]/10 relative overflow-hidden">
      {/* Botanical Background Pattern Watermark */}
      <div 
        className="pointer-events-none absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage: "url('/images/patterns/pattern-minimal-subtle.webp')",
          backgroundSize: "480px 480px",
          backgroundRepeat: "repeat"
        }}
      />
      
      {/* Warm ambient diffuse glow */}
      <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#C9A875]/10 rounded-full blur-[120px]" />

      <div className="container mx-auto px-4 sm:px-6 md:px-8 relative z-10">
        
        {/* Section Header (Identical to Home) */}
        <div className="max-w-3xl mx-auto text-center mb-6 sm:mb-8 md:mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#4A5D23]/10 border border-[#4A5D23]/20 rounded-full mb-3">
            <ChefHat className="w-3.5 h-3.5 text-[#4A5D23]" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#4A5D23]">
              {isRo ? "Din Bucătăriile Clienților Noștri" : "From Our Customers' Kitchens"}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-5xl font-black text-[#3A4D13] tracking-tighter uppercase leading-[1.05] mb-2.5">
            {isRo ? "Mese Reale, Gust de Neegalat" : "Real Dishes, Pure Flavor"}
          </h2>

          <p className="text-xs sm:text-sm md:text-base text-[#4A5D23]/80 font-medium leading-relaxed max-w-xl mx-auto">
            {isRo 
              ? "Preparate autentice gătite de clienți cu uleiurile Primera Top. Apasă pe orice farfurie pentru detalii."
              : "Authentic dishes cooked at home by Primera Top customers. Tap any dish for review details."
            }
          </p>
        </div>

        {/* Photos Grid - Exactly 4 reviews per view: 2x2 on mobile, 4 in a row on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-6">
          {paginatedPhotos.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="group bg-white rounded-xl sm:rounded-2xl md:rounded-3xl border border-[#C9A875]/25 overflow-hidden shadow-xs hover:shadow-xl hover:border-[#4A5D23]/40 transition-all duration-300 flex flex-col will-change-transform"
            >
                {/* Dish Photo - Exact 3:4 portrait ratio */}
                <div 
                  className="relative aspect-[3/4] w-full overflow-hidden bg-stone-100 cursor-pointer"
                  onClick={() => setSelectedPhoto(item)}
                >
                  <Image
                    src={item.image}
                    alt={item.dishName}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Subtle top/bottom vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

                  {/* Culinary Badge in TOP-LEFT (Clean frosted glass pill) */}
                  <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full shadow-xs border border-white/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4A5D23]" />
                    <span className="text-[8px] sm:text-[9.5px] font-black text-[#3A4D13] uppercase tracking-wider">
                      {isRo ? "Gătit cu Primera" : "Cooked with Primera"}
                    </span>
                  </div>

                  {/* Enlarge Hint with Sleek Lucide Icon */}
                  <div className="absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white/95 backdrop-blur-md w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[#3A4D13] shadow-md">
                    <Maximize2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </div>
                </div>

                {/* Content - Beautifully readable & compact in 2 columns */}
                <div className="p-2.5 sm:p-4 md:p-5 flex flex-col flex-1 justify-between">
                  <div>
                    {/* Dish Name */}
                    <h3 className="text-xs sm:text-sm md:text-base font-black text-[#3A4D13] tracking-tight leading-snug mb-1.5 line-clamp-3 group-hover:text-[#4A5D23] transition-colors">
                      {item.dishName}
                    </h3>

                    {/* Customer Review Quote */}
                    <p className="text-[10.5px] sm:text-xs md:text-sm text-[#4A5D23]/85 italic leading-relaxed mb-2.5 line-clamp-5 sm:line-clamp-4">
                      &ldquo;{item.comment}&rdquo;
                    </p>
                  </div>

                  <div>
                    {/* Author Line */}
                    <div className="flex items-center justify-between border-t border-[#4A5D23]/10 pt-1.5 sm:pt-2 mb-1.5 sm:mb-2">
                      <span className="text-[10px] sm:text-xs font-bold text-[#3A4D13] truncate">
                        {item.customerName}
                      </span>
                    </div>

                    {/* Product Mini CTA Box - With bottle thumbnail and clean wrap */}
                    <Link
                      href={`/product/${item.productSlug}`}
                      className="flex items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-[#FAF8F3] hover:bg-[#4A5D23] group/btn transition-all duration-200 border border-[#C9A875]/25 hover:border-[#4A5D23]"
                    >
                      <div className="relative w-5 h-7 sm:w-6 sm:h-8 rounded bg-white/90 shrink-0 overflow-hidden border border-[#C9A875]/20 flex items-center justify-center p-0.5 shadow-2xs">
                        <Image
                          src={resolveBottleImage(item.productSlug)}
                          alt={item.productName}
                          fill
                          className="object-contain p-0.5"
                          sizes="30px"
                        />
                      </div>
                      <div className="flex flex-col flex-1 min-w-0 pr-1">
                        <span className="text-[7px] sm:text-[8px] uppercase tracking-wider font-bold text-[#8A714A] group-hover/btn:text-white/80 transition-colors">
                          {isRo ? "Ulei Folosit" : "Used Oil"}
                        </span>
                        <span className="text-[9px] sm:text-xs md:text-sm font-bold text-[#3A4D13] group-hover/btn:text-white transition-colors line-clamp-2 leading-tight">
                          {item.productName}
                        </span>
                      </div>
                      <div className="flex items-center text-xs font-bold text-[#4A5D23] group-hover/btn:text-white shrink-0 transition-colors">
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                      </div>
                    </Link>
                  </div>

                </div>
              </motion.div>
            ))}
        </div>

        {/* Minimalist Centered Pagination (Identical to Home) */}
        {totalPages > 1 && (
          <div className="mt-6 sm:mt-8 flex items-center justify-center gap-1.5">
            <button
              onClick={() => goToPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#C9A875]/30 flex items-center justify-center text-[#3A4D13] hover:bg-[#4A5D23] hover:text-white disabled:opacity-25 disabled:pointer-events-none transition-all cursor-pointer"
              aria-label="Pagina anterioară"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {Array.from({ length: totalPages }).map((_, i) => {
              const pageNum = i + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => goToPage(pageNum)}
                  className={cn(
                    "w-7 h-7 sm:w-8 sm:h-8 rounded-full text-xs font-bold transition-all cursor-pointer",
                    currentPage === pageNum
                      ? "bg-[#3A4D13] text-white shadow-sm font-black scale-105"
                      : "text-[#3A4D13] hover:bg-[#4A5D23]/10"
                  )}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#C9A875]/30 flex items-center justify-center text-[#3A4D13] hover:bg-[#4A5D23] hover:text-white disabled:opacity-25 disabled:pointer-events-none transition-all cursor-pointer"
              aria-label="Pagina următoare"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Sleek CTA Bar: Leave a review & get 5% discount */}
        <div className="mt-8 sm:mt-12 max-w-2xl mx-auto p-4 sm:p-5 rounded-2xl bg-white/90 border border-[#C9A875]/35 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#4A5D23]/10 text-[#4A5D23] flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5 text-[#4A5D23]" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-black text-[#3A4D13]">
                {isRo ? "Ai gătit cu uleiurile Primera Top?" : "Did you cook with our oils?"}
              </h4>
              <p className="text-[11px] sm:text-xs text-[#4A5D23]/80 font-medium leading-relaxed">
                {isRo 
                  ? "Trimite o recenzie sinceră și primești un voucher de 5% reducere instant pentru următoarea comandă." 
                  : "Share your honest review and get an instant 5% discount voucher for your next order."}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsReviewModalOpen(true)}
            className="h-10 sm:h-11 px-6 rounded-full bg-[#4A5D23] hover:bg-[#3B4A1C] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm shrink-0 flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <Star className="w-3.5 h-3.5 fill-current text-amber-300" />
            <span>{isRo ? "Lasă o Recenzie" : "Leave a Review"}</span>
          </button>
        </div>

      </div>

      {/* Review Submission Modal with 5% Discount Reward */}
      <SubmitReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        productId={productId || productSlug}
        productName={productName || "Primera Top"}
      />

      {/* Luxury Split Modal - Seamless 3:4 Framing, Zero Black Letterboxing */}
      <AnimatePresence>
        {selectedPhoto && (
          <div 
            className="fixed inset-0 z-[999] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md"
            onClick={() => setSelectedPhoto(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", stiffness: 350, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-3xl w-full bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/20 flex flex-col md:grid md:grid-cols-[1.1fr_1fr] max-h-[92vh]"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-3 right-3 z-30 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black transition-colors backdrop-blur-md border border-white/20 cursor-pointer"
                aria-label="Închide"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Left Column: Edge-to-Edge Portrait Photo */}
              <div className="relative aspect-[3/4] md:aspect-auto md:h-full w-full bg-stone-100 overflow-hidden">
                <Image
                  src={selectedPhoto.image}
                  alt={selectedPhoto.dishName}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 500px"
                  priority
                />
              </div>

              {/* Right Column: Editorial Review Details & Direct Product Action */}
              <div className="p-5 sm:p-7 md:p-8 bg-[#FAF8F3] flex flex-col justify-between overflow-y-auto">
                <div>
                  {/* Category Tag + Badge */}
                  <div className="flex items-center justify-between gap-2 mb-2 sm:mb-3">
                    <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 bg-white border border-[#C9A875]/30 text-[#4A5D23] text-[10px] sm:text-[11px] font-bold rounded-full shadow-xs">
                      {selectedPhoto.tag}
                    </span>
                    <span className="text-[9.5px] sm:text-[10.5px] font-black text-[#4A5D23] uppercase tracking-wider bg-[#4A5D23]/10 px-2.5 py-0.5 rounded-full border border-[#4A5D23]/20">
                      {isRo ? "Gătit cu Primera" : "Cooked with Primera"}
                    </span>
                  </div>

                  {/* Dish Title */}
                  <h3 className="text-lg sm:text-xl md:text-2xl font-black text-[#3A4D13] tracking-tight leading-snug mb-2 sm:mb-3">
                    {selectedPhoto.dishName}
                  </h3>

                  {/* Customer Review Quote */}
                  <p className="text-xs sm:text-sm md:text-base text-[#4A5D23]/85 italic leading-relaxed mb-4 sm:mb-6 border-l-2 border-[#C9A875] pl-3 sm:pl-3.5">
                    &ldquo;{selectedPhoto.comment}&rdquo;
                  </p>

                  {/* Customer Info */}
                  <div className="flex items-center gap-2 mb-4 sm:mb-6">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#4A5D23]/10 text-[#4A5D23] font-bold text-xs flex items-center justify-center">
                      {selectedPhoto.customerName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-xs sm:text-sm text-[#3A4D13] leading-tight">{selectedPhoto.customerName}</p>
                    </div>
                  </div>
                </div>

                {/* Bottom Product Action Box - WITH BOTTLE PHOTO */}
                <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-[#C9A875]/25 shadow-xs mt-2 sm:mt-4">
                  <div className="flex items-center gap-3 sm:gap-4 mb-3">
                    {/* Bottle Thumbnail Image */}
                    <div className="relative w-12 h-16 sm:w-14 sm:h-20 rounded-xl bg-[#FAF8F3] border border-[#C9A875]/25 overflow-hidden shrink-0 flex items-center justify-center p-1 shadow-2xs">
                      <Image
                        src={resolveBottleImage(selectedPhoto.productSlug)}
                        alt={selectedPhoto.productName}
                        fill
                        className="object-contain p-1"
                        sizes="80px"
                      />
                    </div>

                    {/* Bottle Details */}
                    <div className="flex flex-col flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-[#8A714A]">
                          {isRo ? "Sticla Folosită" : "Oil Used"}
                        </span>
                      </div>
                      <span className="text-xs sm:text-sm font-black text-[#3A4D13] leading-snug line-clamp-2">
                        {selectedPhoto.productName}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/product/${selectedPhoto.productSlug}`}
                    onClick={() => setSelectedPhoto(null)}
                    className="w-full h-10 sm:h-11 bg-[#4A5D23] hover:bg-[#3A4D13] text-white text-[11px] sm:text-xs font-black uppercase tracking-wider rounded-full transition-all flex items-center justify-center gap-2 shadow-sm active:scale-95"
                  >
                    <span>{isRo ? "Vezi Uleiul Folosit" : "View Oil"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
