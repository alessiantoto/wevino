"use client";

import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { WEVINO_BLOG_CATEGORIES } from "@/lib/data/wevino-blog-meta";
import type { WeVinoBlogPost } from "@/lib/data/wevino-blog-types";
import { calcReadTime } from "@/lib/blog-utils";
import type { WeVinoLang } from "@/store/useWeVinoStore";

export type BlogPostPreview = Omit<WeVinoBlogPost, "content"> & {
  content?: WeVinoBlogPost["content"];
  readMinutesByLang?: Record<WeVinoLang, string>;
};

export function HomeJournalPreview({ posts }: { posts?: BlogPostPreview[] }) {
  const lang = useLocale() as WeVinoLang;
  const featuredPosts = (posts || []).slice(0, 3);

  const headerCopy = {
    fr: {
      eyebrow: "LE JOURNAL WEVINO",
      title: "Conseils de Cave & Accords",
      cta: "Lire tout le journal",
      readMore: "Lire l'article",
    },
    nl: {
      eyebrow: "HET JOURNAAL WEVINO",
      title: "Kelderadvies & Foodpairing",
      cta: "Lees alle artikels",
      readMore: "Lees artikel",
    },
    en: {
      eyebrow: "THE WEVINO JOURNAL",
      title: "Cellar Notes & Pairings",
      cta: "Read the journal",
      readMore: "Read article",
    },
    de: {
      eyebrow: "DAS WEVINO JOURNAL",
      title: "Kellerwissen & Speisebegleitung",
      cta: "Alle Artikel lesen",
      readMore: "Artikel lesen",
    },
  }[lang];

  return (
    <section className="py-12 sm:py-16 bg-[#FAF6F0] border-t border-[#5E1724]/10">
      <div className="container mx-auto px-4 md:px-8 max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-7 gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#5E1724] mb-1.5 inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{headerCopy.eyebrow}</span>
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#190D10] leading-tight">
              {headerCopy.title}
            </h2>
          </div>

          <Link
            href="/blog"
            className="hidden md:inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:text-[#3D0E17] w-fit"
          >
            <span>{headerCopy.cta}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {featuredPosts.map((post) => {
            const catMeta = WEVINO_BLOG_CATEGORIES[post.category];
            const readTime =
              post.readMinutesByLang?.[lang] ||
              calcReadTime(post.content?.[lang] || "");
            return (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}` as any}
                className="group rounded-xl bg-white hover:bg-[#F7F1E7] border border-[#5E1724]/12 hover:border-[#5E1724]/40 p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#5E1724]">
                    <span className="uppercase tracking-wider">
                      {catMeta.label[lang]}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[#5B4D50]">
                      <Clock className="w-3.5 h-3.5" />
                      {readTime}
                    </span>
                  </div>

                  <h3 className="font-editorial text-xl font-bold text-[#190D10] group-hover:text-[#5E1724] transition-colors leading-snug">
                    {post.title[lang]}
                  </h3>

                  <p className="text-sm text-[#3D3134] leading-relaxed line-clamp-3">
                    {post.excerpt[lang]}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] pt-2 border-t border-[#5E1724]/10">
                  <span>{headerCopy.readMore}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>

        <div className="mt-6 md:hidden">
          <Link
            href="/blog"
            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-white border border-[#5E1724]/20 text-xs font-extrabold uppercase tracking-wider text-[#5E1724] hover:border-[#5E1724] transition-colors"
          >
            <span>{headerCopy.cta}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
