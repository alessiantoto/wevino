"use client";

import { useState, useSyncExternalStore } from "react";
import { Share2, Check, Copy, MessageCircle } from "lucide-react";
import { buildLocaleUrl } from "@/lib/seo-alternates";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";

interface BlogShareBarProps {
  title: string;
  slug: string;
  initialLocale?: WeVinoLang;
}

const SHARE_COPY: Record<
  WeVinoLang,
  { share: string; copy: string; copied: string }
> = {
  fr: {
    share: "Partager :",
    copy: "Copier le lien",
    copied: "Lien copié !",
  },
  nl: {
    share: "Delen:",
    copy: "Link kopiëren",
    copied: "Link gekopieerd!",
  },
  en: {
    share: "Share:",
    copy: "Copy link",
    copied: "Link copied!",
  },
  de: {
    share: "Teilen:",
    copy: "Link kopieren",
    copied: "Link kopiert!",
  },
};

const emptySubscribe = () => () => {};

export function BlogShareBar({
  title,
  slug,
  initialLocale,
}: BlogShareBarProps) {
  const [copied, setCopied] = useState(false);
  const storeLang = useWeVinoStore((s) => s.lang);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const lang: WeVinoLang = mounted
    ? storeLang
    : initialLocale ?? "fr";
  const copy = SHARE_COPY[lang] ?? SHARE_COPY.fr;

  const url = buildLocaleUrl(`/blog/${slug}`, lang);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(`${title} — ${url}`);
    window.open(
      `https://api.whatsapp.com/send?text=${text}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="flex items-center gap-2.5 flex-wrap">
      <span className="text-[11px] font-black text-[#66585B] uppercase tracking-[0.16em] flex items-center gap-1.5 mr-1">
        <Share2 size={13} className="text-[#5E1724]" />
        <span>{copy.share}</span>
      </span>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-[#FAF6F0] text-xs font-bold transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check size={13} className="text-[#DFC078]" />
            <span>{copy.copied}</span>
          </>
        ) : (
          <>
            <Copy size={13} className="text-[#DFC078]" />
            <span>{copy.copy}</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleWhatsApp}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B6B5F] hover:bg-[#08544B] text-white text-xs font-bold transition-colors cursor-pointer"
      >
        <MessageCircle size={13} />
        <span>WhatsApp</span>
      </button>
    </div>
  );
}
