"use client";

import type { Product } from "@/lib/api";
import { Plus, Trash2, Tag, ChevronDown, Check } from "lucide-react";
import { useState } from "react";

interface VariantsEditorProps {
  product: Partial<Product>;
  onChange: (field: string, value: any) => void;
}

export function VariantsEditor({ product, onChange }: VariantsEditorProps) {
  // Assuming we edit gummies flavor options
  const variants = product.variants || { label: { ro: 'Aromă', en: 'Flavor' }, options: [], type: 'flavor' };
  const isFlavor = variants.type === 'flavor' || !variants.type; // default to flavor
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);

  const statusOptions = [
    { value: 'in_stock', label: 'În stoc' },
    { value: 'sold_out', label: 'Epuizat' },
  ];

  const handleUpdateOption = (index: number, field: string, value: any) => {
    const newOptions = [...variants.options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    onChange("variants", { ...variants, options: newOptions });
  };

  const handleAddOption = () => {
    const newOptions = [
      ...variants.options, 
      { id: Date.now().toString(), name: { ro: "Nou", en: "New" }, stock_status: "in_stock" as const }
    ];
    onChange("variants", { ...variants, options: newOptions });
  };

  const handleRemoveOption = (index: number) => {
    const newOptions = variants.options.filter((_, i) => i !== index);
    onChange("variants", { ...variants, options: newOptions });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-black text-slate-900">Variante Produs</h3>
          <p className="text-sm text-slate-500 font-medium">Gestionează aromele sau mărimile</p>
        </div>
        <button
          onClick={handleAddOption}
          className="h-10 px-4 rounded-xl bg-slate-900 text-white text-sm font-bold flex items-center gap-2 hover:bg-slate-800 transition-colors"
        >
          <Plus size={16} /> Adaugă Variantă
        </button>
      </div>

      <div className="space-y-4">
        {variants.options.map((opt, idx) => {
          const nameRO = typeof opt.name === 'object' ? opt.name.ro : opt.name;
          const nameEN = typeof opt.name === 'object' ? opt.name.en : opt.name;

          return (
            <div key={idx} className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-start md:items-center">
              {/* Nume */}
              <div className="flex-1 grid grid-cols-2 gap-3 w-full">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Nume (RO)</label>
                  <input 
                    type="text" 
                    value={nameRO || ''}
                    onChange={(e) => handleUpdateOption(idx, "name", { ro: e.target.value, en: nameEN })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Nume (EN)</label>
                  <input 
                    type="text" 
                    value={nameEN || ''}
                    onChange={(e) => handleUpdateOption(idx, "name", { ro: nameRO, en: e.target.value })}
                    className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
                  />
                </div>
              </div>

              {/* Pret specific */}
              <div className="w-full md:w-32">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Preț (opțional)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <Tag size={14} />
                  </span>
                  <input 
                    type="number" 
                    value={opt.price || ''}
                    onChange={(e) => handleUpdateOption(idx, "price", parseFloat(e.target.value) || undefined)}
                    placeholder="RON"
                    className="w-full h-10 pl-8 pr-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
                  />
                </div>
              </div>

              {/* Status */}
              <div className="relative w-full md:w-36">
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Status</label>
                <button 
                  onClick={() => setOpenDropdown(openDropdown === idx ? null : idx)}
                  className="w-full flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-3 h-10 text-sm font-bold text-slate-700 hover:border-[#4A5D23] transition-colors"
                >
                  {statusOptions.find(s => s.value === (opt.stock_status || 'in_stock'))?.label}
                  <ChevronDown size={14} className={`transition-transform ${openDropdown === idx ? 'rotate-180' : ''}`} />
                </button>
                {openDropdown === idx && (
                  <div className="absolute top-full mt-1 right-0 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-20 py-1">
                    {statusOptions.map(option => (
                      <button
                        key={option.value}
                        onClick={() => { handleUpdateOption(idx, 'stock_status', option.value); setOpenDropdown(null); }}
                        className="w-full text-left px-3 py-2 text-sm font-bold hover:bg-slate-50 flex items-center justify-between text-slate-700 hover:text-secondary"
                      >
                        {option.label}
                        {(opt.stock_status || 'in_stock') === option.value && <Check size={14} className="text-secondary" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Culoare (doar pentru Arome) */}
              {isFlavor && (
                <div className="w-full md:w-20">
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block text-center">Culoare</label>
                  <div className="flex justify-center">
                    <label 
                      className="relative w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center cursor-pointer overflow-hidden transition-colors hover:border-[#4A5D23]"
                      style={{ backgroundColor: opt.color || '#e2e8f0' }}
                    >
                      <input 
                        type="color" 
                        value={opt.color || '#e2e8f0'}
                        onChange={(e) => handleUpdateOption(idx, "color", e.target.value)}
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              )}

              <div className="md:pt-5">
                <button 
                  onClick={() => handleRemoveOption(idx)}
                  className="h-10 w-10 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors shrink-0"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}

        {variants.options.length === 0 && (
          <div className="text-center p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
            <p className="text-sm font-bold text-slate-500">Nicio variantă adăugată.</p>
          </div>
        )}
      </div>
    </div>
  );
}
