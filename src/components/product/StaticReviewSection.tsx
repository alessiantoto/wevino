'use client';

import { useLocale } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Star, CheckCircle2, Quote } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Review } from '@/lib/api';
import { getPublicReviews } from '@/app/actions/admin-reviews';



export function StaticReviewSection() {
  const locale = useLocale();
  const [approvedReviews, setApprovedReviews] = useState<Review[]>([]);

  useEffect(() => {
    let active = true;
    getPublicReviews().then((data: any) => {
      if (active) setApprovedReviews(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleReviews = useMemo(() => {
    return approvedReviews.map((review) => ({
      id: `db-${review.id}`,
      name: review.customer_name,
      text: review.comment,
      image: review.image_url || undefined,
      date: new Date(review.created_at).toLocaleDateString(locale === 'ro' ? 'ro-RO' : 'en-GB'),
      rating: review.rating,
    }));
  }, [approvedReviews, locale]);

  return (
    <section className="w-full bg-transparent py-12 md:py-24 border-t border-[#4A5D23]/10 relative overflow-hidden">
      {/* Botanical Twig Pattern Watermark — Soft & Airy */}
      <div 
        className="pointer-events-none absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage: "url('/images/patterns/pattern-minimal-subtle.webp')",
          backgroundSize: "480px 480px",
          backgroundRepeat: "repeat"
        }}
      />
      {/* Warm ambient diffuse light */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#C9A875]/10 rounded-full blur-[100px]" />
      <div className="container mx-auto px-4 md:px-10 relative z-10">
        
        {/* Header Section (Aligned with Home) */}
        <div className="text-center mb-16 flex flex-col items-center">
          <p className="text-[9px] font-bold text-[#4A5D23]/70 uppercase tracking-[0.2em] mb-1.5">
            {locale === 'ro' ? 'Recenzii Verificate · Păreri Reale' : 'Verified Reviews · Real Feedback'}
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-black text-zinc-900 tracking-tight leading-tight mb-3">
            {locale === 'ro' ? <>Experiența <span className="text-[#4A5D23] italic">Clienților Noștri</span></> : <>What Our <span className="text-[#4A5D23] italic">Customers Say</span></>}
          </h2>
          <div className="flex flex-col items-center gap-2 mt-2">
            <span className="text-xs font-bold text-[#4A5D23] uppercase tracking-widest">
              {locale === 'ro' ? 'Recenzii verificate de clienți' : 'Verified customer reviews'}
            </span>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-[#C9A875] text-[#C9A875]" />
              ))}
            </div>
          </div>
        </div>

        {/* Elegant Scroll Container */}
        <div className="relative -mx-4 md:mx-0 px-4 md:px-0 mt-10">
          <div className="flex gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-8" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {visibleReviews.map((review, idx) => (
              <div key={`r-${idx}`} className="snap-center">
                <ReviewCard review={review} locale={locale} />
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

function ReviewCard({ review, locale }: { review: any, locale: string }) {
  return (
    <div className="w-[300px] md:w-[360px] shrink-0 bg-white rounded-3xl border border-[#C9A875]/20 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col p-8">
      {/* If an image exists (from DB), show it nicely */}
      {review.image && (
        <div className="relative w-full h-40 rounded-xl overflow-hidden mb-6">
          <Image src={review.image} alt="Review" fill className="object-cover" sizes="(max-width: 768px) 300px, 400px" />
        </div>
      )}
      
      <div className="relative flex-1 flex flex-col">
        <Quote className="absolute -top-2 -left-2 w-8 h-8 text-[#C9A875]/20 rotate-180" />
        
        {/* Stars */}
        <div className="flex items-center gap-1 mb-4 z-10 pl-8">
          {[...Array(review.rating)].map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-[#C9A875] text-[#C9A875]" />
          ))}
        </div>
        
        {/* Text */}
        <p className="text-[15px] font-medium text-[#4A5D23]/80 leading-relaxed mb-8 italic z-10">
          "{review.text}"
        </p>
        
        {/* Author */}
        <div className="mt-auto flex items-center justify-between border-t border-[#4A5D23]/10 pt-4">
          <div className="flex flex-col">
            <span className="font-bold text-sm text-[#3A4D13] tracking-wide">{review.name}</span>
            <div className="flex items-center gap-1 mt-0.5">
              <CheckCircle2 className="w-3 h-3 text-[#C9A875]" />
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#C9A875]">
                {locale === 'ro' ? 'Verificat' : 'Verified'}
              </span>
            </div>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#4A5D23]/40">{review.date}</span>
        </div>
      </div>
    </div>
  );
}
