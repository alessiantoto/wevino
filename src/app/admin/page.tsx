"use client";

import { useEffect, useState, useMemo, useCallback } from 'react';
import { 
  Package, 
  CreditCard, 
  ArrowUpRight, 
  ChevronDown, 
  Banknote,
  Loader2,
  Calendar,
  Users,
  TrendingUp, 
  ShoppingCart,
  RotateCcw,
  PackageX,
  ExternalLink,
  ShoppingBag,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  FileText,
  BarChart2,
  RefreshCw
} from 'lucide-react';
import Link from 'next/link';
import { getDashboardStats, getAdminRecentOrders } from '@/app/actions/admin-data';
import { ModernDateRangePicker } from './components/ModernDateRangePicker';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const AVAILABLE_CURRENCIES = [
  { code: 'EUR', label: 'EUR (€)', symbol: '€', flag: '🇪🇺' },
];

export default function AdminDashboard() {
  const [datePreset, setDatePreset] = useState('30 derniers jours');
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState('EUR');
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
  
  // Initialize with last 30 days
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

  const [stats, setStats] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const presets = [
    { label: "Aujourd'hui", getRange: () => { const d = new Date(); return [d, d]; } },
    { label: 'Hier', getRange: () => { const d = new Date(); d.setDate(d.getDate() - 1); return [d, d]; } },
    { label: '7 derniers jours', getRange: () => { const e = new Date(); const s = new Date(); s.setDate(s.getDate() - 7); return [s, e]; } },
    { label: '30 derniers jours', getRange: () => { const e = new Date(); const s = new Date(); s.setDate(s.getDate() - 30); return [s, e]; } },
    { label: 'Ce mois-ci', getRange: () => { const e = new Date(); const s = new Date(e.getFullYear(), e.getMonth(), 1); return [s, e]; } },
  ];

  const handlePresetSelect = (preset: any) => {
    const [start, end] = preset.getRange();
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
    setDatePreset(preset.label);
    setIsDatePickerOpen(false);
  };

  const formatMoney = (eurAmount: number) => {
    const num = Number(eurAmount) || 0;
    const formatted = num.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return {
      value: num,
      formatted,
      symbol: '€',
      display: `${formatted} €`
    };
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, ordersData] = await Promise.all([
        getDashboardStats(startDate, endDate).catch((e) => { console.error('[Admin] getDashboardStats failed:', e); return null; }),
        getAdminRecentOrders(10).catch((e) => { console.error('[Admin] getAdminRecentOrders failed:', e); return []; })
      ]);
      if (statsData) setStats(statsData);
      setRecentOrders(ordersData || []);
    } catch (err) {
      console.error('[Admin] fetchData error:', err);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const displayTimeseries = useMemo(() => {
    if (!stats?.timeseries) return [];
    return stats.timeseries.map((item: any) => ({
      ...item,
      displayRevenue: formatMoney(item.revenue).value
    }));
  }, [stats?.timeseries, selectedCurrency, stats?.exchangeRates]);

  const getStatusBadge = (status: string) => {
    const s = (status || '').toLowerCase();
    if (['paid', 'completed', 'finalizata', 'livrata'].includes(s)) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 size={12} /> Payée
        </span>
      );
    }
    if (['processing', 'in procesare'].includes(s)) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
          <Clock size={12} /> En préparation
        </span>
      );
    }
    if (['shipped', 'expediata'].includes(s)) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
          <Truck size={12} /> Expédiée
        </span>
      );
    }
    if (['pending', 'in asteptare'].includes(s)) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
          <Clock size={12} /> En attente
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 uppercase">
        {status || 'INCONNU'}
      </span>
    );
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="animate-in fade-in zoom-in-95 duration-700 pb-16 text-slate-900 max-w-[1400px] mx-auto space-y-6">
      
      {/* 🚀 HEADER & TOOLBAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Tableau de bord des ventes
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Chiffre d&apos;affaires, activité des commandes et opérations de la cave WeVino.
          </p>
        </div>
        
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Currency Switcher */}
          <div className="relative z-20">
            <button 
              onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
              className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-all focus:outline-none cursor-pointer"
              title="Devise"
            >
              <span className="text-[11px] font-black px-1.5 py-0.5 rounded bg-white text-slate-800 border border-slate-200">
                {selectedCurrency}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {AVAILABLE_CURRENCIES.find(c => c.code === selectedCurrency)?.symbol}
              </span>
              <ChevronDown size={13} className={`text-slate-400 transition-transform ${isCurrencyDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {isCurrencyDropdownOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIsCurrencyDropdownOpen(false)} />
                <div className="absolute top-full mt-1.5 right-0 w-44 bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 z-20 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Devise de la boutique
                  </div>
                  {AVAILABLE_CURRENCIES.map(c => {
                    const isSelected = selectedCurrency === c.code;
                    return (
                      <button
                        key={c.code}
                        onClick={() => {
                          setSelectedCurrency(c.code);
                          setIsCurrencyDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          isSelected 
                            ? 'bg-emerald-50 text-emerald-700 font-black' 
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{c.flag}</span>
                          <span>{c.code}</span>
                        </div>
                        <span className={`text-[11px] ${isSelected ? 'text-emerald-600 font-extrabold' : 'text-slate-400 font-medium'}`}>
                          {c.code === 'EUR' ? 'Principale' : c.symbol}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* 📅 Date Picker */}
          <div className="relative z-20">
            <button 
              onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
              className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none cursor-pointer"
            >
              <Calendar size={14} className="text-slate-500" />
              <span>{datePreset === 'Période personnalisée' ? `${startDate} - ${endDate}` : datePreset}</span>
              <ChevronDown size={13} className={`text-slate-400 transition-transform ${isDatePickerOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {isDatePickerOpen && (
              <>
                <div className="fixed inset-0" onClick={() => setIsDatePickerOpen(false)} />
                <div className="absolute top-full mt-2 right-0 w-80 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden p-4">
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {presets.map(p => (
                      <button 
                        key={p.label}
                        onClick={() => handlePresetSelect(p)}
                        className="text-xs font-bold px-3 py-2 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-600 text-left cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-slate-100 pt-4">
                    <p className="text-xs font-bold text-slate-500 mb-2">Période personnalisée</p>
                    <ModernDateRangePicker 
                      startDate={startDate} 
                      endDate={endDate} 
                      onRangeChange={(start, end) => {
                        setStartDate(start);
                        setEndDate(end);
                        setDatePreset('Période personnalisée');
                      }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Manual Refresh */}
          <button
            onClick={fetchData}
            disabled={loading}
            title="Actualiser les indicateurs du tableau de bord"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin text-[#5E1724]' : 'text-slate-500'} />
            <span className="hidden sm:inline">Actualiser</span>
          </button>

          {/* Direct link to detailed analytics */}
          <Link
            href="/admin/analytics"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#190D10] hover:bg-[#5E1724] text-white text-xs font-black transition-all shadow-xs"
          >
            <BarChart2 size={14} className="text-[#DFC078]" />
            <span className="hidden md:inline">Analytique &amp; Trafic</span>
            <ArrowUpRight size={13} className="text-slate-400" />
          </Link>
        </div>
      </div>

      {/* 📊 KEY SALES METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* 1. TOTAL REVENUE */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Chiffre d&apos;affaires total
            </span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Banknote size={18} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-600 tracking-tight">
              {formatMoney(stats?.revenue || 0).formatted} <span className="text-sm font-bold text-emerald-500">{formatMoney(stats?.revenue || 0).symbol}</span>
            </div>
            <div className="mt-2 text-[11px] font-bold text-slate-400 space-y-0.5">
              <div>Carte / En ligne : {formatMoney(stats?.cardRevenue || 0).formatted} {formatMoney(stats?.cardRevenue || 0).symbol}</div>
              <div>SEPA / Retrait : {formatMoney(stats?.rambursRevenue || 0).formatted} {formatMoney(stats?.rambursRevenue || 0).symbol}</div>
            </div>
          </div>
        </div>

        {/* 2. ORDERS */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Commandes finalisées
            </span>
            <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <ShoppingCart size={18} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">
              {stats?.orders || 0}
            </div>
            <p className="text-xs text-slate-500 mt-2 font-medium">
              Clients uniques : <span className="font-bold text-slate-800">{stats?.customers || 0}</span>
            </p>
          </div>
        </div>

        {/* 3. AOV */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Panier moyen (AOV)
            </span>
            <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">
              {formatMoney(stats?.aov || 0).formatted} <span className="text-sm text-slate-500">{formatMoney(stats?.aov || 0).symbol}</span>
            </div>
            <p className="text-xs text-slate-400 mt-2 font-medium">
              Moyenne par commande passée
            </p>
          </div>
        </div>

        {/* 4. CART ABANDONMENT */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Taux d&apos;abandon de panier
            </span>
            <div className="w-9 h-9 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <PackageX size={18} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-orange-600">
              {stats?.abandonmentRate || '0'}%
            </div>
            <p className="text-xs text-slate-500 mt-2 font-bold">
              {stats?.abandonedCarts || 0} paniers abandonnés
            </p>
          </div>
        </div>

        {/* 5. RETURNS */}
        <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Taux de retour
            </span>
            <div className="w-9 h-9 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <RotateCcw size={18} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-rose-600">
              {stats?.returnRate || '0'}%
            </div>
            <p className="text-xs text-slate-500 mt-2 font-bold">
              {stats?.returnsCount || 0} colis retournés
            </p>
          </div>
        </div>
      </div>

      {/* 📈 REVENUE OVER TIME CHART */}
      <div className="bg-white border border-slate-100 rounded-3xl p-5 sm:p-7 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              Évolution du chiffre d&apos;affaires
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Ventes quotidiennes pour la période sélectionnée</p>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
            Devise : {selectedCurrency}
          </span>
        </div>
        <div className="h-[280px] sm:h-[320px] w-full">
          {displayTimeseries && displayTimeseries.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={displayTimeseries}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 12, fill: '#94a3b8'}} 
                  tickFormatter={(val) => {
                    const d = new Date(val);
                    return `${d.getDate()} ${d.toLocaleString('fr-FR', {month:'short'})}`;
                  }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 12, fill: '#94a3b8'}}
                  tickFormatter={(val) => `${val} ${formatMoney(0).symbol}`}
                  dx={-10}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.08)' }}
                  formatter={(value: any) => [
                    `${Number(value).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`, 
                    "Chiffre d'affaires"
                  ]}
                  labelFormatter={(label) => {
                    const d = new Date(label as string);
                    return d.toLocaleDateString('fr-FR', { weekday: 'short', month: 'short', day: 'numeric' });
                  }}
                />
                <Area type="monotone" dataKey="displayRevenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400 font-medium">
              Aucune donnée de vente disponible pour la période sélectionnée.
            </div>
          )}
        </div>
      </div>

      {/* 📦 LAST 10 RECENT ORDERS */}
      <div className="bg-white border border-slate-100 rounded-3xl p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShoppingBag size={20} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                10 dernières commandes
              </h2>
              <p className="text-xs text-slate-400">Achats les plus récents sur la boutique en ligne</p>
            </div>
          </div>

          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-200 px-3.5 py-2 rounded-xl transition-all"
          >
            <span>Gérer toutes les commandes ({stats?.orders || recentOrders.length})</span>
            <ArrowUpRight size={14} />
          </Link>
        </div>

        {recentOrders && recentOrders.length > 0 ? (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-black uppercase tracking-wider text-slate-400">
                    <th className="pb-3 px-3">Commande</th>
                    <th className="pb-3 px-3">Client</th>
                    <th className="pb-3 px-3">Date &amp; Heure</th>
                    <th className="pb-3 px-3">Mode de paiement</th>
                    <th className="pb-3 px-3">Montant total</th>
                    <th className="pb-3 px-3">Statut</th>
                    <th className="pb-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-xs">
                  {recentOrders.map((o: any) => {
                    const isCod = (o.payment_method || '').toLowerCase() === 'cod';
                    const isCard = !isCod;
                    const dateStr = o.created_at ? new Date(o.created_at).toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    }) : '-';
                    const customerName = `${o.customer_firstname || ''} ${o.customer_lastname || ''}`.trim() || o.customer || 'Client invité';

                    return (
                      <tr key={o.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-3">
                          <span className="font-black text-slate-900 bg-slate-100 px-2 py-1 rounded-lg">
                            #{String(o.id).substring(0, 8)}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="font-bold text-slate-900">{customerName}</div>
                          {o.customer_email && (
                            <div className="text-[11px] text-slate-400 truncate max-w-[180px]">
                              {o.customer_email}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-slate-500 font-medium">
                          {dateStr}
                        </td>
                        <td className="py-3.5 px-3">
                          {isCard ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                              <CreditCard size={12} /> Carte en ligne
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                              <Truck size={12} /> Paiement à la livraison
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="font-black text-slate-900 text-sm">
                            {formatMoney(o.total_amount || 0).display}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          {getStatusBadge(o.status)}
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <Link
                            href={`/admin/orders?search=${o.id}`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-emerald-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg transition-colors"
                          >
                            <span>Détails</span>
                            <ArrowUpRight size={12} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List View */}
            <div className="md:hidden space-y-3">
              {recentOrders.map((o: any) => {
                const isCod = (o.payment_method || '').toLowerCase() === 'cod';
                const isCard = !isCod;
                const dateStr = o.created_at ? new Date(o.created_at).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit'
                }) : '-';
                const customerName = `${o.customer_firstname || ''} ${o.customer_lastname || ''}`.trim() || o.customer || 'Client invité';

                return (
                  <div key={o.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-xs text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                        #{String(o.id).substring(0, 8)}
                      </span>
                      {getStatusBadge(o.status)}
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-black text-sm text-slate-900">{customerName}</div>
                        {o.customer_email && (
                          <div className="text-xs text-slate-400 truncate max-w-[220px]">
                            {o.customer_email}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-base font-black text-slate-900">
                          {formatMoney(o.total_amount || 0).display}
                        </div>
                        <div className="text-[11px] text-slate-400">{dateStr}</div>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-xs">
                      {isCard ? (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                          <CreditCard size={12} /> Carte en ligne
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                          <Truck size={12} /> Paiement à la livraison
                        </span>
                      )}

                      <Link
                        href={`/admin/orders?search=${o.id}`}
                        className="inline-flex items-center gap-1 font-black text-emerald-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200"
                      >
                        <span>Voir la commande</span>
                        <ArrowUpRight size={12} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="py-12 text-center">
            <ShoppingBag size={36} className="text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-500">Aucune commande enregistrée pour le moment.</p>
            <p className="text-xs text-slate-400 mt-1">Les commandes des clients apparaîtront ici automatiquement en temps réel.</p>
          </div>
        )}
      </div>

      {/* 🏆 TOP SELLING WINES */}
      <div className="bg-white border border-slate-100 rounded-3xl p-5 sm:p-7 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Package size={20} className="text-emerald-600"/>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                Ventes par cuvée &amp; format
              </h2>
              <p className="text-xs text-slate-400">Performance des bouteilles WeVino et sélections de la cave</p>
            </div>
          </div>
          {stats?.topProducts && stats.topProducts.length > 0 && (
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
              Total : {stats.topProducts.reduce((sum: number, p: any) => sum + (p.quantity || 0), 0)} pcs
            </span>
          )}
        </div>

        <div>
          {stats?.topProducts && stats.topProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* Donut Chart (Left 5 cols) */}
              <div className="md:col-span-5 h-[240px] relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.topProducts}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={3}
                      dataKey="quantity"
                      nameKey="name"
                    >
                      {stats.topProducts.map((entry: any, index: number) => {
                        const COLORS = ['#10b981', '#059669', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899', '#14b8a6', '#f97316'];
                        return <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />;
                      })}
                    </Pie>
                    <Tooltip 
                      formatter={(value: any, name: any, props: any) => [
                        `${Number(value)} pcs (${formatMoney(props.payload.revenue).display})`, 
                        'Ventes'
                      ]}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-black text-slate-900 leading-none">
                    {stats.topProducts.reduce((sum: number, p: any) => sum + (p.quantity || 0), 0)}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                    bouteilles vendues
                  </span>
                </div>
              </div>

              {/* Variant Breakdown List (Right 7 cols) */}
              <div className="md:col-span-7 space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {(() => {
                  const totalQty = stats.topProducts.reduce((sum: number, p: any) => sum + (p.quantity || 0), 0) || 1;
                  const COLORS = ['#10b981', '#059669', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899', '#14b8a6', '#f97316'];

                  return stats.topProducts.map((p: any, idx: number) => {
                    const color = COLORS[idx % COLORS.length];
                    const pct = ((p.quantity / totalQty) * 100).toFixed(1);
                    const money = formatMoney(p.revenue);

                    return (
                      <div key={p.name} className="p-3 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-slate-50 transition-colors">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span 
                              className="w-3 h-3 rounded-full shrink-0 shadow-xs"
                              style={{ backgroundColor: color }}
                            />
                            <span className="text-xs font-bold text-slate-800 truncate" title={p.name}>
                              {p.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs font-black text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                              {p.quantity} pcs
                            </span>
                            <span className="text-xs font-black text-slate-700 min-w-[75px] text-right">
                              {money.formatted} {money.symbol}
                            </span>
                          </div>
                        </div>

                        {/* Mini Progress Bar */}
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full transition-all duration-500" 
                              style={{ width: `${pct}%`, backgroundColor: color }}
                            />
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 w-9 text-right shrink-0">
                            {pct}%
                          </span>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          ) : (
            <div className="flex h-[200px] flex-col items-center justify-center text-center">
              <Package size={32} className="text-slate-300 mb-2" />
              <p className="text-sm font-bold text-slate-500">Pas encore assez de données produits.</p>
              <p className="text-xs text-slate-400 max-w-xs mt-1">Les cuvées apparaîtront ici après les premières ventes sur la période sélectionnée.</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
