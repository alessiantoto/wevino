"use client";

import { useState } from "react";
import type { Product } from "@/lib/api";
import { Gift, Check, Sparkles, Clock, Flame, Utensils, Palette, Truck, Package, Wine, Leaf, Plus, Trash2, Wand2, Eye, FileText } from "lucide-react";
import Image from "next/image";

interface GeneralInfoTabProps {
  product: Partial<Product>;
  allProducts?: Product[];
  onChange: (field: string, value: any) => void;
}

export function GeneralInfoTab({ product, allProducts = [], onChange }: GeneralInfoTabProps) {
  const nameObj = typeof product.name === 'object' && product.name !== null ? product.name : null;
  const nameFR = nameObj ? (nameObj.fr || '') : (typeof product.name === 'string' ? product.name : '');
  const nameEN = nameObj ? (nameObj.en || '') : '';

  const descObj = typeof product.description === 'object' && product.description !== null ? product.description : null;
  const descFR = descObj ? (descObj.fr || '') : (typeof product.description === 'string' ? product.description : '');
  const descEN = descObj ? (descObj.en || '') : '';

  const advFR = (product.advantages?.fr || []).join('\n');
  const advEN = (product.advantages?.en || []).join('\n');

  const usageFR = (product.usage_signs?.fr || []).join('\n');
  const usageEN = (product.usage_signs?.en || []).join('\n');

  const currentMeta = product.metadata || {};
  const currentIntensity = typeof currentMeta.heat_level === 'number' ? currentMeta.heat_level : 0;
  const ingFR = typeof currentMeta.ingredients === 'string'
    ? currentMeta.ingredients
    : currentMeta.ingredients?.fr || '';
  const ingEN = typeof currentMeta.ingredients === 'object'
    ? currentMeta.ingredients?.en || ''
    : '';
  const varietalName = currentMeta.flavor_name || '';
  const varietalColor = currentMeta.flavor_color || '#5E1724';

  const isPreorder = Boolean(
    product.metadata?.is_preorder ||
    product.badge?.toLowerCase().includes('preorder')
  );

  const [notesLang, setNotesLang] = useState<'fr' | 'en'>('en');
  const [pairingsLang, setPairingsLang] = useState<'fr' | 'en'>('en');
  const [notesRawMode, setNotesRawMode] = useState(false);
  const [pairingsRawMode, setPairingsRawMode] = useState(false);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Nom du produit (FR)</label>
          <input
            type="text"
            value={nameFR || ''}
            onChange={(e) => onChange("name", { ...(nameObj || {}), fr: e.target.value, en: nameEN })}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]"
          />
        </div>
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Nom du produit (EN)</label>
          <input
            type="text"
            value={nameEN || ''}
            onChange={(e) => onChange("name", { ...(nameObj || {}), fr: nameFR, en: e.target.value })}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Prix de vente (EUR TTC)</label>
          <input
            type="number"
            step="0.01"
            value={typeof product.price === 'number' ? product.price : (product.price as any)?.EUR || (product.price as any)?.RON || ''}
            onChange={(e) => onChange("price", parseFloat(e.target.value) || 0)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]"
          />
        </div>
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Ancien prix / Prix barré (EUR)</label>
          <input
            type="number"
            step="0.01"
            value={typeof product.originalPrice === 'number' ? product.originalPrice : (product.originalPrice as any)?.EUR || (product.originalPrice as any)?.RON || ''}
            onChange={(e) => onChange("originalPrice", parseFloat(e.target.value) || undefined)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]"
          />
        </div>
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Domaine / Producteur</label>
          <input
            type="text"
            value={product.brand || product.specs?.producer || ''}
            onChange={(e) => {
              const val = e.target.value;
              onChange("brand", val);
              onChange("specs", { ...(product.specs || {}), producer: val });
            }}
            placeholder="ex. Domaine Rémi Jobard"
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Description courte (FR)</label>
          <textarea
            rows={3}
            value={descFR || ''}
            onChange={(e) => onChange("description", { ...(descObj || {}), fr: e.target.value, en: descEN })}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#5E1724] resize-none"
          />
        </div>
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Description courte (EN)</label>
          <textarea
            rows={3}
            value={descEN || ''}
            onChange={(e) => onChange("description", { ...(descObj || {}), fr: descFR, en: e.target.value })}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#5E1724] resize-none"
          />
        </div>
      </div>

      {/* Structured Tasting Notes & Culinary Pairings Editor */}
      <div className="space-y-6 pt-2">

        {/* 1. Tasting Notes (3 Cards) */}
        <div className="bg-amber-50/40 border border-amber-200/70 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 flex items-center justify-center">
                <Wine size={18} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
                  <span>Notes de dégustation (3 cartes interactives)</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-900 text-[9px] font-black uppercase tracking-wider">
                    Pastille or
                  </span>
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Affichées sous forme de 3 cartes sur la fiche produit. Format recommandé : <strong className="text-slate-700">Titre : Description courte (1 phrase)</strong>.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex bg-white rounded-xl p-0.5 border border-slate-200 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setNotesLang('fr')}
                  className={`px-3 py-1 rounded-lg transition-all ${notesLang === 'fr' ? 'bg-[#5E1724] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  FR
                </button>
                <button
                  type="button"
                  onClick={() => setNotesLang('en')}
                  className={`px-3 py-1 rounded-lg transition-all ${notesLang === 'en' ? 'bg-[#5E1724] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  EN
                </button>
              </div>

              <button
                type="button"
                onClick={() => setNotesRawMode(!notesRawMode)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-1.5"
                title="Basculer entre la vue cartes et le texte brut"
              >
                {notesRawMode ? <Eye size={13} /> : <FileText size={13} />}
                <span>{notesRawMode ? "Vue cartes" : "Texte brut"}</span>
              </button>
            </div>
          </div>

          {/* Quick Presets Buttons */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-800/70 flex items-center gap-1">
              <Wand2 size={12} /> Modèles en 1 clic :
            </span>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.advantages || {};
                onChange("advantages", {
                  ...currentObj,
                  fr: [
                    "Nez: Bouquets de fruits noirs mûrs, violette et subtiles épices boisées.",
                    "Bouche: Ample, structurée et soyeuse avec des tanins parfaitement fondus.",
                    "Finale: Longue, minérale et persistante avec une belle fraîcheur."
                  ],
                  en: [
                    "Nose: Expressive ripe dark berries, violet florals, and subtle oak spice.",
                    "Palate: Full-bodied, structured, and silky with finely integrated tannins.",
                    "Finish: Long, mineral, and lingering with crisp natural freshness."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-amber-900 hover:bg-amber-100 transition-colors"
            >
              Grand Cru Rouge
            </button>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.advantages || {};
                onChange("advantages", {
                  ...currentObj,
                  fr: [
                    "Nez: Agrumes vifs, fleurs blanches, poire fraîche et silex.",
                    "Bouche: Tendue, pure et précise, portée par une minéralité saline.",
                    "Finale: Cristalline, racée et d'une grande longueur."
                  ],
                  en: [
                    "Nose: Crisp citrus zest, white blossoms, fresh pear, and wet flint.",
                    "Palate: Focused, pure, and precise, driven by vibrant saline minerality.",
                    "Finish: Crystalline, poised, and remarkably persistent."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-amber-900 hover:bg-amber-100 transition-colors"
            >
              Premier Cru Blanc
            </button>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.advantages || {};
                onChange("advantages", {
                  ...currentObj,
                  fr: [
                    "Nez: Brioche toastée, pomme verte, noisette grillée et zestes de citron.",
                    "Bouche: Effervescence crémeuse et bulles d'une finesse remarquable.",
                    "Finale: Vive, crayeuse et élégamment désaltérante."
                  ],
                  en: [
                    "Nose: Toasted brioche, green orchard apple, roasted hazelnut, and lemon zest.",
                    "Palate: Creamy mousse with remarkably fine, persistent perlage.",
                    "Finish: Vibrant, chalky, and effortlessly refined."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-amber-900 hover:bg-amber-100 transition-colors"
            >
              Champagne de Prestige
            </button>
          </div>

          {/* Cards Editor or Raw Editor */}
          {notesRawMode ? (
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">
                Texte brut ({notesLang.toUpperCase()}) - Une note par ligne
              </label>
              <textarea
                rows={4}
                value={notesLang === 'fr' ? advFR : advEN}
                onChange={(e) => {
                  const currentObj = product.advantages || {};
                  const lines = e.target.value.split('\n').filter(s => s.trim() !== '');
                  onChange("advantages", { ...currentObj, [notesLang]: lines });
                }}
                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#5E1724]"
                placeholder="Nez : Description des arômes...&#10;Bouche : Description en bouche...&#10;Finale : Description de la finale..."
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              {(() => {
                const rawList: string[] = (product.advantages as any)?.[notesLang] || (notesLang === 'fr' ? (product.advantages as any)?.ro : []) || [];
                const items = rawList.map(str => {
                  const cIdx = str.indexOf(':');
                  if (cIdx > 0 && cIdx < 40) {
                    return { title: str.substring(0, cIdx).trim(), text: str.substring(cIdx + 1).trim() };
                  }
                  return { title: '', text: str.trim() };
                });
                while (items.length < 3) items.push({ title: '', text: '' });

                const defaultTitles = notesLang === 'fr' ? ['Nez', 'Bouche', 'Finale'] : ['Nose', 'Palate', 'Finish'];

                return (
                  <>
                    <div className="grid grid-cols-1 gap-2.5">
                      {items.map((item, idx) => {
                        const displayTitle = item.title || defaultTitles[idx] || `Note ${idx + 1}`;
                        return (
                          <div key={idx} className="bg-white border border-amber-200/80 rounded-2xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shadow-2xs">
                            <div className="flex items-center gap-2 sm:w-36 shrink-0">
                              <span className="w-2 h-2 rounded-full bg-[#C9A875] shrink-0" />
                              <input
                                type="text"
                                value={item.title || ''}
                                placeholder={displayTitle}
                                onChange={(e) => {
                                  const updated = [...items];
                                  updated[idx] = { ...updated[idx], title: e.target.value };
                                  const serialized = updated
                                    .map((it, i) => {
                                      const t = it.title.trim() || defaultTitles[i] || `Note ${i + 1}`;
                                      const tx = it.text.trim();
                                      return tx ? `${t}: ${tx}` : '';
                                    })
                                    .filter(Boolean);
                                  const currentObj = product.advantages || {};
                                  onChange("advantages", { ...currentObj, [notesLang]: serialized });
                                }}
                                className="w-full h-8 px-2.5 bg-amber-50/50 border border-amber-200/80 rounded-lg text-xs font-black uppercase text-amber-950 focus:outline-none focus:border-[#5E1724]"
                              />
                            </div>
                            <div className="flex-1 flex items-center gap-2">
                              <input
                                type="text"
                                value={item.text}
                                placeholder={
                                  idx === 0
                                    ? "ex. Arômes de cassis, bois de cèdre et graphite..."
                                    : idx === 1
                                    ? "ex. Tanins veloutés sur des notes de prune noire et cacao..."
                                    : "ex. Finale longue, minérale et parfaitement équilibrée..."
                                }
                                onChange={(e) => {
                                  const updated = [...items];
                                  updated[idx] = { ...updated[idx], text: e.target.value };
                                  const serialized = updated
                                    .map((it, i) => {
                                      const t = it.title.trim() || defaultTitles[i] || `Note ${i + 1}`;
                                      const tx = it.text.trim();
                                      return tx ? `${t}: ${tx}` : '';
                                    })
                                    .filter(Boolean);
                                  const currentObj = product.advantages || {};
                                  onChange("advantages", { ...currentObj, [notesLang]: serialized });
                                }}
                                className="w-full h-8 px-3 bg-slate-50/80 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:border-[#5E1724]"
                              />
                              {items.length > 3 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = items.filter((_, i) => i !== idx);
                                    const serialized = next
                                      .map((it, i) => {
                                        const t = it.title.trim() || defaultTitles[i] || `Note ${i + 1}`;
                                        const tx = it.text.trim();
                                        return tx ? `${t}: ${tx}` : '';
                                      })
                                      .filter(Boolean);
                                    const currentObj = product.advantages || {};
                                    onChange("advantages", { ...currentObj, [notesLang]: serialized });
                                  }}
                                  className="w-8 h-8 rounded-lg text-red-500 hover:bg-red-50 flex items-center justify-center shrink-0"
                                  title="Supprimer cette carte"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...rawList, `Note ${rawList.length + 1}: `];
                        const currentObj = product.advantages || {};
                        onChange("advantages", { ...currentObj, [notesLang]: next });
                      }}
                      className="text-xs font-bold text-amber-800 hover:text-amber-950 flex items-center gap-1.5 pt-1 cursor-pointer"
                    >
                      <Plus size={14} /> Ajouter une note de dégustation
                    </button>
                  </>
                );
              })()}
            </div>
          )}
        </div>

        {/* 2. Culinary Pairings (4 Cards) */}
        <div className="bg-emerald-50/40 border border-emerald-200/70 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600/15 text-emerald-800 flex items-center justify-center">
                <Leaf size={18} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
                  <span>Accords mets &amp; vins (4 cartes gastronomie)</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-200/80 text-emerald-900 text-[9px] font-black uppercase tracking-wider">
                    Pastille verte
                  </span>
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Affichés en grille 2×2 sur la boutique. Format recommandé : <strong className="text-slate-700">Plat : Courte note d&apos;accord (1 phrase)</strong>.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex bg-white rounded-xl p-0.5 border border-slate-200 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setPairingsLang('fr')}
                  className={`px-3 py-1 rounded-lg transition-all ${pairingsLang === 'fr' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  FR
                </button>
                <button
                  type="button"
                  onClick={() => setPairingsLang('en')}
                  className={`px-3 py-1 rounded-lg transition-all ${pairingsLang === 'en' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  EN
                </button>
              </div>

              <button
                type="button"
                onClick={() => setPairingsRawMode(!pairingsRawMode)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-1.5"
                title="Basculer entre la vue cartes et le texte brut"
              >
                {pairingsRawMode ? <Eye size={13} /> : <FileText size={13} />}
                <span>{pairingsRawMode ? "Vue cartes" : "Texte brut"}</span>
              </button>
            </div>
          </div>

          {/* Quick Presets Buttons */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-900/70 flex items-center gap-1">
              <Wand2 size={12} /> Modèles en 1 clic :
            </span>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.usage_signs || {};
                onChange("usage_signs", {
                  ...currentObj,
                  fr: [
                    "Bœuf & Côte de Bœuf: Idéal avec une entrecôte maturée ou un filet de bœuf rôti.",
                    "Gibier & Volaille: Accompagne à merveille le magret de canard ou le faisan aux cèpes.",
                    "Champignons & Truffes: Parfait sur un risotto crémeux aux cèpes ou à la truffe noire.",
                    "Fromages Affinés: Sublime un Comté affiné 24 mois ou un Brie de Meaux."
                  ],
                  en: [
                    "Beef & Ribeye: Ideal alongside dry-aged entrecôte or roasted beef tenderloin.",
                    "Game & Poultry: Pairs beautifully with duck breast or pheasant with wild mushrooms.",
                    "Mushrooms & Truffles: Superb with creamy porcini risotto or shaved black truffle.",
                    "Aged Cheeses: Elevates 24-month aged Comté, Cantal, or Brie de Meaux."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-100 transition-colors"
            >
              Gastronomie Vin Rouge
            </button>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.usage_signs || {};
                onChange("usage_signs", {
                  ...currentObj,
                  fr: [
                    "Poissons Nobles: Parfait avec un turbot rôti, sole meunière ou bar de ligne.",
                    "Crustacés & Saint-Jacques: Sublime les noix de Saint-Jacques poêlées ou le homard.",
                    "Volailles à la Crème: Accompagne idéalement une volaille de Bresse aux morilles.",
                    "Fromages de Chèvre: Accord classique avec un Crottin de Chavignol affiné."
                  ],
                  en: [
                    "Noble Fish: Perfect with roasted turbot, sole meunière, or wild sea bass.",
                    "Shellfish & Scallops: Elevates pan-seared sea scallops or butter-poached lobster.",
                    "Creamy Poultry: Ideal partner for Bresse chicken with morel cream sauce.",
                    "Goat Cheeses: Classic pairing with aged Crottin de Chavignol or Valençay."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-100 transition-colors"
            >
              Vin Blanc &amp; Fruits de mer
            </button>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.usage_signs || {};
                onChange("usage_signs", {
                  ...currentObj,
                  fr: [
                    "Apéritif de Prestige: Parfait seul à 8–10°C pour ouvrir un dîner d'exception.",
                    "Huîtres & Caviar: Accompagnement raffiné pour les huîtres fines de claire.",
                    "Sushis & Sashimis: La finesse de la bulle nettoie le palais avec élégance.",
                    "Pâtisserie Fine: Superbe avec une tarte fine aux poires ou biscuits sablés."
                  ],
                  en: [
                    "Prestige Aperitif: Stunning served chilled at 8–10°C to open a celebratory evening.",
                    "Oysters & Caviar: Refined companion for fines de claire oysters and delicate roe.",
                    "Sushi & Sashimi: Crisp perlage cleanses the palate alongside raw fish.",
                    "Fine Pastry: Wonderful with pear tartlets or crisp butter sablés."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-100 transition-colors"
            >
              Champagne &amp; Effervescents
            </button>
          </div>

          {/* Cards Editor or Raw Editor */}
          {pairingsRawMode ? (
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">
                Texte brut ({pairingsLang.toUpperCase()}) - Un accord par ligne
              </label>
              <textarea
                rows={5}
                value={pairingsLang === 'fr' ? usageFR : usageEN}
                onChange={(e) => {
                  const currentObj = product.usage_signs || {};
                  const lines = e.target.value.split('\n').filter(s => s.trim() !== '');
                  onChange("usage_signs", { ...currentObj, [pairingsLang]: lines });
                }}
                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#5E1724]"
                placeholder="Bœuf & Côte de Bœuf : Description de l'accord...&#10;Fromages Affinés : Description de l'accord..."
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              {(() => {
                const rawList: string[] = (product.usage_signs as any)?.[pairingsLang] || (pairingsLang === 'fr' ? (product.usage_signs as any)?.ro : []) || [];
                const items = rawList.map(str => {
                  const cIdx = str.indexOf(':');
                  if (cIdx > 0 && cIdx < 40) {
                    return { title: str.substring(0, cIdx).trim(), text: str.substring(cIdx + 1).trim() };
                  }
                  return { title: '', text: str.trim() };
                });
                while (items.length < 4) items.push({ title: '', text: '' });

                const defaultTitles = pairingsLang === 'fr'
                  ? ['Viandes & Gibier', 'Poissons & Fruits de Mer', 'Truffes & Champignons', 'Fromages Affinés']
                  : ['Meats & Game', 'Fish & Shellfish', 'Truffles & Mushrooms', 'Aged Cheeses'];

                return (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {items.map((item, idx) => {
                        const displayTitle = item.title || defaultTitles[idx] || `Accord ${idx + 1}`;
                        return (
                          <div key={idx} className="bg-white border border-emerald-200/80 rounded-2xl p-3 flex flex-col gap-2 shadow-2xs">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 flex-1">
                                <span className="w-2 h-2 rounded-full bg-[#5E1724] shrink-0" />
                                <input
                                  type="text"
                                  value={item.title || ''}
                                  placeholder={displayTitle}
                                  onChange={(e) => {
                                    const updated = [...items];
                                    updated[idx] = { ...updated[idx], title: e.target.value };
                                    const serialized = updated
                                      .map((it, i) => {
                                        const t = it.title.trim() || defaultTitles[i] || `Accord ${i + 1}`;
                                        const tx = it.text.trim();
                                        return tx ? `${t}: ${tx}` : '';
                                      })
                                      .filter(Boolean);
                                    const currentObj = product.usage_signs || {};
                                    onChange("usage_signs", { ...currentObj, [pairingsLang]: serialized });
                                  }}
                                  className="w-full h-7 px-2 bg-emerald-50/50 border border-emerald-200/80 rounded-lg text-xs font-black uppercase text-emerald-950 focus:outline-none focus:border-[#5E1724]"
                                />
                              </div>
                              {items.length > 4 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = items.filter((_, i) => i !== idx);
                                    const serialized = next
                                      .map((it, i) => {
                                        const t = it.title.trim() || defaultTitles[i] || `Accord ${i + 1}`;
                                        const tx = it.text.trim();
                                        return tx ? `${t}: ${tx}` : '';
                                      })
                                      .filter(Boolean);
                                    const currentObj = product.usage_signs || {};
                                    onChange("usage_signs", { ...currentObj, [pairingsLang]: serialized });
                                  }}
                                  className="w-7 h-7 rounded-lg text-red-500 hover:bg-red-50 flex items-center justify-center shrink-0"
                                  title="Supprimer cet accord"
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </div>
                            <textarea
                              rows={2}
                              value={item.text}
                              placeholder="ex. Idéal avec un carré d'agneau rôti ou un Comté affiné..."
                              onChange={(e) => {
                                const updated = [...items];
                                updated[idx] = { ...updated[idx], text: e.target.value };
                                const serialized = updated
                                  .map((it, i) => {
                                    const t = it.title.trim() || defaultTitles[i] || `Accord ${i + 1}`;
                                    const tx = it.text.trim();
                                    return tx ? `${t}: ${tx}` : '';
                                  })
                                  .filter(Boolean);
                                const currentObj = product.usage_signs || {};
                                onChange("usage_signs", { ...currentObj, [pairingsLang]: serialized });
                              }}
                              className="w-full p-2 bg-slate-50/80 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:border-[#5E1724] resize-none"
                            />
                          </div>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...rawList, `Accord ${rawList.length + 1} : `];
                        const currentObj = product.usage_signs || {};
                        onChange("usage_signs", { ...currentObj, [pairingsLang]: next });
                      }}
                      className="text-xs font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1.5 pt-1 cursor-pointer"
                    >
                      <Plus size={14} /> Ajouter un accord culinaire
                    </button>
                  </>
                );
              })()}
            </div>
          )}
        </div>

        {/* 3. Live Storefront Preview */}
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-3">
            <Eye size={15} className="text-[#5E1724]" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-800">
              Aperçu en direct de la boutique (Vue client)
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#5E1724]/15 space-y-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#8A714A] block mb-2">
                Notes de dégustation :
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {((product.advantages as any)?.['fr'] || (product.advantages as any)?.['en'] || [
                  "Nez : Fruits noirs intenses et fines notes boisées.",
                  "Bouche : Texture veloutée et structure équilibrée.",
                  "Finale : Longue, minérale et raffinée."
                ]).slice(0, 3).map((n: string, i: number) => {
                  const cIdx = n.indexOf(':');
                  const t = cIdx > 0 ? n.substring(0, cIdx).trim() : (i === 0 ? 'Nez' : i === 1 ? 'Bouche' : 'Finale');
                  const tx = cIdx > 0 ? n.substring(cIdx + 1).trim() : n;
                  return (
                    <div key={i} className="p-2.5 rounded-xl bg-white border border-[#5E1724]/10 shadow-2xs flex flex-col gap-0.5">
                      <span className="text-[9px] font-black uppercase text-[#8A714A] flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C9A875]" />
                        {t}
                      </span>
                      <p className="text-[11px] text-[#5E1724] font-medium leading-tight line-clamp-2">
                        {tx || "Compléter la description..."}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#5E1724] block mb-2">
                Accords mets &amp; vins :
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {((product.usage_signs as any)?.['fr'] || (product.usage_signs as any)?.['en'] || [
                  "Viandes & Gibier : Idéal avec un agneau rôti ou un magret de canard.",
                  "Fromages Affinés : Sublime un Comté affiné 24 mois."
                ]).slice(0, 4).map((p: string, i: number) => {
                  const cIdx = p.indexOf(':');
                  const t = cIdx > 0 ? p.substring(0, cIdx).trim() : `Accord ${i + 1}`;
                  const tx = cIdx > 0 ? p.substring(cIdx + 1).trim() : p;
                  return (
                    <div key={i} className="p-2.5 rounded-xl bg-white border border-[#5E1724]/10 shadow-2xs flex flex-col gap-0.5">
                      <span className="text-[9px] font-black uppercase text-[#5E1724] flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#5E1724]" />
                        {t}
                      </span>
                      <p className="text-[11px] text-[#5E1724] font-medium leading-tight line-clamp-2">
                        {tx || "Compléter l'accord..."}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Stock</label>
          <input
            type="number"
            value={product.stock_quantity || 0}
            onChange={(e) => onChange("stock_quantity", parseInt(e.target.value) || 0)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]"
          />
        </div>
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Poids (en kg, ex. 1,35 par bouteille)</label>
          <input
            type="number"
            step="0.05"
            value={product.weight || 0}
            onChange={(e) => onChange("weight", parseFloat(e.target.value) || 0)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]"
          />
        </div>
        <div className="col-span-2">
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Badge</label>
          <input
            type="text"
            value={product.badge || ''}
            onChange={(e) => onChange("badge", e.target.value)}
            placeholder="ex. GRAND CRU · RARE, PRÉCOMMANDE, NOUVEAU"
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]"
          />
        </div>
      </div>

      {/* Body / Tannin Intensity Scale */}
      <div className="pt-6 border-t border-slate-200 mt-6 bg-gradient-to-r from-red-50/70 via-amber-50/50 to-rose-50/70 p-6 rounded-3xl border border-red-200/80 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600/15 text-red-600 flex items-center justify-center font-bold shrink-0">
              <Flame size={22} />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <span>Échelle de puissance et de corps (0 - 10)</span>
                {currentIntensity > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black tracking-wider uppercase shadow-xs">
                    {currentIntensity}/10 · {currentIntensity >= 8 ? 'Corsé' : currentIntensity >= 5 ? 'Équilibré' : 'Léger & Vif'}
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Définissez le niveau d&apos;intensité structurelle de cette cuvée. S&apos;affiche sous forme de jauge visuelle sur la fiche produit.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-bold text-slate-600">Valeur directe :</span>
            <input
              type="number"
              min="0"
              max="10"
              value={currentIntensity}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                const clamped = isNaN(val) || val <= 0 ? null : Math.min(10, Math.max(0, val));
                onChange("metadata", {
                  ...currentMeta,
                  heat_level: clamped
                });
              }}
              className="w-16 h-9 px-2 bg-white border border-red-300 rounded-xl text-center text-sm font-black text-red-700 focus:outline-none focus:border-red-500"
            />
          </div>
        </div>

        {/* Quick selection buttons 0 - 10 */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {[
            { level: 0, label: "Aucun (0)" },
            { level: 1, label: "1 · Délicat" },
            { level: 2, label: "2" },
            { level: 3, label: "3" },
            { level: 4, label: "4" },
            { level: 5, label: "5 · Moyen" },
            { level: 6, label: "6" },
            { level: 7, label: "7" },
            { level: 8, label: "8 · Riche" },
            { level: 9, label: "9" },
            { level: 10, label: "10 · Puissant" }
          ].map(({ level, label }) => {
            const isSelected = currentIntensity === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => {
                  onChange("metadata", {
                    ...currentMeta,
                    heat_level: level === 0 ? null : level
                  });
                }}
                className={`h-9 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  isSelected
                    ? level === 0
                      ? "bg-slate-800 text-white shadow-xs"
                      : level <= 4
                        ? "bg-amber-500 text-white shadow-xs scale-105"
                        : level <= 7
                          ? "bg-orange-500 text-white shadow-xs scale-105"
                          : "bg-red-600 text-white shadow-md shadow-red-500/30 scale-105 ring-2 ring-red-400"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Visual Intensity Meter Preview */}
        {currentIntensity > 0 && (
          <div className="bg-white/90 p-3.5 rounded-2xl border border-red-100/90 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-red-900">
              <span className="flex items-center gap-1.5">
                <Flame size={14} className="text-red-600" />
                <span>Aperçu de la jauge d&apos;intensité sur la fiche produit :</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-red-600 font-black">
                {currentIntensity}/10 · {currentIntensity >= 8 ? 'Corsé' : currentIntensity >= 5 ? 'Équilibré' : 'Léger & Vif'}
              </span>
            </div>
            <div className="grid grid-cols-10 gap-1.5 h-2.5 w-full">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((step) => {
                const isFilled = step <= currentIntensity;
                return (
                  <div
                    key={step}
                    className={`h-full rounded-xs transition-all ${
                      isFilled
                        ? step <= 3
                          ? "bg-amber-400"
                          : step <= 7
                            ? "bg-orange-500"
                            : "bg-red-600 shadow-xs shadow-red-500/40"
                        : "bg-slate-200"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Preorder Configuration */}
      <div className="pt-6 border-t border-slate-200 mt-6 bg-amber-50/50 p-6 rounded-3xl border border-amber-200/70">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold transition-colors ${
              isPreorder ? 'bg-amber-500 text-white' : 'bg-amber-100 text-amber-800'
            }`}>
              <Clock size={20} />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <span>Disponibilité en précommande</span>
                {isPreorder && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black tracking-wider uppercase">
                    Actif
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 font-medium">Activez si cette allocation ou ce millésime n&apos;est pas immédiatement en stock en cave et est disponible en précommande</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const meta = product.metadata || {};
              const nextPreorder = !isPreorder;
              onChange("metadata", {
                ...meta,
                is_preorder: nextPreorder,
                preorder_note: meta.preorder_note || "Expédition estimée depuis la cave sous 1 à 2 semaines"
              });
              if (nextPreorder && (!product.badge || product.badge === '')) {
                onChange("badge", "PREORDER");
              } else if (!nextPreorder && product.badge === 'PREORDER') {
                onChange("badge", "");
              }
            }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
              isPreorder
                ? "bg-amber-600 text-white shadow-md shadow-amber-600/20"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            {isPreorder ? "✓ Précommande active" : "+ Activer la précommande"}
          </button>
        </div>

        {isPreorder && (
          <div className="pt-4 mt-4 border-t border-amber-200/60 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase text-amber-900 mb-1 block">
                Note de précommande / Livraison estimée
              </label>
              <input
                type="text"
                value={product.metadata?.preorder_note || ''}
                onChange={(e) => {
                  const meta = product.metadata || {};
                  onChange("metadata", {
                    ...meta,
                    preorder_note: e.target.value
                  });
                }}
                placeholder="ex. Expédition estimée à partir du 20 octobre"
                className="w-full h-10 px-3 bg-white border border-amber-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="flex items-center text-xs text-amber-800/80 font-medium">
              La fiche produit affichera le badge PREORDER, le bouton &laquo;&nbsp;Précommander&nbsp;&raquo; et votre note d&apos;expédition estimée.
            </div>
          </div>
        )}
      </div>

      {/* Collection / Gift Case Configuration */}
      <div className="pt-6 border-t border-slate-200 mt-6 bg-slate-50/70 p-6 rounded-3xl border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
              <Gift size={22} />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Configuration Coffret / Collection</h3>
              <p className="text-xs text-slate-500 font-medium">Activez si ce produit est un coffret multi-bouteilles ou une collection spéciale de cave</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const meta = product.metadata || {};
              const nextIsCol = !(meta.is_collection || product.slug?.startsWith('set-'));
              onChange("metadata", {
                ...meta,
                is_collection: nextIsCol,
                subtitle: meta.subtitle || { fr: "Coffret dégustation · 6 bouteilles × 750 ml", en: "Discovery case · 6 bottles × 750 ml" },
                included_product_slugs: meta.included_product_slugs || []
              });
            }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
              (product.metadata?.is_collection || product.slug?.startsWith('set-'))
                ? "bg-amber-500 text-white shadow-md shadow-amber-500/20"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            {(product.metadata?.is_collection || product.slug?.startsWith('set-')) ? "✓ Coffret / Collection" : "+ Définir comme coffret"}
          </button>
        </div>

        {(product.metadata?.is_collection || product.slug?.startsWith('set-')) && (
          <div className="space-y-5 pt-4 border-t border-slate-200/80">
            {/* Featured on Homepage */}
            <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                  product.metadata?.featured_on_home ? 'bg-amber-500 text-white shadow-sm' : 'bg-amber-100 text-amber-800'
                }`}>
                  <Sparkles size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <span>Mis en avant sur l&apos;accueil (Collections)</span>
                    {product.metadata?.featured_on_home && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-black uppercase tracking-wider">
                        En vedette
                      </span>
                    )}
                  </h4>
                  <p className="text-xs text-slate-500 font-medium">
                    Choisissez si ce coffret apparaît dans la section des collections mises en avant sur la page d&apos;accueil
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const meta = product.metadata || {};
                  const nextFeatured = !meta.featured_on_home;
                  onChange("metadata", {
                    ...meta,
                    featured_on_home: nextFeatured,
                  });
                }}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  product.metadata?.featured_on_home
                    ? "bg-amber-600 text-white shadow-md shadow-amber-600/20"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {product.metadata?.featured_on_home ? "✓ Affiché sur l'accueil" : "+ Mettre en avant"}
              </button>
            </div>

            {/* Free Shipping Included */}
            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                  product.metadata?.free_shipping ? 'bg-emerald-600 text-white shadow-sm' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  <Truck size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <span>Livraison offerte incluse</span>
                    {product.metadata?.free_shipping && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-black uppercase tracking-wider">
                        Activé
                      </span>
                    )}
                  </h4>
                  <p className="text-xs text-slate-500 font-medium">
                    Activez si ce coffret bénéficie toujours de la livraison gratuite quel que soit le montant du panier. Sinon, les seuils standards s&apos;appliquent.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const meta = product.metadata || {};
                  onChange("metadata", {
                    ...meta,
                    free_shipping: !meta.free_shipping,
                  });
                }}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  product.metadata?.free_shipping
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {product.metadata?.free_shipping ? "✓ Livraison gratuite active" : "+ Offrir la livraison"}
              </button>
            </div>

            {/* Original Wooden Case (OWC) Included */}
            <div className="bg-amber-50/50 border border-amber-200/60 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                  product.metadata?.wooden_stand_included !== false ? 'bg-[#5E1724] text-white shadow-sm' : 'bg-slate-100 text-slate-600'
                }`}>
                  <Package size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <span>Caisse bois d&apos;origine (CBO) incluse</span>
                    {product.metadata?.wooden_stand_included !== false && (
                      <span className="px-2 py-0.5 rounded-full bg-[#5E1724] text-white text-[9px] font-black uppercase tracking-wider">
                        Inclus
                      </span>
                    )}
                  </h4>
                  <p className="text-xs text-slate-500 font-medium">
                    Affiche le badge &laquo;&nbsp;+ CBO&nbsp;&raquo; sur la carte produit et les détails de la caisse bois sur la fiche produit.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const meta = product.metadata || {};
                  const nextVal = meta.wooden_stand_included === false ? true : false;
                  onChange("metadata", {
                    ...meta,
                    wooden_stand_included: nextVal,
                  });
                }}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  product.metadata?.wooden_stand_included !== false
                    ? "bg-[#5E1724] text-white shadow-md shadow-[#5E1724]/20"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {product.metadata?.wooden_stand_included !== false ? "✓ Caisse bois incluse" : "Sans caisse bois"}
              </button>
            </div>

            {/* Collection Subtitles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Sous-titre du coffret (FR)</label>
                <input
                  type="text"
                  value={product.metadata?.subtitle?.fr || product.metadata?.subtitle?.ro || ''}
                  onChange={(e) => {
                    const meta = product.metadata || {};
                    onChange("metadata", {
                      ...meta,
                      subtitle: { ...meta.subtitle, fr: e.target.value }
                    });
                  }}
                  placeholder="ex. Coffret dégustation · 6 bouteilles × 750 ml"
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]"
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Sous-titre du coffret (EN)</label>
                <input
                  type="text"
                  value={product.metadata?.subtitle?.en || ''}
                  onChange={(e) => {
                    const meta = product.metadata || {};
                    onChange("metadata", {
                      ...meta,
                      subtitle: { ...meta.subtitle, en: e.target.value }
                    });
                  }}
                  placeholder="ex. Discovery case · 6 bottles × 750 ml"
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]"
                />
              </div>
            </div>

            {/* Included Bottles Selector */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                  <span>Bouteilles / Vins inclus dans ce coffret</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">
                    {(product.metadata?.included_product_slugs || []).length} sélectionné(s) (la carte affiche : {(product.metadata?.included_product_slugs || []).length} × 750 ml)
                  </span>
                </label>
                {(product.metadata?.included_product_slugs || []).length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const meta = product.metadata || {};
                      onChange("metadata", { ...meta, included_product_slugs: [] });
                    }}
                    className="text-[11px] font-bold text-red-500 hover:underline"
                  >
                    Tout désélectionner
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[360px] overflow-y-auto p-2 bg-white rounded-2xl border border-slate-200">
                {allProducts
                  .filter((p) => p.slug !== product.slug && !p.slug.startsWith('set-') && !p.metadata?.is_collection)
                  .map((p) => {
                    const currentSelected = product.metadata?.included_product_slugs || [];
                    const isIncluded = currentSelected.includes(p.slug);
                    const pName = typeof p.name === 'object' ? (p.name.en || p.name.fr || p.name.ro) : p.name;

                    return (
                      <button
                        key={p.slug}
                        type="button"
                        onClick={() => {
                          const meta = product.metadata || {};
                          const currentSlugs: string[] = meta.included_product_slugs || [];
                          const nextSlugs = isIncluded
                            ? currentSlugs.filter((s: string) => s !== p.slug)
                            : [...currentSlugs, p.slug];

                          const currentSubFr = meta.subtitle?.fr || meta.subtitle?.ro || '';
                          const shouldAutoUpdateSub = !currentSubFr || currentSubFr.includes('750 ml') || currentSubFr.includes('250 ml');

                          onChange("metadata", {
                            ...meta,
                            included_product_slugs: nextSlugs,
                            ...(shouldAutoUpdateSub ? {
                              subtitle: {
                                fr: `Coffret dégustation · ${nextSlugs.length} bouteilles × 750 ml${meta.wooden_stand_included !== false ? ' en caisse bois' : ''}`,
                                en: `Discovery case · ${nextSlugs.length} bottles × 750 ml${meta.wooden_stand_included !== false ? ' in wooden case' : ''}`
                              }
                            } : {})
                          });
                        }}
                        className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all ${
                          isIncluded
                            ? "bg-amber-500/10 border-amber-500/40 text-slate-900 shadow-xs"
                            : "bg-slate-50/50 border-slate-200/80 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                          isIncluded ? "bg-amber-500 border-amber-500 text-white" : "border-slate-300 bg-white"
                        }`}>
                          {isIncluded && <Check size={14} strokeWidth={3} />}
                        </div>

                        {p.image && (
                          <div className="w-9 h-9 relative rounded-lg bg-white border border-slate-100 overflow-hidden shrink-0">
                            <Image
                              src={p.image}
                              alt={pName || ''}
                              fill
                              className="object-contain p-0.5"
                            />
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold truncate leading-tight">{pName}</p>
                          <p className="text-[10px] text-slate-400 font-medium">/{p.slug}</p>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Cellar Specifications, Intensity & Composition */}
      <div className="pt-6 border-t border-slate-200 mt-6 bg-rose-50/40 p-6 rounded-3xl border border-rose-200/60 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-600 flex items-center justify-center font-bold">
            <Flame size={22} />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <span>Spécifications de cave &amp; Assemblage</span>
              {currentIntensity > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black tracking-wider uppercase">
                  {currentIntensity}/10 Corps
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Configurez l&apos;échelle visuelle de puissance, l&apos;assemblage des cépages et la pastille de style
            </p>
          </div>
        </div>

        {/* Specific Blend / Composition */}
        <div className="bg-white p-4 rounded-2xl border border-rose-100 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Utensils size={16} className="text-[#5E1724]" />
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
              Assemblage &amp; Notes techniques (Pour l&apos;accordéon technique)
            </h4>
          </div>
          <p className="text-xs text-slate-500">
            Si ce champ est vide, la boutique affiche par défaut &laquo;&nbsp;100 % vin de domaine mis en bouteille au château&nbsp;&raquo;. Pour les cuvées spécifiques, indiquez l&apos;assemblage et l&apos;élevage ci-dessous :
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                Assemblage / Composition (FR)
              </label>
              <textarea
                rows={3}
                value={ingFR}
                onChange={(e) => {
                  onChange("metadata", {
                    ...currentMeta,
                    ingredients: {
                      fr: e.target.value,
                      en: ingEN
                    }
                  });
                }}
                placeholder="ex. 75 % Cabernet Sauvignon, 20 % Merlot, 5 % Petit Verdot · 18 mois en fûts de chêne français..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#5E1724] resize-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                Assemblage / Composition (EN)
              </label>
              <textarea
                rows={3}
                value={ingEN}
                onChange={(e) => {
                  onChange("metadata", {
                    ...currentMeta,
                    ingredients: {
                      fr: ingFR,
                      en: e.target.value
                    }
                  });
                }}
                placeholder="ex. 75% Cabernet Sauvignon, 20% Merlot, 5% Petit Verdot · Aged 18 months in French oak..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#5E1724] resize-none"
              />
            </div>
          </div>
        </div>

        {/* Wine Color / Varietal Swatch */}
        <div className="bg-white p-4 rounded-2xl border border-rose-100 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Palette size={16} className="text-[#C9A875]" />
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
              Style de vin &amp; Couleur de pastille (Pour les badges cépages)
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                Libellé du style / cépage (pour les pastilles)
              </label>
              <input
                type="text"
                value={varietalName}
                onChange={(e) => {
                  onChange("metadata", {
                    ...currentMeta,
                    flavor_name: e.target.value
                  });
                }}
                placeholder="ex. Pinot Noir, Chardonnay, Brut Nature, Barolo"
                className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]"
              />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                Couleur d&apos;accentuation de la pastille (Hex)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={varietalColor}
                  onChange={(e) => {
                    onChange("metadata", {
                      ...currentMeta,
                      flavor_color: e.target.value
                    });
                  }}
                  className="w-10 h-10 p-0.5 rounded-xl border border-slate-200 cursor-pointer bg-slate-50 shrink-0"
                />
                <input
                  type="text"
                  value={varietalColor}
                  onChange={(e) => {
                    onChange("metadata", {
                      ...currentMeta,
                      flavor_color: e.target.value
                    });
                  }}
                  placeholder="#5E1724"
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Origin & Viticulture Details */}
      <div className="pt-6 border-t border-slate-200 mt-6">
        <h3 className="text-sm font-black text-slate-900 mb-4 uppercase tracking-wider">Origine &amp; Détails d&apos;appellation (Caractéristiques)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Vinification / Méthode (FR)</label>
            <input
              type="text"
              value={product.specs?.method?.fr || product.specs?.method?.ro || ''}
              onChange={(e) => onChange("specs", { ...product.specs, method: { ...product.specs?.method, fr: e.target.value } })}
              placeholder="ex. Élevage en fûts de chêne français (18 mois)"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#5E1724]"
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Vinification / Méthode (EN)</label>
            <input
              type="text"
              value={product.specs?.method?.en || ''}
              onChange={(e) => onChange("specs", { ...product.specs, method: { ...product.specs?.method, en: e.target.value } })}
              placeholder="ex. Aged 18 months in French oak barrels"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#5E1724]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Appellation / Origine (FR)</label>
            <input
              type="text"
              value={product.specs?.origin?.fr || product.specs?.origin?.ro || ''}
              onChange={(e) => onChange("specs", { ...product.specs, origin: { ...product.specs?.origin, fr: e.target.value } })}
              placeholder="ex. Meursault 1er Cru, Bourgogne, France"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#5E1724]"
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Appellation / Origine (EN)</label>
            <input
              type="text"
              value={product.specs?.origin?.en || ''}
              onChange={(e) => onChange("specs", { ...product.specs, origin: { ...product.specs?.origin, en: e.target.value } })}
              placeholder="ex. Meursault 1er Cru, Burgundy, France"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#5E1724]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Domaine / Producteur</label>
            <input
              type="text"
              value={product.specs?.producer || product.brand || ''}
              onChange={(e) => {
                const val = e.target.value;
                onChange("brand", val);
                onChange("specs", { ...(product.specs || {}), producer: val });
              }}
              placeholder="ex. Domaine Rémi Jobard"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#5E1724]"
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Degré d&apos;alcool / Temp. de service</label>
            <input
              type="text"
              value={product.specs?.acidity || product.specs?.serving_temp || ''}
              onChange={(e) => onChange("specs", { ...product.specs, acidity: e.target.value })}
              placeholder="ex. 13,5 % vol. · 16–18 °C"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#5E1724]"
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Cépages</label>
            <input
              type="text"
              value={product.specs?.variety || product.specs?.grapes || ''}
              onChange={(e) => onChange("specs", { ...product.specs, variety: e.target.value })}
              placeholder="ex. 100 % Chardonnay"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#5E1724]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
