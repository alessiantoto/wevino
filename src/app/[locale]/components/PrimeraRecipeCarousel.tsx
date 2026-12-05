"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, Pause, Volume2, VolumeX, ArrowRight, X, 
  Film, ShoppingBag, Compass, ChevronLeft, ChevronRight,
  Sparkles
} from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import Image from "next/image";
import { HOME_VIDEO_REELS, HomeVideoReel } from "@/lib/data/home-videos";
import { cn } from "@/lib/utils";

interface PrimeraRecipeCarouselProps {
  initialVideos?: any[];
  initialProducts?: any[];
}

function ReelCardVideo({ src, poster }: { src: string; poster: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Silently handled if browser restricts autoplay
      });
    }
  }, [src]);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
    />
  );
}

export function PrimeraRecipeCarousel({ initialVideos, initialProducts }: PrimeraRecipeCarouselProps) {
  const locale = useLocale();
  const isEn = locale === "en";

  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const selectedReel = currentIndex !== null ? HOME_VIDEO_REELS[currentIndex] : null;

  // Lock body scroll when modal is open
  useEffect(() => {
    if (selectedReel) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [selectedReel]);

  // Video time update for top progress bar
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    const duration = videoRef.current.duration || 1;
    setProgress((current / duration) * 100);
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const openReel = (index: number) => {
    setCurrentIndex(index);
    setIsPlaying(true);
    setIsMuted(true);
    setProgress(0);
  };

  const nextReel = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex === null) return;
    const nextIdx = (currentIndex + 1) % HOME_VIDEO_REELS.length;
    setCurrentIndex(nextIdx);
    setProgress(0);
    setIsPlaying(true);
  };

  const prevReel = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex === null) return;
    const prevIdx = (currentIndex - 1 + HOME_VIDEO_REELS.length) % HOME_VIDEO_REELS.length;
    setCurrentIndex(prevIdx);
    setProgress(0);
    setIsPlaying(true);
  };

  const [currentPage, setCurrentPage] = useState<number>(1);
  const VIDEOS_PER_PAGE = 4; // Exactly 4 clips per page (2x2 on mobile, 1 row on desktop)
  const totalPages = Math.ceil(HOME_VIDEO_REELS.length / VIDEOS_PER_PAGE);
  const sectionRef = useRef<HTMLElement>(null);

  const currentVideos = HOME_VIDEO_REELS.slice(
    (currentPage - 1) * VIDEOS_PER_PAGE,
    currentPage * VIDEOS_PER_PAGE
  );

  const goToPage = (page: number) => {
    if (page === currentPage) return;
    setCurrentPage(page);
    if (sectionRef.current) {
      const rect = sectionRef.current.getBoundingClientRect();
      // Only gently scroll if the user has scrolled well past the carousel
      if (rect.top < -80) {
        window.scrollTo({ top: window.scrollY + rect.top - 70, behavior: "smooth" });
      }
    }
  };

  return (
    <section ref={sectionRef} className="py-12 sm:py-20 md:py-24 bg-[#0E1508] overflow-hidden relative border-t border-[#4A5D23]/30">
      {/* Cinematic ambient glows */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#C9A875]/10 blur-[150px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#4A5D23]/20 blur-[140px] rounded-full pointer-events-none translate-y-1/3 -translate-x-1/3" />

      <div className="container mx-auto px-4 sm:px-6 md:px-8 relative z-10">
        
        {/* Section Header - Elegant, Balanced & Punchy */}
        <div className="max-w-2xl mx-auto text-center mb-6 sm:mb-8 md:mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 shadow-xs mb-3">
            <Film className="w-3.5 h-3.5 text-[#C9A875]" />
            <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-[#C9A875]">
              {isEn ? "Culinary Video Recipes" : "Rețete Video Culinare"}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight uppercase leading-tight mb-2">
            {isEn ? "Cook with Our Oils" : "Gătește cu Uleiurile Noastre"}
          </h2>

          <p className="text-xs sm:text-sm md:text-base text-zinc-400 font-normal leading-relaxed max-w-lg mx-auto">
            {isEn 
              ? "Quick step-by-step video recipes and gourmet ideas with restaurant taste."
              : "Rețete video rapide și idei gourmet cu gust autentic de restaurant."
            }
          </p>
        </div>

        {/* Video Grid - Exactly 4 clips per view: 2x2 on mobile, 4 columns on desktop */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5 min-h-[320px]">
          {currentVideos.map((reel, idx) => {
            const globalIndex = (currentPage - 1) * VIDEOS_PER_PAGE + idx;
            return (
              <motion.div
                key={reel.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                onClick={() => openReel(globalIndex)}
                className="group relative aspect-[9/16] w-full rounded-2xl sm:rounded-3xl overflow-hidden cursor-pointer border border-white/10 shadow-lg hover:border-[#C9A875] hover:shadow-2xl hover:shadow-[#C9A875]/25 transition-all duration-300 active:scale-[0.98] bg-zinc-950 flex flex-col justify-between will-change-transform"
              >
                {/* Autoplay Video Loop in Background (Silent, Seamless, No Play Button) */}
                <ReelCardVideo src={reel.videoUrl} poster={reel.posterUrl} />

                  {/* Cinematic Vignette (Darker at bottom for title contrast, clear at top) */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent opacity-90 group-hover:opacity-95 transition-opacity pointer-events-none" />

                  {/* Subtle Hover Action Pill (Emerges on hover on desktop, or discreet tap hint) */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-[#C9A875]/50 text-white text-[11px] font-bold flex items-center gap-1.5 shadow-2xl">
                      <Volume2 className="w-3.5 h-3.5 text-[#C9A875]" />
                      <span>{isEn ? "Tap to listen" : "Apasă pentru sunet"}</span>
                    </div>
                  </div>

                  {/* Bottom Title & Action Hint */}
                  <div className="absolute bottom-0 left-0 w-full p-2.5 sm:p-3.5 z-10 pointer-events-none">
                    <h3 className="text-[11px] sm:text-xs md:text-sm font-black text-white leading-tight line-clamp-3 drop-shadow-md group-hover:text-[#FAF7F2] transition-colors mb-1">
                      {isEn ? reel.titleEn : reel.title}
                    </h3>
                    <div className="flex items-center gap-1 text-[9px] sm:text-[10.5px] font-bold text-[#C9A875] group-hover:text-white transition-colors">
                      <span>{isEn ? "Open full recipe" : "Deschide rețeta"}</span>
                      <ArrowRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </motion.div>
              );
            })}
        </div>

        {/* Minimalist Centered Pagination (Clean, No Box, No Useless Text) */}
        {totalPages > 1 && (
          <div className="mt-6 sm:mt-8 flex items-center justify-center gap-1.5">
            <button
              onClick={() => goToPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-[#C9A875] hover:text-[#0D1406] hover:border-[#C9A875] disabled:opacity-20 disabled:pointer-events-none transition-all cursor-pointer"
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
                      ? "bg-[#C9A875] text-[#0D1406] shadow-sm font-black scale-105"
                      : "text-white/70 hover:bg-white/10"
                  )}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-[#C9A875] hover:text-[#0D1406] hover:border-[#C9A875] disabled:opacity-20 disabled:pointer-events-none transition-all cursor-pointer"
              aria-label="Pagina următoare"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Sleek, Compact CTA Button (No giant padding, no useless text) */}
        <div className="mt-5 sm:mt-6 flex justify-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C9A875] hover:bg-[#DEBA87] text-[#141F09] font-black text-xs uppercase tracking-wider transition-all duration-200 shadow-md hover:scale-102 active:scale-95"
          >
            <span>{isEn ? "View Collection" : "Vezi Colecția"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

      </div>

      {/* Modern 9:16 Reels Modal Player with Navigation Arrows */}
      <AnimatePresence>
        {selectedReel && currentIndex !== null && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-3 sm:p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCurrentIndex(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />

            {/* Modal Box - 9:16 Shorts/Reels Style */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              transition={{ type: "spring", stiffness: 350, damping: 28 }}
              className="relative w-full max-w-[400px] h-[85vh] sm:h-[88vh] bg-black border border-[#C9A875]/40 rounded-[2.5rem] overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.95)] z-10 flex flex-col mx-auto"
            >
              {/* Top Story Progress Bar */}
              <div className="absolute top-2 inset-x-4 z-30 flex gap-1 h-1 pointer-events-none">
                <div className="flex-1 bg-white/25 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-white transition-all duration-100 ease-linear rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setCurrentIndex(null)}
                aria-label="Închide"
                className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-black/60 text-white/90 hover:text-white hover:bg-black flex items-center justify-center transition-all cursor-pointer backdrop-blur-md border border-white/15"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Fullscreen Video Player */}
              <div className="absolute inset-0 z-0 bg-black" onClick={togglePlay}>
                <video
                  ref={videoRef}
                  src={selectedReel.videoUrl}
                  poster={selectedReel.posterUrl}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  onTimeUpdate={handleTimeUpdate}
                  className="w-full h-full object-cover"
                />

                {/* Dark Vignettes for UI contrast */}
                <div className="absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-black/95 via-black/50 to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 to-transparent pointer-events-none" />
              </div>

              {/* Top Controls Overlay */}
              <div className="absolute top-5 left-4 right-16 flex items-center justify-between z-20 pointer-events-none">
                <span className="text-[10px] font-black uppercase tracking-wider text-white bg-black/50 px-3 py-1 rounded-full backdrop-blur-md border border-white/15 flex items-center gap-1.5 shadow-xs">
                  <Film className="w-3 h-3 text-[#C9A875]" />
                  <span>#{currentIndex + 1} · {isEn ? selectedReel.tagEn : selectedReel.tag}</span>
                </span>
                
                <button
                  onClick={toggleMute}
                  aria-label={isMuted ? "Activează sunetul" : "Oprește sunetul"}
                  className="pointer-events-auto w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-md border border-white/15 transition-transform active:scale-95 cursor-pointer"
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-white" /> : <Volume2 className="w-4 h-4 text-white" />}
                </button>
              </div>

              {/* In-Modal Previous & Next Reel Buttons */}
              <button
                onClick={prevReel}
                aria-label="Reel anterior"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white border border-white/15 backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextReel}
                aria-label="Reel următor"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white border border-white/15 backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Play / Pause Center Flash Indicator */}
              {!isPlaying && (
                <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                  <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-sm text-white flex items-center justify-center shadow-2xl border border-white/20">
                    <Play className="w-8 h-8 ml-1 fill-current opacity-90" />
                  </div>
                </div>
              )}

              {/* Bottom Content: Title & Universal "View All Products" CTA */}
              <div className="relative z-20 mt-auto flex flex-col p-4 sm:p-5 space-y-3">
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-white leading-tight drop-shadow-md mb-1">
                    {isEn ? selectedReel.titleEn : selectedReel.title}
                  </h3>
                  <p className="text-xs text-zinc-300 font-medium leading-relaxed drop-shadow-sm">
                    {isEn ? selectedReel.descriptionEn : selectedReel.description}
                  </p>
                </div>

                {/* Universal CTA Card - NOT tied to a single product */}
                <div className="bg-white/95 backdrop-blur-md border border-white/20 rounded-2xl p-3 transition-all shadow-xl flex flex-col gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#4A5D23]/10 flex items-center justify-center shrink-0">
                      <Compass className="w-4.5 h-4.5 text-[#4A5D23]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10.5px] font-black uppercase tracking-wider text-[#3A4D13] leading-tight">
                        {isEn ? "Inspired by this recipe?" : "Inspirat de această rețetă?"}
                      </p>
                      <p className="text-[9.5px] text-zinc-600 font-medium truncate mt-0.5">
                        {isEn ? "Discover our complete olive oil collection" : "Descoperă colecția completă Primera Top"}
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/shop"
                    onClick={() => setCurrentIndex(null)}
                    className="w-full h-10 rounded-full bg-[#4A5D23] hover:bg-[#3A4D13] text-white flex items-center justify-center gap-2 text-[11px] font-black tracking-widest uppercase transition-all shadow-md active:scale-95"
                  >
                    <span>{isEn ? "View All Products" : "Vezi Toate Produsele"}</span>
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