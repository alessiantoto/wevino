"use client";

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { 
  ShoppingBag, 
  Search, 
  Filter, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  Package, 
  FileText, 
  Truck, 
  Calendar, 
  ChevronDown, 
  ChevronUp, 
  RotateCcw, 
  Printer, 
  Trash2, 
  Copy, 
  Check, 
  ExternalLink, 
  Phone, 
  Mail, 
  MapPin, 
  CreditCard, 
  Banknote, 
  Sparkles, 
  Gift, 
  Tag, 
  Maximize2, 
  Minimize2, 
  X,
  Pencil,
  Lock,
  Zap,
  AlertTriangle,
  FileDown,
  LayoutTemplate
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { getAdminOrders } from '@/app/actions/admin-orders';
import { deleteOrderAction, updateOrderShippingAction, updateOrderStatusAction, updateOrderCarrierAction } from '@/app/actions/orders';
import { generateManualAwbAction, deleteAwbAction, syncAllTrackingAction } from '@/app/actions/awb';
import { emitOblioInvoiceAction } from '@/app/actions/invoices';
import { COUNTRY_SERVICES } from '@/lib/shipping-config';

// 🌟 Modern Custom Checkbox Component
function ModernCheckbox({ 
  checked, 
  onChange, 
  title 
}: { 
  checked: boolean; 
  onChange: () => void; 
  title?: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      title={title}
      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-150 shrink-0 cursor-pointer ${
        checked 
          ? 'bg-[#5E1724] border-[#5E1724] text-slate-950 shadow-xs ring-2 ring-[#5E1724]/30' 
          : 'bg-white border-slate-300 hover:border-slate-400 hover:bg-slate-50'
      }`}
    >
      {checked && (
        <Check size={13} strokeWidth={3.5} className="text-slate-950 animate-in zoom-in-75 duration-100" />
      )}
    </button>
  );
}
const getCarrierName = (country: string, type: string, carrierId: string) => {
  const c = country || 'BE';
  const countryServices = COUNTRY_SERVICES[c] || COUNTRY_SERVICES['DEFAULT'];
  
  const fallback = type === 'pudo' ? 'Point relais / Locker' : 'Coursier standard';
  
  if (!countryServices) return fallback;
  const services = countryServices[type as 'hd' | 'pudo'] || [];
  const service = services.find(s => s.id === String(carrierId));
  
  return service ? service.name : fallback;
};

function formatTrackingBadge(trackInfo: any): { label: string; tooltip: string; trackingUrl?: string } {
  if (!trackInfo) return { label: 'Généré', tooltip: 'Bordereau AWB généré - pas encore synchronisé' };
  if (trackInfo.error) {
    return { 
      label: 'Indisponible', 
      tooltip: trackInfo.statusText || "Le statut n'a pas pu être confirmé par le transporteur" 
    };
  }
  
  const rawText = String(trackInfo.statusText || trackInfo.status || '').trim();
  const code = trackInfo.statusCode;
  const codeText = String(trackInfo.codeText || '').toLowerCase();
  const lowerText = rawText.toLowerCase();

  // Clean HTML from tooltip
  const cleanTooltip = rawText
    .replace(/&lt;[\s\S]*?&gt;/gi, ' ')
    .replace(/<[\s\S]*?>/gi, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&raquo;/g, '»')
    .replace(/\s+/g, ' ')
    .trim();

  // Delivered
  if (trackInfo.delivered || code === 7 || lowerText.includes('livrat') || lowerText.includes('delivered')) {
    return { label: 'Livré', tooltip: cleanTooltip || 'Colis livré au destinataire', trackingUrl: trackInfo.trackingUrl };
  }

  // Cancelled / Returned
  if (trackInfo.failed || [6, 9, 11, 21, 22].includes(code) || lowerText.includes('anulat') || lowerText.includes('returnat') || lowerText.includes('cancel')) {
    return { label: 'Annulé / Retourné', tooltip: cleanTooltip || 'Le colis a été annulé ou retourné', trackingUrl: trackInfo.trackingUrl };
  }

  // Picked up by courier / Handed to carrier
  if (code === 1 || codeText.includes('received') || lowerText.includes('pregatit') || lowerText.includes('predat')) {
    return { label: 'Remis au transporteur', tooltip: cleanTooltip || 'Colis préparé et remis au transporteur', trackingUrl: trackInfo.trackingUrl };
  }

  // Ready for dispatch
  if (code === 2 || lowerText.includes('expediere')) {
    return { label: 'Prêt pour expédition', tooltip: cleanTooltip || "Colis prêt pour l'expédition", trackingUrl: trackInfo.trackingUrl };
  }

  // In Transit
  if (code === 3 || codeText.includes('transit') || lowerText.includes('tranzit')) {
    return { label: 'En transit', tooltip: cleanTooltip || 'Colis en transit vers la destination', trackingUrl: trackInfo.trackingUrl };
  }

  // Locker / Pick-up Point
  if (code === 4 || lowerText.includes('locker') || lowerText.includes('easybox') || lowerText.includes('cutie')) {
    return { label: 'En point relais / locker', tooltip: cleanTooltip || 'Colis déposé en point relais / locker', trackingUrl: trackInfo.trackingUrl };
  }

  // Hub / Depot
  if (code === 5 || lowerText.includes('depozit') || lowerText.includes('hub')) {
    return { label: 'Au dépôt', tooltip: cleanTooltip || 'Le colis est au dépôt logistique', trackingUrl: trackInfo.trackingUrl };
  }

  // If short clean text
  const firstSentence = cleanTooltip.split('.')[0].trim();
  if (firstSentence && firstSentence.length <= 25) {
    return { label: firstSentence.charAt(0).toUpperCase() + firstSentence.slice(1), tooltip: cleanTooltip, trackingUrl: trackInfo.trackingUrl };
  }

  return { label: 'En cours de livraison', tooltip: cleanTooltip || 'Livraison en cours', trackingUrl: trackInfo.trackingUrl };
}

function CourierDropdown({ 
  value, 
  onChange, 
  disabled, 
  country, 
  type 
}: { 
  value: string; 
  onChange: (val: string) => void;
  disabled?: boolean;
  country: string;
  type: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const isPudo = type === 'pudo';
  const options = isPudo ? [
    { value: 'bpost_pudo', label: 'bpost Point Relais' },
    { value: 'dpd_pudo', label: 'DPD Pickup' }
  ] : [
    { value: 'bpost_hd', label: 'bpost Domicile' },
    { value: 'dpd_hd', label: 'DPD Express' }
  ];
  
  // Normalize old or alias values
  let currentVal = value || (isPudo ? 'bpost_pudo' : 'bpost_hd');
  if (currentVal === 'sameday' || currentVal === '7' || currentVal === 'express') currentVal = isPudo ? 'bpost_pudo' : 'bpost_hd';
  if (currentVal === 'fan' || currentVal === 'fancourier') currentVal = isPudo ? 'dpd_pudo' : 'dpd_hd';
  if (currentVal === 'cargus') currentVal = 'dpd_hd';
  if (currentVal === 'easybox' || currentVal === '15') currentVal = 'bpost_pudo';
  if (currentVal === 'fanbox') currentVal = 'dpd_pudo';

  let label = getCarrierName(country, type, currentVal);
  const selectedOpt = options.find(o => o.value === currentVal);
  if (selectedOpt) label = selectedOpt.label;

  if (disabled) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-[11px] font-black text-slate-500 cursor-not-allowed">
        <span className="text-slate-400 font-bold">Transporteur :</span> {label}
      </div>
    );
  }

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-black text-slate-700 transition-all shadow-xs"
      >
        <span className="text-slate-400 font-bold">Transporteur :</span> {label}
        <ChevronDown size={12} className={`transition-transform ml-1 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-1 w-36 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden right-0 sm:right-auto sm:left-0"
          >
            {options.map(opt => (
              <button
                key={opt.value}
                onClick={() => { onChange(opt.value); setIsOpen(false); }}
                className={`w-full text-left px-3 py-2 text-[11px] font-bold hover:bg-slate-50 transition-colors ${currentVal === opt.value ? 'text-[#7A1E30] bg-slate-50/50' : 'text-slate-700'}`}
              >
                {opt.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function OrdersPage() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState('all');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all'); // all, pending_awb, generated_awb, returned, delivered
  const [paymentFilter, setPaymentFilter] = useState('all'); // all, card, cod
  const [error, setError] = useState<string | null>(null);
  
  // Tracking & Action loading states
  const [trackingStatus, setTrackingStatus] = useState<Record<string, any>>({});
  const [fetchingTracking, setFetchingTracking] = useState<Record<string, boolean>>({});
  const [isSyncingAllTracking, setIsSyncingAllTracking] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [generatingAwb, setGeneratingAwb] = useState(false);
  const [deletingAwb, setDeletingAwb] = useState<Record<string, boolean>>({});
  const [printingAwb, setPrintingAwb] = useState<Record<string, boolean>>({});
  const [awbPrintModal, setAwbPrintModal] = useState<{ orderId: string; orderDisplayId: string } | null>(null);
  const [emittingOblioOrders, setEmittingOblioOrders] = useState<Record<string, boolean>>({});
  
  // Accordion state (set of expanded order IDs)
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());
  
  // Clipboard feedback state
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Edit Shipping Modal State
  const [editingOrder, setEditingOrder] = useState<any | null>(null);
  const [savingShipping, setSavingShipping] = useState(false);
  const [editForm, setEditForm] = useState({
    customerFirstName: '',
    customerLastName: '',
    customerPhone: '',
    customerEmail: '',
    addrLine1: '',
    addrLine2: '',
    addrCity: '',
    addrZip: '',
    addrCountry: 'BE',
  });

  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  const [popup, setPopup] = useState<{
    isOpen: boolean;
    type: 'confirm' | 'alert';
    variant?: 'danger' | 'primary';
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm?: () => void;
  }>({ isOpen: false, type: 'alert', title: '', message: '' });

  const showAlert = (title: string, message: string) => {
    setPopup({ isOpen: true, type: 'alert', title, message });
  };

  const copyToClipboard = (text: string, key: string, label: string = 'Copié') => {
    if (!text || text === 'N/A') return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success(`${label} copié dans le presse-papiers !`, { duration: 2000 });
    setTimeout(() => {
      setCopiedKey(prev => (prev === key ? null : prev));
    }, 2000);
  };

  const toggleExpandOrder = (orderId: string) => {
    setExpandedOrders(prev => {
      const next = new Set(prev);
      if (next.has(orderId)) {
        next.delete(orderId);
      } else {
        next.add(orderId);
      }
      return next;
    });
  };

  const toggleExpandAll = () => {
    if (expandedOrders.size === filteredOrders.length && filteredOrders.length > 0) {
      setExpandedOrders(new Set());
    } else {
      setExpandedOrders(new Set(filteredOrders.map(o => o.id)));
    }
  };

  const openEditShipping = (order: any) => {
    const nameParts = (order.customer || '').trim().split(' ');
    const defaultFirst = order.customerFirstName || nameParts.slice(0, -1).join(' ') || nameParts[0] || '';
    const defaultLast = order.customerLastName || (nameParts.length > 1 ? nameParts[nameParts.length - 1] : '');

    setEditingOrder(order);
    setEditForm({
      customerFirstName: defaultFirst,
      customerLastName: defaultLast,
      customerPhone: order.phone && order.phone !== 'N/A' ? order.phone : '',
      customerEmail: order.customerEmail && order.customerEmail !== 'N/A' ? order.customerEmail : '',
      addrLine1: order.addrLine1 || order.address || '',
      addrLine2: order.addrLine2 || '',
      addrCity: order.addrCity || '',
      addrZip: order.addrZip || '',
      addrCountry: order.addrCountry || 'BE',
    });
  };

  const handleSaveShipping = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    setSavingShipping(true);
    const toastId = toast.loading('Mise à jour des informations de livraison...');
    try {
      const res = await updateOrderShippingAction(editingOrder.supabaseId || editingOrder.id, editForm);
      if (res.success) {
        toast.success('Informations de livraison mises à jour !', { id: toastId });
        setEditingOrder(null);
        await fetchOrders();
      } else {
        toast.error(`Erreur : ${res.error}`, { id: toastId });
      }
    } catch (err: any) {
      toast.error("Une erreur est survenue lors de l'enregistrement.", { id: toastId });
    } finally {
      setSavingShipping(false);
    }
  };

  const handleSyncAllTracking = async () => {
    if (isSyncingAllTracking) return;
    setIsSyncingAllTracking(true);
    const toastId = toast.loading('Vérification et synchronisation des statuts AWB avec les transporteurs...');
    try {
      const res = await syncAllTrackingAction();
      if (res.success && res.result) {
        const { updatedCount, deliveredCount, totalChecked } = res.result;
        toast.success(
          `Synchronisation terminée : ${totalChecked} vérifié(s), ${updatedCount} mis à jour (${deliveredCount} livré(s)).`,
          { id: toastId, duration: 4500 }
        );
        await fetchOrders();
      } else {
        toast.error(`Erreur : ${res.error || 'Échec de la synchronisation'}`, { id: toastId });
      }
    } catch (err: any) {
      toast.error('Une erreur est survenue lors de la synchronisation des expéditions.', { id: toastId });
    } finally {
      setIsSyncingAllTracking(false);
    }
  };

  const confirmDeleteOrder = (orderId: string, displayId?: string) => {
    setPopup({
      isOpen: true,
      type: 'confirm',
      variant: 'danger',
      title: `Supprimer définitivement ${displayId || ''}`.trim() || 'Supprimer définitivement la commande',
      message: `Êtes-vous sûr de vouloir supprimer définitivement la commande ${displayId || orderId} de la base de données ?\n\nCette action est irréversible et supprime toutes les données de la commande.`,
      confirmText: 'Oui, supprimer définitivement',
      cancelText: 'Annuler',
      onConfirm: () => executeDeleteOrder(orderId)
    });
  };

  const executeDeleteOrder = async (orderId: string) => {
    setPopup(p => ({ ...p, isOpen: false }));
    try {
      const res = await deleteOrderAction(orderId);
      if (res.success) {
        toast.success('Commande supprimée.');
        fetchOrders();
      } else {
        toast.error(`Erreur : ${res.error}`);
      }
    } catch (err) {
      toast.error('Une erreur est survenue lors de la suppression.');
    }
  };

  const confirmCancelOrder = (orderId: string, displayId?: string) => {
    setPopup({
      isOpen: true,
      type: 'confirm',
      variant: 'danger',
      title: 'Annuler la commande',
      message: `Êtes-vous sûr de vouloir annuler la commande ${displayId || orderId} ?\n\nLa commande passera au statut « Annulée ».`,
      confirmText: 'Oui, annuler la commande',
      cancelText: 'Garder active',
      onConfirm: () => executeUpdateOrderStatus(orderId, 'cancelled', 'La commande a été annulée.')
    });
  };

  const confirmReactivateOrder = (orderId: string, displayId?: string) => {
    setPopup({
      isOpen: true,
      type: 'confirm',
      variant: 'primary',
      title: 'Réactiver la commande',
      message: `Voulez-vous réactiver la commande ${displayId || orderId} ?\n\nLa commande reviendra en traitement normal.`,
      confirmText: 'Oui, réactiver',
      cancelText: 'Annuler',
      onConfirm: () => executeUpdateOrderStatus(orderId, 'processing', 'La commande a été réactivée.')
    });
  };

  const executeUpdateOrderStatus = async (orderId: string, newStatus: string, successMsg: string) => {
    setPopup(p => ({ ...p, isOpen: false }));
    const toastId = toast.loading('Mise à jour du statut de la commande...');
    try {
      const res = await updateOrderStatusAction(orderId, newStatus);
      if (res.success) {
        toast.success(successMsg, { id: toastId });
        setOrders(prev => prev.map(o => {
          if (o.id === orderId || o.supabaseId === orderId) {
            return { ...o, status: newStatus };
          }
          return o;
        }));
      } else {
        toast.error(`Erreur : ${res.error}`, { id: toastId });
      }
    } catch (err: any) {
      toast.error('Une erreur est survenue lors de la mise à jour de la commande.', { id: toastId });
    }
  };

  const handleEmitOblioFromOrders = async (orderId: string) => {
    setEmittingOblioOrders(prev => ({ ...prev, [orderId]: true }));
    const toastId = toast.loading('Émission de la facture...');

    try {
      const res = await emitOblioInvoiceAction(orderId);
      if (res.success) {
        toast.success(`Facture ${res.seriesName} ${res.number} émise avec succès !`, { id: toastId });
        setOrders(prev => prev.map(o => {
          if (o.id === orderId || o.supabaseId === orderId) {
            return {
              ...o,
              oblioInvoice: {
                seriesName: res.seriesName,
                number: res.number,
                link: res.link,
                einvoiceStatus: res.einvoiceStatus,
                emittedAt: new Date().toISOString(),
              },
            };
          }
          return o;
        }));
      } else {
        toast.error(res.error || "Échec de l'émission de la facture.", { id: toastId });
      }
    } catch (err: any) {
      toast.error(err.message || 'Erreur de connexion au service de facturation.', { id: toastId });
    } finally {
      setEmittingOblioOrders(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const confirmGenerateAwb = (orderIds: string[]) => {
    if (orderIds.length === 0) return;
    const resolvedIds = orderIds.map(id => {
      const order = orders.find(o => o.id === id || o.supabaseId === id);
      return order?.supabaseId || id;
    });
    setPopup({
      isOpen: true,
      type: 'confirm',
      title: "Générer les bordereaux d'expédition",
      message: `Générer le(s) bordereau(x) AWB pour ${resolvedIds.length} commande(s) ?`,
      onConfirm: () => executeGenerateAwb(resolvedIds)
    });
  };

  const executeGenerateAwb = async (orderIds: string[]) => {
    setPopup(p => ({ ...p, isOpen: false }));
    setGeneratingAwb(true);
    const toastId = toast.loading(`Génération de ${orderIds.length} bordereau(x) AWB...`);
    try {
      const res = await generateManualAwbAction(orderIds);
      if (res.success) {
        toast.success(`Bordereaux générés avec succès (${res.generatedCount}) !`, { id: toastId });
        setSelectedOrders([]);
        await fetchOrders();
      } else {
        toast.error(`Erreur : ${res.error || 'Échec de la génération'}`, { id: toastId });
      }
      if (res.errors && res.errors.length > 0) {
        const errorDetails = res.errors.map((e: any) => `• ${e.id}: ${e.message}`).join('\n');
        showAlert('Attention', `Certains bordereaux n'ont pas pu être générés :\n\n${errorDetails}`);
      }
    } catch (err) {
      toast.error("Erreur lors de l'appel au générateur de bordereaux.", { id: toastId });
    } finally {
      setGeneratingAwb(false);
    }
  };

  const handleCourierChange = async (orderId: string, newCarrierId: string) => {
    setOrders(prev => prev.map(o => (o.id === orderId || o.supabaseId === orderId) ? { ...o, carrierId: newCarrierId } : o));
    const res = await updateOrderCarrierAction(orderId, newCarrierId);
    if (!res.success) {
      toast.error("Erreur lors du changement de transporteur : " + res.error);
      fetchOrders(); 
    } else {
      toast.success("Transporteur mis à jour avec succès !");
    }
  };

  const confirmDeleteAwb = (orderId: string) => {
    setPopup({
      isOpen: true,
      type: 'confirm',
      title: 'Réinitialiser le bordereau AWB',
      message: "Êtes-vous sûr de vouloir réinitialiser ce bordereau AWB ? Cela vous permettra d'en générer un nouveau.",
      onConfirm: () => executeDeleteAwb(orderId)
    });
  };

  const executeDeleteAwb = async (orderId: string) => {
    setPopup(p => ({ ...p, isOpen: false }));
    setDeletingAwb(prev => ({ ...prev, [orderId]: true }));
    const toastId = toast.loading("Réinitialisation de l'AWB...");
    try {
      const res = await deleteAwbAction(orderId);
      if (res.success) {
        toast.success('AWB réinitialisé avec succès !', { id: toastId });
        await fetchOrders();
      } else {
        toast.error(`Erreur : ${res.error}`, { id: toastId });
      }
    } catch (err: any) {
      toast.error("Erreur inattendue lors de la réinitialisation de l'AWB.", { id: toastId });
    } finally {
      setDeletingAwb(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const toggleOrderSelection = (orderId: string) => {
    setSelectedOrders(prev => 
      prev.includes(orderId) ? prev.filter(id => id !== orderId) : [...prev, orderId]
    );
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAdminOrders();
      setOrders(data);
      
      const savedTracking: Record<string, any> = {};
      data.forEach((o: any) => {
        if (
          o.trackingMetadata && 
          typeof o.trackingMetadata === 'object' && 
          Object.keys(o.trackingMetadata).length > 0 && 
          (o.trackingMetadata.statusText || o.trackingMetadata.status)
        ) {
          savedTracking[o.id] = o.trackingMetadata;
          if (o.supabaseId) {
            savedTracking[o.supabaseId] = o.trackingMetadata;
          }
        }
      });
      setTrackingStatus(prev => ({ ...prev, ...savedTracking }));

      // Auto-sync active orders with tracking numbers that don't have tracking metadata yet
      const unsyncedCount = data.filter((o: any) => 
        o.trackingNumber && 
        o.status !== 'delivered' && 
        o.status !== 'returned' && 
        o.status !== 'refunded' && 
        (!o.trackingMetadata || (!o.trackingMetadata.statusText && !o.trackingMetadata.status))
      ).length;

      if (unsyncedCount > 0) {
        syncAllTrackingAction().then((res) => {
          if (res.success && res.result && res.result.updatedCount > 0) {
            getAdminOrders().then((freshData) => {
              setOrders(freshData);
              const freshTracking: Record<string, any> = {};
              freshData.forEach((o: any) => {
                if (o.trackingMetadata && (o.trackingMetadata.statusText || o.trackingMetadata.status)) {
                  freshTracking[o.id] = o.trackingMetadata;
                  if (o.supabaseId) freshTracking[o.supabaseId] = o.trackingMetadata;
                }
              });
              setTrackingStatus(prev => ({ ...prev, ...freshTracking }));
            });
          }
        }).catch(err => console.warn('[AUTO SYNC] Background tracking error:', err));
      }
    } catch (err: any) {
      setError(err.message || 'Impossible de charger les commandes');
    } finally {
      setLoading(false);
    }
  };

  const fetchTracking = async (orderId: string) => {
    if (fetchingTracking[orderId]) return;
    
    setFetchingTracking(prev => ({ ...prev, [orderId]: true }));
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/tracking`);
      const data = await res.json();
      if (data && (data.statusText || data.status || data.error)) {
        setTrackingStatus(prev => {
          const updated = { ...prev, [orderId]: data };
          const order = orders.find(o => o.id === orderId || o.supabaseId === orderId);
          if (order) {
            updated[order.id] = data;
            if (order.supabaseId) updated[order.supabaseId] = data;
          }
          return updated;
        });
        toast.success(`Statut AWB : ${data.statusText || data.status || 'Mis à jour'}`);
      }
    } catch (err) {
      toast.error('Erreur lors de la vérification du statut de suivi.');
    } finally {
      setFetchingTracking(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const handlePrintAwb = (orderId: string, orderDisplayId: string) => {
    setAwbPrintModal({ orderId, orderDisplayId });
  };

  // Filter calculations
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        (o.id && o.id.toLowerCase().includes(q)) || 
        (o.customer && o.customer.toLowerCase().includes(q)) ||
        (o.customerEmail && o.customerEmail.toLowerCase().includes(q)) ||
        (o.phone && o.phone.toLowerCase().includes(q)) ||
        (o.customerPhone && o.customerPhone.toLowerCase().includes(q)) ||
        (o.trackingNumber && o.trackingNumber.toLowerCase().includes(q)) ||
        (o.couponCode && String(o.couponCode).toLowerCase().includes(q)) ||
        (o.couponId && String(o.couponId).toLowerCase().includes(q));
      
      let matchesMonth = true;
      if (monthFilter !== 'all' && o.date) {
        matchesMonth = o.date.includes(monthFilter) || o.date.includes(monthFilter.toLowerCase());
      }

      let matchesStatus = true;
      if (statusFilter === 'preorders') {
        matchesStatus = Boolean(o.isPreorder);
      } else if (statusFilter === 'pending_awb') {
        matchesStatus = !o.trackingNumber && o.status !== 'returned' && o.status !== 'refunded' && o.status !== 'cancelled';
      } else if (statusFilter === 'generated_awb') {
        matchesStatus = !!o.trackingNumber && o.status !== 'returned' && o.status !== 'refunded' && o.status !== 'cancelled';
      } else if (statusFilter === 'delivered') {
        const trackInfo = trackingStatus[o.id] || (o.supabaseId ? trackingStatus[o.supabaseId] : null);
        matchesStatus = (o.status === 'delivered' || trackInfo?.delivered || trackInfo?.statusText?.toLowerCase().includes('livrat')) && o.status !== 'cancelled';
      } else if (statusFilter === 'returned') {
        matchesStatus = o.status === 'returned' || o.status === 'refunded';
      } else if (statusFilter === 'cancelled') {
        matchesStatus = o.status === 'cancelled';
      }

      let matchesPayment = true;
      const isRamburs = o.paymentMethod === 'cod';
      if (paymentFilter === 'cod') matchesPayment = isRamburs;
      if (paymentFilter === 'card') matchesPayment = !isRamburs;

      return matchesSearch && matchesMonth && matchesStatus && matchesPayment;
    });
  }, [orders, searchQuery, monthFilter, statusFilter, paymentFilter, trackingStatus]);

  // Status counts for quick filter pills
  const counts = useMemo(() => {
    const total = orders.length;
    const preorders = orders.filter(o => Boolean(o.isPreorder)).length;
    const pendingAwb = orders.filter(o => !o.trackingNumber && o.status !== 'returned' && o.status !== 'refunded' && o.status !== 'cancelled').length;
    const generatedAwb = orders.filter(o => !!o.trackingNumber && o.status !== 'returned' && o.status !== 'refunded' && o.status !== 'cancelled').length;
    const delivered = orders.filter(o => o.status === 'delivered' && o.status !== 'cancelled').length;
    const returned = orders.filter(o => o.status === 'returned' || o.status === 'refunded').length;
    const cancelled = orders.filter(o => o.status === 'cancelled').length;
    return { total, preorders, pendingAwb, generatedAwb, delivered, returned, cancelled };
  }, [orders]);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-5 pb-24 text-slate-900 animate-in fade-in duration-500 overflow-x-hidden">
      
      {/* 🌟 HEADER & SUMMARY */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Commandes</h1>
            <span className="text-xs font-black px-2.5 py-1 bg-slate-200/80 text-slate-700 rounded-full">
              {orders.length}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Gérez les commandes et les expéditions.</p>
        </div>

        {/* Global actions (Refresh & Expand All) */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={fetchOrders}
            disabled={loading}
            className="h-9 sm:h-10 px-3 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-slate-700 font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
            title="Recharger les commandes"
          >
            <RotateCcw size={14} className={loading ? 'animate-spin text-[#5E1724]' : ''} />
            <span className="hidden sm:inline">Actualiser</span>
          </button>

          <button
            onClick={handleSyncAllTracking}
            disabled={isSyncingAllTracking || loading}
            className="h-9 sm:h-10 px-3 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-slate-700 font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
            title="Synchroniser automatiquement le statut de suivi de tous les colis non livrés via bpost et DPD"
          >
            <Truck size={14} className={isSyncingAllTracking ? 'animate-bounce text-[#5E1724]' : 'text-slate-500'} />
            <span className="hidden sm:inline">{isSyncingAllTracking ? 'Synchronisation...' : 'Synchroniser AWB'}</span>
          </button>

          <button
            onClick={toggleExpandAll}
            className="h-9 sm:h-10 px-3 bg-white border border-slate-200 hover:border-slate-300 rounded-xl text-slate-700 font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
            title={expandedOrders.size === filteredOrders.length ? "Tout réduire" : "Tout développer"}
          >
            {expandedOrders.size === filteredOrders.length && filteredOrders.length > 0 ? (
              <>
                <Minimize2 size={14} />
                <span>Tout réduire</span>
              </>
            ) : (
              <>
                <Maximize2 size={14} />
                <span>Tout développer</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 🔀 DUAL NAVIGATION TABS: PLACED ORDERS <-> ABANDONED CARTS */}
      <div className="flex items-center gap-2 bg-slate-200/60 p-1.5 rounded-2xl w-full sm:w-fit overflow-x-auto">
        <div className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-black bg-white text-slate-900 shadow-xs border border-slate-200/50 whitespace-nowrap">
          <ShoppingBag size={14} />
          <span>Commandes passées</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-700">
            {orders.length}
          </span>
        </div>
        <Link 
          href="/admin/abandoned-carts" 
          className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-white/60 transition-all cursor-pointer whitespace-nowrap"
        >
          <Clock size={14} className="text-amber-600" />
          <span>Paniers abandonnés</span>
        </Link>
      </div>

      {/* 🚀 QUICK STATUS FILTERS (Balanced Grid on Mobile, 7 Cols on Desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 w-full">
        <button
          onClick={() => setStatusFilter('all')}
          className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-between cursor-pointer ${
            statusFilter === 'all' 
              ? 'bg-slate-900 text-white shadow-sm ring-1 ring-slate-900' 
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs'
          }`}
        >
          <span>Toutes</span>
          <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${statusFilter === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {counts.total}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter('preorders')}
          className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-between cursor-pointer ${
            statusFilter === 'preorders' 
              ? 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-500/40' 
              : 'bg-amber-50/70 border border-amber-200 text-amber-900 hover:bg-amber-100 shadow-xs'
          }`}
        >
          <span className="truncate mr-1 flex items-center gap-1">
            <Clock size={12} className="shrink-0" />
            <span>Précommandes</span>
          </span>
          <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${statusFilter === 'preorders' ? 'bg-white/20 text-white' : 'bg-amber-200 text-amber-900'}`}>
            {counts.preorders}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter('pending_awb')}
          className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-between cursor-pointer ${
            statusFilter === 'pending_awb'
              ? 'bg-amber-500 text-white shadow-sm ring-2 ring-amber-400/40' 
              : 'bg-amber-50/80 border border-amber-200 text-amber-900 hover:bg-amber-100 shadow-xs'
          }`}
        >
          <span className="truncate mr-1">Sans AWB</span>
          <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${statusFilter === 'pending_awb' ? 'bg-white/20 text-white' : 'bg-amber-200 text-amber-900'}`}>
            {counts.pendingAwb}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter('generated_awb')}
          className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-between cursor-pointer ${
            statusFilter === 'generated_awb' 
              ? 'bg-[#5E1724] text-slate-950 shadow-sm ring-1 ring-[#00b0ce]' 
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs'
          }`}
        >
          <span className="truncate mr-1">Avec AWB</span>
          <span className={`px-1.5 py-0.5 rounded-md text-[10px] shrink-0 ${statusFilter === 'generated_awb' ? 'bg-black/20 text-black' : 'bg-slate-100 text-slate-600'}`}>
            {counts.generatedAwb}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter('delivered')}
          className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-between cursor-pointer ${
            statusFilter === 'delivered' 
              ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-700' 
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs'
          }`}
        >
          <span className="truncate mr-1">Livrées</span>
          <span className={`px-1.5 py-0.5 rounded-md text-[10px] shrink-0 ${statusFilter === 'delivered' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {counts.delivered}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter('returned')}
          className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-between cursor-pointer ${
            statusFilter === 'returned' 
              ? 'bg-red-600 text-white shadow-sm ring-1 ring-red-700' 
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs'
          }`}
        >
          <span className="truncate mr-1">Retournées</span>
          <span className={`px-1.5 py-0.5 rounded-md text-[10px] shrink-0 ${statusFilter === 'returned' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {counts.returned}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter('cancelled')}
          className={`px-3 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-between cursor-pointer ${
            statusFilter === 'cancelled' 
              ? 'bg-slate-700 text-white shadow-sm ring-1 ring-slate-800' 
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-xs'
          }`}
        >
          <span className="truncate mr-1">Annulées</span>
          <span className={`px-1.5 py-0.5 rounded-md text-[10px] shrink-0 ${statusFilter === 'cancelled' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
            {counts.cancelled}
          </span>
        </button>
      </div>

      {/* 🔍 SEARCH & FILTERS BAR (NO OVERFLOW) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-xs space-y-2.5 sm:space-y-0 sm:flex sm:items-center sm:gap-3">
        {/* Search input (full width on mobile) */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Rechercher par WEVINO, nom, téléphone, email, AWB..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-9 text-xs sm:text-sm focus:outline-none focus:border-[#5E1724] focus:bg-white transition-all text-slate-800 placeholder:text-slate-400"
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

        {/* Filter dropdowns: 50% / 50% on mobile, no mystery package buttons */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
          {/* Month selector */}
          <div className="relative w-full sm:w-44">
            <div 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="h-10 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 flex items-center justify-between gap-1.5 cursor-pointer transition-all text-xs font-bold text-slate-700"
            >
              <div className="flex items-center gap-1.5 truncate">
                <Calendar size={13} className="text-slate-400 shrink-0" />
                <span className="truncate">
                  {monthFilter === 'all' ? 'Tous les mois' : monthFilter === 'Aug' ? 'Août' : monthFilter === 'Jul' ? 'Juillet' : 'Juin'}
                </span>
              </div>
              <ChevronDown size={13} className={`text-slate-400 shrink-0 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </div>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  className="absolute top-full left-0 sm:left-auto sm:right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-50 overflow-hidden"
                >
                  {[
                    { value: 'all', label: 'Tous les mois' },
                    { value: 'Aug', label: 'Août 2026' },
                    { value: 'Jul', label: 'Juillet 2026' },
                    { value: 'Jun', label: 'Juin 2026' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setMonthFilter(option.value);
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full px-3.5 py-2 text-left text-xs font-bold transition-colors flex items-center justify-between cursor-pointer ${
                        monthFilter === option.value ? 'bg-[#5E1724]/10 text-[#5E1724]' : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{option.label}</span>
                      {monthFilter === option.value && <Check size={14} />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Combined Filters Button */}
          <div className="relative w-full sm:w-auto">
            <button 
              onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
              className={`w-full h-10 px-3.5 border rounded-xl text-xs font-bold transition-all flex items-center justify-between sm:justify-center gap-1.5 cursor-pointer ${
                paymentFilter !== 'all' 
                  ? 'border-[#5E1724] text-[#00b0ce] bg-[#5E1724]/10' 
                  : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Filter size={13} />
                <span>Paiement</span>
              </div>
              {paymentFilter !== 'all' && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#5E1724]" />
              )}
            </button>

            <AnimatePresence>
              {isFilterDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  className="absolute top-full right-0 mt-2 w-60 bg-white border border-slate-200 rounded-xl shadow-xl p-3 z-50 space-y-3"
                >
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-1.5">Mode de paiement</label>
                    <div className="space-y-1">
                      {[
                        { id: 'all', label: 'Tous les modes' },
                        { id: 'card', label: 'Carte Stripe' },
                        { id: 'cod', label: 'Paiement à la livraison (COD)' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setPaymentFilter(item.id);
                            setIsFilterDropdownOpen(false);
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs font-bold transition-colors flex items-center justify-between cursor-pointer ${
                            paymentFilter === item.id ? 'bg-[#5E1724]/10 text-slate-900 font-black' : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span>{item.label}</span>
                          {paymentFilter === item.id && <Check size={14} className="text-[#5E1724]" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  {paymentFilter !== 'all' && (
                    <button 
                      onClick={() => { setPaymentFilter('all'); setIsFilterDropdownOpen(false); }}
                      className="w-full pt-2 border-t border-slate-100 text-[10px] font-black text-red-500 hover:text-red-700 transition-colors uppercase tracking-wider text-center cursor-pointer"
                    >
                      Réinitialiser le filtre
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* 📋 ORDERS LISTING (ZERO HORIZONTAL SCROLL) */}
      <div className="space-y-3.5">
        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm animate-pulse space-y-4">
                <div className="flex justify-between items-center">
                  <div className="h-5 bg-slate-100 rounded-md w-36" />
                  <div className="h-5 bg-slate-100 rounded-md w-24" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="h-4 bg-slate-100 rounded-md w-full" />
                  <div className="h-4 bg-slate-100 rounded-md w-full" />
                  <div className="h-4 bg-slate-100 rounded-md w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 shadow-sm space-y-3">
            <AlertCircle className="text-red-500 mx-auto" size={36} />
            <h3 className="text-base font-bold text-slate-800">Impossible de charger les commandes</h3>
            <p className="text-xs text-slate-500">{error}</p>
            <button 
              onClick={fetchOrders} 
              className="mt-2 px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer"
            >
              Réessayer
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 shadow-sm space-y-2">
            <ShoppingBag className="text-slate-300 mx-auto" size={38} />
            <h3 className="text-base font-bold text-slate-700">Aucune commande trouvée</h3>
            <p className="text-xs text-slate-400">Essayez de modifier votre recherche ou les filtres sélectionnés.</p>
            {(searchQuery || statusFilter !== 'all' || paymentFilter !== 'all' || monthFilter !== 'all') && (
              <button 
                onClick={() => { setSearchQuery(''); setStatusFilter('all'); setPaymentFilter('all'); setMonthFilter('all'); }}
                className="mt-2 text-xs font-bold text-[#00b0ce] hover:underline cursor-pointer"
              >
                Effacer tous les filtres
              </button>
            )}
          </div>
        ) : (
          filteredOrders.map((order) => {
            const isSelected = selectedOrders.includes(order.id);
            const isExpanded = expandedOrders.has(order.id);
            const trackInfo = trackingStatus[order.id] || (order.supabaseId ? trackingStatus[order.supabaseId] : null);
            const hasLiveStatus = trackInfo && (trackInfo.statusText || trackInfo.status);
            const isDelivered = trackInfo?.delivered || trackInfo?.statusText?.toLowerCase().includes('livrat') || order.status === 'delivered';
            const isReturned = order.status === 'returned' || order.status === 'refunded';
            const isCancelled = order.status === 'cancelled';
            const isCod = order.paymentMethod === 'cod';

            return (
              <div 
                key={order.id}
                className={`bg-white rounded-2xl border transition-all duration-200 ${
                  isCancelled
                    ? 'bg-slate-50/80 border-slate-300 opacity-60 grayscale hover:grayscale-0 hover:opacity-95'
                    : isSelected 
                      ? 'border-[#5E1724] shadow-md ring-2 ring-[#5E1724]/20' 
                      : order.priorityProcessing
                        ? 'border-amber-300 border-l-4 border-l-amber-500 shadow-sm bg-gradient-to-r from-amber-500/[0.02] to-white'
                        : order.isPreorder
                          ? 'border-amber-300 border-l-4 border-l-amber-600 shadow-sm bg-gradient-to-r from-amber-500/[0.03] to-white'
                        : isReturned
                          ? 'border-red-200 hover:border-red-300 shadow-xs'
                          : 'border-slate-200/90 hover:border-slate-300 shadow-xs'
                }`}
              >
                {/* 🏷️ CARD TOP HEADER (Clean alignment on desktop & mobile) */}
                <div className="p-3 sm:p-4 bg-slate-50/70 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  {/* Line 1 on mobile / Left side on desktop: Checkbox, ID, Copy, Date, and mobile price */}
                  <div className="flex items-center justify-between sm:justify-start gap-2.5 w-full sm:w-auto min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <ModernCheckbox 
                        checked={isSelected}
                        onChange={() => toggleOrderSelection(order.id)}
                        title="Sélectionner la commande"
                      />

                      {/* Order ID & copy */}
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="font-mono text-xs sm:text-sm font-black text-slate-900 truncate">
                          {order.id}
                        </span>
                        <button
                          onClick={() => copyToClipboard(order.id, `id-${order.id}`, 'ID Commande')}
                          className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors shrink-0 cursor-pointer"
                          title="Copier l'ID de commande"
                        >
                          {copiedKey === `id-${order.id}` ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                        </button>
                      </div>

                      <span className="text-slate-300 hidden sm:inline">•</span>
                      <span className="text-[11px] font-bold text-slate-400 shrink-0 flex items-center gap-1">
                        <Clock size={11} /> {order.date}
                      </span>
                    </div>

                    {/* Mobile Price: Always neatly aligned top right on mobile */}
                    <span className="sm:hidden font-mono text-sm font-black text-slate-900 shrink-0">
                      {order.total}
                    </span>
                  </div>

                  {/* Line 2 on mobile / Right side on desktop: Unified badges row + Desktop price */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                    {/* Badges container */}
                    <div className="flex items-center flex-wrap gap-1.5">
                      {/* ⏰ PRE-ORDER BADGE */}
                      {order.isPreorder && !isCancelled && (
                        <span 
                          className="inline-flex items-center gap-1.5 h-6 px-3 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-sm ring-2 ring-amber-400/80 shrink-0" 
                          title="Cette commande contient des articles en précommande"
                        >
                          <Clock size={11} className="text-white fill-white" />
                          <span>PRÉCOMMANDE</span>
                        </span>
                      )}

                      {/* ⚡ PRIORITY PROCESSING BADGE - PROMINENT & HIGH VISIBILITY */}
                      {order.priorityProcessing && !isCancelled && (
                        <span 
                          className="inline-flex items-center gap-1.5 h-6 px-3 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 via-primary to-amber-600 text-white shadow-sm ring-2 ring-amber-300/80 shrink-0" 
                          title="Commande avec traitement prioritaire express"
                        >
                          <Zap size={11} className="text-white fill-white animate-bounce" />
                          <span>TRAITEMENT PRIORITAIRE</span>
                        </span>
                      )}

                      {/* Payment Badge */}
                      {isCod ? (
                        <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                          <Banknote size={11} /> COD
                        </span>
                      ) : (
                        <a 
                          href={order.paymentIntentId ? `https://dashboard.stripe.com/payments/${order.paymentIntentId}` : undefined}
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#635BFF]/10 text-[#635BFF] hover:bg-[#635BFF]/20 border border-[#635BFF]/20 transition-colors shrink-0 cursor-pointer"
                          title="Ouvrir dans Stripe"
                        >
                          <CreditCard size={11} /> CARTE {order.paymentIntentId && <ExternalLink size={9} />}
                        </a>
                      )}

                      {/* Special status badge: Only show in header if Cancelled or Returned (standard status is shown in AWB box below) */}
                      {(isCancelled || isReturned) && (
                        <span className={`inline-flex items-center gap-1 h-6 px-2.5 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${
                          isCancelled
                            ? 'bg-slate-200 text-slate-700 border border-slate-300'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          {isCancelled ? 'Annulée' : 'Retournée'}
                        </span>
                      )}

                      {/* Belgian PDF Invoice Quick Download */}
                      <a
                        href={`/api/admin/orders/${order.supabaseId || order.id}/invoice`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#FAF6F0] hover:bg-[#EFE6D8] text-[#5E1724] border border-[#E6DDD0] transition-colors shrink-0 cursor-pointer"
                        title="Télécharger la facture PDF belge avec TVA"
                      >
                        <FileText size={10} className="text-[#5E1724]" />
                        <span>Facture PDF</span>
                      </a>

                      {/* 🏷️ Coupon / Discount Badge */}
                      {(order.couponCode || order.couponId || (order.discountTotal > 0)) && (
                        <span 
                          className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200 shrink-0" 
                          title={`Code promo appliqué : ${order.couponCode || order.couponId || 'Réduction'}${order.discountTotal > 0 ? ` (-${Number(order.discountTotal).toFixed(2)} ${order.currency || 'EUR'})` : ''}`}
                        >
                          <Tag size={10} className="text-purple-600" />
                          <span>{order.couponCode || order.couponId || 'PROMO'}</span>
                          {order.discountTotal > 0 && (
                            <span className="font-bold text-purple-600">(-{Number(order.discountTotal).toFixed(2)} {order.currency || 'EUR'})</span>
                          )}
                        </span>
                      )}

                      {/* Gift packaging badge */}
                      {order.giftPackaging && (
                        <span className="inline-flex items-center gap-1 h-6 px-2 rounded-full text-[10px] font-black uppercase bg-pink-50 text-pink-600 border border-pink-200 shrink-0" title="Emballage cadeau">
                          <Gift size={10} /> Cadeau
                        </span>
                      )}
                    </div>

                    {/* Desktop Total Amount */}
                    <div className="hidden sm:flex items-center gap-3 shrink-0 pl-1">
                      <div className="h-5 w-px bg-slate-200" />
                      <span className="font-mono text-sm sm:text-base font-black text-slate-900 tracking-tight">
                        {order.total}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 🧩 CARD MIDDLE (Operational Body - Customer & Actions Row, followed by Full-Width AWB & Delivery Status Box) */}
                <div className="p-3.5 sm:p-4 space-y-3">
                  
                  {/* Row 1: Client Info (left) & Actions / Expand (right) */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    {/* Client Info Column */}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs sm:text-sm font-black text-slate-900 truncate">
                          {order.customer}
                        </p>
                        <button
                          onClick={() => openEditShipping(order)}
                          className="text-slate-400 hover:text-[#00b0ce] p-0.5 transition-colors cursor-pointer shrink-0"
                          title="Modifier les informations de livraison"
                        >
                          <Pencil size={11} />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                        {/* Phone with quick call & copy */}
                        {order.phone && order.phone !== 'N/A' && (
                          <div className="flex items-center gap-1">
                            <Phone size={11} className="text-slate-400 shrink-0" />
                            <a 
                              href={`tel:${order.phone}`} 
                              className="hover:text-[#00b0ce] font-semibold transition-colors cursor-pointer"
                            >
                              {order.phone}
                            </a>
                            <button
                              onClick={() => copyToClipboard(order.phone, `tel-${order.id}`, 'Téléphone')}
                              className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer shrink-0"
                              title="Copier le numéro de téléphone"
                            >
                              {copiedKey === `tel-${order.id}` ? <Check size={10} className="text-emerald-600" /> : <Copy size={10} />}
                            </button>
                          </div>
                        )}

                        {/* Email */}
                        {order.customerEmail && order.customerEmail !== 'N/A' && (
                          <div className="flex items-center gap-1 min-w-0">
                            <Mail size={11} className="text-slate-400 shrink-0" />
                            <a 
                              href={`mailto:${order.customerEmail}`} 
                              className="hover:text-[#00b0ce] truncate max-w-[200px] font-medium cursor-pointer"
                              title={order.customerEmail}
                            >
                              {order.customerEmail}
                            </a>
                          </div>
                        )}
                      </div>

                      {/* Address snippet */}
                      {order.address && order.address !== 'N/A' && (
                        <p className="text-[11px] text-slate-500 line-clamp-1 flex items-center gap-1 mt-0.5">
                          <MapPin size={10} className="text-slate-400 shrink-0" />
                          <span className="truncate">{order.address}</span>
                        </p>
                      )}
                    </div>

                    {/* Actions & Detail Toggle Column (Cleanly aligned on right, never overlapping) */}
                    <div className="flex items-center flex-wrap sm:flex-nowrap justify-start md:justify-end gap-1.5 shrink-0 pt-2 md:pt-0 border-t md:border-0 border-slate-100 w-full md:w-auto">
                      {/* Invoice button */}
                      <a 
                        href={order.oblioInvoice?.link || `/api/admin/orders/${order.supabaseId || order.id}/invoice`} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className={`h-9 px-2.5 sm:px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                          order.oblioInvoice 
                            ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200' 
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                        title={order.oblioInvoice ? `Facture émise : ${order.oblioInvoice.seriesName} ${order.oblioInvoice.number}` : "Voir la facture PDF"}
                      >
                        <FileText size={14} className={order.oblioInvoice ? "text-emerald-600" : "text-slate-500"} />
                        <span>Facture</span>
                      </a>

                      {/* Expand/Collapse details button */}
                      <button
                        onClick={() => toggleExpandOrder(order.id)}
                        className={`h-9 px-2.5 sm:px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                          isExpanded 
                            ? 'bg-slate-900 text-white shadow-xs' 
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                        }`}
                      >
                        <Eye size={14} />
                        <span>{order.items?.length || 0} {order.items?.length === 1 ? 'article' : 'articles'}</span>
                        {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>

                      {/* Cancel / Reactivate Order button */}
                      {isCancelled ? (
                        <button
                          onClick={() => confirmReactivateOrder(order.supabaseId || order.id, order.id)}
                          className="h-9 px-2.5 sm:px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shrink-0 bg-slate-200 hover:bg-slate-300 text-slate-700 cursor-pointer"
                          title="Réactiver la commande (remettre en actif)"
                        >
                          <RotateCcw size={13} />
                          <span>Réactiver</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => confirmCancelOrder(order.supabaseId || order.id, order.id)}
                          className="h-9 px-2.5 sm:px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shrink-0 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 border border-slate-200 hover:border-red-200 cursor-pointer"
                          title="Annuler la commande"
                        >
                          <X size={13} className="text-red-500" />
                          <span>Annuler</span>
                        </button>
                      )}

                      {/* Delete button */}
                      <button
                        onClick={() => confirmDeleteOrder(order.supabaseId || order.id, order.id)}
                        className="h-9 w-9 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors shrink-0 cursor-pointer"
                        title="Supprimer définitivement la commande"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Row 2: Full-Width AWB & Delivery Status Box */}
                  <div className="w-full bg-slate-50/90 border border-slate-200/80 rounded-xl p-2.5 sm:p-3">
                    {order.trackingNumber ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        {/* Left: AWB Number + Live Status Badge */}
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <div className="flex items-center gap-1.5 shrink-0 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">AWB:</span>
                            <span className="font-mono text-xs font-black text-slate-900">
                              {order.trackingNumber}
                            </span>
                            <button
                              onClick={() => copyToClipboard(order.trackingNumber, `awb-${order.id}`, 'Numéro AWB')}
                              className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer shrink-0"
                              title="Copier le numéro AWB"
                            >
                              {copiedKey === `awb-${order.id}` ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                            </button>
                          </div>

                          {/* Courier identifier badge */}
                          <span className="text-[10px] font-black uppercase px-2 py-1 rounded-lg bg-slate-200/80 text-slate-700 border border-slate-300/60 shrink-0">
                            {getCarrierName(order.addrCountry, order.shippingType, order.carrierId)}
                          </span>

                          {/* Live status badge */}
                          {hasLiveStatus ? (() => {
                            const badge = formatTrackingBadge(trackInfo);
                            return (
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span 
                                  className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-lg border shrink-0 transition-all ${
                                    trackInfo.error 
                                      ? 'text-red-700 bg-red-100 border-red-200' 
                                      : isDelivered
                                        ? 'text-emerald-800 bg-emerald-100 border-emerald-300'
                                        : 'text-[#5E1724] bg-[#5E1724]/10 border-[#5E1724]/30'
                                  }`} 
                                  title={badge.tooltip}
                                >
                                  {badge.label}
                                </span>
                                {badge.trackingUrl && (
                                  <a
                                    href={badge.trackingUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-slate-400 hover:text-[#5E1724] p-1 rounded hover:bg-slate-100 transition-colors cursor-pointer"
                                    title="Ouvrir la page de suivi officielle du transporteur"
                                  >
                                    <ExternalLink size={11} />
                                  </a>
                                )}
                              </div>
                            );
                          })() : (
                            <span className="text-[10px] font-bold text-slate-600 bg-slate-200/80 px-2 py-1 rounded-lg shrink-0">
                              {order.status === 'delivered' ? 'Livré' : 'Généré'}
                            </span>
                          )}
                        </div>

                        {/* Right: AWB Action row (Check Status, Print AWB, Reset) */}
                        <div className="flex items-center gap-2 shrink-0 pt-1.5 sm:pt-0 border-t sm:border-0 border-slate-200/60">
                          <button 
                            onClick={() => fetchTracking(order.supabaseId || order.id)}
                            disabled={fetchingTracking[order.id] || (order.supabaseId ? fetchingTracking[order.supabaseId] : false)}
                            className="text-[11px] font-bold text-[#00a8c4] hover:text-[#5E1724] flex items-center gap-1.5 transition-colors cursor-pointer bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs hover:bg-slate-50"
                          >
                            <RotateCcw size={11} className={(fetchingTracking[order.id] || (order.supabaseId && fetchingTracking[order.supabaseId])) ? 'animate-spin' : ''} /> 
                            <span>{(fetchingTracking[order.id] || (order.supabaseId && fetchingTracking[order.supabaseId])) ? 'Vérification...' : 'Vérifier le statut'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handlePrintAwb(order.supabaseId || order.id, order.id)}
                            className="text-[11px] font-bold text-slate-700 hover:text-slate-900 flex items-center gap-1.5 transition-colors cursor-pointer bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs hover:bg-slate-50 active:scale-95"
                            title="Choisir le format et imprimer l'AWB"
                          >
                            <Printer size={11} className="text-[#5E1724]" />
                            <span>Imprimer AWB</span>
                          </button>


                          <button
                            onClick={() => confirmDeleteAwb(order.supabaseId || order.id)}
                            disabled={deletingAwb[order.id]}
                            className="text-[11px] font-bold text-slate-400 hover:text-red-500 transition-colors ml-auto sm:ml-0 cursor-pointer px-1.5 py-1"
                            title="Réinitialiser l'AWB pour en générer un autre"
                          >
                            Réinitialiser
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-amber-400 shrink-0 animate-pulse" />
                          <div>
                            <p className="text-[11px] font-black text-amber-900 leading-tight">AWB non généré</p>
                            <p className="text-[10px] text-amber-700/80">La commande nécessite une expédition</p>
                          </div>
                        </div>

                        <div className="flex items-center flex-wrap gap-2 w-full sm:w-auto justify-between sm:justify-end">
                          {order.shippingType === 'hd' && order.addrCountry === 'BE' ? (
                            <CourierDropdown
                              value={order.carrierId || '7397'}
                              onChange={(val) => handleCourierChange(order.supabaseId || order.id, val)}
                              country={order.addrCountry}
                              type={order.shippingType}
                            />
                          ) : (
                            <CourierDropdown
                              disabled
                              value={order.carrierId}
                              onChange={() => {}}
                              country={order.addrCountry}
                              type={order.shippingType}
                            />
                          )}
                          <button
                            onClick={() => confirmGenerateAwb([order.supabaseId || order.id])}
                            disabled={generatingAwb}
                            className="px-3 py-1.5 bg-[#5E1724] hover:bg-[#7A1E30] active:scale-95 text-slate-950 font-black text-xs rounded-xl transition-all shadow-xs flex items-center gap-1.5 shrink-0 disabled:opacity-50 cursor-pointer"
                          >
                            <Truck size={13} />
                            <span>+ Générer AWB</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 📂 EXPANDABLE ACCORDION (Ordered Items & Full Delivery Details) */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="border-t border-slate-100 bg-slate-50/50 p-4 sm:p-6 space-y-6"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* 🛒 Ordered Products List (7 cols on desktop) */}
                        <div className="lg:col-span-7 space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                              <ShoppingBag size={13} /> Articles commandés ({order.items?.length || 0})
                            </h4>
                            <span className="text-[11px] font-bold text-slate-500">
                              Total : {order.total}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {order.items && order.items.length > 0 ? (
                              order.items.map((item: any, idx: number) => (
                                <div 
                                  key={idx} 
                                  className="flex items-center justify-between gap-3 p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs"
                                >
                                  <div className="flex items-center gap-3.5 min-w-0">
                                    {item.image ? (
                                      <button
                                        type="button"
                                        onClick={() => setPreviewImage({ 
                                          url: item.image, 
                                          title: typeof item.name === 'object' ? (item.name.fr || item.name.en || item.name.nl || 'Produit') : (item.name || 'Produit') 
                                        })}
                                        className="w-14 h-14 sm:w-16 sm:h-16 p-1 bg-white border border-slate-200 rounded-xl shrink-0 flex items-center justify-center shadow-xs overflow-hidden cursor-pointer group/img relative hover:border-[#5E1724] transition-colors"
                                        title="Cliquer pour agrandir l'image du produit"
                                      >
                                        <img 
                                          src={item.image} 
                                          alt={typeof item.name === 'object' ? (item.name.fr || item.name.en || item.name.nl || 'Produit') : (item.name || 'Produit')} 
                                          className="w-full h-full object-contain group-hover/img:scale-110 transition-transform duration-200" 
                                        />
                                        <div className="absolute inset-0 bg-black/25 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                                          <Eye size={16} className="text-white drop-shadow-md" />
                                        </div>
                                      </button>
                                    ) : (
                                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                                        <Package size={22} />
                                      </div>
                                    )}
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                          {typeof item.name === 'object' ? (item.name.fr || item.name.en || item.name.nl || 'Produit') : item.name}
                                        </p>
                                        {item.isPreorder && (
                                          <span className="px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider flex items-center gap-0.5">
                                            <Clock size={10} /> Précommande
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                                        {Number(item.price).toFixed(2)} {order.currency || 'EUR'} / unité
                                      </p>
                                    </div>
                                  </div>

                                  <div className="text-right shrink-0">
                                    <span className="inline-block px-2 py-0.5 bg-slate-100 text-slate-800 rounded-md text-xs font-black">
                                      x{item.quantity}
                                    </span>
                                    <p className="text-xs sm:text-sm font-black text-slate-900 mt-0.5">
                                      {(Number(item.price) * Number(item.quantity)).toFixed(2)} {order.currency || 'EUR'}
                                    </p>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <p className="text-xs text-slate-400 italic p-4 bg-white rounded-xl border border-slate-200">
                                Aucun produit enregistré pour cette commande.
                              </p>
                            )}
                          </div>

                          {/* 💰 Financial Breakdown Summary */}
                          <div className="mt-3 p-3 bg-white rounded-xl border border-slate-200/80 shadow-2xs space-y-1.5 text-xs">
                            <div className="flex items-center justify-between text-slate-500 font-medium">
                              <span>Sous-total articles :</span>
                              <span className="font-bold text-slate-700">
                                {(order.subtotalAmount > 0 
                                  ? order.subtotalAmount 
                                  : (order.items?.reduce((sum: number, it: any) => sum + (Number(it.price || 0) * Number(it.quantity || 1)), 0) || 0)
                                ).toFixed(2)} {order.currency || 'EUR'}
                              </span>
                            </div>

                            {(order.couponCode || order.couponId || order.discountTotal > 0) && (
                              <div className="flex items-center justify-between text-purple-700 bg-purple-50/70 px-2.5 py-1 rounded-lg font-semibold border border-purple-100">
                                <span className="flex items-center gap-1.5">
                                  <Tag size={12} className="text-purple-600" />
                                  <span>Code promo {order.couponCode || order.couponId ? `(${order.couponCode || order.couponId})` : ''} :</span>
                                </span>
                                <span className="font-black text-purple-700">
                                  -{order.discountTotal > 0 ? Number(order.discountTotal).toFixed(2) : '0.00'} {order.currency || 'EUR'}
                                </span>
                              </div>
                            )}

                            {order.cardDiscount > 0 && (
                              <div className="flex items-center justify-between text-emerald-700 bg-emerald-50/70 px-2.5 py-1 rounded-lg font-semibold border border-emerald-100">
                                <span className="flex items-center gap-1.5">
                                  <CreditCard size={12} className="text-emerald-600" />
                                  <span>Remise paiement par carte :</span>
                                </span>
                                <span className="font-black text-emerald-700">
                                  -{Number(order.cardDiscount).toFixed(2)} {order.currency || 'EUR'}
                                </span>
                              </div>
                            )}

                            <div className="flex items-center justify-between text-slate-500 font-medium">
                              <span className="flex items-center gap-1.5">
                                <Truck size={12} className="text-slate-400" />
                                <span>Livraison :</span>
                              </span>
                              <span className="font-bold text-slate-700">
                                {order.shippingAmount > 0 ? `${Number(order.shippingAmount).toFixed(2)} ${order.currency || 'EUR'}` : 'Gratuite'}
                              </span>
                            </div>

                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-slate-900 font-black text-sm">
                              <span>Total à payer :</span>
                              <span className="text-[#00b0ce] font-black">
                                {order.total}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* 🚚 Complete Delivery & Customer Card (5 cols on desktop) */}
                        <div className="lg:col-span-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="text-[11px] font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                              <MapPin size={13} /> Livraison & Contact
                            </h4>
                            <div className="flex items-center gap-2">
                              {order.shippingType && (
                                <span className="text-[10px] font-black uppercase bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md">
                                  {order.shippingType === 'hd' ? 'Coursier Express' : order.shippingType === 'locker' ? 'Point Relais' : order.shippingType}
                                </span>
                              )}
                              <button
                                onClick={() => openEditShipping(order)}
                                className="h-7 px-2.5 bg-[#5E1724]/10 hover:bg-[#5E1724]/20 text-[#5E1724] rounded-lg text-[11px] font-black transition-all flex items-center gap-1 cursor-pointer"
                                title="Modifier les informations de livraison"
                              >
                                <Pencil size={11} />
                                <span>Modifier</span>
                              </button>
                            </div>
                          </div>

                          <div className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 shadow-xs text-xs">
                            {/* Full Address */}
                            <div className="space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Adresse de livraison</span>
                                {order.address && order.address !== 'N/A' && (
                                  <button
                                    onClick={() => copyToClipboard(order.address, `addr-${order.id}`, 'Adresse')}
                                    className="text-[11px] font-bold text-[#00b0ce] hover:underline flex items-center gap-1 cursor-pointer"
                                  >
                                    <Copy size={11} /> Copier l'adresse
                                  </button>
                                )}
                              </div>
                              <p className="font-semibold text-slate-800 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                                {order.address || 'N/A'}
                              </p>
                            </div>

                            {/* Contact quick links */}
                            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                              <div>
                                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Téléphone</span>
                                <a href={`tel:${order.phone}`} className="font-bold text-slate-800 hover:text-[#00b0ce] transition-colors break-all cursor-pointer">
                                  {order.phone || 'N/A'}
                                </a>
                              </div>
                              <div>
                                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Email</span>
                                <a href={`mailto:${order.customerEmail}`} className="font-bold text-slate-800 hover:text-[#00b0ce] transition-colors break-all cursor-pointer">
                                  {order.customerEmail || 'N/A'}
                                </a>
                              </div>
                            </div>

                            {/* Extras: Priority Processing Banner */}
                            {order.priorityProcessing && (
                              <div className="p-2.5 rounded-lg bg-[#5E1724]/10 border border-[#5E1724]/30 flex items-center gap-2 text-[#5E1724]">
                                <Sparkles size={14} className="shrink-0" />
                                <span className="text-xs font-black uppercase tracking-wider">Traitement prioritaire inclus</span>
                              </div>
                            )}

                            {/* Extras: Gift Packaging & Message */}
                            {order.giftPackaging && (
                              <div className="p-2.5 rounded-lg bg-pink-50 border border-pink-200 space-y-1 text-pink-700">
                                <div className="flex items-center gap-1.5 font-black text-xs uppercase tracking-wider">
                                  <Gift size={13} /> Emballage cadeau
                                </div>
                                {order.giftMessage && (
                                  <p className="text-xs italic text-slate-700 bg-white/80 p-2 rounded border border-pink-100 mt-1">
                                    "{order.giftMessage}"
                                  </p>
                                )}
                              </div>
                            )}

                            {/* Extras: Applied coupon */}
                            {order.couponId && (
                              <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between text-emerald-800">
                                <div className="flex items-center gap-1.5">
                                  <Tag size={13} />
                                  <span className="text-[11px] font-bold">Code promo appliqué :</span>
                                </div>
                                <span className="font-mono text-xs font-black uppercase tracking-wider bg-white px-2 py-0.5 rounded border border-emerald-300">
                                  {order.couponId}
                                </span>
                              </div>
                            )}
                          </div>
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

      {/* ✏️ EDIT SHIPPING MODAL */}
      <AnimatePresence>
        {editingOrder && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" 
              onClick={() => !savingShipping && setEditingOrder(null)} 
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg p-5 sm:p-6 my-8 z-10 space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#5E1724]/10 text-[#5E1724] flex items-center justify-center">
                    <Pencil size={15} />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900">Modifier les informations de livraison</h3>
                    <p className="text-xs text-slate-500 font-mono">Commande #{editingOrder.id}</p>
                  </div>
                </div>

                <button 
                  onClick={() => setEditingOrder(null)}
                  disabled={savingShipping}
                  className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSaveShipping} className="space-y-3.5 text-xs">
                {/* First & Last Name */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-1">
                      Prénom
                    </label>
                    <input 
                      type="text" 
                      value={editForm.customerFirstName} 
                      onChange={(e) => setEditForm(prev => ({ ...prev, customerFirstName: e.target.value }))}
                      placeholder="Jean"
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#5E1724] focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-1">
                      Nom
                    </label>
                    <input 
                      type="text" 
                      value={editForm.customerLastName} 
                      onChange={(e) => setEditForm(prev => ({ ...prev, customerLastName: e.target.value }))}
                      placeholder="Dupont"
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#5E1724] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Phone & Email */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-1">
                      Téléphone
                    </label>
                    <input 
                      type="tel" 
                      value={editForm.customerPhone} 
                      onChange={(e) => setEditForm(prev => ({ ...prev, customerPhone: e.target.value }))}
                      placeholder="+32 4xx xx xx xx"
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#5E1724] focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-1">
                      Email
                    </label>
                    <input 
                      type="email" 
                      value={editForm.customerEmail} 
                      onChange={(e) => setEditForm(prev => ({ ...prev, customerEmail: e.target.value }))}
                      placeholder="client@email.com"
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#5E1724] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Address Line 1 */}
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-1">
                    Adresse (Rue, Numéro)
                  </label>
                  <input 
                    type="text" 
                    value={editForm.addrLine1} 
                    onChange={(e) => setEditForm(prev => ({ ...prev, addrLine1: e.target.value }))}
                    placeholder="Rue de la Loi 12"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#5E1724] focus:bg-white transition-all"
                  />
                </div>

                {/* Address Line 2 */}
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-1">
                    Bâtiment / Étage / Appartement (Optionnel)
                  </label>
                  <input 
                    type="text" 
                    value={editForm.addrLine2} 
                    onChange={(e) => setEditForm(prev => ({ ...prev, addrLine2: e.target.value }))}
                    placeholder="Bâtiment A, Apt. 4"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#5E1724] focus:bg-white transition-all"
                  />
                </div>

                {/* City, Postal Code, Country */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-1">
                      Ville / Localité
                    </label>
                    <input 
                      type="text" 
                      value={editForm.addrCity} 
                      onChange={(e) => setEditForm(prev => ({ ...prev, addrCity: e.target.value }))}
                      placeholder="Bruxelles"
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#5E1724] focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-1">
                      Code postal {editForm.addrCountry === 'BE' && <span className="text-[9px] text-[#5E1724]">(4 chiffres)</span>}
                    </label>
                    <input 
                      type="text" 
                      value={editForm.addrZip} 
                      onChange={(e) => {
                        let val = e.target.value;
                        if (editForm.addrCountry === 'BE') {
                          val = val.replace(/[^0-9]/g, '').slice(0, 4);
                        }
                        setEditForm(prev => ({ ...prev, addrZip: val }));
                      }}
                      maxLength={editForm.addrCountry === 'BE' ? 4 : undefined}
                      inputMode={editForm.addrCountry === 'BE' ? 'numeric' : 'text'}
                      placeholder="1000"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#5E1724] focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-1">
                      Pays <span className="text-slate-400 font-normal">(Verrouillé)</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={
                          editForm.addrCountry === 'BE' ? 'Belgique (BE)' :
                          editForm.addrCountry === 'NL' ? 'Pays-Bas (NL)' :
                          editForm.addrCountry === 'LU' ? 'Luxembourg (LU)' :
                          editForm.addrCountry === 'FR' ? 'France (FR)' :
                          editForm.addrCountry === 'DE' ? 'Allemagne (DE)' :
                          editForm.addrCountry === 'IT' ? 'Italie (IT)' :
                          editForm.addrCountry === 'ES' ? 'Espagne (ES)' :
                          editForm.addrCountry === 'UK' ? 'Royaume-Uni (UK)' :
                          editForm.addrCountry === 'RO' ? 'Roumanie (RO)' :
                          editForm.addrCountry === 'MD' ? 'Moldavie (MD)' :
                          editForm.addrCountry === 'HU' ? 'Hongrie (HU)' :
                          editForm.addrCountry === 'BG' ? 'Bulgarie (BG)' :
                          (editForm.addrCountry || 'Belgique (BE)')
                        }
                        readOnly
                        disabled
                        tabIndex={-1}
                        className="w-full bg-slate-100/90 border border-slate-200 rounded-xl px-3 py-2 pr-8 text-xs font-semibold text-slate-500 cursor-not-allowed select-none focus:outline-none"
                      />
                      <Lock className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button 
                    type="button"
                    onClick={() => setEditingOrder(null)}
                    disabled={savingShipping}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Annuler
                  </button>

                  <button 
                    type="submit"
                    disabled={savingShipping}
                    className="px-5 py-2 rounded-xl text-xs font-black bg-[#5E1724] text-slate-950 hover:bg-[#7A1E30] shadow-md shadow-[#5E1724]/20 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    {savingShipping ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 🚀 FLOATING BULK ACTION BAR */}
      <AnimatePresence>
        {selectedOrders.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100vw-1.5rem)] max-w-lg sm:w-auto bg-slate-900/95 text-white backdrop-blur-xl border border-slate-700/80 rounded-2xl px-3 sm:px-4 py-2 sm:py-3 shadow-2xl flex items-center justify-between sm:justify-start gap-2 sm:gap-4"
          >
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#5E1724] animate-pulse shrink-0" />
              <span className="text-[11px] sm:text-sm font-black whitespace-nowrap">
                <span className="sm:hidden">{selectedOrders.length} sél.</span>
                <span className="hidden sm:inline">
                  {selectedOrders.length} {selectedOrders.length === 1 ? 'commande sélectionnée' : 'commandes sélectionnées'}
                </span>
              </span>
            </div>

            <div className="h-4 sm:h-5 w-px bg-slate-700 shrink-0" />

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Bulk Print */}
              <a 
                href={`/api/admin/orders/bulk-awb-pdf?ids=${selectedOrders.map(selectedId => {
                  const order = orders.find(o => o.id === selectedId || o.supabaseId === selectedId);
                  return order ? order.supabaseId : selectedId;
                }).join(',')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 sm:h-9 px-2.5 sm:px-3.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-sm shrink-0 cursor-pointer"
                title="Imprimer les bordereaux AWB des commandes sélectionnées"
              >
                <Printer size={13} className="sm:w-3.5 sm:h-3.5" /> 
                <span className="hidden sm:inline">Impression groupée</span>
              </a>

              {/* Bulk Generate AWB */}
              <button 
                onClick={() => confirmGenerateAwb(selectedOrders)}
                disabled={generatingAwb}
                className="h-8 sm:h-9 px-3 sm:px-4 bg-[#5E1724] hover:bg-[#7A1E30] active:scale-95 text-slate-950 text-[11px] sm:text-xs font-black rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap shadow-md shadow-[#5E1724]/20 disabled:opacity-50 shrink-0 cursor-pointer"
              >
                <Truck size={13} className="sm:w-3.5 sm:h-3.5" /> 
                <span className="sm:hidden">{generatingAwb ? 'Génération...' : `Générer (${selectedOrders.length})`}</span>
                <span className="hidden sm:inline">{generatingAwb ? 'Génération...' : `Générer AWB en lot (${selectedOrders.length})`}</span>
              </button>

              {/* Deselect */}
              <button
                onClick={() => setSelectedOrders([])}
                className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                title="Effacer la sélection"
              >
                <X size={14} className="sm:w-4 sm:h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🛡️ CONFIRMATION / ALERT MODAL OVERLAY */}
      <AnimatePresence>
        {popup.isOpen && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
              onClick={() => setPopup(p => ({ ...p, isOpen: false }))} 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 transform transition-all space-y-4 z-10 border border-slate-100"
            >
              <div className="flex items-start gap-3.5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  popup.variant === 'danger' 
                    ? 'bg-red-50 text-red-600 border border-red-100' 
                    : 'bg-[#5E1724]/10 text-[#00a8c4] border border-[#5E1724]/20'
                }`}>
                  {popup.variant === 'danger' ? <AlertTriangle size={20} /> : <AlertCircle size={20} />}
                </div>
                <div className="space-y-1.5 flex-1 min-w-0">
                  <h3 className="text-base font-black text-slate-900 leading-tight">{popup.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed whitespace-pre-line">
                    {popup.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setPopup(p => ({ ...p, isOpen: false }))}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                >
                  {popup.cancelText || (popup.type === 'confirm' ? 'Annuler' : 'Fermer')}
                </button>
                {popup.type === 'confirm' && popup.onConfirm && (
                  <button 
                    type="button"
                    onClick={popup.onConfirm}
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all active:scale-95 cursor-pointer shadow-sm ${
                      popup.variant === 'danger'
                        ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-600/25'
                        : 'bg-[#5E1724] hover:bg-[#7A1E30] text-slate-950 shadow-[#5E1724]/25'
                    }`}
                  >
                    {popup.confirmText || 'Confirmer'}
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 🖨️ AWB Print Format Selector Modal (A4 half top/bottom, A4 full, A6 thermal) */}
      <AnimatePresence>
        {awbPrintModal && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs" 
              onClick={() => setAwbPrintModal(null)} 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 transform transition-all space-y-5 z-10 border border-slate-200"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#5E1724]/15 flex items-center justify-center text-[#5E1724]">
                    <Printer size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 leading-tight">
                      Imprimer l'AWB
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      Commande #{awbPrintModal.orderDisplayId}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAwbPrintModal(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  Sélectionnez le format de page :
                </p>

                {/* Option 1: A4 Top Half */}
                <button
                  type="button"
                  onClick={() => {
                    window.open(`/api/admin/orders/${awbPrintModal.orderId}/awb-pdf?format=a4_top`, '_blank');
                    setAwbPrintModal(null);
                  }}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 hover:border-[#5E1724] hover:bg-[#5E1724]/5 transition-all text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-[#5E1724]/10 flex flex-col items-center justify-center text-slate-600 group-hover:text-[#5E1724] transition-colors shrink-0">
                      <LayoutTemplate size={18} />
                      <span className="text-[8px] font-bold uppercase mt-0.5">Haut</span>
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-900 group-hover:text-[#5E1724] transition-colors">
                        Moitié HAUT (A4)
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Imprimer sur la partie supérieure d'une feuille A4
                      </p>
                    </div>
                  </div>
                  <FileDown size={16} className="text-slate-400 group-hover:text-[#5E1724] group-hover:translate-x-0.5 transition-all" />
                </button>

                {/* Option 2: A4 Bottom Half */}
                <button
                  type="button"
                  onClick={() => {
                    window.open(`/api/admin/orders/${awbPrintModal.orderId}/awb-pdf?format=a4_bottom`, '_blank');
                    setAwbPrintModal(null);
                  }}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 hover:border-[#5E1724] hover:bg-[#5E1724]/5 transition-all text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-[#5E1724]/10 flex flex-col items-center justify-center text-slate-600 group-hover:text-[#5E1724] transition-colors shrink-0">
                      <LayoutTemplate size={18} className="rotate-180" />
                      <span className="text-[8px] font-bold uppercase mt-0.5">Bas</span>
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-900 group-hover:text-[#5E1724] transition-colors">
                        Moitié BAS (A4)
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Idéal si la feuille A4 a déjà été utilisée à moitié
                      </p>
                    </div>
                  </div>
                  <FileDown size={16} className="text-slate-400 group-hover:text-[#5E1724] group-hover:translate-x-0.5 transition-all" />
                </button>

                {/* Option 3: A6 Thermal */}
                <button
                  type="button"
                  onClick={() => {
                    window.open(`/api/admin/orders/${awbPrintModal.orderId}/awb-pdf?format=a6`, '_blank');
                    setAwbPrintModal(null);
                  }}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 hover:border-[#5E1724] hover:bg-[#5E1724]/5 transition-all text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-[#5E1724]/10 flex items-center justify-center text-slate-600 group-hover:text-[#5E1724] transition-colors shrink-0 font-mono text-xs font-black">
                      A6
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-900 group-hover:text-[#5E1724] transition-colors">
                        Format A6 (Imprimante thermique)
                      </p>
                      <p className="text-[11px] text-slate-500">
                        100x150 mm / rouleaux d'étiquettes autocollantes
                      </p>
                    </div>
                  </div>
                  <FileDown size={16} className="text-slate-400 group-hover:text-[#5E1724] group-hover:translate-x-0.5 transition-all" />
                </button>

                {/* Option 4: Full A4 */}
                <button
                  type="button"
                  onClick={() => {
                    window.open(`/api/admin/orders/${awbPrintModal.orderId}/awb-pdf?format=a4_full`, '_blank');
                    setAwbPrintModal(null);
                  }}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 hover:border-[#5E1724] hover:bg-[#5E1724]/5 transition-all text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-[#5E1724]/10 flex items-center justify-center text-slate-600 group-hover:text-[#5E1724] transition-colors shrink-0 font-mono text-xs font-black">
                      A4
                    </div>
                    <div>
                      <p className="text-xs font-black text-slate-900 group-hover:text-[#5E1724] transition-colors">
                        Pleine page (A4 centré)
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Une seule étiquette centrée sur toute la page
                      </p>
                    </div>
                  </div>
                  <FileDown size={16} className="text-slate-400 group-hover:text-[#5E1724] group-hover:translate-x-0.5 transition-all" />
                </button>

                {/* Option 5: Original */}
                <button
                  type="button"
                  onClick={() => {
                    window.open(`/api/admin/orders/${awbPrintModal.orderId}/awb-pdf?format=original`, '_blank');
                    setAwbPrintModal(null);
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors text-left cursor-pointer"
                >
                  <span className="text-[11px] font-semibold">
                    Ouvrir le format original du transporteur (sans mise à l'échelle)
                  </span>
                  <ExternalLink size={13} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 🖼️ High-Res Product Image Preview Modal */}
      <AnimatePresence>
        {previewImage && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" 
              onClick={() => setPreviewImage(null)} 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm sm:max-w-md p-5 transform transition-all space-y-4 z-10 border border-slate-200 flex flex-col items-center"
            >
              <div className="flex items-center justify-between w-full border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 min-w-0 pr-2">
                  <ShoppingBag size={16} className="text-[#5E1724] shrink-0" />
                  <h3 className="text-sm font-black text-slate-900 truncate">
                    {previewImage.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors shrink-0 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="w-full aspect-[3/4] max-h-[380px] bg-slate-50 rounded-xl overflow-hidden flex items-center justify-center p-4 border border-slate-100 relative">
                <img 
                  src={previewImage.url} 
                  alt={previewImage.title} 
                  className="w-full h-full object-contain drop-shadow-md" 
                />
              </div>

              <div className="w-full flex items-center justify-between pt-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Photo du produit commandé
                </span>
                <button 
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
