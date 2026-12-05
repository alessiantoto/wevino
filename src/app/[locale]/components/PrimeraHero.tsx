"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { ArrowRight } from "lucide-react";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { WEVINO_COPY } from "@/lib/i18n-wevino";

export function PrimeraHero() {
  const lang = useWeVinoStore((s) => s.lang);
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
      image: "/images/wine/hero-burgundy.jpg",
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
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(next, 6800);
    return () => clearInterval(timer);
  }, [isAutoPlaying, next]);

  const slide = slides[current];

  return (
    <section className="relative min-h-[520px] h-[68svh] sm:h-[82svh] md:h-[90svh] w-full overflow-hidden bg-[#260B11]">
      {/* Slides */}
      {slides.map((s, idx) => (
        <div
          key={s.id}
          className={`absolute inset-0 z-0 transition-opacity duration-[1300ms] ease-in-out ${
            idx === current ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        >
          <Image
            src={s.image}
            alt={s.title.replace("\n", " ")}
            fill
            priority={idx === 0}
            sizes="100vw"
            className={`object-cover brightness-115 contrast-[1.03] saturate-[1.06] transition-transform duration-[10000ms] ease-out ${
              idx === current ? "scale-100" : "scale-105"
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#240910]/85 via-[#240910]/20 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#240910]/60 via-[#240910]/15 to-transparent" />
        </div>
      ))}

      {/* Content — Spacious, Uncluttered Maison Framing */}
      <div className="relative z-10 flex h-full flex-col justify-end">
        <div className="container mx-auto px-5 md:px-10 max-w-6xl pb-12 sm:pb-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${lang}-${current}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="max-w-lg"
            >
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
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Slide Dots */}
      <div className="absolute bottom-5 left-0 right-0 z-20 flex items-center justify-center gap-3">
        {slides.map((s, i) => (
          <button
            key={s.id}
            onClick={() => {
              setCurrent(i);
              setIsAutoPlaying(false);
              setTimeout(() => setIsAutoPlaying(true), 12000);
            }}
            aria-label={`Slide ${i + 1}`}
            className="h-4 flex items-center cursor-pointer"
          >
            <motion.div
              animate={{ width: i === current ? 34 : 8 }}
              className={`h-[3px] rounded-full ${
                i === current ? "bg-[#C8A253]" : "bg-white/30"
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
