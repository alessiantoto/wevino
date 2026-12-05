"use client";

import { Link, usePathname } from "@/i18n/routing";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { WeVinoLogo } from "./WeVinoLogo";
import { useCartStore } from "@/store/useCartStore";
import dynamic from "next/dynamic";
import { useWeVinoStore } from "@/store/useWeVinoStore";
import { WEVINO_COPY } from "@/lib/i18n-wevino";
import type { ShippingPlatformConfig } from "@/app/actions/shipping";

const MobileMenu = dynamic(
  () => import("./MobileMenu").then((mod) => mod.MobileMenu),
  { ssr: false }
);

export function Navbar({ shippingConfig }: { shippingConfig?: ShippingPlatformConfig }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { items } = useCartStore();
  const { lang } = useWeVinoStore();
  const [mounted, setMounted] = useState(false);

  const pathname = usePathname();
  const t = WEVINO_COPY[lang].nav;

  const isRootPath = pathname === "/" || pathname === "";
  const isHeroPath = isRootPath;

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  const journalLabel =
    lang === "nl"
      ? "Het Journaal"
      : lang === "en"
        ? "The Journal"
        : lang === "de"
          ? "Das Journal"
          : "Le Journal";

  const navLinks = [
    { href: "/", label: t.home },
    { href: "/shop", label: t.catalog },
    { href: "/blog", label: journalLabel },
    { href: "/horeca", label: t.horeca },
    { href: "/about", label: t.about },
    { href: "/contact", label: t.contact },
  ];

  return (
    <>
      <div className="relative">
        <header className="fixed top-0 left-0 right-0 z-[100] w-full">
          <AnnouncementBarPlaceholder shippingConfig={shippingConfig} />

          <div
            className={`w-full bg-[#FAF6F0]/96 backdrop-blur-md border-b border-[#5E1724]/12 transition-shadow duration-200 ${
              isScrolled ? "shadow-[0_4px_20px_-6px_rgba(20,6,9,0.1)]" : ""
            }`}
          >
            <div className="container mx-auto max-w-7xl px-4 md:px-8 h-16 md:h-[68px] grid grid-cols-3 lg:grid-cols-[auto_1fr_auto] items-center gap-4">
              {/* Mobile menu button / Desktop Brand */}
              <div className="flex items-center justify-start">
                <button
                  className="lg:hidden flex items-center justify-center w-10 h-10 text-[#190D10] hover:text-[#5E1724] active:scale-90 transition-all"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  aria-label="Toggle menu"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>

                <Link href="/" className="hidden lg:flex items-center group py-1">
                  <WeVinoLogo variant="light" size="md" />
                </Link>
              </div>

              {/* Mobile Center Logo / Desktop Nav Links */}
              <div className="flex items-center justify-center">
                <Link href="/" className="flex lg:hidden items-center group py-1">
                  <WeVinoLogo variant="light" size="sm" showSubtitle={false} />
                </Link>

                <nav className="hidden lg:flex items-center gap-4 xl:gap-6 font-sans text-[11px] font-bold tracking-[0.11em] xl:tracking-[0.14em] uppercase whitespace-nowrap">
                  {navLinks.map((item) => {
                    const isActive =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href as any}
                        className="group relative py-2 flex items-center"
                      >
                        <span
                          className={`transition-colors duration-200 ${
                            isActive
                              ? "text-[#5E1724]"
                              : "text-[#2A161B]/85 hover:text-[#5E1724]"
                          }`}
                        >
                          {item.label}
                        </span>
                        <span
                          className={`absolute bottom-0 left-0 h-[1.5px] bg-[#5E1724] transition-all duration-300 ${
                            isActive ? "w-full" : "w-0 group-hover:w-full"
                          }`}
                        />
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Right Control: Clean Cart CTA balanced with Left Logo / Menu */}
              <div className="flex items-center justify-end">
                <Link
                  href="/cart"
                  aria-label={t.cart}
                  title={t.cart}
                  className="group inline-flex items-center justify-center cursor-pointer no-underline shrink-0"
                >
                  {/* Mobile: Minimalist bag icon matching left hamburger, crisp corner badge when cart has items */}
                  <span className="relative lg:hidden flex items-center justify-center w-10 h-10 text-[#190D10] group-hover:text-[#5E1724] active:scale-95 transition-all">
                    <ShoppingBag className="w-[22px] h-[22px]" strokeWidth={1.65} />
                    {mounted && totalItems > 0 && (
                      <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#5E1724] text-[#DFC078] border-[1.5px] border-[#FAF6F0] text-[10px] font-bold tabular-nums flex items-center justify-center leading-none">
                        {totalItems}
                      </span>
                    )}
                  </span>

                  {/* Desktop: Tailored luxury button (quiet outline when empty, rich burgundy + gold count when populated) */}
                  <span
                    className={`hidden lg:inline-flex items-center justify-center gap-2 h-9 px-3.5 rounded-lg text-[11px] font-bold tracking-[0.12em] uppercase transition-all ${
                      mounted && totalItems > 0
                        ? "bg-[#5E1724] hover:bg-[#3D0E17] text-[#FAF6F0] border border-[#5E1724]"
                        : "bg-white/75 hover:bg-[#5E1724] text-[#190D10] hover:text-white border border-[#5E1724]/20 hover:border-[#5E1724]"
                    }`}
                  >
                    <ShoppingBag
                      className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                        mounted && totalItems > 0
                          ? "text-[#DFC078]"
                          : "text-[#5E1724] group-hover:text-[#DFC078]"
                      }`}
                      strokeWidth={1.8}
                    />
                    <span>{t.cart}</span>
                    {mounted && totalItems > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 rounded bg-[#DFC078] text-[#190D10] text-[10px] font-extrabold tabular-nums flex items-center justify-center leading-none">
                        {totalItems}
                      </span>
                    )}
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </header>

        <MobileMenu isOpen={mobileMenuOpen} onOpenChange={setMobileMenuOpen} />
      </div>

      {!isHeroPath && !pathname.includes("/product/") && (
        <div className="h-[102px] md:h-[106px]" />
      )}
    </>
  );
}

import { AnnouncementBar } from "./AnnouncementBar";
function AnnouncementBarPlaceholder({
  shippingConfig,
}: {
  shippingConfig?: ShippingPlatformConfig;
}) {
  return <AnnouncementBar initialConfig={shippingConfig} />;
}
