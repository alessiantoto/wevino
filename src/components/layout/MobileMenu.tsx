"use client";

import { Link, usePathname, useRouter } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { X, ChevronRight, Phone } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { WeVinoLogo } from "./WeVinoLogo";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";
import { LocationLauncher } from "@/components/ui/LocationLauncher";
import { WEVINO_COPY } from "@/lib/i18n-wevino";

interface MobileMenuProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MobileMenu({ isOpen, onOpenChange }: MobileMenuProps) {
  const pathname = usePathname();
  const router = useRouter();
  const lang = useLocale() as WeVinoLang;
  const { setLang, vatMode, setVatMode, businessConfig } = useWeVinoStore();
  const t = WEVINO_COPY[lang].nav;

  const journalLabel =
    lang === "nl"
      ? "Het Journaal"
      : lang === "en"
        ? "The Journal"
        : lang === "de"
          ? "Das Journal"
          : "Le Journal";

  const ordersLabel =
    lang === "nl"
      ? "Mijn Bestellingen"
      : lang === "en"
        ? "My Orders"
        : lang === "de"
          ? "Meine Bestellungen"
          : "Mes Commandes";

  const menuItems = [
    { label: t.catalog, href: "/shop" },
    { label: journalLabel, href: "/blog" },
    { label: t.horeca, href: "/horeca" },
    { label: t.about, href: "/about" },
    { label: t.contact, href: "/contact" },
  ];

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-full sm:max-w-[390px] border-r border-[#5E1724]/15 p-0 flex flex-col overflow-hidden [&>button]:hidden shadow-2xl bg-[#FAF6F0]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#5E1724]/12 bg-white/80">
          <Link href="/" onClick={() => onOpenChange(false)} className="group">
            <WeVinoLogo variant="light" size="md" />
          </Link>
          <button
            onClick={() => onOpenChange(false)}
            className="w-11 h-11 flex items-center justify-center text-[#5E1724] hover:bg-[#5E1724]/10 rounded-lg transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language & VAT Controls (explicitly labeled for 45-70+) */}
        <div className="px-6 py-3.5 border-b border-[#5E1724]/10 bg-[#F3ECE0]/60 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4A3D40]">
              {lang === "nl"
                ? "Taal"
                : lang === "en"
                  ? "Language"
                  : lang === "de"
                    ? "Sprache"
                    : "Langue"}
            </span>
            <div className="inline-flex items-center bg-white border border-[#5E1724]/15 rounded-lg p-0.5 gap-0.5">
              {(["nl", "fr", "en", "de"] as WeVinoLang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={lang === l}
                  onClick={() => {
                    setLang(l);
                    router.replace(pathname, { locale: l });
                  }}
                  className={`min-h-[36px] px-2.5 rounded-md text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                    lang === l
                      ? "bg-[#5E1724] text-white"
                      : "text-[#2D2225] hover:bg-[#FAF6F0] hover:text-[#5E1724]"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4A3D40]">
              {lang === "nl"
                ? "Prijzen"
                : lang === "en"
                  ? "Prices"
                  : lang === "de"
                    ? "Preise"
                    : "Prix"}
            </span>
            <div
              role="group"
              aria-label={
                lang === "nl"
                  ? "BTW weergave"
                  : lang === "en"
                    ? "VAT display"
                    : lang === "de"
                      ? "MwSt.-Anzeige"
                      : "Affichage TVA"
              }
              className="inline-flex items-center bg-white border border-[#5E1724]/15 rounded-lg p-0.5 gap-0.5"
            >
              {(
                [
                  {
                    mode: "incl",
                    label:
                      lang === "nl"
                        ? "Incl. btw"
                        : lang === "en"
                          ? "Incl. VAT"
                          : lang === "de"
                            ? "MwSt. inkl."
                            : "TVAC 21%",
                  },
                  {
                    mode: "excl",
                    label:
                      lang === "nl"
                        ? "Excl. btw"
                        : lang === "en"
                          ? "Excl. VAT"
                          : lang === "de"
                            ? "Exkl. MwSt."
                            : "HTVA",
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.mode}
                  type="button"
                  aria-pressed={vatMode === opt.mode}
                  onClick={() => setVatMode(opt.mode)}
                  className={`min-h-[36px] px-3 rounded-md text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                    vatMode === opt.mode
                      ? "bg-[#5E1724] text-white"
                      : "text-[#2D2225] hover:bg-[#FAF6F0] hover:text-[#5E1724]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Editorial Navigation */}
        <nav className="flex-1 overflow-y-auto px-6 py-3 divide-y divide-[#5E1724]/10">
          {menuItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href as any}
                onClick={() => onOpenChange(false)}
                className={`group flex items-center justify-between min-h-[52px] py-3.5 px-3 -mx-3 rounded-lg transition-colors ${isActive
                    ? "bg-[#5E1724] text-white"
                    : "text-[#190D10] hover:bg-[#5E1724]/[0.06]"
                  }`}
              >
                <span className="font-editorial text-xl font-semibold tracking-tight">
                  {item.label}
                </span>
                <ChevronRight
                  className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 ${isActive ? "text-[#E8CFA0]" : "text-[#5E1724]/50"
                    }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Quiet Maison Footer */}
        <div className="px-6 py-4 border-t border-[#5E1724]/12 bg-[#EFE7DA]/70 flex flex-col gap-2.5 text-xs">
          <div className="flex items-center justify-between gap-2 text-[#2D2225] font-semibold">
            <LocationLauncher variant="link" label={businessConfig.city} />
            <Link
              href="/orders"
              onClick={() => onOpenChange(false)}
              className="text-[#5E1724] font-bold hover:underline"
            >
              {ordersLabel}
            </Link>
          </div>
          <a
            href={`tel:${businessConfig.phone.replace(/[^\d+]/g, "")}`}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#5E1724] hover:underline py-1"
          >
            <Phone className="w-4 h-4 shrink-0" />
            <span>{businessConfig.phone}</span>
          </a>
        </div>
      </SheetContent>
    </Sheet>
  );
}
