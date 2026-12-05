"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, ArrowRight, Zap, Bell, Check, Sparkles, Globe } from "lucide-react";
import { subscribeToNewsletter } from "@/app/actions/newsletter";
import { useTranslations } from "next-intl";
import Image from "next/image";

interface TimeLeft {
  hours: number;
  minutes: number;
  seconds: number;
}

export function ComingSoon() {
  const t = useTranslations("Promo"); // Reusing translations or providing fallbacks
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ hours: 0, minutes: 0, seconds: 0 });
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  useEffect(() => {
    // Target: Wednesday, April 8, 2026, 18:00:00 Warsaw Time (CEST / UTC+2)
    // 18:00 CEST = 16:00 UTC
    const targetDate = new Date("2026-04-08T16:00:00Z");

    const timer = setInterval(() => {
      const now = new Date();
      const difference = targetDate.getTime() - now.getTime();

      if (difference <= 0) {
        clearInterval(timer);
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
      } else {
        const hours = Math.floor(difference / (1000 * 60 * 60));
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);
        setTimeLeft({ hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus("submitting");
    try {
      const res = await subscribeToNewsletter(name || "Primera Top Drop", email, "ro", "coming-soon");
      if (res.success) setStatus("success");
      else setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="h-screen w-screen bg-[#050505] text-white flex flex-col items-center justify-between p-6 md:p-12 relative overflow-hidden font-sans fixed inset-0">
      {/* Ultra-Modern Mesh Gradient & Watermark */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[60%] h-[60%] bg-primary/20 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[50%] h-[50%] bg-zinc-800/20 rounded-full blur-[120px]" />

        {/* Subtle Gear Watermark - Optimized LCP */}
        <div className="absolute inset-0 z-0 opacity-10 grayscale brightness-50">
          <Image
            src="/images/products/apolo_cutii_jeleuri.webp"
            alt="Primera Top"
            fill
            priority
            loading="eager"
            className="object-contain object-center scale-150 rotate-12"
            {...({ fetchPriority: "high" } as any)}
          />
        </div>

        {/* Removed broken external noise.svg to fix 403 Forbidden console error */}
        <div className="absolute inset-0 bg-black/40 pointer-events-none" />
      </div>

      {/* Header / Brand */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex flex-col items-center"
      >
        <Image
          src="/images/logos/logo_primera_mass.webp"
          alt="Primera Top"
          width={160}
          height={40}
          className="h-6 md:h-8 w-auto object-contain opacity-40 mb-3"
          priority
        />
        <div className="h-[1px] w-8 bg-primary/40" />
      </motion.div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-4xl w-full">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4"
        >
          <span className="relative flex h-2 w-2">
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          <span className="text-[8px] font-black uppercase tracking-[0.4em] text-primary">Live Drop Access</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-[14vw] md:text-[7rem] lg:text-[8rem] font-black uppercase tracking-tighter leading-[0.85] italic mb-4 select-none"
        >
          ELITE<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-b from-primary to-orange-700">LEVEL</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-zinc-500 text-[9px] md:text-[11px] font-black uppercase tracking-[0.4em] max-w-sm md:max-w-none px-4"
        >
          THE NEW STANDARD IN HEALTH & WELLNESS DROPS WEDNESDAY.
        </motion.p>
      </div>

      {/* Countdown - Compacted */}
      <div className="relative z-10 flex justify-center gap-4 md:gap-16 w-full">
        {[
          { label: "HRS", value: timeLeft.hours },
          { label: "MIN", value: timeLeft.minutes },
          { label: "SEC", value: timeLeft.seconds },
        ].map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 + idx * 0.1, type: "spring", stiffness: 100 }}
            className="flex flex-col items-center"
          >
            <div className="text-6xl md:text-[10rem] lg:text-[12rem] font-black tracking-tighter tabular-nums leading-none mb-2 select-none">
              {item.value < 10 ? `0${item.value}` : item.value}
            </div>
            <div className="px-2 py-1 bg-white/5 border border-white/10 rounded-md">
              <span className="text-[7px] md:text-[9px] font-black uppercase tracking-[0.4em] text-zinc-500">
                {item.label}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Signup Card - More Compact */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="relative z-10 w-full max-w-lg bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-6 md:p-8"
      >
        {status !== "success" ? (
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight italic">IT WILL SELL OUT FAST</h2>
              <p className="text-zinc-500 text-[10px] md:text-xs font-medium">Be the first to know when we go live.</p>
            </div>

            <form onSubmit={handleSubmit} className="w-full space-y-3">
              <div className="grid grid-cols-1 gap-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="YOUR NAME"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 md:py-4 text-white font-black text-[10px] tracking-widest placeholder-zinc-800 focus:outline-none focus:border-primary/50 transition-all"
                />
                <div className="relative flex items-center">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="YOUR EMAIL"
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-5 py-3 md:py-4 text-white font-black text-[10px] tracking-widest placeholder-zinc-800 focus:outline-none focus:border-primary/50 transition-all pr-14"
                  />
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    aria-label="Subscribe to newsletter"
                    className="absolute right-1.5 p-2 md:p-3 bg-primary text-black rounded-lg hover:bg-white transition-all active:scale-90 disabled:opacity-50"
                  >
                    <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                </div>
              </div>
            </form>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-4 py-4"
          >
            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 animate-pulse">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <div className="text-center">
              <h2 className="text-xl font-black uppercase tracking-tighter italic">YOU'RE ON THE LIST</h2>
              <p className="text-zinc-500 text-[10px] font-medium uppercase tracking-widest">CHECK YOUR INBOX SOON</p>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Global Stats - Minimized */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="relative z-10 flex justify-center gap-8 md:gap-12 opacity-30 grayscale pb-2"
      >
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-black tracking-widest uppercase">WORLDWIDE SHIPPING AVAILABLE</span>
        </div>
      </motion.div>

      {/* Massive Background Typography */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[45vw] font-black text-white/[0.01] select-none pointer-events-none uppercase italic tracking-tighter leading-none z-0">
        PRIMERA TOP
      </div>
    </div>
  );
}
