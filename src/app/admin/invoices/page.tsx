"use client";

import { useState, useEffect, useMemo, useRef } from 'react';
import {
  FileText,
  Download,
  Search,
  Calendar,
  Check,
  RefreshCw,
  ChevronDown,
  FileSpreadsheet,
  FileCode,
  X,
} from 'lucide-react';
import { getAdminOrders } from '@/app/actions/admin-orders';
import toast from 'react-hot-toast';

const MONTHS_FR = [
  { value: 'all', label: 'Tous les mois' },
  { value: '0', label: 'Janvier' },
  { value: '1', label: 'Février' },
  { value: '2', label: 'Mars' },
  { value: '3', label: 'Avril' },
  { value: '4', label: 'Mai' },
  { value: '5', label: 'Juin' },
  { value: '6', label: 'Juillet' },
  { value: '7', label: 'Août' },
  { value: '8', label: 'Septembre' },
  { value: '9', label: 'Octobre' },
  { value: '10', label: 'Novembre' },
  { value: '11', label: 'Décembre' },
];

const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: 'En attente',
  processing: 'En préparation',
  paid: 'Payée',
  completed: 'Terminée',
  delivered: 'Livrée',
  shipped: 'Expédiée',
  returned: 'Retournée',
  refunded: 'Remboursée',
  cancelled: 'Annulée',
};

