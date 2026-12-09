"use client";

import { useState, useEffect } from 'react';
import {
  Users,
  Eye,
  ShoppingBag,
  RotateCcw,
  Globe2,
  Smartphone,
  Monitor,
  Tablet,
  RefreshCw,
  Loader2,
  TrendingUp,
  ArrowUpRight,
  Compass,
  Share2,
  Search,
  Mail,
} from 'lucide-react';
import {
  fetchStoreAnalyticsDashboard,
  type StoreAnalyticsDashboardData,
} from '@/app/actions/admin-analytics';
import toast from 'react-hot-toast';

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<StoreAnalyticsDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timeframe, setTimeframe] = useState<number>(30);

  const loadData = async (days: number = timeframe, isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await fetchStoreAnalyticsDashboard(days);
      setData(res);
      if (isManualRefresh) {
        toast.success('Statistiques actualisées en direct !');
      }
    } catch (err) {
      console.error(err);
      toast.error('Erreur lors du chargement des statistiques de la boutique.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData(timeframe);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeframe]);

  if (loading && !data) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-[#5E1724] animate-spin" />
        <p className="text-sm font-bold text-slate-500">Chargement des statistiques de la boutique...</p>
      </div>
    );
  }

  const d = data;
  const totalDeviceVisits = d ? d.devices.mobile + d.devices.desktop + d.devices.tablet : 1;
  const mobilePct = d ? Math.round((d.devices.mobile / Math.max(totalDeviceVisits, 1)) * 100) : 0;
  const desktopPct = d ? Math.round((d.devices.desktop / Math.max(totalDeviceVisits, 1)) * 100) : 0;
  const tabletPct = d ? Math.max(0, 100 - mobilePct - desktopPct) : 0;

  const totalSourceVisits = d
    ? d.sources.direct + d.sources.google + d.sources.social + d.sources.email + d.sources.other
    : 1;
  const directPct = d ? Math.round((d.sources.direct / Math.max(totalSourceVisits, 1)) * 100) : 0;
  const googlePct = d ? Math.round((d.sources.google / Math.max(totalSourceVisits, 1)) * 100) : 0;
  const socialPct = d ? Math.round((d.sources.social / Math.max(totalSourceVisits, 1)) * 100) : 0;
  const emailPct = d ? Math.round((d.sources.email / Math.max(totalSourceVisits, 1)) * 100) : 0;

  const beStats = d?.countries.find((c) => c.code === 'BE') || { visitors: 0, percentage: 0 };
  const intlVisitors =
    d?.countries.filter((c) => c.code !== 'BE').reduce((sum, c) => sum + c.visitors, 0) || 0;
  const totalCountryVisits = d?.countries.reduce((sum, c) => sum + c.visitors, 0) || 1;
  const intlPercentage = Math.round((intlVisitors / totalCountryVisits) * 100);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 sm:p-7 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Analytique &amp; Trafic de la boutique
            </h1>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-black">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Suivi en direct actif</span>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl leading-relaxed">
            Suivez les visiteurs uniques et récurrents, la répartition géographique (Belgique &amp; UE), l&apos;entonnoir de conversion et la télémétrie de la boutique.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="bg-slate-100 p-1 rounded-2xl flex items-center gap-1 border border-slate-200/60 text-xs font-bold">
            {[
              { days: 1, label: '24h' },
              { days: 7, label: '7 jours' },
              { days: 30, label: '30 jours' },
              { days: 90, label: '90 jours' },
            ].map((tf) => (
              <button
                key={tf.days}
                onClick={() => setTimeframe(tf.days)}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  timeframe === tf.days
                    ? 'bg-white text-slate-900 shadow-xs font-black'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => loadData(timeframe, true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-black transition-all active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs"
            title="Actualiser les données en direct"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin text-[#5E1724]' : ''} />
            <span className="hidden sm:inline">Actualiser</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Visiteurs uniques
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users size={20} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {d?.uniqueVisitors.toLocaleString('fr-FR') || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium flex items-center gap-1.5">
              <span className="font-bold text-emerald-600">
                {d?.totalSessions || 0} sessions au total
              </span>
              <span>• dédupliquées</span>
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Visiteurs récurrents
            </span>
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <RotateCcw size={20} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {d?.returningVisitors.toLocaleString('fr-FR') || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium flex items-center gap-1.5">
              <span className="font-bold text-blue-600">
                {d?.returningPercentage || 0}% taux de retour
              </span>
              <span>sur le site</span>
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Pages vues totales
            </span>
            <div className="w-10 h-10 rounded-2xl bg-[#FAF6F0] text-[#5E1724] flex items-center justify-center">
              <Eye size={20} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {d?.totalPageviews.toLocaleString('fr-FR') || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium flex items-center gap-1.5">
              <span className="font-bold text-[#5E1724]">
                ~{d?.pagesPerSession || 1} pages / session
              </span>
              <span>engagement</span>
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Taux de conversion
            </span>
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <ShoppingBag size={20} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {d?.orderConversionRate || 0}%
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium flex items-center gap-1.5">
              <span className="font-bold text-amber-600">
                {d?.completedOrders || 0} commandes passées
              </span>
              <span>depuis le trafic</span>
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-[#FAF6F0] text-[#5E1724] flex items-center justify-center">
                <Globe2 size={18} />
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Trafic des visiteurs par pays
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Détection d&apos;origine en direct via les en-têtes IP géographiques et les pays de livraison.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs font-bold">
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              BE : <span className="font-black">{beStats.percentage}%</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-100">
              UE &amp; Intl : <span className="font-black">{intlPercentage}%</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {d?.countries && d.countries.length > 0 ? (
            d.countries.slice(0, 10).map((c, idx) => (
              <div
                key={c.code}
                className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 flex flex-col justify-between hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl" role="img" aria-label={c.name}>
                      {c.flag}
                    </span>
                    <div>
                      <div className="text-sm font-black text-slate-900 flex items-center gap-2">
                        <span>{c.name}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase bg-slate-200/60 px-1.5 py-0.5 rounded">
                          {c.code}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-medium">
                        {c.visitors.toLocaleString('fr-FR')} visiteurs uniques
                      </span>
                    </div>
                  </div>
                  <span className="text-sm font-black text-slate-900">{c.percentage}%</span>
                </div>

                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden mt-1">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      idx === 0
                        ? 'bg-[#5E1724]'
                        : idx === 1
                          ? 'bg-[#C8A253]'
                          : idx === 2
                            ? 'bg-sky-500'
                            : 'bg-slate-500'
                    }`}
                    style={{ width: `${Math.max(c.percentage, 2)}%` }}
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 py-8 text-center text-xs text-slate-400">
              Aucune donnée géographique collectée pour le moment. Les données s&apos;afficheront dès l&apos;arrivée du trafic.
            </div>
          )}
        </div>
      </div>

      <div className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-100 shadow-sm">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Entonnoir de conversion e-commerce
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Suivez le parcours client complet, de la première visite sur la boutique jusqu&apos;à la commande finalisée.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative">
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2">
              Étape 1 • Trafic boutique
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900">{d?.uniqueVisitors || 0}</div>
              <div className="text-xs font-bold text-slate-500 mt-1">Visiteurs uniques (100%)</div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/60 text-[11px] text-slate-400">
              Point d&apos;entrée sur le site
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex flex-col justify-between">
            <div className="text-[11px] font-black uppercase tracking-wider text-emerald-600 mb-2">
              Étape 2 • Ajout au panier
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900">{d?.cartSessions || 0}</div>
              <div className="text-xs font-bold text-emerald-700 mt-1">
                {d?.cartConversionRate || 0}% taux d&apos;ajout au panier
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-emerald-200/60 text-[11px] text-emerald-600/80">
              Intention d&apos;achat active
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-sky-50/50 border border-sky-100 flex flex-col justify-between">
            <div className="text-[11px] font-black uppercase tracking-wider text-sky-600 mb-2">
              Étape 3 • Paiement initié
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900">{d?.checkoutSessions || 0}</div>
              <div className="text-xs font-bold text-sky-700 mt-1">
                {d?.checkoutConversionRate || 0}% taux de passage en caisse
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-sky-200/60 text-[11px] text-sky-600/80">
              Coordonnées de livraison saisies
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-amber-50/50 border border-amber-100 flex flex-col justify-between">
            <div className="text-[11px] font-black uppercase tracking-wider text-amber-600 mb-2">
              Étape 4 • Commandes finalisées
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900">{d?.completedOrders || 0}</div>
              <div className="text-xs font-bold text-amber-700 mt-1">
                {d?.orderConversionRate || 0}% conversion finale
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-amber-200/60 text-[11px] text-amber-600/80">
              Commandes confirmées
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                <Smartphone size={18} />
              </div>
              <h2 className="text-lg font-black text-slate-900">Appareils utilisés</h2>
            </div>
            <p className="text-xs text-slate-500 mb-5">Répartition des visiteurs par type d&apos;appareil.</p>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="flex items-center gap-2 text-slate-800">
                    <Smartphone size={15} className="text-emerald-600" /> Smartphone
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] font-black text-slate-900">
                      {d?.devices.mobile || 0}{' '}
                      <span className="text-[9px] font-bold text-slate-400 tracking-wider">UNIQUES</span>
                    </span>
                    <span className="font-black text-slate-900 bg-slate-100 px-2 rounded-md">
                      {mobilePct}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${mobilePct}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="flex items-center gap-2 text-slate-800">
                    <Monitor size={15} className="text-blue-600" /> Ordinateur / Portable
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] font-black text-slate-900">
                      {d?.devices.desktop || 0}{' '}
                      <span className="text-[9px] font-bold text-slate-400 tracking-wider">UNIQUES</span>
                    </span>
                    <span className="font-black text-slate-900 bg-slate-100 px-2 rounded-md">
                      {desktopPct}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-blue-500 h-full rounded-full" style={{ width: `${desktopPct}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="flex items-center gap-2 text-slate-800">
                    <Tablet size={15} className="text-purple-600" /> Tablette (iPad / Android)
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] font-black text-slate-900">
                      {d?.devices.tablet || 0}{' '}
                      <span className="text-[9px] font-bold text-slate-400 tracking-wider">UNIQUES</span>
                    </span>
                    <span className="font-black text-slate-900 bg-slate-100 px-2 rounded-md">
                      {tabletPct}%
                    </span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-purple-500 h-full rounded-full" style={{ width: `${tabletPct}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Optimisé pour le commerce mobile</span>
            <span className="font-bold text-emerald-600">Prêt pour le mobile</span>
          </div>
        </div>

        <div className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Compass size={18} />
              </div>
              <h2 className="text-lg font-black text-slate-900">Canaux d&apos;acquisition de trafic</h2>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Comment les visiteurs accèdent à la cave en ligne WeVino.
            </p>

            <div className="space-y-3.5">
              {[
                { label: 'Trafic direct (wevino.be)', val: d?.sources.direct || 0, pct: directPct, Icon: ArrowUpRight, cls: 'bg-emerald-100 text-emerald-700' },
                { label: 'Recherche organique Google', val: d?.sources.google || 0, pct: googlePct, Icon: Search, cls: 'bg-blue-100 text-blue-700' },
                { label: 'Réseaux sociaux (Instagram, Facebook)', val: d?.sources.social || 0, pct: socialPct, Icon: Share2, cls: 'bg-pink-100 text-pink-700' },
                { label: 'Newsletter & campagnes e-mail', val: d?.sources.email || 0, pct: emailPct, Icon: Mail, cls: 'bg-amber-100 text-amber-700' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-2.5 text-xs font-bold text-slate-800">
                    <div className={`w-7 h-7 rounded-lg ${row.cls} flex items-center justify-center`}>
                      <row.Icon size={15} />
                    </div>
                    <span>{row.label}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-[13px] font-black text-slate-900">{row.val}</div>
                      <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">uniques</div>
                    </div>
                    <span className="text-xs font-bold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-md w-12 text-center">
                      {row.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <span>Dernière synchronisation serveur : {d?.lastUpdated}</span>
            <span className="text-emerald-600 font-bold">Données synchronisées</span>
          </div>
        </div>
      </div>
    </div>
  );
}
