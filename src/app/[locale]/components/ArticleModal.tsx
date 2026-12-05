"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import Image from "next/image";
import { BlogPost } from "@/lib/data/blog";

interface ArticleModalProps {
  article: BlogPost | null;
  onClose: () => void;
  isRo: boolean;
}

export function ArticleModal({ article, onClose, isRo }: ArticleModalProps) {
  if (!article) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-12">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        
        <motion.div
          initial={{ opacity: 0, y: 100, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 100, scale: 0.95 }}
          className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col z-10"
        >
          {/* Header Image */}
          <div className="relative w-full h-64 md:h-80 flex-shrink-0">
            <Image
              src={article.image}
              alt={article.title}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            
            <button
              onClick={onClose}
              className="absolute top-6 right-6 w-10 h-10 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="absolute bottom-6 left-6 right-6">
              <div className="flex items-center gap-3 text-xs font-bold tracking-widest text-white/80 uppercase mb-3">
                <span>{article.date}</span>
                <span className="w-1 h-1 bg-white/50 rounded-full" />
                <span>{article.author}</span>
                <span className="w-1 h-1 bg-white/50 rounded-full" />
                <span>{article.readTime}</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white leading-tight">
                {article.title}
              </h2>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 md:p-10">
            <div 
              className="prose prose-zinc max-w-none prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tight prose-p:font-medium prose-p:leading-relaxed"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
            
            <div className="mt-8 pt-6 border-t border-zinc-100 flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                Primera Top Editorial
              </span>
              <a 
                href={`/blog/${article.slug}`}
                className="inline-flex items-center gap-2 bg-[#4A5D23] text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-[#3d4d1d] transition-colors shadow-sm"
              >
                {isRo ? "Deschide pe pagină întreagă →" : "Open full page →"}
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