function ModernSelect({
  label,
  value,
  options,
  onChange,
  icon: Icon,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (val: string) => void;
  icon?: any;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const selectedOption = options.find((o) => o.value === value) || options[0];

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 bg-slate-50 hover:bg-slate-100/90 border rounded-xl px-3 py-2 text-xs transition-all cursor-pointer shadow-2xs ${
          isOpen ? 'border-[#5E1724] ring-2 ring-[#5E1724]/15 bg-white' : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        {Icon && <Icon size={13} className="text-[#5E1724] shrink-0" />}
        <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
          {label}:
        </span>
        <span className="font-bold text-slate-800 text-xs truncate max-w-[130px]">
          {selectedOption ? selectedOption.label : value}
        </span>
        <ChevronDown
          size={13}
          className={`text-slate-400 transition-transform duration-200 ml-0.5 ${
            isOpen ? 'rotate-180 text-[#5E1724]' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-1.5 left-0 z-50 min-w-[170px] max-h-64 overflow-y-auto bg-white border border-slate-200/90 rounded-2xl shadow-xl p-1.5 custom-scrollbar">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-[#5E1724]/10 text-[#5E1724] font-black'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-950'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check size={13} className="text-[#5E1724] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function InvoicesPage() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [filterType, setFilterType] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const ordersData = await getAdminOrders();
      setOrders(ordersData || []);
    } catch (err) {
      console.error('Error loading invoices data:', err);
      toast.error('Erreur lors du chargement des factures.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectInvoice = (id: string) => {
    setSelectedOrders((prev) =>
      prev.includes(id) ? prev.filter((orderId) => orderId !== id) : [...prev, id]
    );
  };

  const availableYears = useMemo(() => {
    const years = new Set<string>();
    orders.forEach((o: any) => {
      const d = o.rawDate ? new Date(o.rawDate) : null;
      if (d && !isNaN(d.getTime())) {
        years.add(String(d.getFullYear()));
      }
    });
    if (years.size === 0) {
      years.add(String(new Date().getFullYear()));
    }
    return Array.from(years).sort((a, b) => Number(b) - Number(a));
  }, [orders]);

  const yearOptions = useMemo(
    () => [
      { value: 'all', label: 'Toutes les années' },
      ...availableYears.map((y) => ({ value: y, label: y })),
    ],
    [availableYears]
  );

  const filteredInvoices = useMemo(() => {
    return orders.filter((order: any) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (order.id && order.id.toLowerCase().includes(q)) ||
        (order.supabaseId && order.supabaseId.toLowerCase().includes(q)) ||
        (order.customer && order.customer.toLowerCase().includes(q)) ||
        (order.customerEmail && order.customerEmail.toLowerCase().includes(q)) ||
        (order.customerPhone && order.customerPhone.toLowerCase().includes(q));

      const orderDate = new Date(order.rawDate);
      const isDateValid = !isNaN(orderDate.getTime());

      let matchesDate = true;
      if (isDateValid) {
        if (selectedYear !== 'all') {
          matchesDate = matchesDate && orderDate.getFullYear().toString() === selectedYear;
        }
        if (selectedMonth !== 'all') {
          matchesDate = matchesDate && orderDate.getMonth().toString() === selectedMonth;
        }
        if (filterType === 'last30') {
          const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
          matchesDate = matchesDate && orderDate.getTime() >= thirtyDaysAgo;
        } else if (filterType === 'thisYear') {
          matchesDate = matchesDate && orderDate.getFullYear() === new Date().getFullYear();
        }
      }

      return matchesSearch && matchesDate;
    });
  }, [orders, searchQuery, filterType, selectedYear, selectedMonth]);

  const isAllSelected =
    filteredInvoices.length > 0 &&
    filteredInvoices.every((inv: any) => selectedOrders.includes(inv.supabaseId || inv.id));
  const isSomeSelected = selectedOrders.length > 0 && !isAllSelected;

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(filteredInvoices.map((inv: any) => inv.supabaseId || inv.id));
    }
  };

  const hasActiveFilters =
    selectedYear !== 'all' ||
    selectedMonth !== 'all' ||
    filterType !== 'all' ||
    Boolean(searchQuery);

  const handleResetFilters = () => {
    setSelectedYear('all');
    setSelectedMonth('all');
    setFilterType('all');
    setSearchQuery('');
  };

  const handleExportCsv = () => {
    const toExport =
      selectedOrders.length > 0
        ? filteredInvoices.filter((inv: any) =>
            selectedOrders.includes(inv.supabaseId || inv.id)
          )
        : filteredInvoices;

    if (toExport.length === 0) {
      toast.error('Aucune facture à exporter.');
      return;
    }

    const headers = [
      'N° de commande',
      'Date',
      'Client',
      'E-mail',
      'Téléphone',
      'Ville',
      'Adresse',
      'Pays',
      'Total TVAC (EUR)',
      'Total HTVA (EUR)',
      'TVA 21 % (EUR)',
      'Mode de paiement',
      'Statut de la commande',
    ];

    const rows = toExport.map((o: any) => {
      const cleanTotal =
        o.totalAmount != null
          ? Number(o.totalAmount)
          : Number((o.total || '').replace(/[^0-9.]/g, '') || 0);
      const htva = Number((cleanTotal / 1.21).toFixed(2));
      const vat = Number((cleanTotal - htva).toFixed(2));
      return [
        `"${o.id}"`,
        `"${o.date}"`,
        `"${(o.customer || '').replace(/"/g, '""')}"`,
        `"${o.customerEmail || ''}"`,
        `"${o.customerPhone || ''}"`,
        `"${(o.addrCity || '').replace(/"/g, '""')}"`,
        `"${(o.address || '').replace(/"/g, '""')}"`,
        `"${o.addrCountry || 'BE'}"`,
        `"${cleanTotal.toFixed(2)}"`,
        `"${htva.toFixed(2)}"`,
        `"${vat.toFixed(2)}"`,
        `"${(o.paymentMethod || 'sepa').toUpperCase()}"`,
        `"${o.status || 'pending'}"`,
      ].join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Factures_WeVino_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`${toExport.length} factures TVA belges exportées !`);
  };

  const handleExportXml = () => {
    const toExport =
      selectedOrders.length > 0
        ? filteredInvoices.filter((inv: any) =>
            selectedOrders.includes(inv.supabaseId || inv.id)
          )
        : filteredInvoices;

    if (toExport.length === 0) {
      toast.error('Aucune facture à exporter.');
      return;
    }

    let xmlContent = '<?xml version="1.0" encoding="UTF-8"?>\n<Invoices>\n';
    toExport.forEach((inv: any) => {
      const safeCustomer = (inv.customer || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      xmlContent += `  <Invoice>\n`;
      xmlContent += `    <ID>${inv.id}</ID>\n`;
      xmlContent += `    <Customer>${safeCustomer}</Customer>\n`;
      xmlContent += `    <Date>${inv.date}</Date>\n`;
      xmlContent += `    <Total>${inv.total}</Total>\n`;
      xmlContent += `    <Currency>EUR</Currency>\n`;
      xmlContent += `    <Status>${inv.status}</Status>\n`;
      xmlContent += `  </Invoice>\n`;
    });
    xmlContent += '</Invoices>';

    const blob = new Blob([xmlContent], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Factures_WeVino_${new Date().toISOString().slice(0, 10)}.xml`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Export XML téléchargé (${toExport.length} factures) !`);
  };

  return (
    <div className="space-y-6 pb-12 text-slate-900 max-w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <FileText className="text-[#5E1724]" size={24} /> Factures PDF belges &amp; SEPA
            </h1>
            <span className="text-xs font-black bg-[#5E1724]/10 text-[#5E1724] px-2.5 py-0.5 rounded-full">
              {orders.length} factures
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            Téléchargez les factures TVA belges légales (HTVA / TVAC 21 %, Mollie &amp; SEPA) et exportez des rapports Excel/XML pour votre comptable.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="w-full sm:w-auto h-9 px-3.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          <span>Actualiser</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative w-full lg:max-w-xs xl:max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Rechercher par n° de commande, nom, e-mail, téléphone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs sm:text-sm font-medium focus:outline-none focus:border-[#5E1724] focus:bg-white transition-all placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 justify-start lg:justify-end">
          <ModernSelect
            label="Année"
            value={selectedYear}
            options={yearOptions}
            onChange={(val) => setSelectedYear(val)}
            icon={Calendar}
          />

          <ModernSelect
            label="Mois"
            value={selectedMonth}
            options={MONTHS_FR}
            onChange={(val) => setSelectedMonth(val)}
            icon={Calendar}
          />

          {hasActiveFilters && (
            <button
              onClick={handleResetFilters}
              className="h-9 px-2.5 text-xs font-bold text-red-500 hover:text-red-700 bg-red-50/70 hover:bg-red-100/70 border border-red-200 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
            >
              <X size={13} />
              <span>Réinitialiser</span>
            </button>
          )}

          <div className="hidden sm:block w-px h-6 bg-slate-200 mx-0.5" />

          <button
            onClick={handleExportCsv}
            className="h-9 px-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          >
            <FileSpreadsheet size={14} />
            <span>Exporter Excel {selectedOrders.length > 0 ? `(${selectedOrders.length})` : '(Tout)'}</span>
          </button>

          <button
            onClick={handleExportXml}
            className="h-9 px-3.5 bg-[#190D10] hover:bg-black text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          >
            <FileCode size={14} />
            <span>Exporter XML</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleToggleSelectAll}
            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all shrink-0 cursor-pointer ${
              isAllSelected
                ? 'bg-[#5E1724] border-[#5E1724] text-white'
                : isSomeSelected
                  ? 'bg-[#5E1724]/15 border-[#5E1724] text-[#5E1724]'
                  : 'border-slate-300 bg-white hover:border-slate-400'
            }`}
          >
            {isAllSelected && <Check size={13} strokeWidth={3} />}
            {isSomeSelected && <div className="w-2.5 h-0.5 bg-[#5E1724] rounded" />}
          </button>

          <span
            onClick={handleToggleSelectAll}
            className="text-xs sm:text-sm font-black text-slate-800 cursor-pointer select-none"
          >
            Tout sélectionner ({filteredInvoices.length} factures)
          </span>

          {selectedOrders.length > 0 && (
            <span className="text-xs font-bold text-[#5E1724] bg-[#FAF6F0] border border-[#E6DDD0] px-2.5 py-0.5 rounded-full">
              {selectedOrders.length} sélectionnée{selectedOrders.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {selectedOrders.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap self-end sm:self-auto">
            <button
              onClick={() => setSelectedOrders([])}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Désélectionner
            </button>
            <button
              onClick={handleExportCsv}
              className="h-8 sm:h-9 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <FileSpreadsheet size={13} />
              <span>Exporter Excel ({selectedOrders.length})</span>
            </button>
          </div>
        )}
      </div>

      <div className="space-y-3 sm:space-y-4">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
            <RefreshCw size={24} className="mx-auto text-[#5E1724] animate-spin" />
            <p className="text-xs sm:text-sm font-bold text-slate-600">Chargement des factures...</p>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
            <FileText size={32} className="mx-auto text-slate-300" />
            <h3 className="text-sm sm:text-base font-black text-slate-800">Aucune facture trouvée</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery ? 'Aucune facture ne correspond à votre recherche.' : 'Les commandes de la boutique apparaîtront ici automatiquement.'}
            </p>
          </div>
        ) : (
          filteredInvoices.map((inv) => {
            const targetOrderId = inv.supabaseId || inv.id;
            const isSelected = selectedOrders.includes(targetOrderId);
            const totalNum = Number(inv.totalAmount ?? ((inv.total || '').replace(/[^0-9.]/g, '') || 0));
            const htva = (totalNum / 1.21).toFixed(2);

            return (
              <div
                key={inv.id}
                className={`bg-white rounded-2xl border transition-all p-4 sm:p-5 flex flex-col gap-3.5 relative overflow-hidden shadow-xs hover:shadow-md ${
                  isSelected ? 'border-[#5E1724] ring-1 ring-[#5E1724]' : 'border-slate-200/90'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectInvoice(targetOrderId)}
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                        isSelected
                          ? 'bg-[#5E1724] border-[#5E1724] text-white'
                          : 'border-slate-300 bg-white hover:border-slate-400'
                      }`}
                    >
                      {isSelected && <Check size={13} strokeWidth={3} />}
                    </button>

                    <span className="font-mono text-xs font-black text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 flex items-center gap-1.5">
                      <FileText size={12} className="text-[#5E1724]" />
                      <span>{inv.id}</span>
                    </span>

                    <span className="text-xs font-black text-slate-900 bg-[#FAF6F0] border border-[#E6DDD0] px-2.5 py-1 rounded-lg">
                      {inv.total} <span className="text-[10px] font-bold text-slate-500 ml-1">(HTVA €{htva})</span>
                    </span>

                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md border shrink-0 ${
                        ['paid', 'completed', 'delivered'].includes((inv.status || '').toLowerCase())
                          ? 'text-emerald-800 bg-emerald-100 border-emerald-300'
                          : ['returned', 'refunded', 'cancelled'].includes((inv.status || '').toLowerCase())
                            ? 'text-red-700 bg-red-100 border-red-200'
                            : 'text-[#5E1724] bg-[#5E1724]/10 border-[#5E1724]/20'
                      }`}
                    >
                      {ORDER_STATUS_LABELS[(inv.status || '').toLowerCase()] || inv.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-500 ml-auto sm:ml-0">
                    <Calendar size={13} className="text-slate-400" />
                    <span>{inv.date}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 bg-slate-50/70 rounded-xl border border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-0.5">
                      Destinataire
                    </span>
                    <p className="font-bold text-slate-900">{inv.customer}</p>
                    <p className="text-slate-500 truncate">{inv.customerEmail}</p>
                    {inv.customerPhone && <p className="text-slate-500">{inv.customerPhone}</p>}
                  </div>

                  <div>
                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-0.5">
                      Adresse de facturation
                    </span>
                    <p className="text-slate-700 leading-relaxed truncate">{inv.address || 'Retrait en cave (Liedekerke)'}</p>
                    <p className="text-slate-500">
                      {inv.addrCity || 'Liedekerke'}, {inv.addrCountry || 'BE'}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider block mb-0.5">
                      Paiement &amp; TVA belge
                    </span>
                    <p className="font-bold text-slate-800 uppercase">{inv.paymentMethod || 'SEPA'}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">Document PDF TVA BE 21 % prêt</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <a
                    href={`/api/admin/orders/${targetOrderId}/invoice`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-4 bg-[#5E1724] hover:bg-[#3D0E17] text-white rounded-xl text-xs font-black transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Download size={13} />
                    <span>Télécharger la facture PDF légale</span>
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
