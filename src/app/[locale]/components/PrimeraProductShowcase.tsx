"use client";

import { motion } from "framer-motion";
import { Link } from "@/i18n/routing";
import { ArrowRight, Leaf } from "lucide-react";
import { useLocale } from "next-intl";

const stats = [
  { value: "< 0.2%", label: "Aciditate" },
  { value: "100%", label: "Extravirgin" },
  { value: "< 24h", label: "Presat la Rece" },
];

export function PrimeraProductShowcase() {
  const locale = useLocale();
  const isEn = locale === "en";

  return (
    <section className="bg-[#faf9f6] py-20 md:py-28 overflow-hidden" id="shop">
      <div className="container mx-auto max-w-5xl px-6 md:px-10">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-14 md:mb-18"
        >
          <p className="mb-3 text-[10px] font-black uppercase tracking-[0.35em] text-[#4A5D23]">
            {isEn ? "Liquid Gold" : "Aurul Lichid"}
          </p>
          <h2 className="text-4xl md:text-6xl font-black tracking-tight text-[#1A200C] leading-[1.05] max-w-xl">
            {isEn
              ? <>Un ulei. <span className="italic text-[#4A5D23]">Fără compromisuri.</span></>
              : <>Un ulei. <span className="italic text-[#4A5D23]">Fără compromisuri.</span></>}
          </h2>
        </motion.div>

        {/* ── Stats Row ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mb-14 grid grid-cols-3 gap-4 md:gap-8 border-y border-[#1A200C]/10 py-8"
        >
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl md:text-5xl font-black text-[#4A5D23] tracking-tight">{s.value}</p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-[#1A200C]/40">{s.label}</p>
            </div>
          ))}
        </motion.div>

        {/* ── Description + CTA ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-8"
        >
          <p className="max-w-md text-base md:text-lg font-medium leading-relaxed text-[#1A200C]/60">
            {isEn
              ? "Cold-pressed within hours of harvest. Every bottle captures the antioxidants, polyphenols, and pure character of Spanish millennial olive groves."
              : "Presat la rece în câteva ore de la recoltare. Fiecare sticlă capturează antioxidanții, polifenolii și caracterul pur al livezilor milenare spaniole."}
          </p>

          <div className="flex flex-col items-start md:items-end gap-4">
            <Link
              href="/shop"
              className="group inline-flex items-center gap-3 rounded-full bg-[#4A5D23] px-8 py-4 text-xs font-black uppercase tracking-[0.2em] text-white transition-all duration-300 hover:bg-[#1A200C] hover:scale-105 shadow-lg shadow-[#4A5D23]/20"
            >
              {isEn ? "Shop Now" : "Cumpără Acum"}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#1A200C]/60">
              <Leaf className="h-3.5 w-3.5 text-[#4A5D23]" />
              {isEn ? "100% Spanish Harvest · Traiguera" : "100% Recoltă Spaniolă · Traiguera"}
            </span>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
