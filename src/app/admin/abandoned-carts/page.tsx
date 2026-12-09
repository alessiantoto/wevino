"use client";

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  ShoppingBag, 
  Search, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Package, 
  RotateCcw, 
  Trash2, 
  Copy, 
  Check, 
  Phone, 
  Mail, 
  MapPin, 
  ChevronDown, 
  ChevronUp, 
  X,
  MessageCircle,
  Send,
  TrendingDown,
  Percent,
  UserCheck,
  ShoppingCart,
  Download,
  Play,
  Ticket,
  Gift,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  getAdminAbandonedCarts, 
  runAutomatedAbandonedCartsAction,
  updateAbandonedCartCouponAction,
  send24hReminderAction,
  send72hCouponAction,
  deleteAbandonedCartAction, 
  bulkDeleteAbandonedCartsAction, 
  markAbandonedCartRecoveredAction,
  AdminAbandonedCart,
  AbandonedCartsStats,
  AbandonedCartCouponConfig
} from '@/app/actions/admin-abandoned-carts';

export default function AdminAbandonedCartsPage() {
  const [carts, setCarts] = useState<AdminAbandonedCart[]>([]);
  const [stats, setStats] = useState<AbandonedCartsStats | null>(null);
  const [couponConfig, setCouponConfig] = useState<AbandonedCartCouponConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'abandoned' | 'recent_active' | 'recovered'>('all');
  const [timeFilter, setTimeFilter] = useState<'all' | 'today' | '7days' | '30days'>('all');
  const [onlyWithContact, setOnlyWithContact] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest_value' | 'lowest_value'>('newest');

  // Coupon dropdown state in banner
  const [isCouponDropdownOpen, setIsCouponDropdownOpen] = useState(false);
  const [updatingCoupon, setUpdatingCoupon] = useState(false);

  // Running automated cron state
  const [isRunningAutomated, setIsRunningAutomated] = useState(false);

  // Individual email sending states
  const [sending24hId, setSending24hId] = useState<string | null>(null);
  const [sending72hId, setSending72hId] = useState<string | null>(null);

  // Expanded items (accordion)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Zoom preview modal
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  // Confirmation modal
  const [popup, setPopup] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm?: () => void;
  }>({ isOpen: false, title: '', message: '' });

  const fetchCarts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminAbandonedCarts();
      setCarts(res.carts || []);
      setStats(res.stats || null);
      setCouponConfig(res.couponConfig || null);
    } catch (err: any) {
      console.error('Fetch error:', err);
      setError(err.message || 'Erreur lors du chargement des paniers abandonnés.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCarts();
  }, []);

  const copyToClipboard = (text: string, key: string, label: string = 'Copié') => {
    if (!text || text === 'N/A') return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success(`${label} copié dans le presse-papiers !`, { duration: 2000 });
    setTimeout(() => {
      setCopiedKey(prev => (prev === key ? null : prev));
    }, 2000);
  };

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Run automated recovery (simulate or trigger cron right now)
  const handleRunAutomated = async () => {
    if (isRunningAutomated) return;
    setIsRunningAutomated(true);
    const toastId = toast.loading('Exécution de la vérification automatique et envoi des emails...');
    try {
      const res = await runAutomatedAbandonedCartsAction();
      if (res.success && 'totalSent' in res) {
        toast.success(
          res.totalSent > 0 
            ? `Succès ! ${res.totalSent} email(s) envoyé(s) (${res.emails24hSent} rappel(s) 24h, ${res.emails72hSent} offre(s) 72h).`
            : `Tous les paniers sont à jour. Aucun nouvel email nécessaire.`,
          { id: toastId, duration: 4500 }
        );
        await fetchCarts();
      } else {
        toast.error(`Erreur : ${(!res.success && res.error) || "L'envoi automatique a échoué"}`, { id: toastId });
      }
    } catch (err: any) {
      toast.error("Une erreur est survenue lors de l'exécution de l'automatisation.", { id: toastId });
    } finally {
      setIsRunningAutomated(false);
    }
  };

  // Handle changing coupon for 72h
  const handleSelectCoupon = async (code: string) => {
    setUpdatingCoupon(true);
    setIsCouponDropdownOpen(false);
    const toastId = toast.loading(`Mise à jour du code promo vers ${code}...`);
    try {
      const res = await updateAbandonedCartCouponAction(code);
      if (res.success && res.coupon) {
        toast.success(`Code promo paniers abandonnés (3 jours) défini : ${res.coupon.code} (-${res.coupon.value}%) !`, { id: toastId });
        setCouponConfig(prev => prev ? {
          ...prev,
          code: res.coupon.code,
          value: res.coupon.value,
          type: res.coupon.type
        } : null);
      } else {
        toast.error(`Erreur : ${res.error}`, { id: toastId });
      }
    } catch {
      toast.error('Une erreur est survenue lors du changement de code promo.', { id: toastId });
    } finally {
      setUpdatingCoupon(false);
    }
  };

  // Handle single 24h email send
  const handleSend24h = async (cart: AdminAbandonedCart) => {
    setSending24hId(cart.id);
    const toastId = toast.loading(`Envoi du rappel 24h à ${cart.email}...`);
    try {
      const res = await send24hReminderAction(cart.id);
      if (res.success) {
        toast.success(res.message || "L'email de rappel 24h a été envoyé !", { id: toastId });
        setCarts(prev => prev.map(c => c.id === cart.id ? { ...c, email24hSent: true, email24hSentAt: new Date().toISOString() } : c));
      } else {
        toast.error(`Erreur : ${res.error}`, { id: toastId });
      }
    } catch {
      toast.error("Erreur lors de l'envoi du rappel.", { id: toastId });
    } finally {
      setSending24hId(null);
    }
  };

  // Handle single 72h coupon email send
  const handleSend72h = async (cart: AdminAbandonedCart) => {
    setSending72hId(cart.id);
    const toastId = toast.loading(`Envoi de l'offre avec réduction à ${cart.email}...`);
    try {
      const res = await send72hCouponAction(cart.id, couponConfig?.code);
      if (res.success) {
        toast.success(res.message || "L'offre avec réduction a été envoyée !", { id: toastId });
        setCarts(prev => prev.map(c => c.id === cart.id ? { ...c, email72hSent: true, email72hSentAt: new Date().toISOString() } : c));
      } else {
        toast.error(`Erreur : ${res.error}`, { id: toastId });
      }
    } catch {
      toast.error("Erreur lors de l'envoi de l'offre avec réduction.", { id: toastId });
    } finally {
      setSending72hId(null);
    }
  };

  // Export to CSV
  const handleExportCsv = () => {
    if (!filteredCarts.length) {
      toast.error('Aucun panier à exporter.');
      return;
    }

    const headers = ['ID', 'Nom du client', 'Email', 'Téléphone', 'Ville', 'Région', 'Pays', 'Nb articles', 'Articles', 'Total (EUR)', 'Statut', '24H Envoyé', '72H Envoyé', 'Date'];
    
    const rows = filteredCarts.map(c => {
      const productNames = c.items.map(it => `${it.name} (x${it.quantity})`).join('; ');
      return [
        `"${c.displayId}"`,
        `"${c.customer.replace(/"/g, '""')}"`,
        `"${c.email}"`,
        `"${c.phone}"`,
        `"${c.city.replace(/"/g, '""')}"`,
        `"${c.state.replace(/"/g, '""')}"`,
        `"${c.country}"`,
        c.itemsCount,
        `"${productNames.replace(/"/g, '""')}"`,
        c.totalAmount.toFixed(2),
        `"${c.status === 'recovered' ? 'Récupéré' : c.isRecentActive ? 'En cours' : 'Abandonné'}"`,
        `"${c.email24hSent ? 'Oui' : 'Non'}"`,
        `"${c.email72hSent ? 'Oui' : 'Non'}"`,
        `"${c.formattedDate}"`
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `paniers-abandonnes-wevino-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Le fichier CSV a été téléchargé avec succès !');
  };

  // WhatsApp Link Builder
  const getWhatsAppLink = (cart: AdminAbandonedCart) => {
    if (!cart.phone) return null;
    const clean = cart.phone.replace(/[^0-9]/g, '');
    const phoneWithCountry = clean.startsWith('0') ? '4' + clean : clean;
    const clientName = cart.firstName || cart.customer.split(' ')[0] || '';
    const firstProduct = cart.items[0]?.name || 'les produits sélectionnés';
    const greeting = clientName ? `Bonjour ${clientName},` : 'Bonjour,';
    const message = `${greeting} 👋 Nous vous contactons de la part de la boutique WeVino. Nous avons remarqué que vous avez laissé ${firstProduct} dans votre panier et souhaitons savoir si nous pouvons vous aider à finaliser votre commande ou si vous avez la moindre question. Excellente journée !`;
    return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(message)}`;
  };

  // Filtering & Sorting
  const filteredCarts = useMemo(() => {
    return carts.filter(cart => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = cart.customer.toLowerCase().includes(q);
        const matchEmail = cart.email.toLowerCase().includes(q);
        const matchPhone = cart.phone.toLowerCase().includes(q);
        const matchCity = cart.city.toLowerCase().includes(q);
        const matchDisplayId = cart.displayId.toLowerCase().includes(q);
        const matchId = cart.id.toLowerCase().includes(q);
        const matchItem = cart.items.some(it => it.name.toLowerCase().includes(q));

        if (!matchName && !matchEmail && !matchPhone && !matchCity && !matchDisplayId && !matchId && !matchItem) {
          return false;
        }
      }

      // Status Filter
      if (statusFilter === 'abandoned' && (cart.status !== 'initiated' || cart.isRecentActive)) return false;
      if (statusFilter === 'recent_active' && !cart.isRecentActive) return false;
      if (statusFilter === 'recovered' && cart.status !== 'recovered') return false;

      // Contact Filter
      if (onlyWithContact && !cart.email && !cart.phone) return false;

      // Time Filter
      if (timeFilter !== 'all') {
        const cartTime = new Date(cart.createdAt).getTime();
        const now = Date.now();
        const diffMs = now - cartTime;

        if (timeFilter === 'today') {
          const todayStart = new Date();
          todayStart.setHours(0, 0, 0, 0);
          if (cartTime < todayStart.getTime()) return false;
        } else if (timeFilter === '7days') {
          if (diffMs > 7 * 24 * 60 * 60 * 1000) return false;
        } else if (timeFilter === '30days') {
          if (diffMs > 30 * 24 * 60 * 60 * 1000) return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortBy === 'highest_value') return b.totalAmount - a.totalAmount;
      if (sortBy === 'lowest_value') return a.totalAmount - b.totalAmount;
      return 0;
    });
  }, [carts, searchQuery, statusFilter, timeFilter, onlyWithContact, sortBy]);

  const counts = useMemo(() => {
    return {
      all: carts.length,
      abandoned: carts.filter(c => c.status === 'initiated' && !c.isRecentActive).length,
      recentActive: carts.filter(c => c.isRecentActive).length,
      recovered: carts.filter(c => c.status === 'recovered').length,
    };
  }, [carts]);

  const totalFilteredValue = useMemo(() => {
    return filteredCarts.reduce((acc, c) => acc + c.totalAmount, 0);
  }, [filteredCarts]);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 pb-24 text-slate-900 animate-in fade-in duration-500 overflow-x-hidden">
      
      {/* 🌟 1. HEADER SECTION (Matches Screenshot 1) */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 border border-orange-200/60 shadow-xs">
              <ShoppingCart size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Paniers Abandonnés</h1>
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200/60 shadow-2xs">
                  SUIVI EN DIRECT
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Suivez les clients ayant abandonné leur panier et récupérez les commandes par email automatique ou contact direct.
              </p>
            </div>
          </div>

          {/* Action buttons (Screenshot 1 top right) */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Lancer l'envoi automatique */}
            <button
              onClick={handleRunAutomated}
              disabled={isRunningAutomated}
              className="h-10 px-4 rounded-xl text-xs font-black bg-[#00b0ce] hover:bg-[#009bb3] text-white shadow-sm flex items-center gap-2 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
              title="Exécuter le processus d'envoi automatique des emails de 24h et 72h"
            >
              <Play size={13} className={isRunningAutomated ? "animate-spin" : "fill-white"} />
              <span>{isRunningAutomated ? "Traitement en cours..." : "Lancer l'envoi automatique"}</span>
            </button>

            {/* Modèles d'emails */}
            <Link
              href="/admin/emails"
              className="h-10 px-3.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Mail size={14} className="text-slate-400" />
              <span>Modèles d'emails</span>
            </Link>

            {/* Export CSV */}
            <button
              onClick={handleExportCsv}
              className="h-10 px-3.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download size={14} className="text-slate-400" />
              <span>Exporter CSV</span>
            </button>

            {/* Actualiser */}
            <button
              onClick={fetchCarts}
              disabled={loading}
              className="h-10 px-3.5 rounded-xl text-xs font-black bg-slate-900 hover:bg-slate-800 text-white shadow-sm flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <RotateCcw size={14} className={loading ? "animate-spin text-amber-400" : ""} />
              <span>Actualiser</span>
            </button>
          </div>
        </div>
      </div>

      {/* 🚀 2. AUTOMATION BANNER (Matches Screenshot 1 Banner) */}
      <div className="bg-gradient-to-r from-purple-50/50 via-indigo-50/30 to-white border border-purple-200/90 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
        {/* Banner Top Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
              <Clock size={16} />
            </div>
            <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-900">
              AUTOMATISATION RÉCUPÉRATION PANIERS (24H &amp; 72H)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Récupération automatique active (Tous les jours à 08:00 &amp; 14:00 UTC)
            </span>
          </div>

          {/* Dynamic Coupon Dropdown Selector (Exact from Screenshot 1) */}
          <div className="flex items-center gap-2 relative flex-wrap sm:flex-nowrap">
            <span className="text-xs font-bold text-purple-950 flex items-center gap-1.5 shrink-0">
              <Ticket size={14} className="text-purple-600" />
              <span>Code promo panier (3 jours) :</span>
            </span>

            {/* Custom Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsCouponDropdownOpen(!isCouponDropdownOpen)}
                disabled={updatingCoupon}
                className="h-9 px-3 rounded-xl bg-white border border-purple-300 hover:border-purple-400 text-xs font-black text-slate-900 shadow-2xs flex items-center gap-2 cursor-pointer transition-all"
              >
                <span className="font-mono font-black text-purple-900">{couponConfig?.code || 'PRIMERA5'}</span>
                <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-purple-600 text-white">
                  -{couponConfig?.value || 5}%
                </span>
                <ChevronDown size={13} className={`text-purple-400 transition-transform ${isCouponDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {isCouponDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsCouponDropdownOpen(false)} />
                  <div className="absolute right-0 top-full mt-1.5 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-1.5 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                      Sélectionner un code promo actif
                    </div>
                    {couponConfig?.availableCoupons && couponConfig.availableCoupons.length > 0 ? (
                      couponConfig.availableCoupons.map((c) => {
                        const isSelected = couponConfig.code === c.code;
                        return (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => handleSelectCoupon(c.code)}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                              isSelected 
                                ? 'bg-purple-50 text-purple-900 font-black' 
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span className="font-mono">{c.code}</span>
                            <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-purple-100 text-purple-800">
                              -{c.value}%
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <div className="px-3 py-2 text-xs text-slate-400">Aucun autre code promo trouvé</div>
                    )}
                  </div>
                </>
              )}
            </div>

            <span className="text-xs text-slate-500 font-medium hidden sm:inline">
              Utilisé automatiquement à 3 jours
            </span>
          </div>
        </div>

        {/* Subtext */}
        <p className="text-xs text-slate-500 font-medium">
          Envoie automatiquement des rappels conviviaux à 24 heures et des offres spéciales avec réduction à 3 jours aux clients n'ayant pas finalisé leur commande.
        </p>

        {/* Two Step Cards Side-by-Side (Matches Screenshot 1) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Step 1 Card: 24h Reminder */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-lg bg-cyan-100 text-cyan-800 font-black text-xs flex items-center justify-center shrink-0">
                  1
                </span>
                <span className="text-xs font-black text-slate-900">
                  Email à 24h+ (Rappel convivial du matin)
                </span>
              </div>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                Sans remise
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              Envoyé le matin uniquement si plus de 24h se sont écoulées depuis la dernière interaction avec le panier. Le client dispose d'une journée complète pour acheter sereinement avant toute notification.
            </p>
          </div>

          {/* Step 2 Card: 72h Coupon Offer */}
          <div className="bg-white border border-purple-200 rounded-2xl p-4 shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-lg bg-purple-100 text-purple-800 font-black text-xs flex items-center justify-center shrink-0">
                  2
                </span>
                <span className="text-xs font-black text-slate-900">
                  Email à 72h+ / 3 Jours (Dernière chance avec réduction)
                </span>
              </div>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                Code : {couponConfig?.code || 'PRIMERA5'} (-{couponConfig?.value || 5}%)
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
              Envoyé 3 jours après l'abandon. Offre la réduction par défaut configurée, et le code promo est appliqué automatiquement au panier en un clic depuis l'email !
            </p>
          </div>
        </div>
      </div>

      {/* 📊 3. KPI CARDS (Matches Screenshot 1) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Card 1: Paniers Abandonnés */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              PANIERS ABANDONNÉS
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <ShoppingCart size={16} />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900">
              {stats?.abandonedCount || counts.abandoned}
            </div>
            <p className="text-xs text-slate-500 mt-1.5 font-medium">
              {stats?.initiatedTodayCount || 0} initié(s) aujourd'hui
            </p>
          </div>
        </div>

        {/* Card 2: Perte Potentielle */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              PERTE POTENTIELLE
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <TrendingDown size={16} />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 truncate">
              {stats?.potentialLostRevenue ? stats.potentialLostRevenue.toLocaleString('fr-FR', { minimumFractionDigits: 2 }) : '0,00'} <span className="text-sm font-bold text-slate-500">EUR</span>
            </div>
            <p className="text-xs text-slate-500 mt-1.5 font-medium">
              Valeur des produits abandonnés
            </p>
          </div>
        </div>

        {/* Card 3: Commandes Récupérées */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              COMMANDES RÉCUPÉRÉES
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900">
              {stats?.recoveredCount || counts.recovered}
            </div>
            <p className="text-xs text-slate-500 mt-1.5 font-medium">
              Valeur : <span className="font-bold text-emerald-700">{stats?.recoveredRevenue ? stats.recoveredRevenue.toLocaleString('fr-FR', { minimumFractionDigits: 2 }) : '0,00'} EUR</span>
            </p>
          </div>
        </div>

        {/* Card 4: Taux de Récupération */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              TAUX DE RÉCUPÉRATION
            </span>
            <div className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
              <Percent size={16} />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900">
              {stats && (stats.abandonedCount + stats.recoveredCount) > 0 
                ? `${((stats.recoveredCount / (stats.abandonedCount + stats.recoveredCount)) * 100).toFixed(1)}%`
                : '0.0%'}
            </div>
            <p className="text-xs text-slate-500 mt-1.5 font-medium">
              {stats?.recentActiveCount || counts.recentActive} panier(s) actif(s) &lt; 30 min
            </p>
          </div>
        </div>
      </div>

      {/* 🔍 4. SEARCH, SORTS & FILTER PILLS (Matches Screenshot 1 & 2) */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-5 shadow-xs space-y-4">
        {/* Search input + Sort Dropdown */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Rechercher par nom, email, téléphone, ville, produit ou ID..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-2.5 pl-10 pr-9 text-xs sm:text-sm focus:outline-none focus:border-amber-600 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <span className="text-xs font-bold text-slate-500">Trier :</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="h-10 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 text-xs font-black text-slate-800 cursor-pointer outline-none"
            >
              <option value="newest">Plus récents</option>
              <option value="oldest">Plus anciens</option>
              <option value="highest_value">Valeur : décroissante</option>
              <option value="lowest_value">Valeur : croissante</option>
            </select>
          </div>
        </div>

        {/* Filter Pills row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          {/* Status Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Tous ({counts.all})
            </button>

            <button
              onClick={() => setStatusFilter('abandoned')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'abandoned'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-amber-50/80 hover:bg-amber-100 text-amber-900 border border-amber-200/60'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Abandonnés ({counts.abandoned})</span>
            </button>

            <button
              onClick={() => setStatusFilter('recent_active')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'recent_active'
                  ? 'bg-cyan-600 text-white shadow-xs'
                  : 'bg-cyan-50/80 hover:bg-cyan-100 text-cyan-900 border border-cyan-200/60'
              }`}
            >
              <Clock size={12} className="text-cyan-600" />
              <span>En cours &lt; 30m ({counts.recentActive})</span>
            </button>

            <button
              onClick={() => setStatusFilter('recovered')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                statusFilter === 'recovered'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-emerald-50/80 hover:bg-emerald-100 text-emerald-900 border border-emerald-200/60'
              }`}
            >
              <CheckCircle2 size={12} className="text-emerald-600" />
              <span>Récupérés ({counts.recovered})</span>
            </button>
          </div>

          {/* Time & Contact Pills (Right Side) */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600">
              {[
                { id: 'all', label: 'Tout' },
                { id: 'today', label: "Aujourd'hui" },
                { id: '7days', label: '7 jours' },
                { id: '30days', label: '30 jours' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTimeFilter(t.id as any)}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    timeFilter === t.id ? 'bg-white text-slate-900 font-black shadow-2xs' : 'hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Uniquement avec contact */}
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer select-none">
              <input 
                type="checkbox"
                checked={onlyWithContact}
                onChange={(e) => setOnlyWithContact(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
              />
              <span>Uniquement avec contact</span>
            </label>
          </div>
        </div>
      </div>

      {/* 📋 LIST COUNTER SUMMARY */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1 font-medium">
        <span>Affichage de {filteredCarts.length} panier(s) sur {carts.length}</span>
        <span className="font-bold text-slate-700">Valeur totale affichée : {totalFilteredValue.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} EUR</span>
      </div>

      {/* 📦 5. CARTS LIST (Matches Screenshot 2) */}
      <div className="space-y-3">
        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
            <RotateCcw className="animate-spin text-amber-600 mx-auto" size={32} />
            <h3 className="text-sm font-bold text-slate-700">Chargement des paniers abandonnés...</h3>
          </div>
        ) : error ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 shadow-sm space-y-3">
            <AlertCircle className="text-red-500 mx-auto" size={36} />
            <h3 className="text-base font-bold text-slate-800">Impossible de charger les paniers</h3>
            <p className="text-xs text-slate-500">{error}</p>
            <button 
              onClick={fetchCarts} 
              className="mt-2 px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer"
            >
              Réessayer
            </button>
          </div>
        ) : filteredCarts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm space-y-2">
            <ShoppingCart className="text-slate-300 mx-auto" size={40} />
            <h3 className="text-base font-bold text-slate-700">Aucun panier abandonné trouvé</h3>
            <p className="text-xs text-slate-400">Essayez d'ajuster votre recherche ou les filtres sélectionnés.</p>
            <button 
              onClick={() => { setSearchQuery(''); setStatusFilter('all'); setTimeFilter('all'); setOnlyWithContact(false); }}
              className="mt-2 text-xs font-bold text-amber-600 hover:underline cursor-pointer"
            >
              Effacer tous les filtres
            </button>
          </div>
        ) : (
          filteredCarts.map((cart) => {
            const isExpanded = expandedIds.has(cart.id);
            const isRecovered = cart.isRecovered;
            const isRecentActive = cart.isRecentActive;
            const waLink = getWhatsAppLink(cart);

            return (
              <div 
                key={cart.id}
                className={`bg-white rounded-3xl border transition-all duration-200 p-4 sm:p-5 shadow-xs ${
                  isRecovered 
                    ? 'border-emerald-200 bg-emerald-50/[0.03]' 
                    : isRecentActive 
                      ? 'border-cyan-200 bg-cyan-50/[0.02]' 
                      : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                {/* 🏷️ TOP ROW: Status Pill, Customer Name, Location, Date, Price, Expand Button (Exact Screenshot 2) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  {/* Left info */}
                  <div className="flex items-center gap-2.5 flex-wrap min-w-0">
                    {/* Status Pill */}
                    {isRecovered ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-300">
                        <Check size={12} strokeWidth={3} className="text-emerald-600" />
                        <span>Récupéré</span>
                      </span>
                    ) : isRecentActive ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-cyan-50 text-cyan-800 border border-cyan-300">
                        <Clock size={12} className="text-cyan-600" />
                        <span>En cours</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-orange-50 text-orange-800 border border-orange-200">
                        <span className="w-2 h-2 rounded-full bg-orange-500" />
                        <span>Abandonné</span>
                      </span>
                    )}

                    {/* Customer Name */}
                    <span className="text-sm sm:text-base font-black text-slate-900 truncate">
                      {cart.customer}
                    </span>

                    {/* Location */}
                    {cart.city && (
                      <span className="text-xs text-slate-500 font-medium flex items-center gap-1 truncate">
                        <MapPin size={11} className="text-slate-400 shrink-0" />
                        <span>{cart.city}{cart.state ? `, ${cart.state}` : ''}</span>
                      </span>
                    )}

                    {/* Date info snippet */}
                    <span className="text-slate-300 hidden md:inline">•</span>
                    <span className="text-[11px] font-bold text-slate-400 shrink-0">
                      {cart.relativeTime} • {cart.formattedDate} • ID : <span className="font-mono text-slate-600 cursor-pointer hover:underline" onClick={() => copyToClipboard(cart.id, `id-${cart.id}`, 'ID Panier')}>{cart.id.slice(0, 8)}...</span>
                    </span>
                  </div>

                  {/* Right Price & Expand Chevron */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-base sm:text-lg font-black text-slate-900 tracking-tight font-mono">
                        {cart.formattedTotal}
                      </div>
                      <div className="text-[11px] text-slate-400 font-medium">
                        {cart.itemsCount} {cart.itemsCount === 1 ? 'article' : 'articles'}
                      </div>
                    </div>

                    <button
                      onClick={() => toggleExpand(cart.id)}
                      className="w-8 h-8 rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 flex items-center justify-center text-slate-500 transition-colors cursor-pointer shrink-0"
                      title={isExpanded ? "Réduire les détails" : "Afficher les détails"}
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {/* 🧩 MIDDLE 3-COLUMN BODY (Matches Screenshot 2) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3.5 items-center">
                  
                  {/* Column 1 (Client & Contact info) - 4 cols */}
                  <div className="lg:col-span-4 space-y-1 text-xs">
                    {/* Email */}
                    {cart.email ? (
                      <div className="flex items-center gap-1.5">
                        <a 
                          href={`mailto:${cart.email}`}
                          className="font-bold text-slate-800 hover:text-amber-700 transition-colors truncate max-w-[220px]"
                          title={cart.email}
                        >
                          {cart.email}
                        </a>
                        <button
                          onClick={() => copyToClipboard(cart.email, `email-${cart.id}`, 'Email')}
                          className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer shrink-0"
                          title="Copier l'email"
                        >
                          {copiedKey === `email-${cart.id}` ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                        </button>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Sans email</span>
                    )}

                    {/* Phone */}
                    {cart.phone ? (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <a 
                          href={`tel:${cart.phone}`}
                          className="font-bold text-slate-800 hover:text-amber-700 transition-colors"
                        >
                          {cart.phone}
                        </a>
                        <button
                          onClick={() => copyToClipboard(cart.phone, `phone-${cart.id}`, 'Téléphone')}
                          className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer shrink-0"
                          title="Copier le téléphone"
                        >
                          {copiedKey === `phone-${cart.id}` ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                        </button>

                        {/* WhatsApp Button (Green badge as in Screenshot 2) */}
                        {waLink && (
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors cursor-pointer"
                            title="Ouvrir WhatsApp avec un message pré-rempli"
                          >
                            <MessageCircle size={10} className="text-emerald-600" />
                            <span>WhatsApp</span>
                          </a>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Sans téléphone</span>
                    )}

                    {/* Full Address */}
                    {cart.address ? (
                      <p className="text-[11px] text-slate-500 line-clamp-1 flex items-center gap-1 mt-0.5" title={cart.address}>
                        <MapPin size={11} className="text-slate-400 shrink-0" />
                        <span className="truncate">{cart.address}</span>
                      </p>
                    ) : null}
                  </div>

                  {/* Column 2 (PRODUITS DANS LE PANIER) - 4 cols */}
                  <div className="lg:col-span-4 min-w-0">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1.5">
                      PRODUITS DANS LE PANIER :
                    </span>

                    <div className="flex items-center gap-2.5">
                      {cart.items[0]?.image ? (
                        <div 
                          onClick={() => setPreviewImage({ url: cart.items[0].image!, title: cart.items[0].name })}
                          className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center p-0.5"
                        >
                          <img src={cart.items[0].image} alt={cart.items[0].name} className="w-full h-full object-contain" />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                          <Package size={16} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-800 truncate" title={cart.items[0]?.name || 'Produit'}>
                          {cart.items[0]?.name || 'Produit'}
                        </p>
                        <p className="text-[11px] text-slate-500 font-medium">
                          x{cart.items[0]?.quantity || 1} • {(cart.items[0]?.price || cart.totalAmount).toFixed(2)} {cart.currency}
                          {cart.items.length > 1 && (
                            <span className="ml-1 text-slate-400 font-semibold">(+{cart.items.length - 1} autre(s))</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Column 3 (Email Status & Actions) - 4 cols (Matches Screenshot 2) */}
                  <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    {/* Sent Badges: 24h & 72h */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* 24h Badge */}
                      <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md ${
                        cart.email24hSent 
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}>
                        {cart.email24hSent ? '24H ENVOYÉ' : '24H NON ENVOYÉ'}
                      </span>

                      {/* 72h Badge */}
                      <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md ${
                        cart.email72hSent 
                          ? 'bg-purple-100 text-purple-800 border border-purple-300' 
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}>
                        {cart.email72hSent ? '72H ENVOYÉ' : '72H NON ENVOYÉ'}
                      </span>
                    </div>

                    {/* Action buttons or Success label */}
                    {isRecovered ? (
                      <div className="flex items-center gap-1.5 text-xs font-black text-emerald-700">
                        <CheckCircle2 size={14} className="text-emerald-600" />
                        <span>Commande finalisée avec succès</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Envoyer 24h button */}
                        <button
                          onClick={() => handleSend24h(cart)}
                          disabled={sending24hId === cart.id || !cart.email}
                          className="h-8 px-3 rounded-lg text-xs font-bold text-cyan-800 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                          title="Envoyer le rappel de 24h (sans remise)"
                        >
                          <Send size={11} className={sending24hId === cart.id ? "animate-spin" : "text-cyan-600"} />
                          <span>{sending24hId === cart.id ? "Envoi..." : "Envoyer 24h"}</span>
                        </button>

                        {/* Envoyer réduction button */}
                        <button
                          onClick={() => handleSend72h(cart)}
                          disabled={sending72hId === cart.id || !cart.email}
                          className="h-8 px-3 rounded-lg text-xs font-bold text-purple-800 bg-purple-50 hover:bg-purple-100 border border-purple-200 shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                          title="Envoyer l'offre avec réduction de 3 jours"
                        >
                          <Gift size={11} className={sending72hId === cart.id ? "animate-spin" : "text-purple-600"} />
                          <span>{sending72hId === cart.id ? "Envoi..." : "Envoyer réduction"}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* 📦 EXPANDED PRODUCTS LIST (When circular chevron is toggled) */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden pt-3 mt-3 border-t border-slate-100"
                    >
                      <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 sm:p-4 space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                          <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                            Tous les articles du panier ({cart.items.length})
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-700">
                            Sous-total : {cart.formattedTotal}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {cart.items.map((item, idx) => (
                            <div 
                              key={idx}
                              className="bg-white border border-slate-200 rounded-xl p-2.5 flex items-center gap-3 shadow-2xs"
                            >
                              <div 
                                onClick={() => item.image && setPreviewImage({ url: item.image, title: item.name })}
                                className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-100 cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center p-0.5"
                              >
                                {item.image ? (
                                  <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                                ) : (
                                  <Package size={18} className="text-slate-400" />
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-slate-900 truncate" title={item.name}>
                                  {item.name}
                                </p>
                                {item.selectedVariant && (
                                  <p className="text-[10px] text-slate-500 font-medium truncate">
                                    {item.selectedVariant}
                                  </p>
                                )}
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                  {item.quantity} x {item.price.toFixed(2)} {cart.currency} = <span className="font-bold text-slate-900">{(item.quantity * item.price).toFixed(2)} {cart.currency}</span>
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            );
          })
        )}
      </div>

      {/* 🖼️ IMAGE ZOOM MODAL */}
      <AnimatePresence>
        {previewImage && (
          <div 
            className="fixed inset-0 bg-black/80 z-[100000] flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={() => setPreviewImage(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-4 max-w-lg w-full relative shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setPreviewImage(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 p-2 rounded-full transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
              <h3 className="text-sm font-bold text-slate-800 pr-10 mb-3 truncate">{previewImage.title}</h3>
              <div className="w-full h-80 flex items-center justify-center bg-slate-50 rounded-2xl p-4 overflow-hidden border border-slate-100">
                <img src={previewImage.url} alt={previewImage.title} className="max-w-full max-h-full object-contain" />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
