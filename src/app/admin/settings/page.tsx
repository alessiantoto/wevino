"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { 
  Settings as SettingsIcon, 
  AlertTriangle, 
  Loader2, 
  KeyRound, 
  ShieldAlert, 
  ShieldCheck, 
  Trash2, 
  Plus, 
  TrendingUp, 
  Calendar, 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown, 
  Check, 
  X, 
  UserCheck, 
  FileText, 
  Gift, 
  UploadCloud, 
  ExternalLink, 
  Truck, 
  CreditCard, 
  Package, 
  Banknote,
  Users,
  CheckCircle2,
  Info,
  Sparkles,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Edit2,
  Save
} from 'lucide-react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addHours, 
  addDays, 
  isValid 
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  getMaintenanceMode, 
  toggleMaintenanceMode, 
  setMaintenancePassword, 
  getMaintenanceEndDate, 
  setMaintenanceEndDate, 
  getExchangeRates, 
  setExchangeRates,
  getOrderPrefixSetting,
  setOrderPrefixSetting,
  getPopupSettings,
  updatePopupSettings,
  uploadGuidePdfFile,
  PopupSettingsConfig,
  getCheckoutControls,
  updateCheckoutControls,
  CheckoutControlsConfig,
  runAdminMediaAudit
} from '@/app/actions/admin-settings';
import type { OrphanAuditResult } from '@/lib/media-cleanup';
import { getCoupons, CouponData } from '@/app/actions/coupons';
import { getAdminUsers, addAdminUser, removeAdminUser } from '@/app/actions/admin-users';
import { updateAdminPassword } from '@/app/actions/admin-auth';
import { getSiteSetting, updateSiteSetting } from '@/app/actions/settings';
import { getShippingRates, updateShippingRate, addShippingRate, deleteShippingRate } from '@/app/actions/shipping-rates';
import { ALLOWED_SHIPPING_COUNTRIES, SHIPPING_RATES, COUNTRY_SERVICES } from '@/lib/shipping-config';
import { COUNTRY_OPTIONS } from '@/utils/shipping';
import { WeVinoBusinessTab } from './WeVinoBusinessTab';
import { getWeVinoAdminBusinessConfigAction, saveWeVinoBusinessConfigAction } from '@/app/actions/wevino-settings';
import toast from 'react-hot-toast';
import Link from 'next/link';

const COUNTRY_NAMES: Record<string, string> = {
  HU: "Hongrie", BG: "Bulgarie", CZ: "Tchéquie", SK: "Slovaquie", PL: "Pologne",
  DE: "Allemagne", AT: "Autriche", IT: "Italie", FR: "France", GR: "Grèce",
  BE: "Belgique", NL: "Pays-Bas", HR: "Croatie", SI: "Slovénie", ES: "Espagne",
  PT: "Portugal", DK: "Danemark", IE: "Irlande", RO: "Roumanie",
  GB: "Royaume-Uni", SE: "Suède", FI: "Finlande",
  EE: "Estonie", LV: "Lettonie", LT: "Lituanie", LU: "Luxembourg", CY: "Chypre"
};

