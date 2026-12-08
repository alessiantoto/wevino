'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Truck,
  CheckCircle2,
  XCircle,
  Loader2,
  Package,
  Megaphone,
  Save,
  ChevronDown,
  Euro,
} from 'lucide-react';
import {
  getShippingConfig,
  saveShippingConfig,
  type ShippingPlatformConfig,
  type WeVinoCountryCode,
} from '@/app/actions/shipping';
import { formatFreeShippingAnnouncement } from '@/components/layout/AnnouncementBar';
import toast from 'react-hot-toast';

const DEFAULT_CONFIG: ShippingPlatformConfig = {
  packaging_cost_ron: 0,
  free_shipping_ro_ron: 200,
  free_shipping_intl_eur: 250,
  free_shipping_enabled: true,
  free_shipping_threshold_eur: 250,
  shipping_rates_eur: {
    BE: 12,
    NL: 18,
    LU: 18,
    DE: 18,
    FR: 25,
  },
  announcement_show_free_shipping: true,
  announcement_custom_text: {
    fr: '',
    nl: '',
    en: '',
    de: '',
  },
};

const WEVINO_COUNTRIES: { code: WeVinoCountryCode; name: string }[] = [
  { code: 'BE', name: 'Belgium' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'LU', name: 'Luxembourg' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
];

const QUICK_THRESHOLDS = [150, 200, 250, 300, 350];

export default function ShippingPage() {
  const [config, setConfig] = useState<ShippingPlatformConfig>(DEFAULT_CONFIG);
  const [isLoadingConfig, setIsLoadingConfig] = useState(true);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [configSaved, setConfigSaved] = useState(false);
  const [previewLang, setPreviewLang] = useState<'fr' | 'nl' | 'en' | 'de'>('fr');

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const loadedConfig = await getShippingConfig();
        if (active && loadedConfig) {
          setConfig(loadedConfig);
        }
      } finally {
        if (active) setIsLoadingConfig(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveConfig = async () => {
    setIsSavingConfig(true);
    setConfigSaved(false);
    const res = await saveShippingConfig(config);
    setIsSavingConfig(false);
    if (res.success) {
      if (res.config) setConfig(res.config);
      setConfigSaved(true);
      toast.success('Shipping settings & top announcement bar saved!');
      setTimeout(() => setConfigSaved(false), 3000);
    } else {
      toast.error('Error saving: ' + (res.message || 'Unknown error'));
    }
  };

  const previewLine = useMemo(() => {
    const custom = config.announcement_custom_text?.[previewLang]?.trim();
    if (custom) return custom;
    if (
      config.free_shipping_enabled &&
      config.announcement_show_free_shipping &&
      config.free_shipping_threshold_eur > 0
    ) {
      return formatFreeShippingAnnouncement(
        config.free_shipping_threshold_eur,
        previewLang
      );
    }
    if (previewLang === 'nl') return 'Geklimatiseerde kelder Liedekerke · Sinds 2007';
    if (previewLang === 'en') return 'Climate-controlled cellar Liedekerke · Est. 2007';
    if (previewLang === 'de') return 'Klimatisierter Weinkeller Liedekerke · Seit 2007';
    return 'Cave climatisée Liedekerke · Depuis 2007';
  }, [config, previewLang]);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <div className="w-12 h-12 bg-[#5E1724]/10 rounded-2xl flex items-center justify-center text-[#5E1724]">
              <Truck size={24} strokeWidth={2.3} />
            </div>
            Free Shipping, DPD Rates &amp; Top Bar
          </h1>
          <p className="text-slate-500 mt-2 text-sm max-w-2xl">
            Control the free-shipping threshold, DPD parcel rates by country (parcels ≤ 20 kg), and the top burgundy announcement bar message.
          </p>
        </div>

        <button
          onClick={handleSaveConfig}
          disabled={isSavingConfig || isLoadingConfig}
          className="px-6 py-3.5 bg-[#5E1724] hover:bg-[#3D0E17] disabled:opacity-50 text-white font-bold rounded-2xl transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          {isSavingConfig ? (
            <Loader2 size={18} className="animate-spin" />
          ) : configSaved ? (
            <CheckCircle2 size={18} className="text-emerald-300" />
          ) : (
            <Save size={18} />
          )}
          <span>
            {isSavingConfig
              ? 'Saving...'
              : configSaved
              ? 'Saved!'
              : 'Save Changes'}
          </span>
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Free Shipping & DPD Rates */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Euro size={18} className="text-[#5E1724]" />
                Free Shipping Threshold
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Automatically applied in Cart (`/cart`) and Checkout (`/checkout`) when the VAT-inclusive subtotal reaches the threshold.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer select-none shrink-0">
              <input
                type="checkbox"
                checked={config.free_shipping_enabled}
                onChange={(e) =>
                  setConfig({ ...config, free_shipping_enabled: e.target.checked })
                }
                className="w-5 h-5 accent-[#5E1724] rounded cursor-pointer"
              />
              <span className="text-xs font-bold text-slate-800">Active</span>
            </label>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              Minimum Order Threshold (EUR incl. VAT)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-sm">
                €
              </span>
              <input
                type="number"
                min={0}
                step={5}
                disabled={!config.free_shipping_enabled}
                value={config.free_shipping_threshold_eur}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    free_shipping_threshold_eur: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-mono text-base font-bold rounded-2xl p-3.5 pl-10 focus:outline-none focus:border-[#5E1724] disabled:opacity-50"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_THRESHOLDS.map((val) => (
                <button
                  key={val}
                  type="button"
                  disabled={!config.free_shipping_enabled}
                  onClick={() =>
                    setConfig({ ...config, free_shipping_threshold_eur: val })
                  }
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer disabled:opacity-40 ${
                    config.free_shipping_threshold_eur === val
                      ? 'bg-[#5E1724] text-white border-[#5E1724]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#5E1724]/40'
                  }`}
                >
                  € {val}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-slate-100 space-y-4">
            <div>
              <h3 className="text-sm font-black text-slate-900">
                Standard DPD Rates (EUR / parcel ≤ 20 kg)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Cellar pickup in Liedekerke is always €0.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {WEVINO_COUNTRIES.map((country) => (
                <div key={country.code} className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    {country.code} · {country.name}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                      €
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={config.shipping_rates_eur[country.code]}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          shipping_rates_eur: {
                            ...config.shipping_rates_eur,
                            [country.code]: Math.max(0, Number(e.target.value) || 0),
                          },
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-mono text-sm font-bold rounded-xl p-2.5 pl-7 focus:outline-none focus:border-[#5E1724]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 2. Top Announcement Bar Controls */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Megaphone size={18} className="text-[#5E1724]" />
                Top Announcement Bar
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Persistent message shown at the top of the storefront (above navigation).
              </p>
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 cursor-pointer select-none">
            <span className="text-xs sm:text-sm font-bold text-slate-800">
              Automatically show free shipping message (€{config.free_shipping_threshold_eur})
            </span>
            <input
              type="checkbox"
              checked={config.announcement_show_free_shipping}
              onChange={(e) =>
                setConfig({
                  ...config,
                  announcement_show_free_shipping: e.target.checked,
                })
              }
              className="w-5 h-5 accent-[#5E1724] rounded cursor-pointer shrink-0"
            />
          </label>

          {/* Live Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Live Storefront Preview
              </span>
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
                {(['fr', 'nl', 'en', 'de'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setPreviewLang(l)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-black uppercase cursor-pointer ${
                      previewLang === l
                        ? 'bg-[#5E1724] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full rounded-xl bg-[#4B121D] text-[#FAF6F0] h-10 px-4 flex items-center justify-center gap-2 text-xs font-semibold shadow-sm">
              <Truck className="w-3.5 h-3.5 text-[#E8CFA0] shrink-0" />
              <span className="truncate">{previewLine}</span>
            </div>
          </div>

          {/* Optional Custom Override Text per language */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Optional Custom Override Text (overrides automatic message)
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Leave blank to use the automatically translated text with the €{config.free_shipping_threshold_eur} threshold.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(['fr', 'nl', 'en', 'de'] as const).map((l) => (
                <div key={l} className="space-y-1">
                  <label className="block text-[11px] font-bold uppercase text-slate-500">
                    {l.toUpperCase()}
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    placeholder={formatFreeShippingAnnouncement(
                      config.free_shipping_threshold_eur,
                      l
                    )}
                    value={config.announcement_custom_text[l]}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        announcement_custom_text: {
                          ...config.announcement_custom_text,
                          [l]: e.target.value,
                        },
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#5E1724]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Pickup Info Footer Note */}
      <div className="bg-white rounded-3xl border border-slate-200/60 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FAF6F0] border border-[#E6DDD0] text-[#5E1724] flex items-center justify-center shrink-0">
            <Package size={18} />
          </div>
          <div>
            <p className="text-sm font-black text-slate-900">Liedekerke Cellar Pickup (Free)</p>
            <p className="text-xs text-slate-500">Always free on appointment at Liedekerke (Belgium), alongside insulated DPD ~48h EU delivery.</p>
          </div>
        </div>
        <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 w-fit shrink-0">
          BE · NL · LU · DE · FR
        </span>
      </div>
    </div>
  );
}
