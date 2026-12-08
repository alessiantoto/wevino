"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { ArrowRight } from "lucide-react";
import { useLocale } from "next-intl";
import type { WeVinoLang } from "@/store/useWeVinoStore";
import { WEVINO_COPY } from "@/lib/i18n-wevino";

export function WeVinoHero() {
  const lang = useLocale() as WeVinoLang;
  const t = WEVINO_COPY[lang].hero;

  const slides = [
    {
      id: 1,
      image: "/images/wine/hero-cellar.jpg",
      eyebrow: t.eyebrow1,
      title: t.title1,
      subline: t.sub1,
    },
    {
      id: 2,
      image: "/images/wine/hero-burgundy.webp",
      eyebrow: t.eyebrow2,
      title: t.title2,
      subline: t.sub2,
    },
    {
      id: 3,
      image: "/images/wine/cellar-crates.jpg",
      eyebrow: t.eyebrow3,
      title: t.title3,
      subline: t.sub3,
    },
  ];

  const [current, setCurrent] = useState(0);
  const [visitedSlides, setVisitedSlides] = useState<number[]>([0]);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const selectSlide = useCallback((idx: number) => {
    setCurrent(idx);
    setVisitedSlides((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  }, []);

  const next = useCallback(() => {
    setCurrent((prev) => {
      const nextIdx = (prev + 1) % slides.length;
      setVisitedSlides((v) => (v.includes(nextIdx) ? v : [...v, nextIdx]));
      return nextIdx;
    });
  }, [slides.length]);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(next, 6800);
    return () => clearInterval(timer);
  }, [isAutoPlaying, next]);

  // Preload slides 2 & 3 silently after initial LCP paint so transitions never flash dark
  useEffect(() => {
    const preloadTimer = window.setTimeout(() => {
      slides.slice(1).forEach((s) => {
        const img = new window.Image();
        img.src = s.image;
      });
    }, 1500);
    return () => window.clearTimeout(preloadTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const slide = slides[current];

  return (
    <section className="relative min-h-[520px] h-[68svh] sm:h-[82svh] md:h-[90svh] w-full overflow-hidden bg-[#260B11]">
      {/* Slides — only slide 0 mounts initially so mobile LCP doesn't fetch all 3 heroes at once */}
      {slides.map((s, idx) => {
        if (!visitedSlides.includes(idx)) return null;
        return (
          <div
            key={s.id}
            className={`absolute inset-0 z-0 transition-opacity duration-[1100ms] ease-in-out ${
              idx === current ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <Image
              src={s.image}
              alt={s.title.replace("\n", " ")}
              fill
              loading="eager"
              fetchPriority={idx === 0 ? "high" : "auto"}
              sizes="100vw"
              className="object-cover object-[72%_center] sm:object-right contrast-[1.03] saturate-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#19060A]/80 via-[#19060A]/20 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#19060A]/75 via-[#19060A]/25 to-transparent" />
          </div>
        );
      })}

      {/* Content — Spacious, Uncluttered Maison Framing (immediate paint for optimal LCP) */}
      <div className="relative z-10 flex h-full flex-col justify-end">
        <div className="container mx-auto px-5 md:px-10 max-w-6xl pb-12 sm:pb-16">
          <div className="max-w-lg">
            <p className="mb-2.5 text-[11px] font-black uppercase tracking-[0.24em] text-[#F2DA9C]">
              {slide.eyebrow}
            </p>

            <h1 className="font-editorial mb-3 whitespace-pre-line text-4xl sm:text-5xl md:text-7xl font-bold leading-[1.04] tracking-tight text-white drop-shadow-xl">
              {slide.title}
            </h1>

            <p className="mb-6 text-sm sm:text-base md:text-lg font-medium text-[#FAF6F0] max-w-md leading-relaxed">
              {slide.subline}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="group inline-flex items-center justify-center gap-2.5 rounded-lg bg-gradient-to-r from-[#C8A253] to-[#E5C67D] px-7 py-3.5 shadow-lg shadow-black/35 transition-all hover:brightness-105 active:scale-95"
              >
                <span className="text-[13px] font-extrabold uppercase tracking-[0.12em] text-[#140609]">
                  {t.ctaCatalog}
                </span>
                <ArrowRight className="h-4 w-4 text-[#140609] transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Slide Dots */}
      <div className="absolute bottom-4 left-0 right-0 z-20 flex items-center justify-center gap-1">
        {slides.map((s, i) => (
          <button
            key={s.id}
            onClick={() => {
              selectSlide(i);
              setIsAutoPlaying(false);
              setTimeout(() => setIsAutoPlaying(true), 12000);
            }}
            aria-label={`Slide ${i + 1}`}
            className="min-w-[28px] h-7 px-1.5 flex items-center justify-center cursor-pointer"
          >
            <div
              className={`h-[3px] rounded-full transition-all duration-300 ${
                i === current ? "w-[34px] bg-[#C8A253]" : "w-2 bg-white/30"
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
