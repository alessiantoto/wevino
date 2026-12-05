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
import { ro } from 'date-fns/locale';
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
  CheckoutControlsConfig
} from '@/app/actions/admin-settings';
import { getCoupons, CouponData } from '@/app/actions/coupons';
import { updateAdminPassword } from '@/app/actions/admin-auth';
import { getSiteSetting, updateSiteSetting } from '@/app/actions/settings';
import { getShippingRates, updateShippingRate, addShippingRate, deleteShippingRate } from '@/app/actions/shipping-rates';
import { ALLOWED_SHIPPING_COUNTRIES, SHIPPING_RATES, COUNTRY_SERVICES } from '@/lib/shipping-config';
import toast from 'react-hot-toast';
import Link from 'next/link';

const COUNTRY_NAMES: Record<string, string> = {
  HU: "Ungaria", BG: "Bulgaria", CZ: "Cehia", SK: "Slovacia", PL: "Polonia",
  DE: "Germania", AT: "Austria", IT: "Italia", FR: "Franța", GR: "Grecia",
  BE: "Belgia", NL: "Olanda", HR: "Croația", SI: "Slovenia", ES: "Spania",
  PT: "Portugalia", GB: "Marea Britanie", SE: "Suedia", FI: "Finlanda",
  EE: "Estonia", LV: "Letonia", LT: "Lituania", LU: "Luxemburg", CY: "Cipru"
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
          <Calendar size={14} className="text-[#4A5D23]" />
          <span>Dată și Oră Încheiere Mentenanță</span>
        </label>
        {selectedDate && (
          <button
            type="button"
            onClick={clearDate}
            className="text-[11px] font-bold text-red-600 hover:text-red-700 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <X size={12} />
            <span>Șterge Data</span>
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
            <Calendar size={18} className="text-[#4A5D23]" />
          </div>
          <div className="min-w-0">
            {selectedDate ? (
              <>
                <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                  {format(selectedDate, "d MMMM yyyy", { locale: ro })}
                </div>
                <div className="text-[11px] sm:text-xs font-bold text-slate-500 flex items-center gap-1.5">
                  <Clock size={12} className="text-slate-400" />
                  <span>Ora {format(selectedDate, 'HH:mm')}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-[#4A5D23]">Timer Activ</span>
                </div>
              </>
            ) : (
              <>
                <div className="text-xs sm:text-sm font-bold text-slate-400">
                  Nicio dată selectată
                </div>
                <div className="text-[11px] text-slate-400">
                  Apasă pentru a alege data când se termină mentenanța
                </div>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 bg-white border border-slate-200 px-2.5 py-1 rounded-lg hidden sm:inline-block">
            {isOpen ? 'Închide' : 'Alege Data'}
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
              Azi la 20:00
            </button>
            <button
              type="button"
              onClick={() => setQuickDate(1, 12)}
              className="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Mâine la 12:00
            </button>
            <button
              type="button"
              onClick={() => setQuickDate(2, 18)}
              className="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              În 2 zile
            </button>
            <button
              type="button"
              onClick={() => setQuickDate(7, 18)}
              className="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              În 1 săptămână
            </button>
          </div>

          {/* Calendar Header Navigation */}
          <div className="flex items-center justify-between px-1">
            <div className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wide">
              {format(currentMonth, "MMMM yyyy", { locale: ro })}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                title="Luna anterioară"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                title="Luna următoare"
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
                        ? 'bg-[#4A5D23]! text-white! font-black shadow-xs scale-105'
                        : isToday
                        ? 'border border-[#4A5D23] text-[#4A5D23] font-black'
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
              <span>Ora:</span>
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
              Închide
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
              <span>Salvează Data</span>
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
          <span>{saving ? 'Se salvează data...' : 'Salvează Data Mentenanței'}</span>
        </button>
      )}
    </div>
  );
}

// 🏛️ 6 STRUCTURED, LOGICAL SETTINGS TABS
type SettingsTab = 'payments' | 'shipping' | 'orders' | 'marketing' | 'system' | 'access';

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('payments');

  // Shipping Rates State
  const [dbRates, setDbRates] = useState<any[]>([]);
  const [loadingRates, setLoadingRates] = useState(true);
  const [editingCountry, setEditingCountry] = useState<string | null>(null);
  const [editCountryRates, setEditCountryRates] = useState<any[]>([]);
  const [savingRates, setSavingRates] = useState(false);

  const fetchDbRates = useCallback(async () => {
    try {
      setLoadingRates(true);
      const rates = await getShippingRates();
      setDbRates(rates);
    } catch (err) {
      console.error('Failed to fetch shipping rates:', err);
      toast.error('Eroare la preluarea tarifelor.');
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
      
      toast.success('Tarifele au fost actualizate cu succes!');
      setEditingCountry(null);
      await fetchDbRates();
    } catch (err) {
      console.error(err);
      toast.error('A apărut o eroare la salvarea tarifelor.');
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

  // Notification Email
  const [notificationEmail, setNotificationEmail] = useState('office@primeratop.ro');
  const [notificationEmailSaving, setNotificationEmailSaving] = useState(false);
  const [notificationEmailLastSaved, setNotificationEmailLastSaved] = useState<string | null>(null);

  // Exchange rates state (Strictly RON base and EUR target)
  const [rates, setRates] = useState<Record<string, string>>({
    EUR: '0.1852',
  });
  const [ratesSaving, setRatesSaving] = useState(false);
  const [ratesLastSaved, setRatesLastSaved] = useState<string | null>(null);

  // Order & Invoice series prefix state
  const [orderPrefix, setOrderPrefix] = useState<string>('PRIMERA');
  const [prefixSaving, setPrefixSaving] = useState(false);
  const [prefixLastSaved, setPrefixLastSaved] = useState<string | null>(null);

  // Pop-up Guide & Discount state
  const [popupConfig, setPopupConfig] = useState<PopupSettingsConfig>({
    enabled: true,
    coupon_code: 'PRIMERA5',
    pdf_url: '/guides/ghid-uleiuri-primera.pdf',
    pdf_name: 'Ghidul de Rețete Culinare (PDF)',
    delay_seconds: 7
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
          dbNotificationEmail
        ] = await Promise.all([
          getMaintenanceMode().catch(() => false),
          getMaintenanceEndDate().catch(() => null),
          getExchangeRates().catch(() => null),
          getOrderPrefixSetting().catch(() => 'PRIMERA'),
          getPopupSettings().catch(() => null),
          getCoupons().catch(() => []),
          getSiteSetting('cookie_consent_enabled').catch(() => 'false'),
          getCheckoutControls().catch(() => ({
            enable_home_delivery: true,
            enable_locker: false,
            enable_cod: true,
            enable_card: false,
          })),
          getSiteSetting('notification_email').catch(() => 'office@primeratop.ro')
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
          setPopupConfig(dbPopup);
        }
        if (couponsList && Array.isArray(couponsList)) {
          setAvailableCoupons(couponsList);
        }
        setCookieConsentEnabled(cookieRaw === 'true');
        if (dbCheckoutControls) {
          setCheckoutControls(dbCheckoutControls);
        }
        if (dbNotificationEmail) {
          setNotificationEmail(dbNotificationEmail);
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
      setPaymentsLastSaved(new Date().toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }));
      toast.success('Metodele de plată au fost salvate cu succes!');
    } catch (e: any) {
      toast.error('Eroare la salvare plăți: ' + e.message);
    } finally {
      setPaymentsSaving(false);
    }
  };

  // Save shipping settings
  const handleSaveShipping = async () => {
    setShippingSaving(true);
    try {
      await updateCheckoutControls(checkoutControls);
      setShippingLastSaved(new Date().toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }));
      toast.success('Opțiunile de livrare au fost salvate cu succes!');
    } catch (e: any) {
      toast.error('Eroare la salvare livrare: ' + e.message);
    } finally {
      setShippingSaving(false);
    }
  };

  const handleToggleCookie = async (newValue: boolean) => {
    setCookieSaving(true);
    try {
      await updateSiteSetting('cookie_consent_enabled', String(newValue));
      setCookieConsentEnabled(newValue);
      toast.success(newValue ? 'Bannerul GDPR de Cookie a fost ACTIVAT.' : 'Bannerul GDPR a fost DEZACTIVAT.');
    } catch (e) {
      console.error(e);
      toast.error('Eroare la salvarea setării de cookie.');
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
      toast.success(status ? 'Modul mentenanță a fost activat!' : 'Modul mentenanță a fost dezactivat!');
    } catch (e) {
      console.error(e);
      toast.error('Eroare la schimbarea stării de mentenanță.');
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
      toast.success('Parola secretă a fost salvată cu succes!');
      setPassword('');
    } catch (e) {
      console.error(e);
      toast.error('Eroare la salvare.');
    } finally {
      setPwdSaving(false);
    }
  };

  const handleSaveEndDate = async (overrideDate?: string) => {
    setEndDateSaving(true);
    try {
      const dateToSave = overrideDate !== undefined ? overrideDate : endDate;
      await setMaintenanceEndDate(dateToSave);
      toast.success(dateToSave ? 'Data mentenanței a fost salvată!' : 'Data a fost ștearsă.');
    } catch (e) {
      console.error(e);
      toast.error('Eroare la salvarea datei.');
    } finally {
      setEndDateSaving(false);
    }
  };

  const handleUpdateAdminPassword = async () => {
    if (!newAdminPassword || newAdminPassword.length < 6) {
      toast.error('Parola trebuie să conțină cel puțin 6 caractere.');
      return;
    }
    if (newAdminPassword !== confirmAdminPassword) {
      toast.error('Parolele introduse nu sunt identice.');
      return;
    }
    setAdminPasswordSaving(true);
    try {
      await updateAdminPassword(newAdminPassword);
      toast.success('Parola administratorului office@primeratop.ro a fost actualizată!');
      setNewAdminPassword('');
      setConfirmAdminPassword('');
    } catch (err: any) {
      toast.error('Eroare la actualizarea parolei: ' + err.message);
    } finally {
      setAdminPasswordSaving(false);
    }
  };

  const handleSaveNotificationEmail = async () => {
    if (!notificationEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(notificationEmail)) {
      toast.error('Te rugăm să introduci o adresă de email validă.');
      return;
    }
    setNotificationEmailSaving(true);
    try {
      await updateSiteSetting('notification_email', notificationEmail.trim().toLowerCase());
      setNotificationEmailLastSaved(new Date().toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }));
      toast.success('Emailul pentru notificări a fost salvat!');
    } catch (err: any) {
      toast.error('Eroare la salvarea emailului: ' + err.message);
    } finally {
      setNotificationEmailSaving(false);
    }
  };

  const handleSaveRates = async () => {
    setRatesSaving(true);
    try {
      const parsed: Record<string, number> = {};
      for (const [key, val] of Object.entries(rates)) {
        const num = parseFloat(val);
        if (isNaN(num) || num <= 0) {
          toast.error(`Rată invalidă pentru ${key}: "${val}". Trebuie să fie un număr pozitiv.`);
          return;
        }
        parsed[key] = num;
      }
      await setExchangeRates(parsed);
      setRatesLastSaved(new Date().toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }));
      toast.success('Cursurile valutare au fost salvate cu succes!');
    } catch (e: any) {
      toast.error('Eroare la salvarea cursurilor: ' + e.message);
    } finally {
      setRatesSaving(false);
    }
  };

  const handleSavePrefix = async () => {
    if (!orderPrefix.trim()) return;
    setPrefixSaving(true);
    try {
      await setOrderPrefixSetting(orderPrefix);
      setPrefixLastSaved(new Date().toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }));
      toast.success('Prefixul seriei a fost salvat cu succes!');
    } catch (e: any) {
      toast.error('Eroare la salvarea prefixului: ' + e.message);
    } finally {
      setPrefixSaving(false);
    }
  };

  const handleSavePopup = async () => {
    setPopupSaving(true);
    try {
      await updatePopupSettings(popupConfig);
      setPopupLastSaved(new Date().toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' }));
      toast.success('Setările pop-up-ului au fost salvate cu succes!');
    } catch (e: any) {
      toast.error('Eroare la salvare: ' + e.message);
    } finally {
      setPopupSaving(false);
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Fișierul trebuie să fie în format PDF (.pdf)');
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
        toast.success('Fișierul PDF a fost încărcat cu succes!');
      }
    } catch (err: any) {
      toast.error('Eroare la încărcare: ' + err.message);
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
    toast.success('Fișierul PDF a fost eliminat. Apasă pe "Salvează Setările Pop-up" pentru a confirma.');
  };

  // 🏛️ 5 LOGICAL TABS CONFIGURATION
  const tabs: Array<{ 
    id: SettingsTab; 
    label: string; 
    mobileLabel: string;
    icon: any; 
    badge?: string;
    badgeColor?: string;
  }> = [
    { 
      id: 'payments', 
      label: 'Plăți & Încasări', 
      mobileLabel: 'Plăți',
      icon: CreditCard,
      badge: checkoutControls.enable_card && checkoutControls.enable_cod ? '2 Active' : '1 Activ',
      badgeColor: 'bg-amber-100 text-amber-800'
    },
    { 
      id: 'shipping', 
      label: 'Livrare & Checkout', 
      mobileLabel: 'Livrare',
      icon: Truck,
      badge: checkoutControls.enable_home_delivery ? 'Curier Activ' : 'Inactiv',
      badgeColor: 'bg-emerald-100 text-emerald-800'
    },
    { 
      id: 'orders', 
      label: 'Facturare & Valute', 
      mobileLabel: 'Facturare',
      icon: FileText,
      badge: orderPrefix || 'PRIMERA',
      badgeColor: 'bg-blue-100 text-blue-800'
    },
    { 
      id: 'marketing', 
      label: 'Marketing & Pop-up', 
      mobileLabel: 'Marketing',
      icon: Gift,
      badge: popupConfig.enabled ? 'Activ' : 'Oprit',
      badgeColor: popupConfig.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
    },
    { 
      id: 'system', 
      label: 'Mentenanță & GDPR', 
      mobileLabel: 'Mentenanță',
      icon: ShieldAlert,
      badge: isMaintenance ? 'Mentenanță' : 'Live',
      badgeColor: isMaintenance ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'
    },
    { 
      id: 'access', 
      label: 'Acces & Securitate', 
      mobileLabel: 'Acces',
      icon: KeyRound,
      badge: '1 Admin',
      badgeColor: 'bg-purple-100 text-purple-800'
    },
  ];

  return (
    <div className="p-3.5 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in pb-24">
      
      {/* 🏁 TOP HEADER (Mobile & PC) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#4A5D23]/10 text-[#4A5D23] flex items-center justify-center shadow-xs border border-[#4A5D23]/15 shrink-0">
            <SettingsIcon size={24} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Panou de Setări</h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">Configurează plățile, livrarea, facturarea și securitatea magazinului</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className={`px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider flex items-center gap-2 border ${
            isMaintenance 
              ? 'bg-red-50 text-red-700 border-red-200' 
              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
          }`}>
            <span className={`w-2 h-2 rounded-full ${isMaintenance ? 'bg-red-500 animate-pulse' : 'bg-emerald-600'}`} />
            <span>{isMaintenance ? 'Mentenanță Activă' : 'Magazin Live & Activ'}</span>
          </div>
        </div>
      </div>

      {/* 🧭 ULTRA-MODERN HORIZONTAL NAVIGATION BAR (No native scrollbar, floating chevrons & indicator) */}
      <div className="relative group">
        {/* Subtle Floating Left Scroll Button (Mobile / Narrow viewports) */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={handleScrollLeft}
            className="absolute -left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/95 border border-slate-200/90 text-slate-700 hover:text-slate-950 hover:scale-105 active:scale-95 shadow-md flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs hidden sm:flex"
            title="Derulează la stânga"
          >
            <ChevronLeft size={16} />
          </button>
        )}

        {/* Left subtle gradient fade mask */}
        {canScrollLeft && (
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-slate-100 to-transparent pointer-events-none z-10 rounded-l-2xl" />
        )}

        {/* Scrollable Tabs List - Native scrollbar strictly hidden */}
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
                <Icon size={16} className={isActive ? 'text-[#4A5D23]' : 'text-slate-400'} />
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

        {/* Right subtle gradient fade mask */}
        {canScrollRight && (
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-slate-100 to-transparent pointer-events-none z-10 rounded-r-2xl" />
        )}

        {/* Subtle Floating Right Scroll Button (Mobile / Narrow viewports) */}
        {canScrollRight && (
          <button
            type="button"
            onClick={handleScrollRight}
            className="absolute -right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/95 border border-slate-200/90 text-slate-700 hover:text-slate-950 hover:scale-105 active:scale-95 shadow-md flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs hidden sm:flex"
            title="Derulează la dreapta"
          >
            <ChevronRight size={16} />
          </button>
        )}

        {/* Ultra-sleek modern scroll progress pill (visible only when scrollable) */}
        {(canScrollLeft || canScrollRight) && (
          <div className="flex justify-center pt-2 pb-0.5">
            <div className="h-1 w-20 bg-slate-200/80 rounded-full overflow-hidden relative shadow-inner">
              <div
                className="h-full bg-[#4A5D23] rounded-full transition-all duration-150 absolute top-0"
                style={{
                  width: '35%',
                  left: `${scrollProgress * 0.65}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════
          TAB 1: 💳 PLĂȚI & ÎNCASĂRI (Payments)
      ════════════════════════════════════════════════════════════ */}
      {activeTab === 'payments' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Status & Operational Notice */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50/60 border border-amber-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
              <CreditCard size={18} />
            </div>
            <div className="text-xs sm:text-sm text-amber-900 leading-relaxed">
              <p className="font-black text-amber-950 mb-0.5">Control Plăți Magazin & Netopia Payments</p>
              <p className="text-amber-800/90 font-medium">
                Puteți activa sau dezactiva oricând opțiunea de card sau plata ramburs. În prezent, integrarea tehnică Netopia este finalizată (chei live de producție), iar contul de comerciant se află la pasul de validare contractuală. Până la aprobare, magazinul funcționează perfect pe <strong>Plată Ramburs la Livrare</strong>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            
            {/* Card 1: Plată Ramburs (COD) */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center shrink-0">
                      <Banknote size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900">Plată Ramburs (La Livrare)</h3>
                      <span className="text-[11px] font-bold text-slate-400">Cash on Delivery (COD)</span>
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
                  Cumpărătorul achită numerar sau cu cardul direct la curier la primirea coletului. Comenzile sunt confirmate instant pe email cu factura proformă/fiscală atașată.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-bold">Stare în magazin:</span>
                <span className={`font-black px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider ${checkoutControls.enable_cod ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                  {checkoutControls.enable_cod ? '● ACTIV (Recomandat)' : '○ DEZACTIVAT'}
                </span>
              </div>
            </div>

            {/* Card 2: Plată Online cu Cardul (Netopia) */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 border border-amber-100 flex items-center justify-center shrink-0">
                      <CreditCard size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900">Plată Online cu Cardul</h3>
                      <span className="text-[11px] font-bold text-slate-400">Netopia Payments (REST v2)</span>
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
                  Plată securizată 3D-Secure. Include reducerea automată de <strong>5 Lei</strong> la checkout. Când Netopia aprobă punctul de vânzare, comutați acest switch pe <strong>ACTIV</strong>.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-bold">Stare în magazin:</span>
                <span className={`font-black px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider ${checkoutControls.enable_card ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {checkoutControls.enable_card ? '● ACTIV' : '○ ÎN AȘTEPTARE APROBARE'}
                </span>
              </div>
            </div>

          </div>

          {/* Action & Save Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div>
              <h4 className="text-sm font-black text-slate-900">Actualizează Opțiunile de Plată</h4>
              <p className="text-xs text-slate-500 font-medium">Modificările devin active imediat pentru toți vizitatorii magazinului.</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              {paymentsLastSaved && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl whitespace-nowrap">
                  ✓ Salvat la {paymentsLastSaved}
                </span>
              )}
              <button
                type="button"
                onClick={handleSavePayments}
                disabled={paymentsSaving}
                className="w-full sm:w-auto bg-[#4A5D23] hover:bg-[#3d4c1c] active:scale-98 text-white px-7 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {paymentsSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={16} />}
                <span>{paymentsSaving ? 'Se salvează...' : 'Salvează Setările de Plată'}</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 2: 🚚 LIVRARE & CHECKOUT (Shipping)
      ════════════════════════════════════════════════════════════ */}
      {activeTab === 'shipping' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50/60 border border-emerald-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-2xs">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5">
              <Truck size={18} />
            </div>
            <div className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
              <p className="font-black text-emerald-950 mb-0.5">Control Metode de Livrare din Checkout</p>
              <p className="text-emerald-900/90 font-medium">
                Activează sau ascunde metodele de livrare disponibile la Pasul 2 în formularul magazinului. Livrarea la domiciliu este optimizată pentru procesare imediată, iar comenzile pot fi preluate chiar înainte de generarea AWB-urilor finale.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            
            {/* Card 2.5: Curieri România */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs md:col-span-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center justify-center shrink-0">
                    <Truck size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Curieri România</h3>
                    <span className="text-[11px] font-bold text-slate-400">Setări specifice pentru clienții din RO</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Sameday */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                    <span className="text-xs font-bold text-slate-700">Sameday (HD)</span>
                    <button type="button" onClick={() => setCheckoutControls(prev => ({ ...prev, enable_ro_sameday: !prev.enable_ro_sameday }))} className={`relative inline-flex h-6 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checkoutControls.enable_ro_sameday ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${checkoutControls.enable_ro_sameday ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  {/* Sameday Locker */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                    <span className="text-xs font-bold text-slate-700">Sameday Easybox (PUDO)</span>
                    <button type="button" onClick={() => setCheckoutControls(prev => ({ ...prev, enable_ro_sameday_locker: !prev.enable_ro_sameday_locker }))} className={`relative inline-flex h-6 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checkoutControls.enable_ro_sameday_locker ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${checkoutControls.enable_ro_sameday_locker ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  {/* FAN Courier */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                    <span className="text-xs font-bold text-slate-700">FAN Courier (HD)</span>
                    <button type="button" onClick={() => setCheckoutControls(prev => ({ ...prev, enable_ro_fan: !prev.enable_ro_fan }))} className={`relative inline-flex h-6 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checkoutControls.enable_ro_fan ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${checkoutControls.enable_ro_fan ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  {/* FANbox */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                    <span className="text-xs font-bold text-slate-700">FANbox (PUDO)</span>
                    <button type="button" onClick={() => setCheckoutControls(prev => ({ ...prev, enable_ro_fanbox: !prev.enable_ro_fanbox }))} className={`relative inline-flex h-6 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checkoutControls.enable_ro_fanbox ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${checkoutControls.enable_ro_fanbox ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  {/* Cargus */}
                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                    <span className="text-xs font-bold text-slate-700">Cargus (HD)</span>
                    <button type="button" onClick={() => setCheckoutControls(prev => ({ ...prev, enable_ro_cargus: !prev.enable_ro_cargus }))} className={`relative inline-flex h-6 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checkoutControls.enable_ro_cargus ? 'bg-emerald-600' : 'bg-slate-300'}`}>
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${checkoutControls.enable_ro_cargus ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2.75: Curieri Diaspora (Europa) */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs md:col-span-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center justify-center shrink-0">
                    <Package size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Curieri Diaspora (Europa)</h3>
                    <span className="text-[11px] font-bold text-slate-400">Livrare la Adresă per Țară (Fără Lockere)</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
                  {ALLOWED_SHIPPING_COUNTRIES.filter(code => code !== 'RO').map(code => {
                    const countryName = COUNTRY_NAMES[code] || code;
                    const isDisabled = checkoutControls.disabled_intl_countries?.includes(code);
                    const providerName = COUNTRY_SERVICES[code]?.hd?.[0]?.name || 'Packeta';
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
                              title="Editează Tarife"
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
                          <span>Curier: {providerName}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider font-black ${!isDisabled ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-200 text-slate-600'}`}>
                            {!isDisabled ? 'ACTIV' : 'INACTIV'}
                          </span>
                        </div>
                        
                        <div className={`mt-auto bg-white rounded border overflow-hidden ${isDisabled ? 'border-slate-100/50' : 'border-slate-100'}`}>
                          <table className="w-full text-left text-[10px]">
                            <thead className="bg-slate-50/80 text-slate-500">
                              <tr>
                                <th className="px-2 py-1.5 font-bold">Greutate</th>
                                <th className="px-2 py-1.5 font-bold text-right">Preț (RON)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                              {rates.length > 0 ? rates.map((rate, idx) => (
                                <tr key={rate.id || idx}>
                                  <td className="px-2 py-1.5 text-slate-600 font-medium">{idx === 0 ? `0 - ${rate.max_weight} kg` : `${rates[idx-1].max_weight} - ${rate.max_weight} kg`}</td>
                                  <td className="px-2 py-1.5 text-slate-900 font-black text-right">{parseFloat(rate.price_ron).toFixed(2)} Lei</td>
                                </tr>
                              )) : (
                                <tr>
                                  <td colSpan={2} className="px-2 py-3 text-center text-slate-400">Niciun tarif configurat.</td>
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

            {/* Card 3: Politică Transport Gratuit & Link Configurator Curieri */}
            <div className="bg-slate-50 rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 md:col-span-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-white text-[#4A5D23] border border-slate-200 flex items-center justify-center shrink-0 shadow-2xs">
                  <CheckCircle2 size={22} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">Prag Livrare Gratuită: 200 RON</h4>
                  <p className="text-xs text-slate-500 font-medium">Toate comenzile din România ce depășesc 200 RON beneficiază de transport gratuit.</p>
                </div>
              </div>
              <Link
                href="/admin/shipping"
                className="inline-flex items-center gap-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200/90 px-4 py-2.5 rounded-xl font-black text-xs transition-all shadow-2xs whitespace-nowrap self-stretch sm:self-auto justify-center"
              >
                <span>Configurator Curieri & API</span>
                <ArrowRight size={14} />
              </Link>
            </div>

          </div>

          {/* Action & Save Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div>
              <h4 className="text-sm font-black text-slate-900">Actualizează Opțiunile de Livrare</h4>
              <p className="text-xs text-slate-500 font-medium">Controalele se aplică în timp real la Pasul 2 din formularul de checkout.</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              {shippingLastSaved && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl whitespace-nowrap">
                  ✓ Salvat la {shippingLastSaved}
                </span>
              )}
              <button
                type="button"
                onClick={handleSaveShipping}
                disabled={shippingSaving}
                className="w-full sm:w-auto bg-[#4A5D23] hover:bg-[#3d4c1c] active:scale-98 text-white px-7 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {shippingSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={16} />}
                <span>{shippingSaving ? 'Se salvează...' : 'Salvează Opțiunile de Livrare'}</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 3: 🧾 FACTURARE & VALUTE (Invoicing & Currencies)
      ════════════════════════════════════════════════════════════ */}
      {activeTab === 'orders' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            
            {/* Card 1: Prefix Serie Comenzi & Facturi */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs">
                    <FileText size={22} />
                  </div>
                  {prefixLastSaved && (
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                      ✓ Salvat la {prefixLastSaved}
                    </span>
                  )}
                </div>

                <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-1">Prefix Serie Facturi & Comenzi</h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4">
                  Prefixul utilizat la generarea automată a numărului de comandă și factură fiscală (ex: PRIMERA-0018-...).
                </p>

                <div className="space-y-3 mb-4">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">
                    Prefix Serie (A-Z, 0-9)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      maxLength={10}
                      value={orderPrefix}
                      onChange={(e) => setOrderPrefix(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base font-black text-slate-900 tracking-wider focus:outline-none focus:border-emerald-500 focus:bg-white uppercase w-full"
                      placeholder="PRIMERA"
                      id="order-prefix-input"
                    />
                    <button
                      onClick={handleSavePrefix}
                      disabled={prefixSaving || !orderPrefix.trim()}
                      className="bg-[#4A5D23] hover:bg-[#3d4c1c] active:scale-98 text-white px-5 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-sm whitespace-nowrap"
                    >
                      {prefixSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={16} />}
                      <span>Salvează</span>
                    </button>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-slate-500 font-bold">Previzualizare format ID:</span>
                    <span className="text-xs font-black text-emerald-700 bg-emerald-100/60 px-2.5 py-1 rounded-md tracking-wider">
                      {orderPrefix || 'PRIMERA'}-0001-{format(new Date(), 'ddMMyy')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: Curs Valutar EUR / RON */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-xs">
                    <TrendingUp size={22} />
                  </div>
                  {ratesLastSaved && (
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                      ✓ Salvat la {ratesLastSaved}
                    </span>
                  )}
                </div>

                <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-1">Curs Valutar (EUR / RON)</h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4">
                  Rata de schimb valutar utilizată pentru afișarea prețurilor în Euro pentru clienții din afara României.
                </p>

                <div className="space-y-3 mb-4">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">
                    Valoare 1 RON în EUR
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="relative w-full">
                      <input
                        type="number"
                        step="0.001"
                        value={rates.EUR || '0.1852'}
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
                      <span>Salvează</span>
                    </button>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500 font-medium">
                    100 RON = <strong className="text-slate-900">{(100 * (parseFloat(rates.EUR) || 0.1852)).toFixed(2)} EUR</strong> (conversie automată în timp real)
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 4: 🎁 MARKETING & POP-UP (Lead Capture & PDF)
      ════════════════════════════════════════════════════════════ */}
      {activeTab === 'marketing' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shadow-xs">
                  <Gift size={22} />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">Pop-up Cadou Ghid PDF & Reducere 5%</h2>
                  <p className="text-xs text-slate-500 font-medium">Colectare adrese de e-mail de la vizitatori cu livrare automată pe email prin Resend</p>
                </div>
              </div>
              {popupLastSaved && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full w-fit">
                  ✓ Salvat la {popupLastSaved}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
              Configurează pop-up-ul automat de bun-venit: vizitatorul își introduce adresa de email și primește instant codul de reducere și Ghidul de Rețete Culinare (fișier PDF) direct pe căsuța poștală.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 mb-6">
              
              {/* 1. Toggle activare */}
              <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-black text-slate-900 uppercase tracking-wide block mb-1">Status Pop-up pe Site</span>
                  <p className="text-xs text-slate-500">
                    {popupConfig.enabled ? 'Pop-up-ul este ACTIV pentru toți vizitatorii' : 'Pop-up-ul este DEZACTIVAT'}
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

              {/* 2. Dropdown Cupon */}
              <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-100 flex flex-col justify-center">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-2">
                  Cupon Reducere Trimis pe Email
                </label>
                <select
                  value={popupConfig.coupon_code}
                  onChange={(e) => setPopupConfig(prev => ({ ...prev, coupon_code: e.target.value }))}
                  className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-black text-slate-900 focus:outline-none focus:border-amber-500 w-full cursor-pointer"
                >
                  {availableCoupons.length > 0 ? (
                    availableCoupons.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} ({c.type === 'percentage' ? `-${c.value}%` : `-${c.value} RON`})
                      </option>
                    ))
                  ) : (
                    <option value="PRIMERA5">PRIMERA5 (-5%)</option>
                  )}
                </select>
              </div>

              {/* 3. Fișier PDF Ghid Culinar */}
              <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-100 md:col-span-2 space-y-3">
                <div>
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                    Ghid de Rețete Culinare (Fișier PDF Trimis pe Email)
                  </label>
                  <p className="text-xs text-slate-500">
                    Fișierul PDF pe care îl va primi automat fiecare vizitator care își introduce adresa de email în pop-up.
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
                            {popupConfig.pdf_name || popupConfig.pdf_url.split('/').pop() || 'Ghid-Uleiuri-Primera.pdf'}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                            <Check size={11} /> Activ
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Pregătit pentru descărcare și trimitere pe email la înscriere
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
                        <span>Previzualizează</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleRemovePdf}
                        className="inline-flex items-center gap-1 text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        <Trash2 size={13} />
                        <span>Șterge</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-white border-2 border-dashed border-slate-200 text-center space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                      <UploadCloud size={24} />
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-700 uppercase tracking-wider">Niciun fișier PDF asociat</p>
                      <p className="text-xs text-slate-400 mt-0.5">Încarcă noul ghid culinar în format .pdf</p>
                    </div>
                    <label className="inline-flex items-center gap-2 bg-[#4A5D23] hover:bg-[#3d4c1c] text-white px-5 py-2.5 rounded-xl text-xs font-black cursor-pointer transition-all shadow-xs">
                      <UploadCloud size={14} />
                      <span>{uploadingPdf ? 'Se încarcă...' : 'Alege Fișier PDF'}</span>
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

            {/* Buton Salvare Pop-up */}
            <div className="pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={handleSavePopup}
                disabled={popupSaving}
                className="bg-[#4A5D23] hover:bg-[#3d4c1c] active:scale-98 text-white px-7 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {popupSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check size={16} />}
                <span>Salvează Setările Pop-up</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 5: 🛡️ MENTENANȚĂ & GDPR (Maintenance & Compliance)
      ════════════════════════════════════════════════════════════ */}
      {activeTab === 'system' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            
            {/* 🛠️ Maintenance Mode Card */}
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
                    title={isMaintenance ? 'Dezactivează mentenanța' : 'Activează mentenanța'}
                  >
                    <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-xs ${isMaintenance ? 'translate-x-8' : 'translate-x-1'}`} />
                  </button>
                </div>
                
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-1.5">Mod Mentenanță Magazin</h2>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Odată activat, vizitatorii văd pagina de numărătoare inversă. Administratorii pot debloca magazinul folosind parola secretă de bypass.
                  </p>
                </div>
                
                {/* Modern Date & Time Picker */}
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
                <span className="text-slate-500">Status Magazin:</span> 
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                ) : isMaintenance ? (
                  <span className="text-red-500 font-black">● Mentenanță Activă</span>
                ) : (
                  <span className="text-emerald-700 font-black">● Magazin Online Deschis</span>
                )}
              </div>
            </div>

            {/* 🔑 Parolă Bypass Mentenanță Card */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shadow-xs mb-4">
                  <KeyRound size={22} />
                </div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-1.5">Parolă Bypass Mentenanță</h2>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
                  Setează o parolă secretă care permite echipei tale să acceseze magazinul în timp ce acesta este închis pentru public.
                </p>

                <div className="space-y-3 mb-6">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block">
                    Parolă Nouă Secretă
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      placeholder="Introdu noua parolă..."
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
                      <span>Setează</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 🍪 Banner Consimțământ Cookie (GDPR) Card */}
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between lg:col-span-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-xs">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
                      Banner Consimțământ Cookie (GDPR)
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">
                      Control afișare notificare de confidențialitate pe site conform normelor europene
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    cookieConsentEnabled 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}>
                    {cookieConsentEnabled ? '● ACTIV PE SITE' : '○ DEZACTIVAT'}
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
                Stabilește dacă vizitatorii noi vor vedea fereastra modală de consimțământ cookie la prima intrare pe site.
              </p>
            </div>

          </div>

        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 6: 🔐 ACCES & SECURITATE (Admin Access & Security)
      ════════════════════════════════════════════════════════════ */}
      {activeTab === 'access' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Security Banner */}
          <div className="bg-gradient-to-r from-purple-50 via-slate-50 to-indigo-50/60 border border-purple-200/80 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 shadow-2xs">
            <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 mt-0.5">
              <KeyRound size={20} />
            </div>
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <p className="font-black text-slate-900 mb-0.5">Acces Dedicat & Securitate Maximă Magazin</p>
              <p className="text-slate-600 font-medium">
                Sistemul este configurat conform cerințelor: accesul în panoul de administrare este acordat exclusiv contului unic de administrator <strong className="text-slate-900">office@primeratop.ro</strong>. Toate parolele sunt securizate prin criptare industrială direct în baza de date Supabase Auth (fără text clar, fără autentificări externe Google inutile).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* Card 0: Email Notificări (12 cols on desktop) - FIRST for visibility */}
            <div className="lg:col-span-12 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-[#4A5D23]/30 shadow-xs flex flex-col justify-between space-y-6 ring-1 ring-[#4A5D23]/10">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#4A5D23]/10 text-[#4A5D23] flex items-center justify-center shadow-xs shrink-0">
                      <ExternalLink size={22} />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                        Email pentru Notificări (Contact &amp; Comenzi)
                      </h2>
                      <p className="text-xs text-slate-500 font-medium">Toate notificările pentru comenzi noi și mesaje de contact vor fi trimise la adresa specificată mai jos.</p>
                    </div>
                  </div>
                  {notificationEmailLastSaved && (
                    <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-200/60 shrink-0 whitespace-nowrap">
                      Salvat la {notificationEmailLastSaved}
                    </span>
                  )}
                </div>

                <div className="bg-slate-50/80 rounded-2xl p-4 sm:p-6 border border-slate-200/80 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase tracking-wider text-slate-700">
                      Adresă de Email Destinație
                    </label>
                    <input
                      type="email"
                      value={notificationEmail}
                      onChange={(e) => setNotificationEmail(e.target.value)}
                      placeholder="Introdu adresa de email (ex. office@primeratop.ro)"
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23] focus:ring-2 focus:ring-[#4A5D23]/10 transition-all"
                    />
                  </div>
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-[11px] text-slate-500 font-medium">
                      Notificările vor ajunge în căsuța de Inbox (sau Spam, verificați și acolo).
                    </p>
                    <button
                      type="button"
                      onClick={handleSaveNotificationEmail}
                      disabled={notificationEmailSaving || !notificationEmail}
                      className="w-full sm:w-auto bg-[#4A5D23] hover:bg-[#3d4d1d] active:scale-98 text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#4A5D23]/20 shrink-0"
                    >
                      {notificationEmailSaving ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /><span>Se actualizează...</span></>
                      ) : (
                        <><Check size={16} /><span>Actualizează Email</span></>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 1: Cine are Acces la Magazin (5 cols on desktop) */}
            <div className="lg:col-span-5 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#4A5D23]/10 text-[#4A5D23] flex items-center justify-center shadow-xs shrink-0 border border-[#4A5D23]/20">
                      <UserCheck size={22} />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                        Cine are Acces
                      </h2>
                      <p className="text-xs text-slate-400 font-bold">Administrator Unic Magazin</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-200/60">
                    1 Activ
                  </span>
                </div>

                {/* Administrator Profile Card */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3.5">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#4A5D23] to-[#2d3a14] text-white flex items-center justify-center font-black text-sm tracking-wider shadow-sm shrink-0 border border-[#C9A875]/40">
                      PT
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-slate-900 truncate">Administrator Primera</span>
                        <span className="text-[10px] font-black uppercase tracking-wider bg-purple-100 text-purple-800 px-2 py-0.5 rounded-md shrink-0">
                          Superadmin
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#4A5D23] truncate">office@primeratop.ro</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/70 text-[11px]">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200/60">
                      <span className="text-slate-400 font-bold block uppercase text-[9px] tracking-wider">Permisiuni</span>
                      <span className="font-black text-slate-800">Acces Total (Root)</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200/60">
                      <span className="text-slate-400 font-bold block uppercase text-[9px] tracking-wider">Stare Cont</span>
                      <span className="font-black text-emerald-700 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Activ & Securizat
                      </span>
                    </div>
                  </div>
                </div>

                {/* Security Guarantees List */}
                <div className="mt-5 space-y-2.5 text-xs text-slate-600 font-medium">
                  <div className="flex items-start gap-2">
                    <ShieldCheck size={16} className="text-[#4A5D23] shrink-0 mt-0.5" />
                    <span><strong>Autentificare Directă:</strong> Email și parolă privată fără confirmare pe email sau redirecționări externe.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <ShieldCheck size={16} className="text-[#4A5D23] shrink-0 mt-0.5" />
                    <span><strong>Fără alte conturi:</strong> Sistemul refuză orice încercare de conectare din partea altor adrese neautorizate.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <ShieldCheck size={16} className="text-[#4A5D23] shrink-0 mt-0.5" />
                    <span><strong>Criptare Bază de Date:</strong> Parolele sunt protejate cu hash-uri criptografice native Supabase.</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Modificările se aplică instantaneu</span>
                <span className="font-mono text-[10px]">Primera Top Engine</span>
              </div>
            </div>

            {/* Card 2: Schimbare Parolă Administrator (7 cols on desktop) */}
            <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shadow-xs shrink-0">
                      <Lock size={22} />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                        Schimbare Parolă Administrator
                      </h2>
                      <p className="text-xs text-slate-500 font-medium">Actualizează parola pentru <strong className="text-slate-800">office@primeratop.ro</strong></p>
                    </div>
                  </div>
                </div>

                {/* Password Update Form */}
                <div className="bg-slate-50/80 rounded-2xl p-4 sm:p-6 border border-slate-200/80 space-y-4">
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-black uppercase tracking-wider text-slate-700">
                          Noua Parolă de Acces
                        </label>
                        <span className="text-[11px] font-bold text-slate-400">Minim 6 caractere</span>
                      </div>
                      <div className="relative">
                        <input
                          type={showAdminPassword ? 'text' : 'password'}
                          value={newAdminPassword}
                          onChange={(e) => setNewAdminPassword(e.target.value)}
                          placeholder="Introdu noua parolă..."
                          className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23] focus:ring-2 focus:ring-[#4A5D23]/10 pr-11 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowAdminPassword(!showAdminPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                          tabIndex={-1}
                          title={showAdminPassword ? 'Ascunde parola' : 'Arată parola'}
                        >
                          {showAdminPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-black uppercase tracking-wider text-slate-700 block">
                        Confirmă Noua Parolă
                      </label>
                      <input
                        type={showAdminPassword ? 'text' : 'password'}
                        value={confirmAdminPassword}
                        onChange={(e) => setConfirmAdminPassword(e.target.value)}
                        placeholder="Reintrodu noua parolă..."
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23] focus:ring-2 focus:ring-[#4A5D23]/10 transition-all"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-[11px] text-slate-500 font-medium">
                      Parola se actualizează direct în Supabase Auth fără timpi de așteptare.
                    </p>
                    <button
                      type="button"
                      onClick={handleUpdateAdminPassword}
                      disabled={adminPasswordSaving || !newAdminPassword}
                      className="w-full sm:w-auto bg-[#4A5D23] hover:bg-[#3d4d1d] active:scale-98 text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#4A5D23]/20 shrink-0"
                    >
                      {adminPasswordSaving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Se actualizează...</span>
                        </>
                      ) : (
                        <>
                          <Check size={16} />
                          <span>Actualizează Parola</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
                <ShieldAlert size={16} className="text-amber-700 shrink-0 mt-0.5" />
                <span className="leading-relaxed font-medium">
                  <strong>Recomandare de Securitate:</strong> Folosiți o parolă formată din litere mari, mici, cifre și caractere speciale pentru a garanta protecția completă a panoului de comandă Primera Top.
                </span>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ⚠️ Maintenance Confirmation Modal */}
      {showMaintenanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-5 sm:p-6 animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mb-4">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-black text-slate-900">Activezi Modul Mentenanță?</h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
              ATENȚIE: Vizitatorii nu vor mai putea accesa magazinul online și vor vedea pagina de mentenanță. Tu vei avea în continuare acces în panoul de administrare.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setShowMaintenanceModal(false)}
                disabled={saving}
                className="w-full sm:flex-1 py-3 px-4 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
              >
                Anulează
              </button>
              <button
                type="button"
                onClick={() => executeToggle(true)}
                disabled={saving}
                className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-red-600 text-white text-xs sm:text-sm font-black hover:bg-red-700 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <AlertTriangle size={16} />}
                Activează Acum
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
                  <h3 className="text-base font-black text-slate-900">Editează Tarife</h3>
                  <p className="text-xs text-slate-500 font-medium">Țara: {COUNTRY_NAMES[editingCountry] || editingCountry}</p>
                </div>
              </div>
              <button onClick={() => setEditingCountry(null)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {editCountryRates.length === 0 && (
                <div className="text-center py-6 text-slate-400 text-sm">Nu există tarife setate. Apasă "Adaugă treaptă".</div>
              )}
              {editCountryRates.map((rate, idx) => (
                <div key={rate.id || `new-${idx}`} className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="flex-1">
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Greutate maximă (kg)</label>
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
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">Preț (RON)</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      value={rate.price_ron}
                      onChange={e => {
                        const newRates = [...editCountryRates];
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
                Adaugă Treaptă Nouă
              </button>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-200 flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setEditingCountry(null)}
                className="flex-1 py-3 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Anulează
              </button>
              <button
                type="button"
                onClick={handleSaveShippingRates}
                disabled={savingRates}
                className="flex-1 py-3 rounded-xl bg-indigo-600 text-white text-sm font-black hover:bg-indigo-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm"
              >
                {savingRates ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                {savingRates ? 'Se salvează...' : 'Salvează Modificări'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
