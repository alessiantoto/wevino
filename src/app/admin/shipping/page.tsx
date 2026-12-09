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
} from '@/app/actions/shipping';
import {
  COUNTRY_OPTIONS,
  DEFAULT_DPD_RATES_EUR,
  type ShippingZone,
} from '@/utils/shipping';
import { formatFreeShippingAnnouncement } from '@/components/layout/AnnouncementBar';
import toast from 'react-hot-toast';

const DEFAULT_CONFIG: ShippingPlatformConfig = {
  packaging_cost_ron: 0,
  free_shipping_ro_ron: 200,
  free_shipping_intl_eur: 250,
  free_shipping_enabled: true,
  free_shipping_threshold_eur: 250,
  shipping_rates_eur: { ...DEFAULT_DPD_RATES_EUR },
  announcement_show_free_shipping: true,
  announcement_custom_text: {
    fr: '',
    nl: '',
    en: '',
    de: '',
  },
};

const ADMIN_SHIPPING_ZONES: { id: ShippingZone; title: string; subtitle: string }[] = [
  { id: 'core', title: 'Zone Centrale', subtitle: 'Belgique (gratuit ≥ 250 €) + NL / LU / DE / FR' },
  { id: 'west_north_central', title: 'Europe de l’Ouest & Nord', subtitle: 'AT · DK · IT · PL' },
  { id: 'central', title: 'Europe Centrale', subtitle: 'CZ · SK · HU · SI' },
  { id: 'iberian_adriatic', title: 'Péninsule Ibérique & Adriatique', subtitle: 'ES · PT · HR' },
  { id: 'southeast_baltic', title: 'Sud-Est, Pays baltes & GR', subtitle: 'RO · BG · EE · LV · LT · GR' },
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
      toast.success('Paramètres de livraison et barre d’annonce enregistrés !');
      setTimeout(() => setConfigSaved(false), 3000);
    } else {
      toast.error('Erreur lors de l’enregistrement : ' + (res.message || 'Erreur inconnue'));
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
            Livraison gratuite, tarifs DPD &amp; barre d&apos;annonce
          </h1>
          <p className="text-slate-500 mt-2 text-sm max-w-2xl">
            Gérez le seuil de livraison gratuite, les tarifs DPD par pays (colis ≤ 20 kg) et le message de la barre d&apos;annonce bordeaux en haut du site.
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
              ? 'Enregistrement...'
              : configSaved
              ? 'Enregistré !'
              : 'Enregistrer les modifications'}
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
                Seuil de livraison gratuite
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Appliqué automatiquement dans le Panier (`/cart`) et au Paiement (`/checkout`) pour la Belgique (`BE`) lorsque le sous-total TTC atteint le seuil.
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
              <span className="text-xs font-bold text-slate-800">Actif</span>
            </label>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              Seuil minimum de commande (EUR TTC)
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

          <div className="pt-5 border-t border-slate-100 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  Tarifs DPD standard — 22 pays de l&apos;UE (EUR / colis ≤ 20 kg)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Le retrait en cave à Liedekerke est toujours à 0 €. Irlande non desservie ; commandes &gt; 20 kg sur devis.
                </p>
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#5E1724]/10 text-[#5E1724] shrink-0">
                22 UE
              </span>
            </div>

            <div className="space-y-5">
              {ADMIN_SHIPPING_ZONES.map((zone) => {
                const countries = COUNTRY_OPTIONS.filter((c) => c.zone === zone.id);
                if (countries.length === 0) return null;
                return (
                  <div
                    key={zone.id}
                    className="rounded-2xl bg-slate-50/70 border border-slate-200/70 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                          {zone.title}
                        </h4>
                        <p className="text-[11px] text-slate-500">{zone.subtitle}</p>
                      </div>
                      {zone.id === 'core' && config.free_shipping_enabled && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Gratuit ≥ {config.free_shipping_threshold_eur} €
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {countries.map((country) => (
                        <div key={country.code} className="space-y-1">
                          <label className="flex items-center justify-between gap-1 text-xs font-bold text-slate-700">
                            <span className="truncate">
                              {country.code} · {country.label.fr}
                            </span>
                            <span className="text-[10px] font-mono font-medium text-slate-400 shrink-0">
                              {country.minDays}–{country.maxDays} j
                            </span>
                          </label>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                              €
                            </span>
                            <input
                              type="number"
                              min={0}
                              step={1}
                              value={config.shipping_rates_eur?.[country.code] ?? country.rate}
                              onChange={(e) =>
                                setConfig({
                                  ...config,
                                  shipping_rates_eur: {
                                    ...config.shipping_rates_eur,
                                    [country.code]: Math.max(0, Number(e.target.value) || 0),
                                  },
                                })
                              }
                              className="w-full bg-white border border-slate-200 text-slate-900 font-mono text-sm font-bold rounded-xl p-2.5 pl-7 focus:outline-none focus:border-[#5E1724]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2. Top Announcement Bar Controls */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Megaphone size={18} className="text-[#5E1724]" />
                Barre d&apos;annonce supérieure
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Message permanent affiché tout en haut de la boutique (au-dessus de la navigation).
              </p>
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 cursor-pointer select-none">
            <span className="text-xs sm:text-sm font-bold text-slate-800">
              Afficher automatiquement le message de livraison gratuite ({config.free_shipping_threshold_eur} €)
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
                Aperçu en direct sur la boutique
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
                Texte personnalisé optionnel (remplace le message automatique)
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Laissez vide pour utiliser le texte traduit automatiquement avec le seuil de {config.free_shipping_threshold_eur} €.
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
            <p className="text-sm font-black text-slate-900">Retrait en cave à Liedekerke (Gratuit)</p>
            <p className="text-xs text-slate-500">Toujours gratuit sur rendez-vous à Liedekerke (Belgique), en parallèle de la livraison isotherme DPD Europe (22 pays de l&apos;UE, ≤ 20 kg).</p>
          </div>
        </div>
        <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 w-fit shrink-0">
          22 pays UE · DPD Europe
        </span>
      </div>
    </div>
  );
}
