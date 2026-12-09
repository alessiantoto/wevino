'use client';

import { useEffect, useState } from 'react';
import { getShippingRates, updateShippingRate, addShippingRate, deleteShippingRate } from '@/app/actions/shipping-rates';
import { ArrowLeft, Plus, Save, Trash2, Edit2, X, RefreshCw, Package } from 'lucide-react';
import { getCheckoutControls, updateCheckoutControls } from '@/app/actions/admin-settings';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { COUNTRY_SERVICES } from '@/lib/shipping-config';



export function ShippingRatesTable() {
  const [rates, setRates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [isAdding, setIsAdding] = useState(false);
  const [addingCountry, setAddingCountry] = useState<string | null>(null);

  const [checkoutControls, setCheckoutControls] = useState<any>({
    enable_home_delivery: true,
    enable_locker: false,
    enable_cod: true,
    enable_card: false,
  });
  const [savingControls, setSavingControls] = useState(false);

  const countryNames: Record<string, string> = {
    RO: 'Roumanie',
    BG: 'Bulgarie',
    HU: 'Hongrie',
    CZ: 'Tchéquie',
    SK: 'Slovaquie',
    AT: 'Autriche',
    BE: 'Belgique',
    CY: 'Chypre',
    HR: 'Croatie',
    EE: 'Estonie',
    FI: 'Finlande',
    FR: 'France',
    DE: 'Allemagne',
    GR: 'Grèce',
    IT: 'Italie',
    LV: 'Lettonie',
    LT: 'Lituanie',
    LU: 'Luxembourg',
    NL: 'Pays-Bas',
    PL: 'Pologne',
    PT: 'Portugal',
    GB: 'Royaume-Uni',
    SI: 'Slovénie',
    ES: 'Espagne',
    SE: 'Suède',
    DEFAULT: 'Reste du monde'
  };

  useEffect(() => {
    fetchRates();
    getCheckoutControls().then(setCheckoutControls).catch(console.error);
  }, []);

  function fetchRates() {
    setLoading(true);
    getShippingRates()
      .then(data => {
        const filteredData = data.filter((r: any) => !(r.shipping_type === 'pudo' && r.country_code !== 'RO' && r.country_code !== 'DEFAULT'));
        setRates(filteredData);
        setError(null);
      })
      .catch((e: any) => setError(e.message))
      .finally(() => setLoading(false));
  }

  function handleEditClick(rate: any) {
    setEditingId(rate.id);
    setEditForm(rate);
  }

  async function handleSave() {
    try {
      if (isAdding) {
        const newRate = { 
          country_code: editForm.country_code,
          shipping_type: editForm.shipping_type,
          max_weight: editForm.max_weight,
          price_ron: editForm.price_ron,
          price_eur: parseFloat((editForm.price_ron / 5.4).toFixed(2))
        };
        const saved = await addShippingRate(newRate);
        setRates([...rates, saved]);
      } else if (editingId) {
        const updates = { 
          country_code: editForm.country_code,
          shipping_type: editForm.shipping_type,
          max_weight: editForm.max_weight,
          price_ron: editForm.price_ron,
          price_eur: parseFloat((editForm.price_ron / 5.4).toFixed(2))
        };
        const updated = await updateShippingRate(editingId, updates);
        const updatedRates = rates.map(r => r.id === editingId ? updated : r);
        setRates(updatedRates);
      }
      setEditingId(null);
      setIsAdding(false);
      setAddingCountry(null);
      setEditForm({});
      toast.success('Modifications enregistrées !');
    } catch (e: any) {
      toast.error('Erreur lors de l’enregistrement : ' + e.message);
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteShippingRate(id);
      const remainingRates = rates.filter(r => r.id !== id);
      setRates(remainingRates);
      toast.success('Tarif de livraison supprimé.');
    } catch (e: any) {
      toast.error('Erreur lors de la suppression : ' + e.message);
    }
  }

  async function handleToggleControl(key: string, value: boolean) {
    setSavingControls(true);
    try {
      const newControls = { ...checkoutControls, [key]: value };
      setCheckoutControls(newControls);
      await updateCheckoutControls(newControls);
      toast.success('Statut mis à jour');
    } catch (e: any) {
      toast.error('Erreur : ' + e.message);
      setCheckoutControls({ ...checkoutControls });
    } finally {
      setSavingControls(false);
    }
  }

  function handleAddNew(countryCode: string) {
    setIsAdding(true);
    setAddingCountry(countryCode);
    setEditingId(-1);
    setEditForm({
      country_code: countryCode,
      shipping_type: 'hd',
      max_weight: 1,
      price_ron: 0,
      price_eur: 0,
    });
  }

  // Group by country
  const groupedRates = rates.reduce((acc, rate) => {
    if (!acc[rate.country_code]) acc[rate.country_code] = [];
    acc[rate.country_code].push(rate);
    return acc;
  }, {} as Record<string, any[]>);

  // Sort countries: RO first, then alphabetical
  const sortedCountries = Object.keys(groupedRates).sort((a, b) => {
    if (a === 'RO') return -1;
    if (b === 'RO') return 1;
    return (countryNames[a] || a).localeCompare(countryNames[b] || b);
  });

  return (
    <div className="w-full space-y-8">
      <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-200/50 shadow-sm">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Package size={20} className="text-secondary" /> Tarifs de livraison
          </h2>
          <p className="text-slate-500 text-sm mt-1">Gérez les tarifs de transport par pays (en EUR)</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-600 border border-red-200 rounded-2xl">
          Erreur : {error}
        </div>
      )}

      {loading && rates.length === 0 ? (
        <div className="py-20 text-center text-slate-400">
          <Loader2 size={32} className="animate-spin mx-auto mb-4" /> Chargement...
        </div>
      ) : (
        <div className="space-y-6">
          {sortedCountries.map((countryCode) => (
            <div key={countryCode} className="bg-white rounded-3xl border border-slate-200/50 shadow-sm overflow-hidden flex flex-col">
              {/* Country Header */}
              <div className="px-4 sm:px-6 py-4 bg-slate-50 border-b border-slate-200/50 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className={`w-3 h-3 rounded-full ${countryCode === 'RO' ? 'bg-blue-500' : 'bg-rose-500'}`}></span>
                  <h3 className="font-black text-slate-900 text-lg uppercase tracking-wide">
                    {countryNames[countryCode] || countryCode} <span className="text-slate-400 font-medium text-sm">({countryCode})</span>
                  </h3>
                </div>
                <button onClick={() => handleAddNew(countryCode)} className="text-sm font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm">
                  <Plus size={14} /> Tarif
                </button>
              </div>

              {/* Grouped by shipping method */}
              <div className="flex flex-col">
                {(['hd', 'pudo'] as const).map(shippingType => {
                  const ratesForType = groupedRates[countryCode].filter((r: any) => r.shipping_type === shippingType).sort((a: any, b: any) => parseFloat(a.max_weight) - parseFloat(b.max_weight));
                  if (ratesForType.length === 0) return null;

                  return (
                    <div key={shippingType} className="border-b border-slate-100 last:border-0 pb-2">
                      <div className="px-4 sm:px-6 py-3 bg-white flex items-center gap-2">
                        {shippingType === 'hd' ? (
                           <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-md font-bold text-xs uppercase tracking-wider">Livraison à domicile</span>
                        ) : (
                           <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded-md font-bold text-xs uppercase tracking-wider">Point relais (PUDO)</span>
                        )}
                        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                           {COUNTRY_SERVICES[countryCode]?.[shippingType]?.[0]?.name || 'Packeta / Sameday'}
                        </span>
                      </div>
                      <div className="">
                        <table className="w-full text-left text-sm text-slate-600">
                          <thead className="bg-white text-slate-400 font-semibold text-xs tracking-wider">
                            <tr>
                              <th className="px-4 sm:px-6 py-2 w-1/3">Jusqu&apos;à (kg)</th>
                              <th className="px-4 sm:px-6 py-2 w-1/3">Tarif de base</th>
                              <th className="px-4 sm:px-6 py-2 w-1/3">Prix estimé (EUR)</th>
                              <th className="px-4 sm:px-6 py-2 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {ratesForType.map((rate: any) => (
                              <tr key={rate.id} className="hover:bg-slate-50/80 transition-colors group">
                                {editingId === rate.id ? (
                                  <>
                                    <td className="px-4 sm:px-6 py-2">
                                      <div className="relative">
                                        <input type="number" step="0.1" className="w-24 p-2 pr-6 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none font-medium" value={editForm.max_weight} onChange={e => setEditForm({...editForm, max_weight: parseFloat(e.target.value)})} />
                                        <span className="absolute right-3 lg:right-[calc(100%-6rem)] top-2.5 text-xs text-slate-400">kg</span>
                                      </div>
                                    </td>
                                    <td className="px-4 sm:px-6 py-2">
                                      <div className="relative">
                                        <input type="number" step="0.01" className="w-28 p-2 pr-8 border border-blue-200 bg-blue-50 text-blue-700 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none font-bold" value={editForm.price_ron} onChange={e => setEditForm({...editForm, price_ron: parseFloat(e.target.value)})} />
                                        <span className="absolute right-3 lg:right-[calc(100%-7rem)] top-2.5 text-xs text-blue-500 font-bold">base</span>
                                      </div>
                                    </td>
                                    <td className="px-4 sm:px-6 py-2">
                                      <span className="text-slate-400 font-medium text-sm flex items-center gap-1">
                                        €{editForm.price_ron ? (editForm.price_ron / 5.4).toFixed(2) : '0.00'} <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-400">auto</span>
                                      </span>
                                    </td>
                                    <td className="px-4 sm:px-6 py-2 text-right">
                                      <div className="flex items-center justify-end gap-2">
                                        <button onClick={handleSave} className="p-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 shadow-sm shadow-emerald-500/20"><Save size={16} /></button>
                                        <button onClick={() => {setEditingId(null); setIsAdding(false); setAddingCountry(null);}} className="p-2 bg-slate-100 text-slate-500 rounded-lg hover:bg-slate-200"><X size={16} /></button>
                                      </div>
                                    </td>
                                  </>
                                ) : (
                                  <>
                                    <td className="px-4 sm:px-6 py-3 text-sm font-medium text-slate-700">{rate.max_weight} kg</td>
                                    <td className="px-4 sm:px-6 py-3 font-medium text-slate-500 text-sm">{rate.price_ron}</td>
                                    <td className="px-4 sm:px-6 py-3 text-sm sm:text-base font-black text-slate-900">€{rate.price_eur || (rate.price_ron / 5.4).toFixed(2)}</td>
                                    <td className="px-4 sm:px-6 py-3 text-right">
                                      {countryCode === 'RO' ? (
                                        <div className="flex items-center justify-end gap-3">
                                          <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${checkoutControls[shippingType === 'hd' ? 'enable_home_delivery' : 'enable_locker'] ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'}`}>
                                            {checkoutControls[shippingType === 'hd' ? 'enable_home_delivery' : 'enable_locker'] ? 'Actif' : 'Désactivé'}
                                          </span>
                                          <button 
                                            type="button"
                                            onClick={() => handleToggleControl(shippingType === 'hd' ? 'enable_home_delivery' : 'enable_locker', !checkoutControls[shippingType === 'hd' ? 'enable_home_delivery' : 'enable_locker'])}
                                            disabled={savingControls}
                                            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checkoutControls[shippingType === 'hd' ? 'enable_home_delivery' : 'enable_locker'] ? 'bg-emerald-600' : 'bg-slate-300'}`}
                                          >
                                            <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${checkoutControls[shippingType === 'hd' ? 'enable_home_delivery' : 'enable_locker'] ? 'translate-x-5' : 'translate-x-0'}`} />
                                          </button>
                                        </div>
                                      ) : (
                                        <div className="flex items-center justify-end gap-1 sm:gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button onClick={() => handleEditClick(rate)} className="p-2 bg-white border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-50 hover:text-blue-600 shadow-sm"><Edit2 size={14} /></button>
                                          <button onClick={() => handleDelete(rate.id)} className="p-2 bg-white border border-slate-200 text-red-400 rounded-lg hover:bg-red-50 hover:text-red-600 shadow-sm hover:border-red-200"><Trash2 size={14} /></button>
                                        </div>
                                      )}
                                    </td>
                                  </>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add Rate Form */}
              {isAdding && addingCountry === countryCode && editingId === -1 && (
                <div className="bg-blue-50/50 p-4 sm:p-6 border-t border-blue-100">
                  <h4 className="text-sm font-bold text-blue-900 mb-4 flex items-center gap-2"><Plus size={16}/> Ajouter un tarif pour {countryNames[countryCode] || countryCode}</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Service</label>
                      <select className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none font-medium" value={editForm.shipping_type} onChange={e => setEditForm({...editForm, shipping_type: e.target.value})}>
                        <option value="hd">Livraison à domicile</option>
                        {countryCode === 'RO' && <option value="pudo">Point relais (PUDO)</option>}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Poids max (kg)</label>
                      <div className="relative">
                        <input type="number" step="0.1" className="w-full p-2.5 pr-8 border border-slate-200 rounded-xl text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none font-medium" value={editForm.max_weight} onChange={e => setEditForm({...editForm, max_weight: parseFloat(e.target.value)})} />
                        <span className="absolute right-3 top-3 text-xs text-slate-400">kg</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Tarif de base</label>
                      <div className="relative">
                        <input type="number" step="0.01" className="w-full p-2.5 pr-12 border border-blue-200 bg-white text-blue-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none font-bold" value={editForm.price_ron} onChange={e => setEditForm({...editForm, price_ron: parseFloat(e.target.value)})} />
                        <span className="absolute right-3 top-3 text-xs text-blue-500 font-bold">base</span>
                      </div>
                    </div>
                    <div className="flex gap-2 h-[42px]">
                      <button onClick={handleSave} className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 shadow-sm shadow-emerald-500/20 transition-colors">
                        <Save size={16} /> Enregistrer
                      </button>
                      <button onClick={() => {setEditingId(null); setIsAdding(false); setAddingCountry(null);}} className="px-4 flex items-center justify-center bg-white border border-slate-200 text-slate-500 font-bold rounded-xl hover:bg-slate-50 transition-colors">
                        Annuler
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Loader2({ size, className }: { size: number, className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

