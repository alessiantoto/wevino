"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, Droplet, X, Play } from "lucide-react";
import { useRef, useState } from "react";
import { useLocale } from "next-intl";

export function VideoCarousel() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const locale = useLocale();
  const [selectedVideo, setSelectedVideo] = useState<any>(null);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -350, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 350, behavior: 'smooth' });
    }
  };

  // Mock videos (can be replaced with actual gourmet videos)
  const videos = [
    {
      id: 1,
      video: "/videos/gourmet_1.mp4",
      name: "Chef's Touch"
    },
    {
      id: 2,
      video: "/videos/gourmet_2.mp4",
      name: "Salad Dressing"
    },
    {
      id: 3,
      video: "/videos/gourmet_3.mp4",
      name: "Fresh Harvest"
    },
    {
      id: 4,
      video: "/videos/gourmet_4.mp4",
      name: "Bruschetta"
    },
  ];

  return (
    <>
      <section className="w-full bg-white py-16 md:py-24 overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          
          {/* Header Section */}
          <div className="flex flex-col md:flex-row items-center justify-between mb-12 md:mb-16 gap-6">
            <div className="text-center md:text-left">
              <motion.h2 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="text-3xl md:text-5xl font-black text-[#3A4D13] uppercase tracking-tight"
              >
                {({ fr: 'Accords & Dégustation', nl: 'Wijn & Gastronomie', en: 'Culinary Inspiration', de: 'Wein & Kulinarik' } as Record<string, string>)[locale] || 'Culinary Inspiration'}
              </motion.h2>
              <motion.div 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="flex items-center justify-center md:justify-start gap-2 mt-4"
              >
                <Droplet className="w-5 h-5 text-[#C9A875]" />
                <p className="text-xs md:text-sm font-bold text-[#4A5D23] uppercase tracking-widest">
                  {({ fr: 'Idées d\'accords & Vidéos', nl: 'Gerechtideeën & Video\'s', en: 'Recipes & Video Pairings', de: 'Rezepte & Video-Empfehlungen' } as Record<string, string>)[locale] || 'Recipes & Video Pairings'}
                </p>
              </motion.div>
            </div>

            {/* Desktop Controls */}
            <div className="hidden md:flex gap-3">
              <button 
                onClick={scrollLeft}
                className="w-12 h-12 rounded-full border border-[#4A5D23]/20 flex items-center justify-center hover:bg-[#F8F5F0] transition-colors text-[#4A5D23]"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button 
                onClick={scrollRight}
                className="w-12 h-12 rounded-full bg-[#4A5D23] flex items-center justify-center hover:bg-[#3A4D13] transition-colors text-white"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Carousel Container */}
          <div className="relative -mx-4 md:mx-0 px-4 md:px-0">
            <div 
              ref={scrollContainerRef}
              className="grid grid-rows-1 grid-flow-col gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-8"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {videos.map((vid, idx) => (
                <VideoCard key={vid.id} vid={vid} idx={idx} onClick={() => setSelectedVideo(vid)} />
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* Fullscreen Video Modal */}
      <AnimatePresence>
        {selectedVideo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 p-4"
            onClick={() => setSelectedVideo(null)}
          >
            <button 
              onClick={(e) => { e.stopPropagation(); setSelectedVideo(null); }}
              className="absolute top-6 right-6 w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors z-[110]"
            >
              <X className="w-6 h-6 text-white" />
            </button>
            
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-[450px] aspect-[9/16] bg-[#3A4D13] rounded-2xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Fallback pattern if video doesn't exist yet */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white/50 z-0">
                <Play className="w-12 h-12 mb-2" />
                <span className="text-xs font-bold uppercase tracking-widest">{selectedVideo.name}</span>
                <span className="text-[10px] mt-2 bg-black/30 px-3 py-1 rounded-full">Video coming soon</span>
              </div>
              
              <video
                src={selectedVideo.video}
                autoPlay
                controls
                playsInline
                className="w-full h-full object-contain relative z-10"
                onError={(e) => {
                  // Hide video element if video fails to load, showing fallback
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="absolute top-4 left-4 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 pointer-events-none z-20">
                <span className="text-white font-bold tracking-widest uppercase text-xs">{selectedVideo.name}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function VideoCard({ vid, idx, onClick }: { vid: any, idx: number, onClick: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: idx * 0.1 }}
      className="relative flex-none w-[220px] md:w-[280px] aspect-[9/16] rounded-2xl overflow-hidden snap-center cursor-pointer group shadow-lg bg-[#F8F5F0] border border-[#4A5D23]/10"
      onClick={onClick}
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center text-[#4A5D23]/30">
         <Play className="w-12 h-12 mb-2" />
      </div>
      
      <video
        src={vid.video}
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-full object-cover relative z-10 opacity-90 group-hover:opacity-100 transition-opacity duration-500"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
      
      <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end items-start z-20 h-1/2">
        <p className="text-white font-bold text-xl tracking-tight mb-1 drop-shadow-md">{vid.name}</p>
        <div className="flex items-center gap-1 text-[#C9A875]">
          <Play className="w-3 h-3 fill-current" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Play Video</span>
        </div>
      </div>
    </motion.div>
  );
}
