"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { ArrowRight, Truck, Leaf, Award } from "lucide-react";

const trust = [
  { icon: Truck, text: "Livrare rapidă în 24-48h din stoc" },
  { icon: Leaf,  text: "100% Extravirgin Presat la Rece (< 20°C)" },
  { icon: Award, text: "Măsline Selecționate din Traiguera, Spania" },
];

const collections = [
  {
    label: "Colecția Mediterana",
    price: "250 Lei",
    href: "/shop?collection=mediterana",
    image: "/images/poze/colectii/mediterana/coperta_mediterana.webp",
    primary: true,
  },
  {
    label: "Colecția Gourmet",
    price: "250 Lei",
    href: "/shop?collection=gourmet",
    image: "/images/poze/colectii/gourmet/coperta_gourmet.webp",
    primary: false,
  },
];

export function PrimeraFinalPush() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      ref={ref}
      className="w-full bg-[#1A200C] py-20 md:py-28 overflow-hidden relative"
    >
      {/* Subtle radial glow */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div
          className="w-[600px] h-[300px] rounded-full opacity-[0.07] blur-[100px]"
          style={{ background: "#C9A875" }}
        />
      </div>

      <div className="relative z-10 container mx-auto px-5 md:px-10 max-w-5xl">
        {/* Eyebrow */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55 }}
          className="text-[10px] font-black uppercase tracking-[0.35em] text-[#C9A875] mb-4 text-center"
        >
          Gata să descoperi diferența?
        </motion.p>

        {/* Headline */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="text-3xl md:text-5xl font-black text-white text-center leading-tight tracking-tight mb-14"
        >
          Ai văzut ce spun clienții.
          <br />
          <span className="text-[#C9A875] italic">Acum e rândul tău.</span>
        </motion.h2>

        {/* Collection cards — side by side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 mb-12">
          {collections.map((col, i) => (
            <motion.div
              key={col.href}
              initial={{ opacity: 0, y: 28 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.15 + i * 0.12 }}
            >
              <Link
                href={col.href}
                className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 hover:bg-white/10 hover:border-[#C9A875]/40 transition-all duration-300"
              >
                {/* Thumbnail */}
                <div className="relative h-14 w-20 rounded-xl overflow-hidden flex-shrink-0">
                  <Image
                    src={col.image}
                    alt={col.label}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-0.5">
                    Set cadou · 5 sticle
                  </p>
                  <p className="text-base font-black text-white truncate">{col.label}</p>
                  <p className="text-sm font-bold text-[#C9A875] mt-0.5">{col.price}</p>
                </div>

                {/* Arrow */}
                <ArrowRight className="h-4 w-4 text-white/30 group-hover:text-[#C9A875] group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Trust strip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.55, delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 border-t border-white/10 pt-10"
        >
          {trust.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2">
              <Icon className="h-3.5 w-3.5 text-[#C9A875] flex-shrink-0" strokeWidth={1.8} />
              <span className="text-[11px] font-medium text-white/50">{text}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}