// 🌟 MODERN MAINTENANCE DATE PICKER COMPONENT
function ModernMaintenanceDatePicker({
  value,
  onChange,
  onSave,
  saving,
}: {
  value: string;
  onChange: (val: string) => void;
  onSave: (valToSave?: string) => Promise<void> | void;
  saving: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  
  const selectedDate = useMemo(() => {
    if (!value) return null;
    const d = new Date(value);
    return isValid(d) ? d : null;
  }, [value]);

  const [currentMonth, setCurrentMonth] = useState<Date>(selectedDate || new Date());

  useEffect(() => {
    if (selectedDate) {
      setCurrentMonth(selectedDate);
    }
  }, [selectedDate]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const applyDate = (d: Date) => {
    const prev = selectedDate || new Date();
    d.setHours(prev.getHours());
    d.setMinutes(prev.getMinutes());
    d.setSeconds(0);
    d.setMilliseconds(0);
    onChange(d.toISOString());
  };

  const applyTime = (hours: number, minutes: number) => {
    const base = selectedDate ? new Date(selectedDate) : new Date();
    base.setHours(hours);
    base.setMinutes(minutes);
    base.setSeconds(0);
    base.setMilliseconds(0);
    onChange(base.toISOString());
  };

  const setQuickDate = (daysFromNow: number, hour: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    d.setHours(hour, 0, 0, 0);
    onChange(d.toISOString());
    setCurrentMonth(d);
  };

  const clearDate = () => {
    onChange('');
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <Calendar size={14} className="text-[#5E1724]" />
          <span>Date et heure de fin de maintenance</span>
        </label>
        {selectedDate && (
          <button
            type="button"
            onClick={clearDate}
            className="text-[11px] font-bold text-red-600 hover:text-red-700 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <X size={12} />
            <span>Effacer la date</span>
          </button>
        )}
      </div>

      {/* Main interactive trigger bar */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 rounded-2xl p-3 sm:p-3.5 transition-all cursor-pointer flex items-center justify-between gap-3 group shadow-2xs"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
            <Calendar size={18} className="text-[#5E1724]" />
          </div>
          <div className="min-w-0">
            {selectedDate ? (
              <>
                <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                  {format(selectedDate, "d MMMM yyyy", { locale: fr })}
                </div>
                <div className="text-[11px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5">
                  <Clock size={12} className="text-slate-400" />
                  <span>À {format(selectedDate, 'HH:mm')}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-[#5E1724]">Minuteur actif</span>
                </div>
              </>
            ) : (
              <>
                <div className="text-xs sm:text-sm font-bold text-slate-400">
                  Aucune date sélectionnée
                </div>
                <div className="text-[11px] text-slate-400">
                  Cliquez pour choisir quand le mode maintenance prend fin
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 bg-white border border-slate-200 px-2.5 py-1 rounded-lg hidden sm:inline-block">
            {isOpen ? 'Fermer' : 'Choisir une date'}
          </span>
          <ChevronDown
            size={16}
            className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-slate-900' : ''}`}
          />
        </div>
      </div>

      {/* Expandable Calendar Dropdown Panel */}
      {isOpen && (
        <div className="p-3.5 sm:p-4 bg-white border border-slate-200/90 rounded-2xl shadow-xl space-y-4 animate-in fade-in zoom-in-98 duration-150">
          {/* Quick Presets */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar scrollbar-hide">
            <button
              type="button"
              onClick={() => setQuickDate(0, 20)}
              className="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Aujourd&apos;hui à 20:00
            </button>
            <button
              type="button"
              onClick={() => setQuickDate(1, 12)}
              className="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Demain à 12:00
            </button>
            <button
              type="button"
              onClick={() => setQuickDate(2, 18)}
              className="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Dans 2 jours
            </button>
            <button
              type="button"
              onClick={() => setQuickDate(7, 18)}
              className="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Dans 1 semaine
            </button>
          </div>

          {/* Calendar Header Navigation */}
          <div className="flex items-center justify-between px-1">
            <div className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wide">
              {format(currentMonth, "MMMM yyyy", { locale: fr })}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                title="Mois précédent"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                title="Mois suivant"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Days Grid */}
          <div>
            <div className="grid grid-cols-7 gap-1 text-center mb-1">
              {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
                <span key={i} className="text-[10px] font-black text-slate-400 py-1">
                  {d}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {days.map((d, i) => {
                const inMonth = isSameMonth(d, currentMonth);
                const isChosen = selectedDate ? isSameDay(d, selectedDate) : false;
                const isToday = isSameDay(d, new Date());

                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => applyDate(d)}
                    className={`h-8 sm:h-8.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center cursor-pointer ${
                      !inMonth ? 'text-slate-300' : 'text-slate-700 hover:bg-slate-100'
                    } ${
                      isChosen
                        ? 'bg-[#5E1724]! text-white! font-black shadow-xs scale-105'
                        : isToday
                        ? 'border border-[#5E1724] text-[#5E1724] font-black'
                        : ''
                    }`}
                  >
                    {format(d, 'd')}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Picker */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Clock size={14} className="text-slate-400" />
              <span>Heure :</span>
            </div>
            
            <div className="flex items-center gap-1.5">
              <select
                value={selectedDate ? format(selectedDate, 'HH') : '12'}
                onChange={(e) => {
                  const m = selectedDate ? selectedDate.getMinutes() : 0;
                  applyTime(parseInt(e.target.value, 10), m);
                }}
                className="bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 cursor-pointer focus:outline-none"
              >
                {Array.from({ length: 24 }).map((_, h) => {
                  const val = h.toString().padStart(2, '0');
                  return <option key={h} value={val}>{val}</option>;
                })}
              </select>
              <span className="font-bold text-slate-400">:</span>
              <select
                value={selectedDate ? format(selectedDate, 'mm') : '00'}
                onChange={(e) => {
                  const h = selectedDate ? selectedDate.getHours() : 12;
                  applyTime(h, parseInt(e.target.value, 10));
                }}
                className="bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 cursor-pointer focus:outline-none"
              >
                {['00', '15', '30', '45'].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Panel Footer */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Fermer
            </button>
            <button
              type="button"
              onClick={async () => {
                await onSave();
                setIsOpen(false);
              }}
              disabled={saving}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black transition-colors cursor-pointer shadow-sm flex items-center gap-1.5"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check size={14} className="text-white" />}
              <span>Enregistrer la date</span>
            </button>
          </div>
        </div>
      )}

      {/* Save Button (when panel is collapsed) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => onSave()}
          disabled={saving}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 active:scale-98 text-white px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all disabled:opacity-50 cursor-pointer shadow-sm"
        >
          {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check size={14} className="text-white" />}
          <span>{saving ? 'Enregistrement...' : 'Enregistrer la date de maintenance'}</span>
        </button>
      )}
    </div>
  );
}

interface AdminUserItem {
  id: string;
  email: string;
  full_name?: string | null;
  role?: string | null;
  is_active?: boolean | null;
  created_at?: string;
}

function WelcomeCouponDropdown({
  value,
  coupons,
  onChange,
}: {
  value: string;
  coupons: CouponData[];
  onChange: (code: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeCoupons = useMemo(
    () => coupons.filter((c) => c.is_active !== false),
    [coupons]
  );

  const selectedCoupon = useMemo(
    () => activeCoupons.find((c) => c.code === value) || null,
    [activeCoupons, value]
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const formatDiscountBadge = (c: CouponData) => {
    if (c.type === 'percentage') return `-${c.value}%`;
    if (c.type === 'free_shipping') return 'Livraison offerte';
    return `-${c.value} EUR`;
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={`w-full bg-white border rounded-xl px-3.5 py-2.5 text-left transition-all flex items-center justify-between gap-2.5 cursor-pointer shadow-2xs ${
          isOpen
            ? 'border-[#5E1724] ring-2 ring-[#5E1724]/15'
            : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {selectedCoupon ? (
            <>
              <span className="text-sm font-black text-slate-900 tracking-wide truncate">
                {selectedCoupon.code}
              </span>
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-full border shrink-0 ${
                  selectedCoupon.type === 'percentage'
                    ? 'bg-amber-50 text-amber-800 border-amber-200/80'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200/80'
                }`}
              >
                {formatDiscountBadge(selectedCoupon)}
              </span>
            </>
          ) : value ? (
            <span className="text-sm font-black text-slate-900 truncate">{value}</span>
          ) : (
            <span className="text-xs sm:text-sm font-bold text-slate-600 truncate">
              Aucun coupon · Ne rien envoyer par e-mail pour le moment
            </span>
          )}
        </div>
        <ChevronDown
          size={16}
          className={`text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#5E1724]' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-2 z-30 bg-white border border-slate-200/90 rounded-2xl shadow-xl p-1.5 space-y-1 max-h-64 overflow-y-auto animate-in fade-in zoom-in-95 duration-150"
        >
          <button
            type="button"
            role="option"
            aria-selected={!value}
            onClick={() => {
              onChange('');
              setIsOpen(false);
            }}
            className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
              !value
                ? 'bg-[#5E1724]/10 text-[#5E1724]'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="text-xs sm:text-sm font-bold truncate">
              Aucun coupon · Ne rien envoyer par e-mail pour le moment
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                Sans e-mail
              </span>
              {!value && <Check size={15} className="text-[#5E1724] shrink-0" />}
            </div>
          </button>

          {activeCoupons.length > 0 && <div className="border-t border-slate-100 my-1" />}

          {activeCoupons.map((c) => {
            const isSelected = value === c.code;
            return (
              <button
                key={c.id || c.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(c.code);
                  setIsOpen(false);
                }}
                className={`w-full px-3 py-2.5 rounded-xl text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#5E1724]/10 text-[#5E1724]'
                    : 'text-slate-800 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm font-black tracking-wide truncate">{c.code}</span>
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full border shrink-0 ${
                      c.type === 'percentage'
                        ? 'bg-amber-50 text-amber-800 border-amber-200/80'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200/80'
                    }`}
                  >
                    {formatDiscountBadge(c)}
                  </span>
                </div>
                {isSelected && <Check size={15} className="text-[#5E1724] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// 🏛️ 7 STRUCTURED, LOGICAL SETTINGS TABS
type SettingsTab = 'wevino' | 'payments' | 'shipping' | 'orders' | 'marketing' | 'system' | 'access';

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('wevino');

  // Shipping Rates State
  const [dbRates, setDbRates] = useState<any[]>([]);
  const [loadingRates, setLoadingRates] = useState(true);
  const [editingCountry, setEditingCountry] = useState<string | null>(null);
  const [editCountryRates, setEditCountryRates] = useState<any[]>([]);
  const [savingRates, setSavingRates] = useState(false);

  // R2 Media Audit State
  const [mediaAuditLoading, setMediaAuditLoading] = useState(false);
  const [mediaAuditResult, setMediaAuditResult] = useState<OrphanAuditResult | null>(null);

  const handleRunMediaAudit = async (purge: boolean) => {
    try {
      setMediaAuditLoading(true);
      const res = await runAdminMediaAudit({
        dryRun: !purge,
        minAgeHours: purge ? 1 : 0,
      });
      setMediaAuditResult(res);
      if (!res.configured) {
        toast.error('Les identifiants Cloudflare R2 ne sont pas encore configurés.');
      } else if (purge) {
        toast.success(
          res.deletedKeys.length > 0
            ? `${res.deletedKeys.length} fichier(s) orphelin(s) nettoyé(s).`
            : 'Aucun fichier média mort à purger.'
        );
      } else {
        toast.success(
          res.orphanKeys.length > 0
            ? `${res.orphanKeys.length} fichier(s) orphelin(s) trouvé(s).`
            : 'Tous les fichiers médias R2 sont activement référencés.'
        );
      }
    } catch (err: any) {
      toast.error(err?.message || "Échec de l'audit des médias.");
    } finally {
      setMediaAuditLoading(false);
    }
  };

  const fetchDbRates = useCallback(async () => {
    try {
      setLoadingRates(true);
      const rates = await getShippingRates();
      setDbRates(rates);
    } catch (err) {
      console.error('Failed to fetch shipping rates:', err);
      toast.error('Erreur lors du chargement des tarifs de livraison.');
    } finally {
      setLoadingRates(false);
    }
  }, []);

  useEffect(() => {
    fetchDbRates();
  }, [fetchDbRates]);

  // Horizontal Scroll Management for Navigation Tabs
  const tabsRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const checkScroll = useCallback(() => {
    if (!tabsRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = tabsRef.current;
    setCanScrollLeft(scrollLeft > 6);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 6);
    const maxScroll = scrollWidth - clientWidth;
    setScrollProgress(maxScroll > 0 ? (scrollLeft / maxScroll) * 100 : 0);
  }, []);

  useEffect(() => {
    const timer = setTimeout(checkScroll, 120);
    window.addEventListener('resize', checkScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', checkScroll);
    };
  }, [checkScroll]);

  const handleSaveShippingRates = async () => {
    if (!editingCountry) return;
    setSavingRates(true);
    try {
      // Find original rates for this country to compare
      const originalCountryRates = dbRates.filter(r => r.country_code === editingCountry && r.shipping_type === 'hd');
      
      // Find deleted rates
      for (const orig of originalCountryRates) {
        if (!editCountryRates.find(e => e.id === orig.id)) {
          await deleteShippingRate(orig.id);
        }
      }

      for (const editRate of editCountryRates) {
        const originalRate = originalCountryRates.find(r => r.id === editRate.id);
        // Only update if something changed
        if (!originalRate || originalRate.price_ron !== parseFloat(editRate.price_ron) || originalRate.max_weight !== parseFloat(editRate.max_weight)) {
          if (editRate.id) {
            await updateShippingRate(editRate.id, {
              max_weight: parseFloat(editRate.max_weight),
              price_ron: parseFloat(editRate.price_ron),
              price_eur: parseFloat(editRate.price_eur || editRate.price_ron / 5) // roughly 1:5 if missing
            });
          } else {
            // New rate
            await addShippingRate({
              country_code: editingCountry,
              shipping_type: 'hd',
              max_weight: parseFloat(editRate.max_weight),
              price_ron: parseFloat(editRate.price_ron),
              price_eur: parseFloat(editRate.price_eur || editRate.price_ron / 5)
            });
          }
        }
      }
      
      toast.success('Tarifs de livraison mis à jour avec succès !');
      setEditingCountry(null);
      await fetchDbRates();
    } catch (err) {
      console.error(err);
      toast.error("Une erreur est survenue lors de l'enregistrement des tarifs de livraison.");
    } finally {
      setSavingRates(false);
    }
  };

  const handleScrollLeft = () => {
    tabsRef.current?.scrollBy({ left: -240, behavior: 'smooth' });
  };

  const handleScrollRight = () => {
    tabsRef.current?.scrollBy({ left: 240, behavior: 'smooth' });
  };

  // Checkout Controls State
  const [checkoutControls, setCheckoutControls] = useState<CheckoutControlsConfig>({
    enable_home_delivery: true,
    enable_locker: true,
    enable_cod: true,
    enable_card: false,
    enable_ro_sameday: true,
    enable_ro_sameday_locker: true,
    enable_ro_fan: true,
    enable_ro_fanbox: true,
    enable_ro_cargus: true,
  });
  const [paymentsSaving, setPaymentsSaving] = useState(false);
  const [paymentsLastSaved, setPaymentsLastSaved] = useState<string | null>(null);
  const [shippingSaving, setShippingSaving] = useState(false);
  const [shippingLastSaved, setShippingLastSaved] = useState<string | null>(null);

  // Maintenance State
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pwdSaving, setPwdSaving] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  
  const [endDate, setEndDate] = useState('');
  const [endDateSaving, setEndDateSaving] = useState(false);

  // Admin credentials & password management
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('');
  const [adminPasswordSaving, setAdminPasswordSaving] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  // Authorized Admin Users state
  const [adminUsers, setAdminUsers] = useState<AdminUserItem[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminFullName, setNewAdminFullName] = useState('');
  const [addingAdminUser, setAddingAdminUser] = useState(false);
  const [removingAdminId, setRemovingAdminId] = useState<string | null>(null);

  // Notification Email
  const [notificationEmail, setNotificationEmail] = useState('jdeweghe@wevino.be');
  const [notificationEmailSaving, setNotificationEmailSaving] = useState(false);
  const [notificationEmailLastSaved, setNotificationEmailLastSaved] = useState<string | null>(null);

  // Exchange rates state (EUR base)
  const [rates, setRates] = useState<Record<string, string>>({
    EUR: '1',
  });
  const [ratesSaving, setRatesSaving] = useState(false);
  const [ratesLastSaved, setRatesLastSaved] = useState<string | null>(null);

  // Order & Invoice series prefix state
  const [orderPrefix, setOrderPrefix] = useState<string>('WV');
  const [prefixSaving, setPrefixSaving] = useState(false);
  const [prefixLastSaved, setPrefixLastSaved] = useState<string | null>(null);

  // Pop-up Guide & Discount state
  const [popupConfig, setPopupConfig] = useState<PopupSettingsConfig>({
    enabled: false,
    coupon_code: '',
    pdf_url: '/api/wine-list',
    pdf_name: 'WeVino-Carte-des-Vins.pdf',
    delay_seconds: 15
  });
  const [popupSaving, setPopupSaving] = useState(false);
  const [popupLastSaved, setPopupLastSaved] = useState<string | null>(null);
  const [availableCoupons, setAvailableCoupons] = useState<CouponData[]>([]);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  // Cookie Consent state
  const [cookieConsentEnabled, setCookieConsentEnabled] = useState(false);
  const [cookieSaving, setCookieSaving] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [
          status, 
          endDt, 
          dbRates, 
          dbPrefix, 
          dbPopup, 
          couponsList, 
          cookieRaw,
          dbCheckoutControls,
          dbNotificationEmail,
          dbAdminUsers
        ] = await Promise.all([
          getMaintenanceMode().catch(() => false),
          getMaintenanceEndDate().catch(() => null),
          getExchangeRates().catch(() => null),
          getOrderPrefixSetting().catch(() => 'WV'),
          getPopupSettings().catch(() => null),
          getCoupons().catch(() => []),
          getSiteSetting('cookie_consent_enabled').catch(() => 'false'),
          getCheckoutControls().catch(() => ({
            enable_home_delivery: true,
            enable_locker: false,
            enable_cod: true,
            enable_card: false,
          })),
          getWeVinoAdminBusinessConfigAction()
            .then((c) => c.notificationEmail)
            .catch(() => 'jdeweghe@wevino.be'),
          getAdminUsers().catch(() => [])
        ]);

        setIsMaintenance(status);
        if (endDt) setEndDate(endDt);
        if (dbRates && dbRates.EUR) {
          setRates({ EUR: String(dbRates.EUR) });
        }
        if (dbPrefix) {
          setOrderPrefix(dbPrefix);
        }
        if (dbPopup) {
          setPopupConfig({
            ...dbPopup,
            coupon_code: dbPopup.coupon_code || '',
          });
        }
        if (couponsList && Array.isArray(couponsList)) {
          setAvailableCoupons(couponsList);
        }
        setCookieConsentEnabled(cookieRaw === 'true' || (cookieRaw as unknown) === true);
        if (dbCheckoutControls) {
          setCheckoutControls(dbCheckoutControls);
        }
        if (dbNotificationEmail) {
          setNotificationEmail(dbNotificationEmail);
        }
        if (Array.isArray(dbAdminUsers)) {
          setAdminUsers(dbAdminUsers);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Save payments settings
  const handleSavePayments = async () => {
    setPaymentsSaving(true);
    try {
      await updateCheckoutControls(checkoutControls);
      setPaymentsLastSaved(new Date().toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' }));
      toast.success('Méthodes de paiement enregistrées avec succès !');
    } catch (e: any) {
      toast.error("Erreur lors de l'enregistrement des paiements : " + e.message);
    } finally {
      setPaymentsSaving(false);
    }
  };

  // Save shipping settings
  const handleSaveShipping = async () => {
    setShippingSaving(true);
    try {
      await updateCheckoutControls(checkoutControls);
      setShippingLastSaved(new Date().toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' }));
      toast.success('Options de livraison enregistrées avec succès !');
    } catch (e: any) {
      toast.error("Erreur lors de l'enregistrement de la livraison : " + e.message);
    } finally {
      setShippingSaving(false);
    }
  };

  const handleToggleCookie = async (newValue: boolean) => {
    setCookieSaving(true);
    try {
      await updateSiteSetting('cookie_consent_enabled', String(newValue));
      setCookieConsentEnabled(newValue);
      toast.success(newValue ? 'Bannière cookies RGPD ACTIVÉE.' : 'Bannière cookies RGPD DÉSACTIVÉE.');
    } catch (e) {
      console.error(e);
      toast.error("Erreur lors de l'enregistrement du paramètre cookies.");
    } finally {
      setCookieSaving(false);
    }
  };

  const executeToggle = async (status: boolean) => {
    setSaving(true);
    try {
      await toggleMaintenanceMode(status);
      setIsMaintenance(status);
      setShowMaintenanceModal(false);
      toast.success(status ? 'Mode maintenance activé !' : 'Mode maintenance désactivé !');
    } catch (e) {
      console.error(e);
      toast.error('Impossible de basculer le mode maintenance.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async () => {
    const newValue = !isMaintenance;
    if (newValue) {
      setShowMaintenanceModal(true);
    } else {
      await executeToggle(false);
    }
  };

  const handleSavePassword = async () => {
    if (!password.trim()) return;
    setPwdSaving(true);
    try {
      await setMaintenancePassword(password);
      toast.success('Mot de passe de contournement enregistré !');
      setPassword('');
    } catch (e) {
      console.error(e);
      toast.error("Erreur lors de l'enregistrement.");
    } finally {
      setPwdSaving(false);
    }
  };

  const handleSaveEndDate = async (overrideDate?: string) => {
    setEndDateSaving(true);
    try {
      const dateToSave = overrideDate !== undefined ? overrideDate : endDate;
      await setMaintenanceEndDate(dateToSave);
      toast.success(dateToSave ? 'Date de fin de maintenance enregistrée !' : 'Date de fin de maintenance effacée.');
    } catch (e) {
      console.error(e);
      toast.error("Échec de l'enregistrement de la date.");
    } finally {
      setEndDateSaving(false);
    }
  };

  const handleUpdateAdminPassword = async () => {
    if (!newAdminPassword || newAdminPassword.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (newAdminPassword !== confirmAdminPassword) {
      toast.error('Les mots de passe ne correspondent pas.');
      return;
    }
    setAdminPasswordSaving(true);
    try {
      await updateAdminPassword(newAdminPassword);
      toast.success('Mot de passe du compte admin mis à jour !');
      setNewAdminPassword('');
      setConfirmAdminPassword('');
    } catch (err: any) {
      toast.error('Erreur lors de la mise à jour du mot de passe : ' + err.message);
    } finally {
      setAdminPasswordSaving(false);
    }
  };

  const handleSaveNotificationEmail = async () => {
    if (!notificationEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(notificationEmail)) {
      toast.error('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    setNotificationEmailSaving(true);
    try {
      await saveWeVinoBusinessConfigAction({ notificationEmail: notificationEmail.trim().toLowerCase() });
      setNotificationEmailLastSaved(new Date().toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' }));
      toast.success('E-mail de notification enregistré !');
    } catch (err: any) {
      toast.error("Erreur lors de l'enregistrement de l'e-mail : " + err.message);
    } finally {
      setNotificationEmailSaving(false);
    }
  };

  const handleAddAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = newAdminEmail.trim().toLowerCase();
    const fullName = newAdminFullName.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    if (!fullName) {
      toast.error("Veuillez saisir le nom complet de l'administrateur.");
      return;
    }
    setAddingAdminUser(true);
    try {
      await addAdminUser(email, fullName);
      const refreshed = await getAdminUsers();
      setAdminUsers(refreshed);
      setNewAdminEmail('');
      setNewAdminFullName('');
      toast.success('Administrateur ajouté avec succès !');
    } catch (err: any) {
      toast.error("Erreur lors de l'ajout de l'administrateur : " + (err?.message || 'Veuillez réessayer.'));
    } finally {
      setAddingAdminUser(false);
    }
  };

  const handleRemoveAdminUser = async (admin: AdminUserItem) => {
    setRemovingAdminId(admin.id);
    try {
      await removeAdminUser(admin.id);
      setAdminUsers((prev) => prev.filter((u) => u.id !== admin.id));
      toast.success(`Accès administrateur retiré pour ${admin.email}.`);
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.toLowerCase().includes('cannot be deleted') || msg.toLowerCase().includes('primary admin')) {
        toast.error('Impossible de supprimer le compte administrateur principal.');
      } else {
        toast.error("Erreur lors de la suppression : " + (msg || 'Action refusée.'));
      }
    } finally {
      setRemovingAdminId(null);
    }
  };

  const handleSaveRates = async () => {
    setRatesSaving(true);
    try {
      const parsed: Record<string, number> = {};
      for (const [key, val] of Object.entries(rates)) {
        const num = parseFloat(val);
        if (isNaN(num) || num <= 0) {
          toast.error(`Taux invalide pour ${key} : "${val}". Doit être un nombre positif.`);
          return;
        }
        parsed[key] = num;
      }
      await setExchangeRates(parsed);
      setRatesLastSaved(new Date().toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' }));
      toast.success('Taux de change enregistrés avec succès !');
    } catch (e: any) {
      toast.error("Erreur lors de l'enregistrement des taux : " + e.message);
    } finally {
      setRatesSaving(false);
    }
  };

  const handleSavePrefix = async () => {
    if (!orderPrefix.trim()) return;
    setPrefixSaving(true);
    try {
      await setOrderPrefixSetting(orderPrefix);
      setPrefixLastSaved(new Date().toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' }));
      toast.success('Préfixe de série des commandes enregistré avec succès !');
    } catch (e: any) {
      toast.error("Erreur lors de l'enregistrement du préfixe : " + e.message);
    } finally {
      setPrefixSaving(false);
    }
  };

  const handleSavePopup = async () => {
    setPopupSaving(true);
    try {
      await updatePopupSettings(popupConfig);
      setPopupLastSaved(new Date().toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' }));
      toast.success('Paramètres du pop-up enregistrés avec succès !');
    } catch (e: any) {
      toast.error("Erreur lors de l'enregistrement des paramètres : " + e.message);
    } finally {
      setPopupSaving(false);
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Le fichier doit être au format PDF (.pdf)');
      return;
    }
    setUploadingPdf(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await uploadGuidePdfFile(fd);
      if (res.success && res.url) {
        setPopupConfig(prev => ({
          ...prev,
          pdf_url: res.url,
          pdf_name: res.fileName || file.name
        }));
        toast.success('PDF téléversé avec succès !');
      }
    } catch (err: any) {
      toast.error('Erreur de téléversement : ' + err.message);
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleRemovePdf = () => {
    setPopupConfig(prev => ({
      ...prev,
      pdf_url: '',
      pdf_name: ''
    }));
    toast.success('PDF retiré. Cliquez sur « Enregistrer les paramètres du pop-up » pour appliquer.');
  };

  // 7 LOGICAL TABS CONFIGURATION
  const tabs: Array<{ 
    id: SettingsTab; 
    label: string; 
    mobileLabel: string;
    icon: any; 
    badge?: string;
    badgeColor?: string;
  }> = [
    {
      id: 'wevino',
      label: 'Identité WeVino & SEPA',
      mobileLabel: 'Identité WeVino & SEPA',
      icon: ShieldCheck,
      badge: 'Base en direct',
      badgeColor: 'bg-rose-100 text-[#5E1724]'
    },
    { 
      id: 'payments', 
      label: 'Paiements & Checkout', 
      mobileLabel: 'Paiements & Checkout',
      icon: CreditCard,
      badge: checkoutControls.enable_card && checkoutControls.enable_cod ? '2 actifs' : '1 actif',
      badgeColor: 'bg-amber-100 text-amber-800'
    },
    { 
      id: 'shipping', 
      label: 'Livraison & Transporteurs', 
      mobileLabel: 'Livraison & Transporteurs',
      icon: Truck,
      badge: checkoutControls.enable_home_delivery ? 'Actif' : 'Inactif',
      badgeColor: 'bg-emerald-100 text-emerald-800'
    },
    { 
      id: 'orders', 
      label: 'Facturation & Devise', 
      mobileLabel: 'Facturation & Devise',
      icon: FileText,
      badge: orderPrefix || 'WV',
      badgeColor: 'bg-blue-100 text-blue-800'
    },
    { 
      id: 'marketing', 
      label: 'Marketing & Pop-up', 
      mobileLabel: 'Marketing & Pop-up',
      icon: Gift,
      badge: popupConfig.enabled ? 'Actif' : 'Désactivé',
      badgeColor: popupConfig.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
    },
    { 
      id: 'system', 
      label: 'Maintenance & RGPD', 
      mobileLabel: 'Maintenance & RGPD',
      icon: ShieldAlert,
      badge: isMaintenance ? 'Maintenance' : 'En ligne',
      badgeColor: isMaintenance ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'
    },
    { 
      id: 'access', 
      label: 'Accès & Sécurité', 
      mobileLabel: 'Accès & Sécurité',
      icon: KeyRound,
      badge: `${adminUsers.length} ${adminUsers.length > 1 ? 'Admins' : 'Admin'}`,
      badgeColor: 'bg-purple-100 text-purple-800'
    },
  ];

  return (
    <div className="p-3.5 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in pb-24">
      
      {/* TOP HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#5E1724]/10 text-[#5E1724] flex items-center justify-center shadow-xs border border-[#5E1724]/15 shrink-0">
            <SettingsIcon size={24} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Panneau de contrôle des paramètres</h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">Configurez l&apos;identité de la boutique, les paiements, la livraison, la facturation et la sécurité</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className={`px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider flex items-center gap-2 border ${
            isMaintenance 
              ? 'bg-red-50 text-red-700 border-red-200' 
              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
          }`}>
            <span className={`w-2 h-2 rounded-full ${isMaintenance ? 'bg-red-500 animate-pulse' : 'bg-emerald-600'}`} />
            <span>{isMaintenance ? 'Maintenance active' : 'Boutique en ligne & active'}</span>
          </div>
        </div>
      </div>

      {/* HORIZONTAL NAVIGATION BAR */}
      <div className="relative group">
        {canScrollLeft && (
          <button
            type="button"
            onClick={handleScrollLeft}
            className="absolute -left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/95 border border-slate-200/90 text-slate-700 hover:text-slate-950 hover:scale-105 active:scale-95 shadow-md flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs hidden sm:flex"
            title="Défiler vers la gauche"
          >
            <ChevronLeft size={16} />
          </button>
        )}

        {canScrollLeft && (
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-slate-100 to-transparent pointer-events-none z-10 rounded-l-2xl" />
        )}

        <div
          ref={tabsRef}
          onScroll={checkScroll}
          className="bg-slate-100/90 p-1.5 rounded-2xl flex items-center gap-2 overflow-x-auto no-scrollbar scrollbar-hide border border-slate-200/70 shadow-inner scroll-smooth snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={(e) => {
                  setActiveTab(tab.id);
                  e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-black text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer shrink-0 snap-start ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80 scale-[1.01]'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-[#5E1724]' : 'text-slate-400'} />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.mobileLabel}</span>
                {tab.badge && (
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    isActive ? tab.badgeColor : 'bg-slate-200/70 text-slate-600'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {canScrollRight && (
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-slate-100 to-transparent pointer-events-none z-10 rounded-r-2xl" />
        )}

        {canScrollRight && (
          <button
            type="button"
            onClick={handleScrollRight}
            className="absolute -right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/95 border border-slate-200/90 text-slate-700 hover:text-slate-950 hover:scale-105 active:scale-95 shadow-md flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs hidden sm:flex"
            title="Défiler vers la droite"
          >
            <ChevronRight size={16} />
          </button>
        )}

        {(canScrollLeft || canScrollRight) && (
          <div className="flex justify-center pt-2 pb-0.5">
            <div className="h-1 w-20 bg-slate-200/80 rounded-full overflow-hidden relative shadow-inner">
              <div
                className="h-full bg-[#5E1724] rounded-full transition-all duration-150 absolute top-0"
                style={{
                  width: '35%',
                  left: `${scrollProgress * 0.65}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* TAB 0: WEVINO IDENTITY, CONTACT & SEPA (Supabase) */}
      {activeTab === 'wevino' && <WeVinoBusinessTab />}

      {/* TAB 1: PAYMENTS */}
      {activeTab === 'payments' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="bg-gradient-to-r from-amber-50 to-orange-50/60 border border-amber-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
              <CreditCard size={18} />
            </div>
            <div className="text-xs sm:text-sm text-amber-900 leading-relaxed">
              <p className="font-black text-amber-950 mb-0.5">Contrôles des paiements en boutique</p>
              <p className="text-amber-800/90 font-medium">
                Activez ou désactivez le paiement par carte en ligne et les options de paiement à la livraison en temps réel. Les virements SEPA directs et le paiement Bancontact / Carte s&apos;appliquent immédiatement en Belgique et en Europe.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            
            {/* Card 1: Cash on Delivery / In-Store */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center shrink-0">
                      <Banknote size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900">SEPA / Paiement à la livraison</h3>
                      <span className="text-[11px] font-bold text-slate-400">Paiement à la livraison / Virement bancaire</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckoutControls(prev => ({ ...prev, enable_cod: !prev.enable_cod }))}
                    className={`relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checkoutControls.enable_cod ? 'bg-emerald-600' : 'bg-slate-300'}`}
                  >
                    <span className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${checkoutControls.enable_cod ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">
                  Permet la confirmation directe de commande pour le virement SEPA, le retrait à la cave ou la livraison par transporteur, avec envoi immédiat de l&apos;e-mail de confirmation et des détails de facture.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-bold">Statut boutique :</span>
                <span className={`font-black px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider ${checkoutControls.enable_cod ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                  {checkoutControls.enable_cod ? '● ACTIF (Recommandé)' : '○ DÉSACTIVÉ'}
                </span>
              </div>
            </div>

            {/* Card 2: Online Card Payment */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 border border-amber-100 flex items-center justify-center shrink-0">
                      <CreditCard size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900">Paiement en ligne par carte</h3>
                      <span className="text-[11px] font-bold text-slate-400">Carte 3D-Secure / Bancontact</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckoutControls(prev => ({ ...prev, enable_card: !prev.enable_card }))}
                    className={`relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checkoutControls.enable_card ? 'bg-emerald-600' : 'bg-slate-300'}`}
                  >
                    <span className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${checkoutControls.enable_card ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">
                  Paiement en ligne chiffré 3D-Secure. Basculez cet interrupteur sur <strong>ACTIF</strong> une fois vos clés de passerelle de paiement en production configurées.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-bold">Statut boutique :</span>
                <span className={`font-black px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider ${checkoutControls.enable_card ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {checkoutControls.enable_card ? '● ACTIF' : '○ EN ATTENTE D\'ACTIVATION'}
                </span>
              </div>
            </div>

          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div>
              <h4 className="text-sm font-black text-slate-900">Enregistrer les options de paiement</h4>
              <p className="text-xs text-slate-500 font-medium">Les modifications s&apos;appliquent immédiatement sur le checkout de la boutique.</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              {paymentsLastSaved && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl whitespace-nowrap">
                  ✓ Enregistré à {paymentsLastSaved}
                </span>
              )}
              <button
                type="button"
                onClick={handleSavePayments}
                disabled={paymentsSaving}
                className="w-full sm:w-auto bg-[#5E1724] hover:bg-[#3D0E17] active:scale-98 text-white px-7 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {paymentsSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={16} />}
                <span>{paymentsSaving ? 'Enregistrement...' : 'Enregistrer les paiements'}</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: DELIVERY & CHECKOUT */}
      {activeTab === 'shipping' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50/60 border border-emerald-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5">
              <Truck size={18} />
            </div>
            <div className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
              <p className="font-black text-emerald-950 mb-0.5">Contrôles de livraison au checkout</p>
              <p className="text-emerald-900/90 font-medium">
                Activez ou masquez les transporteurs disponibles et les zones de livraison européennes à l&apos;étape 2 du checkout.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            
            {/* Domestic / Express Couriers */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs md:col-span-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center justify-center shrink-0">
                    <Truck size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Transporteurs Express &amp; Points Relais</h3>
                    <span className="text-[11px] font-bold text-slate-400">Activation des transporteurs pour l&apos;expédition</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                    <span className="text-xs font-bold text-slate-700">Livraison à domicile bpost</span>
                    <button type="button" onClick={() => setCheckoutControls(prev => ({ ...prev, enable_ro_sameday: !prev.enable_ro_sameday }))} className={`relative inline-flex h-6 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checkoutControls.enable_ro_sameday ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${checkoutControls.enable_ro_sameday ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                    <span className="text-xs font-bold text-slate-700">Point d&apos;enlèvement bpost (PUDO)</span>
                    <button type="button" onClick={() => setCheckoutControls(prev => ({ ...prev, enable_ro_sameday_locker: !prev.enable_ro_sameday_locker }))} className={`relative inline-flex h-6 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checkoutControls.enable_ro_sameday_locker ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${checkoutControls.enable_ro_sameday_locker ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                    <span className="text-xs font-bold text-slate-700">DPD Express (Domicile)</span>
                    <button type="button" onClick={() => setCheckoutControls(prev => ({ ...prev, enable_ro_fan: !prev.enable_ro_fan }))} className={`relative inline-flex h-6 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checkoutControls.enable_ro_fan ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${checkoutControls.enable_ro_fan ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                    <span className="text-xs font-bold text-slate-700">Point relais DPD</span>
                    <button type="button" onClick={() => setCheckoutControls(prev => ({ ...prev, enable_ro_fanbox: !prev.enable_ro_fanbox }))} className={`relative inline-flex h-6 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checkoutControls.enable_ro_fanbox ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${checkoutControls.enable_ro_fanbox ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                    <span className="text-xs font-bold text-slate-700">DHL / Euro Express (Domicile)</span>
                    <button type="button" onClick={() => setCheckoutControls(prev => ({ ...prev, enable_ro_cargus: !prev.enable_ro_cargus }))} className={`relative inline-flex h-6 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checkoutControls.enable_ro_cargus ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${checkoutControls.enable_ro_cargus ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* European Destinations */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs md:col-span-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center justify-center shrink-0">
                    <Package size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Zones de livraison européennes</h3>
                    <span className="text-[11px] font-bold text-slate-400">Tarifs de livraison à domicile par pays de destination</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
                  {COUNTRY_OPTIONS.map((countryOption) => {
                    const code = countryOption.code;
                    const countryName = COUNTRY_NAMES[code] || countryOption.label.en || code;
                    const isDisabled = checkoutControls.disabled_intl_countries?.includes(code);
                    const providerName = COUNTRY_SERVICES[code]?.hd?.[0]?.name || 'DPD / bpost';
                    const countryRates = dbRates.filter(r => r.country_code === code && r.shipping_type === 'hd').sort((a, b) => parseFloat(a.max_weight) - parseFloat(b.max_weight));
                    const rates = countryRates;
                    
                    return (
                      <div key={code} className={`flex flex-col p-4 bg-slate-50 border rounded-xl transition-all ${isDisabled ? 'border-slate-200/50 opacity-75' : 'border-slate-200/80 shadow-xs'}`}>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <img src={`https://flagcdn.com/w20/${code.toLowerCase()}.png`} alt={code} className="w-5 h-auto rounded-sm shadow-sm" />
                            <span className={`text-sm font-black ${isDisabled ? 'text-slate-500 line-through' : 'text-slate-800'}`}>{countryName}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <button 
                              type="button"
                              onClick={() => {
                                setEditingCountry(code);
                                setEditCountryRates(JSON.parse(JSON.stringify(rates)));
                              }}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                              title="Modifier les tarifs"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button 
                              type="button"
                              onClick={() => setCheckoutControls(prev => {
                                const disabled = prev.disabled_intl_countries || [];
                                const isCurrentlyDisabled = disabled.includes(code);
                                return {
                                  ...prev,
                                  disabled_intl_countries: isCurrentlyDisabled 
                                    ? disabled.filter(c => c !== code) 
                                    : [...disabled, code]
                                };
                              })}
                              className={`relative inline-flex h-6 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${!isDisabled ? 'bg-indigo-600' : 'bg-slate-300'}`}
                            >
                              <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${!isDisabled ? 'translate-x-4' : 'translate-x-0'}`} />
                            </button>
                          </div>
                        </div>
                        <div className="text-xs font-bold text-slate-500 mb-3 flex items-center justify-between">
                          <span>Transporteur : {providerName}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider font-black ${!isDisabled ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-600'}`}>
                            {!isDisabled ? 'ACTIF' : 'INACTIF'}
                          </span>
                        </div>
                        
                        <div className={`mt-auto bg-white rounded border overflow-hidden ${isDisabled ? 'border-slate-100/50' : 'border-slate-100'}`}>
                          <table className="w-full text-left text-[10px]">
                            <thead className="bg-slate-50/80 text-slate-500">
                              <tr>
                                <th className="px-2 py-1.5 font-bold">Poids</th>
                                <th className="px-2 py-1.5 font-bold text-right">Tarif (EUR)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                              {rates.length > 0 ? rates.map((rate, idx) => (
                                <tr key={rate.id || idx}>
                                  <td className="px-2 py-1.5 text-slate-600 font-medium">{idx === 0 ? `0 - ${rate.max_weight} kg` : `${rates[idx-1].max_weight} - ${rate.max_weight} kg`}</td>
                                  <td className="px-2 py-1.5 text-slate-900 font-black text-right">{parseFloat(rate.price_eur || rate.price_ron).toFixed(2)} €</td>
                                </tr>
                              )) : (
                                <tr>
                                  <td colSpan={2} className="px-2 py-3 text-center text-slate-400">Aucun tarif configuré.</td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Free Shipping Policy & Carrier Link */}
            <div className="bg-slate-50 rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 md:col-span-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-white text-[#5E1724] border border-slate-200 flex items-center justify-center shrink-0 shadow-2xs">
                  <CheckCircle2 size={22} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">Seuil de livraison gratuite (Voir config WeVino)</h4>
                  <p className="text-xs text-slate-500 font-medium">Configurez les seuils exacts de livraison gratuite par pays dans l&apos;onglet Identité WeVino &amp; SEPA.</p>
                </div>
              </div>
              <Link
                href="/admin/shipping"
                className="inline-flex items-center gap-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200/90 px-4 py-2.5 rounded-xl font-black text-xs transition-all shadow-2xs whitespace-nowrap self-stretch sm:self-auto justify-center"
              >
                <span>Configurateur Transporteurs &amp; API</span>
                <ArrowRight size={14} />
              </Link>
            </div>

          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div>
              <h4 className="text-sm font-black text-slate-900">Enregistrer les options de livraison</h4>
              <p className="text-xs text-slate-500 font-medium">Les contrôles prennent effet immédiatement à l&apos;étape 2 du checkout.</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              {shippingLastSaved && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl whitespace-nowrap">
                  ✓ Enregistré à {shippingLastSaved}
                </span>
              )}
              <button
                type="button"
                onClick={handleSaveShipping}
                disabled={shippingSaving}
                className="w-full sm:w-auto bg-[#5E1724] hover:bg-[#3D0E17] active:scale-98 text-white px-7 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {shippingSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={16} />}
                <span>{shippingSaving ? 'Enregistrement...' : 'Enregistrer la livraison'}</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* TAB 3: INVOICING & CURRENCIES */}
      {activeTab === 'orders' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            
            {/* Order Series Prefix */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs">
                    <FileText size={22} />
                  </div>
                  {prefixLastSaved && (
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                      ✓ Enregistré à {prefixLastSaved}
                    </span>
                  )}
                </div>

                <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-1">Préfixe des numéros de commande &amp; facture</h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4">
                  Préfixe utilisé lors de la génération des références de commande et des numéros de facture (ex. WV-0018-...).
                </p>

                <div className="space-y-3 mb-4">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">
                    Préfixe de série (A-Z, 0-9)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      maxLength={10}
                      value={orderPrefix}
                      onChange={(e) => setOrderPrefix(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base font-black text-slate-900 tracking-wider focus:outline-none focus:border-emerald-500 focus:bg-white uppercase w-full"
                      placeholder="WV"
                      id="order-prefix-input"
                    />
                    <button
                      onClick={handleSavePrefix}
                      disabled={prefixSaving || !orderPrefix.trim()}
                      className="bg-[#5E1724] hover:bg-[#3D0E17] active:scale-98 text-white px-5 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-sm whitespace-nowrap"
                    >
                      {prefixSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={16} />}
                      <span>Enregistrer</span>
                    </button>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-slate-500 font-bold">Aperçu du format :</span>
                    <span className="text-xs font-black text-emerald-700 bg-emerald-100/60 px-2.5 py-1 rounded-md tracking-wider">
                      {orderPrefix || 'WV'}-0001-{format(new Date(), 'ddMMyy')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Store Currency Card */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-xs">
                    <TrendingUp size={22} />
                  </div>
                  {ratesLastSaved && (
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                      ✓ Enregistré à {ratesLastSaved}
                    </span>
                  )}
                </div>

                <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-1">Devise de base (EUR)</h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4">
                  Tous les prix du catalogue, commandes et factures WeVino fonctionnent en Euro (EUR). Le multiplicateur de change est de 1,00 par défaut.
                </p>

                <div className="space-y-3 mb-4">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">
                    Multiplicateur EUR
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="relative w-full">
                      <input
                        type="number"
                        step="0.01"
                        value={rates.EUR || '1'}
                        onChange={(e) => setRates({ ...rates, EUR: e.target.value })}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base font-black text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white w-full pr-12"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">EUR</span>
                    </div>
                    <button
                      onClick={handleSaveRates}
                      disabled={ratesSaving}
                      className="bg-slate-900 hover:bg-slate-800 active:scale-98 text-white px-5 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-sm whitespace-nowrap"
                    >
                      {ratesSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={16} />}
                      <span>Enregistrer</span>
                    </button>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500 font-medium">
                    100 EUR = <strong className="text-slate-900">{(100 * (parseFloat(rates.EUR) || 1)).toFixed(2)} EUR</strong> (tarification européenne directe)
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB 4: MARKETING & POP-UP */}
      {activeTab === 'marketing' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col relative overflow-visible">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shadow-xs">
                  <Gift size={22} />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">Pop-up de bienvenue, Guide des vins PDF &amp; Remise</h2>
                  <p className="text-xs text-slate-500 font-medium">Pop-up de capture de leads avec envoi automatique d&apos;e-mail via Resend</p>
                </div>
              </div>
              {popupLastSaved && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full w-fit">
                  ✓ Enregistré à {popupLastSaved}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
              Configurez le pop-up automatique de bienvenue : les visiteurs saisissent leur e-mail et reçoivent instantanément leur bon de bienvenue ainsi que le Guide des vins WeVino en PDF dans leur boîte de réception.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 mb-6">
              
              <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-black text-slate-900 uppercase tracking-wide block mb-1">Statut du pop-up sur la boutique</span>
                  <p className="text-xs text-slate-500">
                    {popupConfig.enabled ? 'Le pop-up est ACTIF pour tous les nouveaux visiteurs' : 'Le pop-up est DÉSACTIVÉ'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPopupConfig(prev => ({ ...prev, enabled: !prev.enabled }))}
                  className={`relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${popupConfig.enabled ? 'bg-emerald-600' : 'bg-slate-300'}`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${popupConfig.enabled ? 'translate-x-5' : 'translate-x-0'}`}
                  />
                </button>
              </div>

              <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-100 flex flex-col justify-center">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                  Coupon de bienvenue envoyé par e-mail
                </label>
                <WelcomeCouponDropdown
                  value={popupConfig.coupon_code || ''}
                  coupons={availableCoupons}
                  onChange={(code) => setPopupConfig(prev => ({ ...prev, coupon_code: code }))}
                />
                {!popupConfig.coupon_code && (
                  <p className="text-[11px] text-slate-500 font-medium mt-2">
                    Aucun e-mail de bienvenue ne sera envoyé tant qu&apos;aucun coupon n&apos;est sélectionné.
                  </p>
                )}
              </div>

              <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-100 md:col-span-2 space-y-3">
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                    Carte des vins / Guide d&apos;accords (PDF)
                  </label>
                  <p className="text-xs text-slate-500">
                    La pièce jointe PDF automatiquement envoyée aux abonnés lors de l&apos;inscription.
                  </p>
                </div>

                {popupConfig.pdf_url ? (
                  <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
                        <FileText size={24} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-slate-900 truncate">
                            {popupConfig.pdf_name || popupConfig.pdf_url.split('/').pop() || 'WeVino-Carte-des-Vins.pdf'}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                            <Check size={11} /> Actif
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Prêt pour le téléchargement et l&apos;envoi dans l&apos;e-mail de bienvenue
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      <a
                        href={popupConfig.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer"
                      >
                        <ExternalLink size={13} />
                        <span>Aperçu</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleRemovePdf}
                        className="inline-flex items-center gap-1 text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        <Trash2 size={13} />
                        <span>Retirer</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-white border-2 border-dashed border-slate-200 text-center space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                      <UploadCloud size={24} />
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-700 uppercase tracking-wider">Aucun PDF joint</p>
                      <p className="text-xs text-slate-400 mt-0.5">Téléversez votre guide des vins au format .pdf</p>
                    </div>
                    <label className="inline-flex items-center gap-2 bg-[#5E1724] hover:bg-[#3D0E17] text-white px-5 py-2.5 rounded-xl text-xs font-black cursor-pointer transition-all shadow-xs">
                      <UploadCloud size={14} />
                      <span>{uploadingPdf ? 'Téléversement...' : 'Choisir un fichier PDF'}</span>
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={handlePdfUpload}
                        disabled={uploadingPdf}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={handleSavePopup}
                disabled={popupSaving}
                className="bg-[#5E1724] hover:bg-[#3D0E17] active:scale-98 text-white px-7 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {popupSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={16} />}
                <span>Enregistrer les paramètres du pop-up</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* TAB 5: MAINTENANCE & GDPR */}
      {activeTab === 'system' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between relative">
              {isMaintenance && (
                <div className="absolute top-0 left-0 w-full h-1 bg-red-500 animate-pulse rounded-t-2xl sm:rounded-t-3xl" />
              )}
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shadow-xs">
                    <AlertTriangle size={22} />
                  </div>
                  
                  <button 
                    onClick={handleToggle}
                    disabled={loading || saving}
                    className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors focus:outline-none cursor-pointer ${isMaintenance ? 'bg-red-500' : 'bg-slate-200'} disabled:opacity-50`}
                    title={isMaintenance ? 'Désactiver le mode maintenance' : 'Activer le mode maintenance'}
                  >
                    <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-xs ${isMaintenance ? 'translate-x-8' : 'translate-x-1'}`} />
                  </button>
                </div>
                
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-1.5">Mode maintenance de la boutique</h2>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Une fois activé, les visiteurs voient la page avec le compte à rebours. Les administrateurs peuvent prévisualiser la boutique en direct via le mot de passe secret.
                  </p>
                </div>
                
                <div className="pt-2 border-t border-slate-100">
                  <ModernMaintenanceDatePicker
                    value={endDate}
                    onChange={setEndDate}
                    onSave={handleSaveEndDate}
                    saving={endDateSaving}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold pt-4 mt-4 border-t border-slate-100">
                <span className="text-slate-500">Statut de la boutique :</span> 
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                ) : isMaintenance ? (
                  <span className="text-red-500 font-black">● Maintenance active</span>
                ) : (
                  <span className="text-emerald-700 font-black">● Boutique en ligne ouverte</span>
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shadow-xs mb-4">
                  <KeyRound size={22} />
                </div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-1.5">Mot de passe de contournement (Maintenance)</h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
                  Définissez un mot de passe secret permettant aux membres de l&apos;équipe d&apos;accéder à la boutique pendant qu&apos;elle est hors ligne pour maintenance.
                </p>

                <div className="space-y-3 mb-6">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">
                    Nouveau mot de passe secret
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      placeholder="Saisir le nouveau mot de passe..."
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:border-amber-500 w-full"
                    />
                    <button
                      onClick={handleSavePassword}
                      disabled={pwdSaving || !password}
                      className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-xl font-black text-xs uppercase tracking-widest active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shrink-0"
                    >
                      {pwdSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={14} />}
                      <span>Définir le mot de passe</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between lg:col-span-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
                      Bannière de consentement aux cookies RGPD (Google Analytics &amp; Pixels)
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">
                      Laissez DÉSACTIVÉ tant que vous n&apos;utilisez que les cookies essentiels de panier/langue et des statistiques sans cookies ; activez lors de la mise en place de GA4 ou de pixels publicitaires.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    cookieConsentEnabled 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}>
                    {cookieConsentEnabled ? '● ACTIF SUR LE SITE' : '○ DÉSACTIVÉ'}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleToggleCookie(!cookieConsentEnabled)}
                    disabled={cookieSaving}
                    className={`relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      cookieConsentEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                    } disabled:opacity-50`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        cookieConsentEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Détermine si les nouveaux visiteurs voient l&apos;encart de préférences cookies en bas à gauche. Lorsqu&apos;elle est désactivée, aucune fenêtre de consentement n&apos;est affichée à l&apos;arrivée et Google Analytics reste bloqué.
              </p>
            </div>

            {/* R2 Media & Orphan Cleanup */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">
                    Audit des médias Cloudflare R2 (Nettoyage des orphelins)
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Vérifie les fichiers téléversés sur R2 par rapport aux produits, articles de blog, vidéos, bannières promotionnelles et avis publiés. Les fichiers inutilisés (&gt;24h) sont également purgés automatiquement chaque jour.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleRunMediaAudit(false)}
                    disabled={mediaAuditLoading}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    {mediaAuditLoading ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                    Analyser les fichiers inutilisés
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRunMediaAudit(true)}
                    disabled={mediaAuditLoading}
                    className="px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 size={14} />
                    Purger les orphelins
                  </button>
                </div>
              </div>

              {mediaAuditResult && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
                  <div className="flex flex-wrap gap-4 font-bold text-slate-700">
                    <span>Objets dynamiques sur R2 : {mediaAuditResult.scannedDynamicObjects}</span>
                    <span>Référencés en base : {mediaAuditResult.referencedCount}</span>
                    <span>Orphelins trouvés : {mediaAuditResult.orphanKeys.length}</span>
                    {!mediaAuditResult.dryRun && (
                      <span className="text-emerald-700">Supprimés : {mediaAuditResult.deletedKeys.length}</span>
                    )}
                    <span>Taille : {(mediaAuditResult.freedBytes / 1024).toFixed(1)} KB</span>
                  </div>
                  {mediaAuditResult.orphanKeys.length > 0 && (
                    <div className="max-h-32 overflow-y-auto font-mono text-[11px] text-slate-600 space-y-0.5 pt-1 border-t border-slate-200">
                      {mediaAuditResult.orphanKeys.map((k) => (
                        <div key={k}>{k}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* TAB 6: ACCESS & SECURITY */}
      {activeTab === 'access' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="bg-gradient-to-r from-purple-50 via-slate-50 to-indigo-50/60 border border-purple-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-2xs">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 mt-0.5">
              <KeyRound size={20} />
            </div>
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <p className="font-black text-slate-900 mb-0.5">Accès administrateur dédié &amp; Sécurité renforcée</p>
              <p className="text-slate-600 font-medium">
                L&apos;autorisation est vérifiée selon la liste blanche stricte dans Supabase (<strong className="text-slate-900">admin_users</strong>). Tous les identifiants sont chiffrés nativement dans Supabase Auth.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            <div className="lg:col-span-12 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-[#5E1724]/30 shadow-xs flex flex-col justify-between space-y-6 ring-1 ring-[#5E1724]/10">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#5E1724]/10 text-[#5E1724] flex items-center justify-center shadow-xs shrink-0">
                      <ExternalLink size={22} />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                        E-mail de notification (Contact &amp; Commandes)
                      </h2>
                      <p className="text-xs text-slate-500 font-medium">Toutes les alertes de nouvelles commandes et les demandes du formulaire de contact sont envoyées à l&apos;adresse ci-dessous.</p>
                    </div>
                  </div>
                  {notificationEmailLastSaved && (
                    <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-200/60 shrink-0 whitespace-nowrap">
                      Enregistré à {notificationEmailLastSaved}
                    </span>
                  )}
                </div>

                <div className="bg-slate-50/80 rounded-2xl p-4 sm:p-6 border border-slate-200/80 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-700">
                      Adresse e-mail du destinataire
                    </label>
                    <input
                      type="email"
                      value={notificationEmail}
                      onChange={(e) => setNotificationEmail(e.target.value)}
                      placeholder="Saisir l'adresse e-mail de notification"
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724] focus:ring-2 focus:ring-[#5E1724]/10 transition-all"
                    />
                  </div>
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-[11px] text-slate-500 font-medium">
                      Envoyé via Resend directement dans votre boîte de réception.
                    </p>
                    <button
                      type="button"
                      onClick={handleSaveNotificationEmail}
                      disabled={notificationEmailSaving || !notificationEmail}
                      className="w-full sm:w-auto bg-[#5E1724] hover:bg-[#3d4d1d] active:scale-98 text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#5E1724]/20 shrink-0"
                    >
                      {notificationEmailSaving ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /><span>Mise à jour...</span></>
                      ) : (
                        <><Check size={16} /><span>Mettre à jour l&apos;e-mail</span></>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#5E1724]/10 text-[#5E1724] flex items-center justify-center shadow-xs shrink-0 border border-[#5E1724]/20">
                      <UserCheck size={22} />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                        Accès autorisé
                      </h2>
                      <p className="text-xs text-slate-400 font-bold">Comptes administrateurs de la boutique</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-200/60 shrink-0 whitespace-nowrap">
                    {adminUsers.length} Actif(s)
                  </span>
                </div>

                <div className="space-y-3">
                  {loading ? (
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
                      <Loader2 className="w-4 h-4 animate-spin text-[#5E1724]" />
                      <span>Chargement des administrateurs...</span>
                    </div>
                  ) : adminUsers.length === 0 ? (
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-center text-xs font-bold text-slate-500">
                      Aucun administrateur enregistré dans la liste blanche.
                    </div>
                  ) : (
                    adminUsers.map((admin) => {
                      const isSuperAdmin = admin.role === 'super_admin' || admin.role === 'superadmin';
                      const isActive = admin.is_active !== false;
                      const displayName = admin.full_name?.trim() || 'Administrateur WeVino';
                      const initials = displayName
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0]?.toUpperCase() || '')
                        .join('') || 'WV';

                      return (
                        <div
                          key={admin.id}
                          className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs tracking-wider shadow-xs shrink-0 ${
                                isSuperAdmin
                                  ? 'bg-gradient-to-br from-[#5E1724] to-[#3D0E17] text-white border border-[#C8A253]/40'
                                  : 'bg-slate-800 text-white'
                              }`}
                            >
                              {initials}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-sm font-black text-slate-900 truncate">
                                  {displayName}
                                </span>
                                <span
                                  className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md shrink-0 ${
                                    isSuperAdmin
                                      ? 'bg-purple-100 text-purple-800'
                                      : 'bg-indigo-100 text-indigo-800'
                                  }`}
                                >
                                  {isSuperAdmin ? 'Superadmin' : 'Admin'}
                                </span>
                                <span
                                  className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md inline-flex items-center gap-1 shrink-0 ${
                                    isActive
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-slate-200 text-slate-600'
                                  }`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                                    }`}
                                  />
                                  {isActive ? 'Actif' : 'Inactif'}
                                </span>
                              </div>
                              <p className="text-xs font-bold text-[#5E1724] truncate mt-0.5">
                                {admin.email}
                              </p>
                            </div>
                          </div>

                          {!isSuperAdmin && (
                            <button
                              type="button"
                              onClick={() => handleRemoveAdminUser(admin)}
                              disabled={removingAdminId === admin.id}
                              title={`Retirer ${admin.email}`}
                              className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 cursor-pointer shrink-0"
                            >
                              {removingAdminId === admin.id ? (
                                <Loader2 size={16} className="animate-spin text-red-600" />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Inline Add Admin Form */}
                <form
                  onSubmit={handleAddAdminUser}
                  className="mt-4 bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <Plus size={15} className="text-[#5E1724]" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">
                      Ajouter un administrateur
                    </h3>
                  </div>
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={newAdminFullName}
                      onChange={(e) => setNewAdminFullName(e.target.value)}
                      placeholder="Nom complet (ex. Jean Dupont)"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724] focus:ring-2 focus:ring-[#5E1724]/10 transition-all"
                    />
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="email"
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        placeholder="Adresse e-mail (ex. admin@wevino.be)"
                        className="flex-1 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724] focus:ring-2 focus:ring-[#5E1724]/10 transition-all"
                      />
                      <button
                        type="submit"
                        disabled={addingAdminUser || !newAdminEmail.trim() || !newAdminFullName.trim()}
                        className="bg-[#5E1724] hover:bg-[#3D0E17] active:scale-98 text-white px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs shrink-0"
                      >
                        {addingAdminUser ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Plus size={14} />
                        )}
                        <span>{addingAdminUser ? 'Ajout...' : 'Ajouter'}</span>
                      </button>
                    </div>
                  </div>
                </form>

                <div className="mt-5 space-y-2.5 text-xs text-slate-600 font-medium">
                  <div className="flex items-start gap-2">
                    <ShieldCheck size={16} className="text-[#5E1724] shrink-0 mt-0.5" />
                    <span><strong>Auth directe :</strong> Connexion privée par e-mail et mot de passe avec sessions HMAC signées.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <ShieldCheck size={16} className="text-[#5E1724] shrink-0 mt-0.5" />
                    <span><strong>Liste blanche stricte :</strong> Les tentatives de connexion non autorisées sont immédiatement rejetées.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <ShieldCheck size={16} className="text-[#5E1724] shrink-0 mt-0.5" />
                    <span><strong>Chiffrement natif :</strong> Mots de passe protégés par le hachage cryptographique de Supabase Auth.</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Les modifications prennent effet immédiatement</span>
                <span className="font-mono text-[10px]">Moteur Cave WeVino</span>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shadow-xs shrink-0">
                      <Lock size={22} />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                        Modifier le mot de passe administrateur
                      </h2>
                      <p className="text-xs text-slate-500 font-medium">Mettez à jour le mot de passe de votre compte administrateur actuellement connecté</p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50/80 rounded-2xl p-4 sm:p-6 border border-slate-200/80 space-y-4">
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-black uppercase tracking-wider text-slate-700">
                          Nouveau mot de passe d&apos;accès
                        </label>
                        <span className="text-[11px] font-bold text-slate-400">Minimum 8 caractères</span>
                      </div>
                      <div className="relative">
                        <input
                          type={showAdminPassword ? 'text' : 'password'}
                          value={newAdminPassword}
                          onChange={(e) => setNewAdminPassword(e.target.value)}
                          placeholder="Saisir le nouveau mot de passe..."
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724] focus:ring-2 focus:ring-[#5E1724]/10 pr-11 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowAdminPassword(!showAdminPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                          tabIndex={-1}
                          title={showAdminPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                        >
                          {showAdminPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-black uppercase tracking-wider text-slate-700 block">
                        Confirmer le nouveau mot de passe
                      </label>
                      <input
                        type={showAdminPassword ? 'text' : 'password'}
                        value={confirmAdminPassword}
                        onChange={(e) => setConfirmAdminPassword(e.target.value)}
                        placeholder="Saisir à nouveau le nouveau mot de passe..."
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724] focus:ring-2 focus:ring-[#5E1724]/10 transition-all"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-[11px] text-slate-500 font-medium">
                      Le mot de passe est mis à jour directement dans Supabase Auth sans interruption de service.
                    </p>
                    <button
                      type="button"
                      onClick={handleUpdateAdminPassword}
                      disabled={adminPasswordSaving || !newAdminPassword}
                      className="w-full sm:w-auto bg-[#5E1724] hover:bg-[#3d4d1d] active:scale-98 text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#5E1724]/20 shrink-0"
                    >
                      {adminPasswordSaving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Mise à jour...</span>
                        </>
                      ) : (
                        <>
                          <Check size={16} />
                          <span>Mettre à jour le mot de passe</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
                <ShieldAlert size={16} className="text-amber-700 shrink-0 mt-0.5" />
                <span className="leading-relaxed font-medium">
                  <strong>Conseil de sécurité :</strong> Utilisez une phrase secrète robuste combinant majuscules, minuscules, chiffres et symboles pour protéger la console d&apos;administration WeVino.
                </span>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* Maintenance Confirmation Modal */}
      {showMaintenanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-5 sm:p-6 animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mb-4">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-black text-slate-900">Activer le mode maintenance ?</h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
              ATTENTION : Les visiteurs ne pourront plus parcourir la boutique et verront l&apos;écran de maintenance. Les administrateurs conservent un accès complet au tableau de bord.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setShowMaintenanceModal(false)}
                disabled={saving}
                className="w-full sm:flex-1 py-3 px-4 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => executeToggle(true)}
                disabled={saving}
                className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-red-600 text-white text-xs sm:text-sm font-black hover:bg-red-700 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <AlertTriangle size={16} />}
                Activer maintenant
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Rates Modal */}
      {editingCountry && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                  <Edit2 size={18} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Modifier les tarifs de livraison</h3>
                  <p className="text-xs text-slate-500 font-medium">Pays : {COUNTRY_NAMES[editingCountry] || editingCountry}</p>
                </div>
              </div>
              <button onClick={() => setEditingCountry(null)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {editCountryRates.length === 0 && (
                <div className="text-center py-6 text-slate-400 text-sm">Aucun tarif configuré pour le moment. Cliquez sur &laquo; Ajouter un palier &raquo;.</div>
              )}
              {editCountryRates.map((rate, idx) => (
                <div key={rate.id || `new-${idx}`} className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="flex-1">
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Poids max (kg)</label>
                    <input 
                      type="number" 
                      step="0.1" 
                      value={rate.max_weight}
                      onChange={e => {
                        const newRates = [...editCountryRates];
                        newRates[idx].max_weight = e.target.value;
                        setEditCountryRates(newRates);
                      }}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Tarif (EUR)</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      value={rate.price_eur ?? rate.price_ron}
                      onChange={e => {
                        const newRates = [...editCountryRates];
                        newRates[idx].price_eur = e.target.value;
                        newRates[idx].price_ron = e.target.value;
                        setEditCountryRates(newRates);
                      }}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-black text-indigo-700 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <button 
                    onClick={() => {
                      const newRates = [...editCountryRates];
                      newRates.splice(idx, 1);
                      setEditCountryRates(newRates);
                    }}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors mt-5 shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              
              <button 
                onClick={() => setEditCountryRates([...editCountryRates, { max_weight: 0, price_ron: 0, price_eur: 0 }])}
                className="w-full py-3 rounded-xl border border-dashed border-slate-300 text-slate-500 text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-50 hover:text-slate-700 hover:border-slate-400 transition-all cursor-pointer"
              >
                <Plus size={16} />
                Ajouter un palier de poids
              </button>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-200 flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setEditingCountry(null)}
                className="flex-1 py-3 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSaveShippingRates}
                disabled={savingRates}
                className="flex-1 py-3 rounded-xl bg-indigo-600 text-white text-sm font-black hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm"
              >
                {savingRates ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                {savingRates ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
