"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export function LegalGuaranteeNotice({ className = '' }: { className?: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* The Link that opens the modal */}
      <button 
        onClick={(e) => { e.preventDefault(); setIsOpen(true); }}
        className={`inline-flex items-center text-[10px] md:text-xs font-bold uppercase tracking-wider text-[#4A5D23] hover:text-[#3A4D13] transition-colors border border-[#4A5D23]/30 hover:border-[#4A5D23] px-3 py-1.5 rounded bg-transparent ${className}`}
      >
        Drepturile tale privind garanția legală
      </button>

      {/* The Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[90vh]"
            >
              <button 
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 p-2 bg-black/5 hover:bg-black/10 rounded-full transition-colors z-20"
              >
                <X className="w-5 h-5 text-black" />
              </button>
              
              <div className="p-4 sm:p-8 flex flex-col items-center flex-1 overflow-y-auto">
                <div className="w-full h-full min-h-[400px] sm:min-h-[500px] relative">
                   <Image
                     src="/images/compliance/notificare-armonizata.png"
                     alt="Notificare Armonizată Garanție Legală"
                     fill
                     unoptimized
                     className="object-contain"
                   />
                </div>
              </div>
              
              <div className="bg-zinc-50 p-4 sm:px-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs text-zinc-500 font-medium text-center sm:text-left">
                  Pentru mai multe detalii, accesați portalul oficial al Uniunii Europene.
                </span>
                <a 
                  href="https://europa.eu/youreurope/garantii" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 bg-[#003399] hover:bg-[#002266] text-white px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Europa.eu / Garanții
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
