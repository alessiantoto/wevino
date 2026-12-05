"use client";

import { useState } from "react";
import type { Product } from "@/lib/api";
import { Gift, Check, X, Sparkles, Clock, Flame, Utensils, Palette, Truck, Package, Droplet, Leaf, Plus, Trash2, Wand2, Eye, FileText } from "lucide-react";
import Image from "next/image";

interface GeneralInfoTabProps {
  product: Partial<Product>;
  allProducts?: Product[];
  onChange: (field: string, value: any) => void;
}

export function GeneralInfoTab({ product, allProducts = [], onChange }: GeneralInfoTabProps) {
  const nameRO = typeof product.name === 'object' ? product.name?.ro : product.name;
  const nameEN = typeof product.name === 'object' ? product.name?.en : '';
  
  const descRO = typeof product.description === 'object' ? product.description?.ro : product.description;
  const descEN = typeof product.description === 'object' ? product.description?.en : '';

  const advRO = (product.advantages?.ro || []).join('\n');
  const advEN = (product.advantages?.en || []).join('\n');
  
  const usageRO = (product.usage_signs?.ro || []).join('\n');
  const usageEN = (product.usage_signs?.en || []).join('\n');

  const currentMeta = product.metadata || {};
  const currentHeat = typeof currentMeta.heat_level === 'number' ? currentMeta.heat_level : 0;
  const ingRO = typeof currentMeta.ingredients === 'string' 
    ? currentMeta.ingredients 
    : currentMeta.ingredients?.ro || '';
  const ingEN = typeof currentMeta.ingredients === 'object' 
    ? currentMeta.ingredients?.en || '' 
    : '';
  const flavorName = currentMeta.flavor_name || '';
  const flavorColor = currentMeta.flavor_color || '#DC2626';

  const isPreorder = Boolean(
    product.metadata?.is_preorder || 
    product.badge?.toLowerCase().includes('precomand')
  );

  const [notesLang, setNotesLang] = useState<'ro' | 'en'>('ro');
  const [pairingsLang, setPairingsLang] = useState<'ro' | 'en'>('ro');
  const [notesRawMode, setNotesRawMode] = useState(false);
  const [pairingsRawMode, setPairingsRawMode] = useState(false);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Nume Produs (RO)</label>
          <input 
            type="text" 
            value={nameRO || ''}
            onChange={(e) => onChange("name", { ro: e.target.value, en: nameEN })}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
          />
        </div>
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Nume Produs (EN)</label>
          <input 
            type="text" 
            value={nameEN || ''}
            onChange={(e) => onChange("name", { ro: nameRO, en: e.target.value })}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Preț de Vânzare (Curent)</label>
          <input 
            type="number" 
            value={typeof product.price === 'number' ? product.price : (product.price as any)?.RON || ''}
            onChange={(e) => onChange("price", parseFloat(e.target.value) || 0)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
          />
        </div>
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Preț Întreg / Vechi (pt. tăiere)</label>
          <input 
            type="number" 
            value={typeof product.originalPrice === 'number' ? product.originalPrice : (product.originalPrice as any)?.RON || ''}
            onChange={(e) => onChange("originalPrice", parseFloat(e.target.value) || undefined)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
          />
        </div>
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Producător / Brand</label>
          <input 
            type="text" 
            value={product.brand || product.specs?.producer || ''}
            onChange={(e) => {
              const val = e.target.value;
              onChange("brand", val);
              onChange("specs", { ...(product.specs || {}), producer: val });
            }}
            placeholder="Ex: Aceites Peset"
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Descriere Scurtă (RO)</label>
          <textarea 
            rows={3}
            value={descRO || ''}
            onChange={(e) => onChange("description", { ro: e.target.value, en: descEN })}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23] resize-none"
          />
        </div>
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Descriere Scurtă (EN)</label>
          <textarea 
            rows={3}
            value={descEN || ''}
            onChange={(e) => onChange("description", { ro: descRO, en: e.target.value })}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23] resize-none"
          />
        </div>
      </div>

      {/* ─── Structured Tasting Notes & Culinary Pairings Editor ─── */}
      <div className="space-y-6 pt-2">

        {/* 1. Note de Degustare (3 Carduri) */}
        <div className="bg-amber-50/40 border border-amber-200/70 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 flex items-center justify-center">
                <Droplet size={18} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
                  <span>Note de Degustare (3 Carduri Interactive)</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-900 text-[9px] font-black uppercase tracking-wider">
                    Punct Auriu
                  </span>
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Apar ca 3 carduri elegante pe site. Formatul recomandat este: <strong className="text-slate-700">Titlu: Descriere scurtă (1 frază)</strong>.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex bg-white rounded-xl p-0.5 border border-slate-200 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setNotesLang('ro')}
                  className={`px-3 py-1 rounded-lg transition-all ${notesLang === 'ro' ? 'bg-[#4A5D23] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  🇷🇴 RO
                </button>
                <button
                  type="button"
                  onClick={() => setNotesLang('en')}
                  className={`px-3 py-1 rounded-lg transition-all ${notesLang === 'en' ? 'bg-[#4A5D23] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  🇬🇧 EN
                </button>
              </div>

              <button
                type="button"
                onClick={() => setNotesRawMode(!notesRawMode)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-1.5"
                title="Comută între carduri și text brut"
              >
                {notesRawMode ? <Eye size={13} /> : <FileText size={13} />}
                <span>{notesRawMode ? "Mod Carduri" : "Mod Text"}</span>
              </button>
            </div>
          </div>

          {/* Quick Presets Buttons */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-800/70 flex items-center gap-1">
              <Wand2 size={12} /> Șabloane 1-Click:
            </span>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.advantages || {};
                onChange("advantages", {
                  ...currentObj,
                  ro: [
                    "Aromă: Măsline proaspete și infuzie curată de plante, fără arome sintetice.",
                    "Gust: Plin, echilibrat și catifelat, cu gust clar de măsline presate la rece.",
                    "Postgust: Curat, plăcut și persistent, fără senzație uleioasă grea."
                  ],
                  en: [
                    "Aroma: Fresh olives and clean herbal infusion, free of artificial flavorings.",
                    "Taste: Full, balanced and silky, with pure cold-pressed olive flavor.",
                    "Finish: Clean, pleasant and lingering, without oily heaviness."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-amber-900 hover:bg-amber-100 transition-colors"
            >
              🌿 Ulei Aromatizat
            </button>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.advantages || {};
                onChange("advantages", {
                  ...currentObj,
                  ro: [
                    "Aromă: Miros proaspăt de frunze de măslin, migdale crude și anghinare.",
                    "Gust: Echilibru impecabil: gust verde de măsline proaspete, amăreală fină plăcută și iuțeală discretă pe gât.",
                    "Postgust: Catifelat, lung și curat, fără senzație grasă."
                  ],
                  en: [
                    "Aroma: Fresh olive leaves, green almonds, and subtle artichoke notes.",
                    "Taste: Masterful balance: fresh green fruitiness, gentle bitterness, and a crisp peppery finish.",
                    "Finish: Silky, clean and long-lasting, leaving no greasy feeling."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-amber-900 hover:bg-amber-100 transition-colors"
            >
              👑 Soi Pur / Farga
            </button>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.advantages || {};
                onChange("advantages", {
                  ...currentObj,
                  ro: [
                    "Aromă: Miros direct de ardei iute uscat și măsline verzi presate la rece.",
                    "Gust: Iuțeală curată și progresivă, care lasă să se simtă și gustul bun al uleiului.",
                    "Postgust: Cald și stimulant, lasă o senzație plăcută pe buze și cerul gurii."
                  ],
                  en: [
                    "Aroma: Bold aroma of dried chilies and cold-pressed green olives.",
                    "Taste: Clean, progressive heat that blooms without overpowering the olive oil.",
                    "Finish: Warm and stimulating, leaving a pleasant glow on the palate."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-amber-900 hover:bg-amber-100 transition-colors"
            >
              🌶️ Picant / Chilli
            </button>
          </div>

          {/* Cards Editor or Raw Editor */}
          {notesRawMode ? (
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">
                Text Brut ({notesLang.toUpperCase()}) - Fiecare rând pe un rând nou
              </label>
              <textarea
                rows={4}
                value={notesLang === 'ro' ? advRO : advEN}
                onChange={(e) => {
                  const currentObj = product.advantages || {};
                  const lines = e.target.value.split('\n').filter(s => s.trim() !== '');
                  onChange("advantages", { ...currentObj, [notesLang]: lines });
                }}
                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23]"
                placeholder="Aromă: Descriere aromă...&#10;Gust: Descriere gust...&#10;Postgust: Descriere postgust..."
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              {(() => {
                const rawList: string[] = (product.advantages as any)?.[notesLang] || [];
                const items = rawList.map(str => {
                  const cIdx = str.indexOf(':');
                  if (cIdx > 0 && cIdx < 40) {
                    return { title: str.substring(0, cIdx).trim(), text: str.substring(cIdx + 1).trim() };
                  }
                  return { title: '', text: str.trim() };
                });
                while (items.length < 3) items.push({ title: '', text: '' });

                const defaultTitles = notesLang === 'ro' ? ['Aromă', 'Gust', 'Postgust'] : ['Aroma', 'Taste', 'Finish'];

                return (
                  <>
                    <div className="grid grid-cols-1 gap-2.5">
                      {items.map((item, idx) => {
                        const displayTitle = item.title || defaultTitles[idx] || `Notă ${idx + 1}`;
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
                                      const t = it.title.trim() || defaultTitles[i] || `Notă ${i + 1}`;
                                      const tx = it.text.trim();
                                      return tx ? `${t}: ${tx}` : '';
                                    })
                                    .filter(Boolean);
                                  const currentObj = product.advantages || {};
                                  onChange("advantages", { ...currentObj, [notesLang]: serialized });
                                }}
                                className="w-full h-8 px-2.5 bg-amber-50/50 border border-amber-200/80 rounded-lg text-xs font-black uppercase text-amber-950 focus:outline-none focus:border-[#4A5D23]"
                              />
                            </div>
                            <div className="flex-1 flex items-center gap-2">
                              <input
                                type="text"
                                value={item.text}
                                placeholder={
                                  idx === 0
                                    ? "Ex: Note intense de trufe negre și pământ reavăn de pădure..."
                                    : idx === 1
                                    ? "Ex: Bogat, rotund și plin de savoare umami, pe o bază fină de măsline..."
                                    : "Ex: Persistent și cald, lasă un gust plăcut pe cerul gurii..."
                                }
                                onChange={(e) => {
                                  const updated = [...items];
                                  updated[idx] = { ...updated[idx], text: e.target.value };
                                  const serialized = updated
                                    .map((it, i) => {
                                      const t = it.title.trim() || defaultTitles[i] || `Notă ${i + 1}`;
                                      const tx = it.text.trim();
                                      return tx ? `${t}: ${tx}` : '';
                                    })
                                    .filter(Boolean);
                                  const currentObj = product.advantages || {};
                                  onChange("advantages", { ...currentObj, [notesLang]: serialized });
                                }}
                                className="w-full h-8 px-3 bg-slate-50/80 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23]"
                              />
                              {items.length > 3 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = items.filter((_, i) => i !== idx);
                                    const serialized = next
                                      .map((it, i) => {
                                        const t = it.title.trim() || defaultTitles[i] || `Notă ${i + 1}`;
                                        const tx = it.text.trim();
                                        return tx ? `${t}: ${tx}` : '';
                                      })
                                      .filter(Boolean);
                                    const currentObj = product.advantages || {};
                                    onChange("advantages", { ...currentObj, [notesLang]: serialized });
                                  }}
                                  className="w-8 h-8 rounded-lg text-red-500 hover:bg-red-50 flex items-center justify-center shrink-0"
                                  title="Șterge acest card"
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
                        const next = [...rawList, `Notă ${rawList.length + 1}: `];
                        const currentObj = product.advantages || {};
                        onChange("advantages", { ...currentObj, [notesLang]: next });
                      }}
                      className="text-xs font-bold text-amber-800 hover:text-amber-950 flex items-center gap-1.5 pt-1 cursor-pointer"
                    >
                      <Plus size={14} /> Adaugă încă o notă de degustare
                    </button>
                  </>
                );
              })()}
            </div>
          )}
        </div>

        {/* 2. Recomandări Culinare (4 Carduri) */}
        <div className="bg-emerald-50/40 border border-emerald-200/70 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600/15 text-emerald-800 flex items-center justify-center">
                <Leaf size={18} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-slate-900 flex items-center gap-2">
                  <span>Recomandări Culinare (4 Asocieri Gastronomice)</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-200/80 text-emerald-900 text-[9px] font-black uppercase tracking-wider">
                    Punct Verde
                  </span>
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Apar într-o grilă 2x2 armonioasă pe site. Formatul recomandat: <strong className="text-slate-700">Titlu Preparat: Recomandare scurtă (1 frază)</strong>.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex bg-white rounded-xl p-0.5 border border-slate-200 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setPairingsLang('ro')}
                  className={`px-3 py-1 rounded-lg transition-all ${pairingsLang === 'ro' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  🇷🇴 RO
                </button>
                <button
                  type="button"
                  onClick={() => setPairingsLang('en')}
                  className={`px-3 py-1 rounded-lg transition-all ${pairingsLang === 'en' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  🇬🇧 EN
                </button>
              </div>

              <button
                type="button"
                onClick={() => setPairingsRawMode(!pairingsRawMode)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-1.5"
                title="Comută între carduri și text brut"
              >
                {pairingsRawMode ? <Eye size={13} /> : <FileText size={13} />}
                <span>{pairingsRawMode ? "Mod Carduri" : "Mod Text"}</span>
              </button>
            </div>
          </div>

          {/* Quick Presets Buttons */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-900/70 flex items-center gap-1">
              <Wand2 size={12} /> Șabloane 1-Click:
            </span>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.usage_signs || {};
                onChange("usage_signs", {
                  ...currentObj,
                  ro: [
                    "Paste & Risotto: Câteva picături direct în farfurie peste tagliatelle cu ciuperci sau un risotto cald.",
                    "Ouă & Mic Dejun: Merge excelent peste o omletă simplă, ouă ochiuri sau poșate la micul dejun.",
                    "Fripturi & Grătar: Picurat la final peste mușchiuleț de vită sau friptură suculentă la tigaie.",
                    "Brânzeturi & Bruschete: Pune în valoare o burrata proaspătă sau bruschetele calde cu ciuperci."
                  ],
                  en: [
                    "Pasta & Risotto: A few drops over hot wild mushroom tagliatelle or creamy risotto.",
                    "Eggs & Breakfast: Incredible over simple scrambled, fried, or poached eggs.",
                    "Steaks & Grilled Meats: Drizzle over pan-seared beef tenderloin or juicy ribeye right before serving.",
                    "Cheeses & Bruschetta: Elevates fresh burrata, artisan cheeses, and warm mushroom toast."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-100 transition-colors"
            >
              🍄 Gourmet (Trufe, Hribi)
            </button>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.usage_signs || {};
                onChange("usage_signs", {
                  ...currentObj,
                  ro: [
                    "Cartofi la Cuptor: Asocierea clasică: stropește cartofii aurii imediat ce i-ai scos din cuptor.",
                    "Fripturi la Tavă: Merge minunat la carnea de miel la tavă sau fripturi rumenite la grătar.",
                    "Salate & Caprese: Se potrivește de minune cu roșii proaspete, mozzarella di bufala și sare mare.",
                    "Pâine Caldă & Focaccia: Unge o focaccia fierbinte cu sare mare sau folosește-l ca dip pentru pâine."
                  ],
                  en: [
                    "Roast Potatoes: The classic match: drizzle over crispy golden potatoes fresh out of the oven.",
                    "Roast Lamb & Beef: Superb on slow-roasted lamb, pork chops, or grilled steaks.",
                    "Salads & Caprese: Beautiful match with fresh tomatoes, buffalo mozzarella, and sea salt flakes.",
                    "Focaccia & Bread: Brush over warm sea-salt focaccia or serve as an artisan bread dip."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-100 transition-colors"
            >
              🌿 Ierburi Mediteraneene
            </button>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.usage_signs || {};
                onChange("usage_signs", {
                  ...currentObj,
                  ro: [
                    "Pizza Diavola: Stropește feliile fierbinți de pizza pentru o iuțeală perfect distribuită.",
                    "Paste Arrabbiata: Câteva picături în sosul de roșii cu usturoi și pătrunjel proaspăt.",
                    "Marinate de Grătar: Pentru uns aripioare rumenite, coaste de porc sau pulpe la grătar.",
                    "Ciorbe & Mâncăruri: Înlocuiește perfect ardeiul iute clasic la o ciorbă caldă sau gulaș."
                  ],
                  en: [
                    "Pizza Diavola: Drizzle over hot pepperoni pizza for perfectly balanced heat.",
                    "Arrabbiata Pasta: A few drops into tomato sauces with garlic and fresh parsley.",
                    "BBQ Marinade: Brush onto crispy chicken wings, pork ribs, or grilled skewers.",
                    "Hearty Soups: The ideal substitute for fresh chili in beef goulash or hot soups."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-100 transition-colors"
            >
              🌶️ Picant (Chilli, Cayenne)
            </button>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.usage_signs || {};
                onChange("usage_signs", {
                  ...currentObj,
                  ro: [
                    "Pește la Grătar: Imbatabil peste somon, păstrăv, doradă sau biban de mare la grătar.",
                    "Salate Verzi: Faci rapid un dressing delicios doar amestecând uleiul cu puțină sare.",
                    "Piept de Pui la Grătar: Unge carnea albă înainte sau după frigere ca să rămână fragedă.",
                    "Deserturi & Prăjituri: Pune câteva picături în aluatul de chec, peste negrese sau pe înghețată."
                  ],
                  en: [
                    "Grilled Fish: Exceptional on salmon, trout, sea bream, or grilled sea bass.",
                    "Crisp Salads: Whisk with sea salt for an effortless, vibrant salad dressing.",
                    "Grilled Poultry: Brush onto chicken or turkey breast to keep it tender and juicy.",
                    "Baking & Desserts: Whisk into olive oil cakes, brownie batter, or over vanilla ice cream."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-100 transition-colors"
            >
              🍋 Citrice (Lămâie, Portocală)
            </button>
            <button
              type="button"
              onClick={() => {
                const currentObj = product.usage_signs || {};
                onChange("usage_signs", {
                  ...currentObj,
                  ro: [
                    "Pâine cu Maia & Sare: Cel mai bun mod de a-l gusta: simplu, pe pâine caldă cu maia și fulgi de sare.",
                    "Salate Proaspete: Peste salate verzi, rucola, roșii de grădină și carpaccio de vită.",
                    "Pește Alb la Grătar: Câteva picături turnate peste doradă sau biban la grătar chiar înainte de servire.",
                    "Brânzeturi Maturate: Se potrivește de minune cu brânză maturată de oaie sau capră."
                  ],
                  en: [
                    "Sourdough & Flaky Salt: The best way to enjoy it: simply drizzled over warm bread with sea salt.",
                    "Fresh Greens & Salads: Elevates baby arugula, ripe heirloom tomatoes, and beef carpaccio.",
                    "Grilled Fish: Drizzle over grilled sea bream, sea bass, or steamed cod right before serving.",
                    "Aged Cheeses: Stunning companion for aged sheep, goat, or pecorino cheeses."
                  ]
                });
              }}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-900 hover:bg-emerald-100 transition-colors"
            >
              🥖 Ulei Pur (Farga, 1L)
            </button>
          </div>

          {/* Cards Editor or Raw Editor */}
          {pairingsRawMode ? (
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">
                Text Brut ({pairingsLang.toUpperCase()}) - Fiecare rând pe un rând nou
              </label>
              <textarea
                rows={5}
                value={pairingsLang === 'ro' ? usageRO : usageEN}
                onChange={(e) => {
                  const currentObj = product.usage_signs || {};
                  const lines = e.target.value.split('\n').filter(s => s.trim() !== '');
                  onChange("usage_signs", { ...currentObj, [pairingsLang]: lines });
                }}
                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23]"
                placeholder="Paste & Risotto: Descriere asociere...&#10;Carne & Grătar: Descriere asociere..."
              />
            </div>
          ) : (
            <div className="space-y-2.5">
              {(() => {
                const rawList: string[] = (product.usage_signs as any)?.[pairingsLang] || [];
                const items = rawList.map(str => {
                  const cIdx = str.indexOf(':');
                  if (cIdx > 0 && cIdx < 40) {
                    return { title: str.substring(0, cIdx).trim(), text: str.substring(cIdx + 1).trim() };
                  }
                  return { title: '', text: str.trim() };
                });
                while (items.length < 4) items.push({ title: '', text: '' });

                const defaultTitles = pairingsLang === 'ro'
                  ? ['Paste & Risotto', 'Carne & Grătar', 'Preparate cu Ouă', 'Brânzeturi & Tapas']
                  : ['Pasta & Risotto', 'Meat & Grill', 'Egg Dishes', 'Cheeses & Tapas'];

                return (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {items.map((item, idx) => {
                        const displayTitle = item.title || defaultTitles[idx] || `Asociere ${idx + 1}`;
                        return (
                          <div key={idx} className="bg-white border border-emerald-200/80 rounded-2xl p-3 flex flex-col gap-2 shadow-2xs">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 flex-1">
                                <span className="w-2 h-2 rounded-full bg-[#4A5D23] shrink-0" />
                                <input
                                  type="text"
                                  value={item.title || ''}
                                  placeholder={displayTitle}
                                  onChange={(e) => {
                                    const updated = [...items];
                                    updated[idx] = { ...updated[idx], title: e.target.value };
                                    const serialized = updated
                                      .map((it, i) => {
                                        const t = it.title.trim() || defaultTitles[i] || `Asociere ${i + 1}`;
                                        const tx = it.text.trim();
                                        return tx ? `${t}: ${tx}` : '';
                                      })
                                      .filter(Boolean);
                                    const currentObj = product.usage_signs || {};
                                    onChange("usage_signs", { ...currentObj, [pairingsLang]: serialized });
                                  }}
                                  className="w-full h-7 px-2 bg-emerald-50/50 border border-emerald-200/80 rounded-lg text-xs font-black uppercase text-emerald-950 focus:outline-none focus:border-[#4A5D23]"
                                />
                              </div>
                              {items.length > 4 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = items.filter((_, i) => i !== idx);
                                    const serialized = next
                                      .map((it, i) => {
                                        const t = it.title.trim() || defaultTitles[i] || `Asociere ${i + 1}`;
                                        const tx = it.text.trim();
                                        return tx ? `${t}: ${tx}` : '';
                                      })
                                      .filter(Boolean);
                                    const currentObj = product.usage_signs || {};
                                    onChange("usage_signs", { ...currentObj, [pairingsLang]: serialized });
                                  }}
                                  className="w-7 h-7 rounded-lg text-red-500 hover:bg-red-50 flex items-center justify-center shrink-0"
                                  title="Șterge această asociere"
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </div>
                            <textarea
                              rows={2}
                              value={item.text}
                              placeholder="Ex: Câteva picături direct în farfurie înainte de servire..."
                              onChange={(e) => {
                                const updated = [...items];
                                updated[idx] = { ...updated[idx], text: e.target.value };
                                const serialized = updated
                                  .map((it, i) => {
                                    const t = it.title.trim() || defaultTitles[i] || `Asociere ${i + 1}`;
                                    const tx = it.text.trim();
                                    return tx ? `${t}: ${tx}` : '';
                                  })
                                  .filter(Boolean);
                                const currentObj = product.usage_signs || {};
                                onChange("usage_signs", { ...currentObj, [pairingsLang]: serialized });
                              }}
                              className="w-full p-2 bg-slate-50/80 border border-slate-200 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23] resize-none"
                            />
                          </div>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...rawList, `Asociere ${rawList.length + 1}: `];
                        const currentObj = product.usage_signs || {};
                        onChange("usage_signs", { ...currentObj, [pairingsLang]: next });
                      }}
                      className="text-xs font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1.5 pt-1 cursor-pointer"
                    >
                      <Plus size={14} /> Adaugă încă o asociere culinară
                    </button>
                  </>
                );
              })()}
            </div>
          )}
        </div>

        {/* 3. Previzualizare Live Magazin */}
        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-3">
            <Eye size={15} className="text-[#4A5D23]" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-800">
              Previzualizare Live pe Site (Cum văd clienții)
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#4A5D23]/15 space-y-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#8A714A] block mb-2">
                💧 Note de Degustare:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {((product.advantages as any)?.['ro'] || [
                  "Aromă: Buchet nobil și intens de măsline.",
                  "Gust: Textură mătăsoasă și fină.",
                  "Postgust: Persistent și curat."
                ]).slice(0, 3).map((n: string, i: number) => {
                  const cIdx = n.indexOf(':');
                  const t = cIdx > 0 ? n.substring(0, cIdx).trim() : (i === 0 ? 'Aromă' : i === 1 ? 'Gust' : 'Postgust');
                  const tx = cIdx > 0 ? n.substring(cIdx + 1).trim() : n;
                  return (
                    <div key={i} className="p-2.5 rounded-xl bg-white border border-[#4A5D23]/10 shadow-2xs flex flex-col gap-0.5">
                      <span className="text-[9px] font-black uppercase text-[#8A714A] flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#C9A875]" />
                        {t}
                      </span>
                      <p className="text-[11px] text-[#3A4D13] font-medium leading-tight line-clamp-2">
                        {tx || "Completează descrierea..."}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#3A4D13] block mb-2">
                🌿 Recomandări Culinare:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {((product.usage_signs as any)?.['ro'] || [
                  "Paste & Risotto: Câteva picături direct în farfurie.",
                  "Carne & Grătar: Finisaj spectaculos peste friptură."
                ]).slice(0, 4).map((p: string, i: number) => {
                  const cIdx = p.indexOf(':');
                  const t = cIdx > 0 ? p.substring(0, cIdx).trim() : `Asociere ${i + 1}`;
                  const tx = cIdx > 0 ? p.substring(cIdx + 1).trim() : p;
                  return (
                    <div key={i} className="p-2.5 rounded-xl bg-white border border-[#4A5D23]/10 shadow-2xs flex flex-col gap-0.5">
                      <span className="text-[9px] font-black uppercase text-[#4A5D23] flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4A5D23]" />
                        {t}
                      </span>
                      <p className="text-[11px] text-[#3A4D13] font-medium leading-tight line-clamp-2">
                        {tx || "Completează asocierea..."}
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
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Stoc</label>
          <input 
            type="number" 
            value={product.stock_quantity || 0}
            onChange={(e) => onChange("stock_quantity", parseInt(e.target.value) || 0)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
          />
        </div>
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Greutate (în grame, ex: 1000 pt 1kg)</label>
          <input 
            type="number" 
            value={product.weight || 0}
            onChange={(e) => onChange("weight", parseInt(e.target.value) || 0)}
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
          />
        </div>
        <div className="col-span-2">
          <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Insignă (Badge)</label>
          <input 
            type="text" 
            value={product.badge || ''}
            onChange={(e) => onChange("badge", e.target.value)}
            placeholder="Ex: PRECOMANDĂ, BESTSELLER, NOU"
            className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
          />
        </div>
      </div>

      {/* 🌶️ Grad de Iuțeală (Pentru Uleiuri Picante / Chilli) */}
      <div className="pt-6 border-t border-slate-200 mt-6 bg-gradient-to-r from-red-50/70 via-amber-50/50 to-rose-50/70 p-6 rounded-3xl border border-red-200/80 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600/15 text-red-600 flex items-center justify-center font-bold shrink-0">
              <Flame size={22} />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <span>Grad de Iuțeală (Scară 0 - 10)</span>
                {currentHeat > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black tracking-wider uppercase shadow-xs">
                    {currentHeat}/10 · {currentHeat >= 8 ? 'Extra Iute' : currentHeat >= 5 ? 'Mediu-Iute' : 'Ușor Picant'}
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Setează nivelul de iuțeală pentru acest produs. Apare automat ca scală vizuală pe pagina produsului.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-bold text-slate-600">Număr direct:</span>
            <input
              type="number"
              min="0"
              max="10"
              value={currentHeat}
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

        {/* Butoane rapide de selecție 0 - 10 */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {[
            { level: 0, label: "Fără (0)" },
            { level: 1, label: "1 · Fin" },
            { level: 2, label: "2" },
            { level: 3, label: "3" },
            { level: 4, label: "4" },
            { level: 5, label: "5 · Mediu" },
            { level: 6, label: "6" },
            { level: 7, label: "7" },
            { level: 8, label: "8 · Iute" },
            { level: 9, label: "9" },
            { level: 10, label: "10 · Extrem" }
          ].map(({ level, label }) => {
            const isSelected = currentHeat === level;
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

        {/* Visual Heat Meter Preview */}
        {currentHeat > 0 && (
          <div className="bg-white/90 p-3.5 rounded-2xl border border-red-100/90 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-red-900">
              <span className="flex items-center gap-1.5">
                <Flame size={14} className="text-red-600" />
                <span>Previzualizare Bară Iuțeală pe Pagina Produsului:</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-red-600 font-black">
                {currentHeat}/10 · {currentHeat >= 8 ? 'Extra Iute' : currentHeat >= 5 ? 'Mediu-Iute' : 'Ușor Picant'}
              </span>
            </div>
            <div className="grid grid-cols-10 gap-1.5 h-2.5 w-full">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((step) => {
                const isFilled = step <= currentHeat;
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

      {/* Configurare Precomandă */}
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
                <span>Disponibilitate pe Precomandă</span>
                {isPreorder && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black tracking-wider uppercase">
                    Activ
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 font-medium">Activează dacă produsul nu este pe stoc imediat și este disponibil pentru precomandă</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const currentMeta = product.metadata || {};
              const nextPreorder = !isPreorder;
              onChange("metadata", {
                ...currentMeta,
                is_preorder: nextPreorder,
                preorder_note: currentMeta.preorder_note || "Livrare estimată în 1-2 săptămâni"
              });
              // Auto-fill badge if empty or switching to preorder
              if (nextPreorder && (!product.badge || product.badge === '')) {
                onChange("badge", "PRECOMANDĂ");
              } else if (!nextPreorder && product.badge === 'PRECOMANDĂ') {
                onChange("badge", "");
              }
            }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
              isPreorder
                ? "bg-amber-600 text-white shadow-md shadow-amber-600/20"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            {isPreorder ? "✓ Precomandă Activă" : "+ Bifează Precomandă"}
          </button>
        </div>

        {isPreorder && (
          <div className="pt-4 mt-4 border-t border-amber-200/60 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase text-amber-900 mb-1 block">
                Notă / Estimare Livrare Precomandă
              </label>
              <input
                type="text"
                value={product.metadata?.preorder_note || ''}
                onChange={(e) => {
                  const currentMeta = product.metadata || {};
                  onChange("metadata", {
                    ...currentMeta,
                    preorder_note: e.target.value
                  });
                }}
                placeholder="Ex: Livrare estimată începând cu data de 20 Octombrie"
                className="w-full h-10 px-3 bg-white border border-amber-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="flex items-center text-xs text-amber-800/80 font-medium">
              💡 Pe pagina produsului va apărea eticheta PRECOMANDĂ, butonul &quot;Precomandă&quot; și nota de livrare estimată.
            </div>
          </div>
        )}
      </div>

      {/* Configurare Colecție / Set Cadou */}
      <div className="pt-6 border-t border-slate-200 mt-6 bg-slate-50/70 p-6 rounded-3xl border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
              <Gift size={22} />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Configurare Colecție / Set Cadou</h3>
              <p className="text-xs text-slate-500 font-medium">Bifează dacă acest produs este un pachet de sticle sau o colecție specială</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const currentMeta = product.metadata || {};
              const nextIsCol = !(currentMeta.is_collection || product.slug?.startsWith('set-'));
              onChange("metadata", {
                ...currentMeta,
                is_collection: nextIsCol,
                subtitle: currentMeta.subtitle || { ro: "Set cadou · 5 sticle × 250 ml cu suport din lemn", en: "Gift set · 5 bottles × 250 ml with wooden stand" },
                included_product_slugs: currentMeta.included_product_slugs || []
              });
            }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${
              (product.metadata?.is_collection || product.slug?.startsWith('set-'))
                ? "bg-amber-500 text-white shadow-md shadow-amber-500/20"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            {(product.metadata?.is_collection || product.slug?.startsWith('set-')) ? "✓ Este Set / Colecție" : "+ Activează ca Set"}
          </button>
        </div>

        {(product.metadata?.is_collection || product.slug?.startsWith('set-')) && (
          <div className="space-y-5 pt-4 border-t border-slate-200/80">
            {/* 🌟 Afișare în Prim Plan pe Homepage */}
            <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                  product.metadata?.featured_on_home ? 'bg-amber-500 text-white shadow-sm' : 'bg-amber-100 text-amber-800'
                }`}>
                  <Sparkles size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <span>În Prim Plan pe Homepage (Colecții)</span>
                    {product.metadata?.featured_on_home && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-black uppercase tracking-wider">
                        Afișat
                      </span>
                    )}
                  </h4>
                  <p className="text-xs text-slate-500 font-medium">
                    Alege dacă acest set apare pe prima pagină în secțiunea de colecții premium
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const currentMeta = product.metadata || {};
                  const nextFeatured = !currentMeta.featured_on_home;
                  onChange("metadata", {
                    ...currentMeta,
                    featured_on_home: nextFeatured,
                  });
                }}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  product.metadata?.featured_on_home
                    ? "bg-amber-600 text-white shadow-md shadow-amber-600/20"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {product.metadata?.featured_on_home ? "✓ În Prim Plan pe Home" : "+ Pune în Prim Plan pe Home"}
              </button>
            </div>

            {/* 🚚 Livrare Gratuită Inclusă */}
            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                  product.metadata?.free_shipping ? 'bg-emerald-600 text-white shadow-sm' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  <Truck size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <span>Livrare Gratuită Inclusă</span>
                    {product.metadata?.free_shipping && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-black uppercase tracking-wider">
                        Activată
                      </span>
                    )}
                  </h4>
                  <p className="text-xs text-slate-500 font-medium">
                    Bifează dacă vrei ca acest set să includă transport gratuit garantat. Dacă nu bifezi, eticheta de livrare gratuită NU va apărea (se aplică doar automat la comenzi peste 200 Lei).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const currentMeta = product.metadata || {};
                  onChange("metadata", {
                    ...currentMeta,
                    free_shipping: !currentMeta.free_shipping,
                  });
                }}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  product.metadata?.free_shipping
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {product.metadata?.free_shipping ? "✓ Livrare Gratuită Activată" : "+ Activează Livrare Gratuită"}
              </button>
            </div>

            {/* 🪵 Suport Lemn Inclus */}
            <div className="bg-amber-50/50 border border-amber-200/60 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm ${
                  product.metadata?.wooden_stand_included !== false ? 'bg-[#4A5D23] text-white shadow-sm' : 'bg-slate-100 text-slate-600'
                }`}>
                  <Package size={18} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <span>Suport Artizanal din Lemn Inclus</span>
                    {product.metadata?.wooden_stand_included !== false && (
                      <span className="px-2 py-0.5 rounded-full bg-[#4A5D23] text-white text-[9px] font-black uppercase tracking-wider">
                        Inclus
                      </span>
                    )}
                  </h4>
                  <p className="text-xs text-slate-500 font-medium">
                    Afișează eticheta "+ suport" pe cardul produsului și secțiunea suportului cadou din lemn pe pagina de produs.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const currentMeta = product.metadata || {};
                  const nextVal = currentMeta.wooden_stand_included === false ? true : false;
                  onChange("metadata", {
                    ...currentMeta,
                    wooden_stand_included: nextVal,
                  });
                }}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  product.metadata?.wooden_stand_included !== false
                    ? "bg-[#4A5D23] text-white shadow-md shadow-[#4A5D23]/20"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {product.metadata?.wooden_stand_included !== false ? "✓ Suport Lemn Inclus" : "Fără Suport Lemn"}
              </button>
            </div>

            {/* Subtitluri Colecție */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Subtitlu Colecție (RO)</label>
                <input
                  type="text"
                  value={product.metadata?.subtitle?.ro || ''}
                  onChange={(e) => {
                    const currentMeta = product.metadata || {};
                    onChange("metadata", {
                      ...currentMeta,
                      subtitle: { ...currentMeta.subtitle, ro: e.target.value }
                    });
                  }}
                  placeholder="Ex: Set cadou · 2 sticle × 250 ml cu suport din lemn"
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Subtitlu Colecție (EN)</label>
                <input
                  type="text"
                  value={product.metadata?.subtitle?.en || ''}
                  onChange={(e) => {
                    const currentMeta = product.metadata || {};
                    onChange("metadata", {
                      ...currentMeta,
                      subtitle: { ...currentMeta.subtitle, en: e.target.value }
                    });
                  }}
                  placeholder="Ex: Gift set · 2 bottles × 250 ml with wooden stand"
                  className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
                />
              </div>
            </div>

            {/* Selector de Produse Incluse */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                  <span>Sticle / Produse Incluse în acest Set</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">
                    {(product.metadata?.included_product_slugs || []).length} selectate (pe card va apărea: {(product.metadata?.included_product_slugs || []).length} × 250 ml)
                  </span>
                </label>
                {(product.metadata?.included_product_slugs || []).length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const currentMeta = product.metadata || {};
                      onChange("metadata", { ...currentMeta, included_product_slugs: [] });
                    }}
                    className="text-[11px] font-bold text-red-500 hover:underline"
                  >
                    Deselectează tot
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[360px] overflow-y-auto p-2 bg-white rounded-2xl border border-slate-200">
                {allProducts
                  .filter((p) => p.slug !== product.slug && !p.slug.startsWith('set-') && !p.metadata?.is_collection)
                  .map((p) => {
                    const currentSelected = product.metadata?.included_product_slugs || [];
                    const isIncluded = currentSelected.includes(p.slug);
                    const pName = typeof p.name === 'object' ? p.name.ro : p.name;

                    return (
                      <button
                        key={p.slug}
                        type="button"
                        onClick={() => {
                          const currentMeta = product.metadata || {};
                          const currentSlugs: string[] = currentMeta.included_product_slugs || [];
                          const nextSlugs = isIncluded
                            ? currentSlugs.filter((s: string) => s !== p.slug)
                            : [...currentSlugs, p.slug];

                          const currentSubRo = currentMeta.subtitle?.ro || '';
                          const shouldAutoUpdateSub = !currentSubRo || currentSubRo.includes('sticle × 250 ml');

                          onChange("metadata", {
                            ...currentMeta,
                            included_product_slugs: nextSlugs,
                            ...(shouldAutoUpdateSub ? {
                              subtitle: {
                                ro: `Set cadou · ${nextSlugs.length} sticle × 250 ml${currentMeta.wooden_stand_included !== false ? ' cu suport din lemn' : ''}`,
                                en: `Gift set · ${nextSlugs.length} bottles × 250 ml${currentMeta.wooden_stand_included !== false ? ' with wooden stand' : ''}`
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

      {/* Specificații Gastronomice, Iuțeală & Ingrediente (UX Avansat) */}
      <div className="pt-6 border-t border-slate-200 mt-6 bg-rose-50/40 p-6 rounded-3xl border border-rose-200/60 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-600 flex items-center justify-center font-bold">
            <Flame size={22} />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <span>Specificații Gastronomice & Ingrediente (UX Avansat)</span>
              {currentHeat > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black tracking-wider uppercase">
                  {currentHeat}/10 Iute
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Configurează scara vizuală de iuțeală, ingredientele reale și selectorul de arome fără &quot;lifehack-uri&quot; în descriere
            </p>
          </div>
        </div>


        {/* Ingrediente Specifice Produs */}
        <div className="bg-white p-4 rounded-2xl border border-rose-100 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Utensils size={16} className="text-[#4A5D23]" />
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
              Ingrediente Specifice (Pentru Accordion Nutrițional)
            </h4>
          </div>
          <p className="text-xs text-slate-500">
            Dacă lași necompletat, sistemul folosește automat &quot;Ulei de măsline extravirgin 100%&quot;. Pentru uleiuri infuzate (chilli, busuioc etc.), notează aici rețeta exactă:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                Ingrediente (RO)
              </label>
              <textarea 
                rows={3}
                value={ingRO}
                onChange={(e) => {
                  onChange("metadata", {
                    ...currentMeta,
                    ingredients: {
                      ro: e.target.value,
                      en: ingEN
                    }
                  });
                }}
                placeholder="Ex: 95% Ulei de măsline extravirgin presat la rece, 5% extract natural de ardei Chilli roșu selecționat..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23] resize-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                Ingrediente (EN)
              </label>
              <textarea 
                rows={3}
                value={ingEN}
                onChange={(e) => {
                  onChange("metadata", {
                    ...currentMeta,
                    ingredients: {
                      ro: ingRO,
                      en: e.target.value
                    }
                  });
                }}
                placeholder="Ex: 95% Cold-pressed extra virgin olive oil, 5% selected natural red chilli extract..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23] resize-none"
              />
            </div>
          </div>
        </div>

        {/* Configurare Aromă & Swatch (pentru Uleiuri Aromate) */}
        <div className="bg-white p-4 rounded-2xl border border-rose-100 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Palette size={16} className="text-[#C9A875]" />
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
              Aromă &amp; Swatch Selector (Pentru Cercurile de Sortimente)
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                Nume Aromă (pentru cerculețe &amp; swatches)
              </label>
              <input 
                type="text" 
                value={flavorName}
                onChange={(e) => {
                  onChange("metadata", {
                    ...currentMeta,
                    flavor_name: e.target.value
                  });
                }}
                placeholder="Ex: Chilli, Busuioc, Usturoi, Portocale"
                className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
              />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-slate-500 mb-1 block">
                Culoare de Accent Aromă (Hex)
              </label>
              <div className="flex items-center gap-3">
                <input 
                  type="color" 
                  value={flavorColor}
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
                  value={flavorColor}
                  onChange={(e) => {
                    onChange("metadata", {
                      ...currentMeta,
                      flavor_color: e.target.value
                    });
                  }}
                  placeholder="#DC2626"
                  className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detalii de Origine */}
      <div className="pt-6 border-t border-slate-200 mt-6">
        <h3 className="text-sm font-black text-slate-900 mb-4 uppercase tracking-wider">Detalii de Origine (Specs)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Metodă (RO)</label>
            <input 
              type="text" 
              value={product.specs?.method?.ro || ''}
              onChange={(e) => onChange("specs", { ...product.specs, method: { ...product.specs?.method, ro: e.target.value } })}
              placeholder="Ex: Presare mecanică la rece"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23]"
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Metodă (EN)</label>
            <input 
              type="text" 
              value={product.specs?.method?.en || ''}
              onChange={(e) => onChange("specs", { ...product.specs, method: { ...product.specs?.method, en: e.target.value } })}
              placeholder="Ex: Cold Mechanical Press"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23]"
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Origine (RO)</label>
            <input 
              type="text" 
              value={product.specs?.origin?.ro || ''}
              onChange={(e) => onChange("specs", { ...product.specs, origin: { ...product.specs?.origin, ro: e.target.value } })}
              placeholder="Ex: Valencia, Spania (Fincă Privată)"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23]"
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Origine (EN)</label>
            <input 
              type="text" 
              value={product.specs?.origin?.en || ''}
              onChange={(e) => onChange("specs", { ...product.specs, origin: { ...product.specs?.origin, en: e.target.value } })}
              placeholder="Ex: Valencia, Spain (Private Estate)"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Producător</label>
            <input 
              type="text" 
              value={product.specs?.producer || product.brand || ''}
              onChange={(e) => {
                const val = e.target.value;
                onChange("brand", val);
                onChange("specs", { ...(product.specs || {}), producer: val });
              }}
              placeholder="Ex: Aceites Peset"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23]"
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Aciditate Maximă</label>
            <input 
              type="text" 
              value={product.specs?.acidity || ''}
              onChange={(e) => onChange("specs", { ...product.specs, acidity: e.target.value })}
              placeholder="Ex: < 0.2% (Premium)"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23]"
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Tip Măsline (Variety)</label>
            <input 
              type="text" 
              value={product.specs?.variety || ''}
              onChange={(e) => onChange("specs", { ...product.specs, variety: e.target.value })}
              placeholder="Ex: Picual & Arbequina (Selecție)"
              className="w-full h-10 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-[#4A5D23]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
