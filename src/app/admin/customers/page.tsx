"use client";

import { useState, useEffect } from 'react';
import { Search, Loader2, Filter, Edit2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { getAdminCustomers, deleteAdminCustomer, updateAdminCustomer } from '@/app/actions/admin-data';
import { Save, X, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CustomersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Edit State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<{ email: string, name: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [originalEmail, setOriginalEmail] = useState<string | null>(null);

  // Delete Confirmation State
  const [customerToDelete, setCustomerToDelete] = useState<{ email: string, name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const data = await getAdminCustomers();
      const mapped = data.map((c: any) => ({
        id: c.id,
        name: `${c.first_name || ''} ${c.last_name || ''}`.trim() || 'Fără nume',
        email: c.email || 'N/A',
        orders: c.orders || 0,
        spent: c.spent > 0 ? `${c.spent.toFixed(2)} RON` : '0 RON',
        spentNum: c.spent || 0,
        lastActive: new Date(c.created_at).toLocaleDateString('ro-RO')
      }));
      setCustomers(mapped);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleDeleteClick = (customer: any) => {
    setCustomerToDelete({ email: customer.email, name: customer.name });
  };

  const handleConfirmDelete = async () => {
    if (!customerToDelete) return;
    setIsDeleting(true);
    try {
      setOpenMenuId(null);
      await deleteAdminCustomer(customerToDelete.email);
      toast.success(`Clientul ${customerToDelete.email} a fost șters.`);
      setCustomerToDelete(null);
      await fetchCustomers();
    } catch (e: any) {
      toast.error("Eroare la ștergere: " + (e?.message || 'Eroare neașteptată'));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer || !originalEmail) return;

    setIsSubmitting(true);
    try {
      await updateAdminCustomer(originalEmail, editingCustomer);
      toast.success('Datele clientului au fost actualizate!');
      setIsEditModalOpen(false);
      setEditingCustomer(null);
      setOriginalEmail(null);
      fetchCustomers();
    } catch (err: any) {
      toast.error("A apărut o eroare la salvare: " + (err?.message || 'Eroare'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditModal = (customer: any) => {
    setOriginalEmail(customer.email);
    setEditingCustomer({
      email: customer.email,
      name: customer.name
    });
    setIsEditModalOpen(true);
  };
  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesFilter = true;
    if (filterType === 'buyers') matchesFilter = c.orders > 0;
    if (filterType === 'vip') matchesFilter = c.spentNum > 500; // VIP = spent more than 500 RON

    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-secondary" />
      </div>
    );
  }

  return (
    <div className="animate-in fade-in zoom-in-95 duration-700 pb-12 text-slate-900 max-w-6xl mx-auto space-y-8">
      
      {/* 🏁 HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl tracking-tight font-bold text-slate-900">Clienți</h1>
          <p className="text-sm text-slate-500 mt-1">Gestionează baza de date a clienților tăi.</p>
        </div>
      </div>

      {/* 📋 CUSTOMERS TABLE */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Caută client (nume, email)..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-[#4A5D23] transition-colors"
            />
          </div>

          <div className="relative w-full md:w-auto z-20">
            <button 
              onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
              className={`w-full md:w-auto h-9 px-4 border rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2 ${filterType !== 'all' ? "border-[#4A5D23] text-secondary bg-secondary/10" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
            >
              <Filter size={14} /> Filtre
            </button>

            <AnimatePresence>
              {isFilterDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 5, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 5, scale: 0.95 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="absolute top-full right-0 mt-2 w-56 bg-white border border-slate-100 rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] p-2 z-50 flex flex-col gap-1"
                >
                  <button 
                    onClick={() => { setFilterType('all'); setIsFilterDropdownOpen(false); }}
                    className={`text-left px-3 py-2 text-sm font-bold rounded-lg transition-colors ${filterType === 'all' ? 'bg-secondary/10 text-secondary' : 'text-slate-600 hover:bg-slate-50'}`}
                  >
                    Toți clienții
                  </button>
                  <button 
                    onClick={() => { setFilterType('buyers'); setIsFilterDropdownOpen(false); }}
                    className={`text-left px-3 py-2 text-sm font-bold rounded-lg transition-colors ${filterType === 'buyers' ? 'bg-secondary/10 text-secondary' : 'text-slate-600 hover:bg-slate-50'}`}
                  >
                    Clienți cu comenzi
                  </button>
                  <button 
                    onClick={() => { setFilterType('vip'); setIsFilterDropdownOpen(false); }}
                    className={`text-left px-3 py-2 text-sm font-bold rounded-lg transition-colors flex items-center gap-2 ${filterType === 'vip' ? 'bg-secondary/10 text-secondary' : 'text-slate-600 hover:bg-slate-50'}`}
                  >
                    Clienți VIP (&gt; 500 RON)
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 📱 MOBILE VIEW (Cards) */}
        <div className="md:hidden flex flex-col">
          {filteredCustomers.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm font-bold">Nu au fost găsiți clienți.</div>
          ) : (
            filteredCustomers.map((customer, i) => (
              <div key={i} className="p-5 flex flex-col gap-4 bg-white border-b-[8px] border-slate-50 last:border-0 hover:bg-slate-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#f4f6f8] border border-slate-200 flex items-center justify-center font-black text-slate-500 text-sm">
                      {customer.name[0]}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-900 leading-tight">{customer.name}</span>
                      <span className="text-[11px] font-bold text-slate-500 mt-0.5">{customer.email}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button 
                      onClick={() => openEditModal(customer)}
                      className="p-2 text-slate-400 hover:text-secondary hover:bg-secondary/10 rounded-lg transition-colors"
                      title="Editează Client"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button 
                      onClick={() => handleDeleteClick(customer)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Șterge Client"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-1">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Comenzi</span>
                    <span className="text-sm font-black text-slate-700">{customer.orders}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Ultima Activitate</span>
                    <span className="text-xs font-bold text-slate-500">{customer.lastActive}</span>
                  </div>
                </div>
                
                <div className="flex flex-col mt-2 pt-3 border-t border-slate-50">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Cheltuit</span>
                  <span className="text-base font-black text-slate-900 leading-none">{customer.spent}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* 💻 DESKTOP VIEW (Table) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Client</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Comenzi</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Cheltuit</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Ultima Activitate</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">Acțiuni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-sm">Nu au fost găsiți clienți.</td>
                </tr>
              ) : (
                filteredCustomers.map((customer, i) => (
                  <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#f4f6f8] border border-slate-200 flex items-center justify-center font-bold text-slate-500 text-xs">
                          {customer.name[0]}
                        </div>
                        <span className="text-sm font-bold text-slate-900">{customer.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-600">{customer.email}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-slate-700">{customer.orders} comenzi</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-black text-slate-900">{customer.spent}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-slate-500">{customer.lastActive}</span>
                    </td>
                    <td className="px-6 py-4 text-right relative">
                      <div className="flex items-center justify-end gap-1">
                        <button 
                          onClick={() => openEditModal(customer)}
                          className="p-2 text-slate-400 hover:text-secondary hover:bg-secondary/10 rounded-lg transition-colors"
                          title="Editează Client"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteClick(customer)}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Șterge Client"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT MODAL */}
      <AnimatePresence>
        {isEditModalOpen && editingCustomer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                    <Edit2 size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900">Editează Client</h3>
                    <p className="text-xs font-bold text-slate-500 mt-0.5">Modifică numele și adresa de email.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-700 rounded-xl transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <form onSubmit={handleEditSubmit} className="p-6 space-y-5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Nume Complet</label>
                  <input
                    type="text"
                    required
                    value={editingCustomer.name}
                    onChange={(e) => setEditingCustomer({...editingCustomer, name: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23] focus:ring-1 focus:ring-[#4A5D23] transition-all placeholder:font-normal placeholder:text-slate-400"
                    placeholder="Ion Popescu"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Adresă Email</label>
                  <input
                    type="email"
                    required
                    value={editingCustomer.email}
                    onChange={(e) => setEditingCustomer({...editingCustomer, email: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23] focus:ring-1 focus:ring-[#4A5D23] transition-all placeholder:font-normal placeholder:text-slate-400"
                    placeholder="email@exemplu.com"
                  />
                  <p className="text-xs text-slate-500 mt-2">Dacă schimbi email-ul, toate comenzile vor fi asociate noului email.</p>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full px-6 py-3.5 bg-secondary text-black font-bold text-sm rounded-xl hover:bg-[#3B4A1C] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <><Loader2 size={18} className="animate-spin" /> Se salvează...</>
                    ) : (
                      <><Save size={18} /> Salvează Modificările</>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {customerToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6"
            >
              <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mb-4">
                <AlertTriangle size={24} />
              </div>
              <h3 className="text-lg font-black text-slate-900">Șterge Clientul?</h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Ești sigur că vrei să ștergi toate datele și comenzile clientului <span className="font-bold text-slate-800">{customerToDelete.email}</span>? Această acțiune este permanentă.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCustomerToDelete(null)}
                  disabled={isDeleting}
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Anulează
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="flex-1 py-3 px-4 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  Șterge Definitiv
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
