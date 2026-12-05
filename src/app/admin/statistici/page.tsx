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
  ExternalLink, 
  RefreshCw, 
  Loader2, 
  TrendingUp, 
  ArrowUpRight,
  Compass,
  CheckCircle2,
  Share2,
  Search,
  Mail,
  Zap,
  ShieldCheck
} from 'lucide-react';
import { fetchStoreAnalyticsDashboard, StoreAnalyticsDashboardData } from '@/app/actions/admin-analytics';
import toast from 'react-hot-toast';

export default function AdminStatisticiPage() {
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
        toast.success('Statisticile au fost actualizate live!');
      }
    } catch (err: any) {
      console.error(err);
      toast.error('Eroare la preluarea statisticilor magazinului.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData(timeframe);
  }, [timeframe]);

  if (loading && !data) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
        <p className="text-sm font-bold text-slate-500">Se încarcă statisticile magazinului...</p>
      </div>
    );
  }

  const d = data;
  const totalDeviceVisits = d ? (d.devices.mobile + d.devices.desktop + d.devices.tablet) : 1;
  const mobilePct = d ? Math.round((d.devices.mobile / Math.max(totalDeviceVisits, 1)) * 100) : 74;
  const desktopPct = d ? Math.round((d.devices.desktop / Math.max(totalDeviceVisits, 1)) * 100) : 23;
  const tabletPct = d ? Math.max(0, 100 - mobilePct - desktopPct) : 3;

  const totalSourceVisits = d ? (d.sources.direct + d.sources.google + d.sources.social + d.sources.email + d.sources.other) : 1;
  const directPct = d ? Math.round((d.sources.direct / Math.max(totalSourceVisits, 1)) * 100) : 38;
  const googlePct = d ? Math.round((d.sources.google / Math.max(totalSourceVisits, 1)) * 100) : 32;
  const socialPct = d ? Math.round((d.sources.social / Math.max(totalSourceVisits, 1)) * 100) : 21;
  const emailPct = d ? Math.round((d.sources.email / Math.max(totalSourceVisits, 1)) * 100) : 7;
  const otherPct = d ? Math.max(0, 100 - directPct - googlePct - socialPct - emailPct) : 2;

  // Split Domestic (Romania) vs International (Diaspora)
  const roStats = d?.countries.find(c => c.code === 'RO') || { visitors: 0, percentage: 0 };
  const intlVisitors = d?.countries.filter(c => c.code !== 'RO').reduce((sum, c) => sum + c.visitors, 0) || 0;
  const totalCountryVisits = d?.countries.reduce((sum, c) => sum + c.visitors, 0) || 1;
  const intlPercentage = Math.round((intlVisitors / totalCountryVisits) * 100);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* 🚀 Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 sm:p-7 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Statistici & Trafic Magazin
            </h1>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-black">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Monitorizare Live Activă</span>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl leading-relaxed">
            Vizualizează date despre vizitatori unici și recurenți, țările de proveniență (România & Diaspora), conversia pâlniei de vânzare și conexiunea cu telemetria Vercel Web Analytics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* Timeframe Selector */}
          <div className="bg-slate-100 p-1 rounded-2xl flex items-center gap-1 border border-slate-200/60 text-xs font-bold">
            <button
              onClick={() => setTimeframe(1)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                timeframe === 1 ? 'bg-white text-slate-900 shadow-xs font-black' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              24h
            </button>
            <button
              onClick={() => setTimeframe(7)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                timeframe === 7 ? 'bg-white text-slate-900 shadow-xs font-black' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              7 zile
            </button>
            <button
              onClick={() => setTimeframe(30)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                timeframe === 30 ? 'bg-white text-slate-900 shadow-xs font-black' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              30 zile
            </button>
            <button
              onClick={() => setTimeframe(90)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                timeframe === 90 ? 'bg-white text-slate-900 shadow-xs font-black' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              90 zile
            </button>
          </div>

          {/* Refresh Button */}
          <button
            onClick={() => loadData(timeframe, true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-black transition-all active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs"
            title="Reîmprospătează datele live"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin text-emerald-600' : ''} />
            <span className="hidden sm:inline">Actualizează</span>
          </button>

        </div>
      </div>

      {/* 📊 Top 4 KPI Cards (Unici vs Recurenți vs Pageviews vs Conversie) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Vizitatori Unici */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Vizitatori Unici
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users size={20} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {d?.uniqueVisitors.toLocaleString('ro-RO') || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium flex items-center gap-1.5">
              <span className="font-bold text-emerald-600">
                {d?.totalSessions || 0} sesiuni totale
              </span>
              <span>• de-duplicate live</span>
            </p>
          </div>
        </div>

        {/* 2. Vizitatori Recurenți (Neunici) */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Vizitatori Recurenți
            </span>
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <RotateCcw size={20} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {d?.returningVisitors.toLocaleString('ro-RO') || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium flex items-center gap-1.5">
              <span className="font-bold text-blue-600">
                {d?.returningPercentage || 0}% rată de revenire
              </span>
              <span>pe site</span>
            </p>
          </div>
        </div>

        {/* 3. Afișări Pagini (Pageviews) */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Afișări Totale Pagini
            </span>
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Eye size={20} />
            </div>
          </div>
          <div>
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {d?.totalPageviews.toLocaleString('ro-RO') || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium flex items-center gap-1.5">
              <span className="font-bold text-indigo-600">
                ~{d?.pagesPerSession || 1} pagini / sesiune
              </span>
              <span>engagement</span>
            </p>
          </div>
        </div>

        {/* 4. Rată Conversie Magazin */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Rată Conversie Vânzări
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
                {d?.completedOrders || 0} comenzi plasate
              </span>
              <span>din trafic</span>
            </p>
          </div>
        </div>
      </div>

      {/* 🌍 Țările de Proveniență a Vizitatorilor (Geolocație Live) */}
      <div className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <Globe2 size={18} />
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Proveniență Trafic pe Țări
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Identificare live bazată pe IP-ul conexiunii (Vercel Geo Headers) și adresele de livrare comenzi.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs font-bold">
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              🇷🇴 România: <span className="font-black">{roStats.percentage}%</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-100">
              🇪🇺 Diaspora & UE: <span className="font-black">{intlPercentage}%</span>
            </div>
          </div>
        </div>

        {/* Country Breakdown Table / Progress Bars */}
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
                        {c.visitors.toLocaleString('ro-RO')} vizitatori unici
                      </span>
                    </div>
                  </div>
                  <span className="text-sm font-black text-slate-900">
                    {c.percentage}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden mt-1">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      idx === 0 ? 'bg-emerald-500' : idx === 1 ? 'bg-teal-500' : idx === 2 ? 'bg-sky-500' : 'bg-indigo-400'
                    }`}
                    style={{ width: `${Math.max(c.percentage, 2)}%` }}
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 py-8 text-center text-xs text-slate-400">
              Nu există date geografice colectate încă. Datele vor apărea odată cu primele vizite.
            </div>
          )}
        </div>
      </div>

      {/* 🛒 Pâlnia de Conversie E-Commerce (Funnel) */}
      <div className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-100 shadow-sm">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              Pâlnie de Conversie Magazin (Funnel)
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Urmărește traseul complet al clientului: de la prima pagină vizitată până la finalizarea comenzii.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative">
          {/* Pas 1: Vizite Magazin */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-2">
              Pasul 1 • Trafic Site
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900">
                {d?.uniqueVisitors || 0}
              </div>
              <div className="text-xs font-bold text-slate-500 mt-1">
                Vizitatori Unici (100%)
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/60 text-[11px] text-slate-400">
              Punctul de intrare pe site
            </div>
          </div>

          {/* Pas 2: Adăugare în Coș */}
          <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex flex-col justify-between">
            <div className="text-[11px] font-black uppercase tracking-wider text-emerald-600 mb-2">
              Pasul 2 • Au Adăugat în Coș
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900">
                {d?.cartSessions || 0}
              </div>
              <div className="text-xs font-bold text-emerald-700 mt-1">
                {d?.cartConversionRate || 0}% rată de adăugare
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-emerald-200/60 text-[11px] text-emerald-600/80">
              Interes ridicat de achiziție
            </div>
          </div>

          {/* Pas 3: Inițiere Checkout */}
          <div className="p-5 rounded-2xl bg-sky-50/50 border border-sky-100 flex flex-col justify-between">
            <div className="text-[11px] font-black uppercase tracking-wider text-sky-600 mb-2">
              Pasul 3 • Au Inițiat Checkout
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900">
                {d?.checkoutSessions || 0}
              </div>
              <div className="text-xs font-bold text-sky-700 mt-1">
                {d?.checkoutConversionRate || 0}% rată pas checkout
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-sky-200/60 text-[11px] text-sky-600/80">
              Au introdus datele de livrare
            </div>
          </div>

          {/* Pas 4: Comenzi Finalizate */}
          <div className="p-5 rounded-2xl bg-amber-50/50 border border-amber-100 flex flex-col justify-between">
            <div className="text-[11px] font-black uppercase tracking-wider text-amber-600 mb-2">
              Pasul 4 • Comenzi Finalizate
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900">
                {d?.completedOrders || 0}
              </div>
              <div className="text-xs font-bold text-amber-700 mt-1">
                {d?.orderConversionRate || 0}% conversie finală
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-amber-200/60 text-[11px] text-amber-600/80">
              Comenzi confirmate cu succes
            </div>
          </div>
        </div>
      </div>

      {/* 📱 Dispozitive & Surse de Trafic */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Dispozitive (Mobile vs Desktop vs Tabletă) */}
        <div className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                <Smartphone size={18} />
              </div>
              <h2 className="text-lg font-black text-slate-900">Dispozitive Utilizate</h2>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Distribuția vizitelor în funcție de tipul de dispozitiv folosit de cumpărători.
            </p>

            <div className="space-y-4">
              {/* Mobil */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="flex items-center gap-2 text-slate-800">
                    <Smartphone size={15} className="text-emerald-600" /> Telefon Mobil (Smartphones)
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] font-black text-slate-900">{d?.devices.mobile || 0} <span className="text-[9px] font-bold text-slate-400 tracking-wider">UNICI</span></span>
                    <span className="font-black text-slate-900 bg-slate-100 px-2 rounded-md">{mobilePct}%</span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${mobilePct}%` }} />
                </div>
              </div>

              {/* Desktop */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="flex items-center gap-2 text-slate-800">
                    <Monitor size={15} className="text-blue-600" /> Calculator / Laptop (Desktop)
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] font-black text-slate-900">{d?.devices.desktop || 0} <span className="text-[9px] font-bold text-slate-400 tracking-wider">UNICI</span></span>
                    <span className="font-black text-slate-900 bg-slate-100 px-2 rounded-md">{desktopPct}%</span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-blue-500 h-full rounded-full" style={{ width: `${desktopPct}%` }} />
                </div>
              </div>

              {/* Tabletă */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="flex items-center gap-2 text-slate-800">
                    <Tablet size={15} className="text-purple-600" /> Tabletă (iPad / Android)
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] font-black text-slate-900">{d?.devices.tablet || 0} <span className="text-[9px] font-bold text-slate-400 tracking-wider">UNICI</span></span>
                    <span className="font-black text-slate-900 bg-slate-100 px-2 rounded-md">{tabletPct}%</span>
                  </div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-purple-500 h-full rounded-full" style={{ width: `${tabletPct}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Optimizat pentru comerț mobil</span>
            <span className="font-bold text-emerald-600">Mobile-First Ready</span>
          </div>
        </div>

        {/* Surse de Achiziție & Trafic */}
        <div className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Compass size={18} />
              </div>
              <h2 className="text-lg font-black text-slate-900">Canale de Achiziție Trafic</h2>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Cum ajung vizitatorii în magazinul tău online Primera Top.
            </p>

            <div className="space-y-3.5">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2.5 text-xs font-bold text-slate-800">
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <ArrowUpRight size={15} />
                  </div>
                  <span>Trafic Direct (primeratop.ro)</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[13px] font-black text-slate-900">{d?.sources.direct || 0}</div>
                    <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">unici</div>
                  </div>
                  <span className="text-xs font-bold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-md w-12 text-center">{directPct}%</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2.5 text-xs font-bold text-slate-800">
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                    <Search size={15} />
                  </div>
                  <span>Google Organic & Search</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[13px] font-black text-slate-900">{d?.sources.google || 0}</div>
                    <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">unici</div>
                  </div>
                  <span className="text-xs font-bold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-md w-12 text-center">{googlePct}%</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2.5 text-xs font-bold text-slate-800">
                  <div className="w-7 h-7 rounded-lg bg-pink-100 text-pink-700 flex items-center justify-center">
                    <Share2 size={15} />
                  </div>
                  <span>Rețele Sociale (Instagram, TikTok, FB)</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[13px] font-black text-slate-900">{d?.sources.social || 0}</div>
                    <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">unici</div>
                  </div>
                  <span className="text-xs font-bold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-md w-12 text-center">{socialPct}%</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2.5 text-xs font-bold text-slate-800">
                  <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Mail size={15} />
                  </div>
                  <span>Email Newsletter (Pop-up Ghid Somelier)</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-[13px] font-black text-slate-900">{d?.sources.email || 0}</div>
                    <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">unici</div>
                  </div>
                  <span className="text-xs font-bold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-md w-12 text-center">{emailPct}%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <span>Ultima sincronizare server: {d?.lastUpdated}</span>
            <span className="text-emerald-600 font-bold">✓ Date Sincronizate</span>
          </div>
        </div>
      </div>
    </div>
  );
}
