"use client";

import { useState, useRef, useEffect } from 'react';
import { Plus, Package, Image as ImageIcon, X, Save, Trash2, ChevronDown, Check, Gift, Clock, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { getAdminProductsServer, deleteProductServer } from '@/app/actions/products';
import { createProductAdmin, toggleProductFeaturedOnHome } from '@/app/actions/admin-products';
import { useRouter } from 'next/navigation';
import ImageCropper from '@/components/ui/ImageCropper';
import toast from 'react-hot-toast';

function VariantRow({ v, variants, setVariants, setCroppingImage, variantType }: { v: any, variants: any[], setVariants: any, setCroppingImage: any, variantType?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const statusOptions = [
    { value: 'in_stock', label: 'En stock' },
    { value: 'sold_out', label: 'Rupture de stock' },
    { value: 'best_seller', label: 'Best-seller' }
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const updateField = (key: string, value: any) => {
    setVariants(variants.map(va => va.id === v.id ? { ...va, [key]: value } : va));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if(e.target.files && e.target.files[0]) {
      const newUrl = URL.createObjectURL(e.target.files[0]);
      setCroppingImage({ src: newUrl, targetId: v.id });
    }
  };

  const selectedStatus = statusOptions.find(o => o.value === v.status) || statusOptions[0];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-slate-50 border border-slate-100 rounded-xl p-3">
      {/* Image Upload */}
      {variantType !== 'size' && (
        <label className="relative group w-12 h-12 rounded-lg bg-white overflow-hidden border border-slate-200 shrink-0 cursor-pointer block">
          {v.image ? (
            <img src={v.image} alt={v.name} className="w-full h-full object-cover group-hover:opacity-50 transition-opacity" />
          ) : (
            <ImageIcon className="text-slate-300 w-full h-full p-2 group-hover:opacity-50 transition-opacity" />
          )}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-[8px] font-black uppercase text-slate-900 bg-white/90 px-1 py-0.5 rounded shadow-sm">Photo</span>
          </div>
          <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
        </label>
      )}

      {/* Inputs */}
      <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
        <input 
          type="text" 
          value={v.name} 
          onChange={(e) => updateField('name', e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]" 
          placeholder="Nom de la variante..."
        />
        <input 
          type="text" 
          value={v.price || ''} 
          onChange={(e) => updateField('price', e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]" 
          placeholder="Prix (optionnel)..."
        />
        <input 
          type="number" 
          value={v.stock === undefined || v.stock === '' ? '' : v.stock} 
          onChange={(e) => updateField('stock', e.target.value === '' ? '' : parseInt(e.target.value))}
          className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#5E1724]" 
          placeholder="Stock (optionnel)"
        />
      </div>
      
      {/* Modern Dropdown */}
      <div className="relative w-full sm:w-36 shrink-0" ref={dropdownRef}>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 hover:border-[#5E1724] transition-colors focus:outline-none focus:border-[#5E1724]"
        >
          {selectedStatus.label}
          <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        {isOpen && (
          <div className="absolute top-full right-0 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden z-20 py-1">
            {statusOptions.map(option => (
              <button
                key={option.value}
                onClick={() => { updateField('status', option.value); setIsOpen(false); }}
                className="w-full text-left px-3 py-2 text-xs font-bold hover:bg-slate-50 flex items-center justify-between transition-colors text-slate-700 hover:text-[#5E1724]"
              >
                {option.label}
                {v.status === option.value && <Check size={12} className="text-[#5E1724]" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Color Picker for Flavors */}
      {variantType !== 'size' && (
        <label 
          className="relative w-10 h-10 shrink-0 rounded-lg border border-slate-200 flex items-center justify-center cursor-pointer overflow-hidden transition-colors hover:border-[#5E1724]"
          style={{ backgroundColor: v.color || '#e2e8f0' }}
        >
          <input 
            type="color" 
            value={v.color || '#e2e8f0'}
            onChange={(e) => updateField("color", e.target.value)}
            className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
          />
        </label>
      )}

      <button 
        onClick={() => setVariants(variants.filter((va: any) => va.id !== v.id))}
        className="p-2 w-full sm:w-auto flex justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
        title="Supprimer la variante"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export default function ProductsPage() {
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [variants, setVariants] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [croppingImage, setCroppingImage] = useState<{ src: string, targetId: string | 'main' } | null>(null);
  
  const [productToDelete, setProductToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const statusDropdownRef = useRef<HTMLDivElement>(null);
  
  const [isVariantTypeDropdownOpen, setIsVariantTypeDropdownOpen] = useState(false);
  const variantTypeDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target as Node)) {
        setIsStatusDropdownOpen(false);
      }
      if (variantTypeDropdownRef.current && !variantTypeDropdownRef.current.contains(event.target as Node)) {
        setIsVariantTypeDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const productStatusOptions = [
    { value: 'active', label: 'Actif (Publié)' },
    { value: 'draft', label: 'Brouillon (Masqué)' }
  ];
  const variantTypeOptions = [
    { value: 'size', label: 'Tailles / Formats' },
    { value: 'flavor', label: 'Millésimes / Cuvées (afficher la couleur)' }
  ];

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await getAdminProductsServer();
      const formatted = data.map(p => ({
        id: p.id,
        slug: p.slug,
        name: typeof p.name === 'object' ? (p.name as any).fr || (p.name as any).en || (p.name as any).nl || (p.name as any).de || '' : p.name,
        image: p.image,
        status: p.is_active ? 'active' : 'draft',
        inventory: p.stock_quantity,
        price: `${p.price} EUR`,
        variants: p.variants?.options?.length || 0,
        rawVariants: p.variants?.options || [],
        variant_type: p.variants?.type || 'flavor',
        is_collection: Boolean(p.metadata?.is_collection || p.slug?.startsWith('set-') || (p.metadata?.included_product_slugs && p.metadata.included_product_slugs.length > 0)),
        is_preorder: Boolean(p.metadata?.is_preorder || p.badge?.toLowerCase().includes('pre-order') || p.badge?.toLowerCase().includes('preorder')),
        featured_on_home: Boolean(p.metadata?.featured_on_home),
        metadata: p.metadata,
        badge: p.badge
      }));
      setProducts(formatted);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  // 🌟 New Product / Collection Creation Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newProductForm, setNewProductForm] = useState({
    name: '',
    brand: 'WeVino Selection',
    price: '129.00',
    originalPrice: '149.00',
    isCollection: true,
    isPreorder: false,
    badge: ''
  });

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductForm.name.trim()) {
      toast.error('Veuillez saisir un nom de produit.');
      return;
    }

    setIsCreating(true);
    try {
      const defaultDesc = newProductForm.isCollection
        ? {
            fr: "Coffret dégustation WeVino réunissant une sélection de cuvées de vignerons, conservées dans notre cave de Liedekerke.",
            nl: "WeVino degustatiebox met zorgvuldig geselecteerde domeinwijnen uit onze kelder in Liedekerke.",
            en: "WeVino tasting case featuring hand-selected estate wines curated from our cellar in Liedekerke.",
            de: "WeVino Degustationspaket mit sorgfältig ausgewählten Winzerweinen aus unserem Keller in Liedekerke."
          }
        : {
            fr: "Cuvée de vigneron sélectionnée par WeVino à Liedekerke. Élevage soigné, équilibre net et belle expression du terroir.",
            nl: "Domeinwijn geselecteerd door WeVino in Liedekerke. Verfijnde balans en authentieke terroirexpressie.",
            en: "Estate wine selected by WeVino in Liedekerke. Crafted with precision for clean balance and expressive terroir character.",
            de: "Von WeVino in Liedekerke ausgewählter Winzerwein. Präzise vinifiziert mit feiner Balance und klarem Terroirausdruck."
          };

      const defaultNotes = newProductForm.isCollection
        ? {
            fr: [
              "Sélection Sommelier : Une harmonie de cuvées choisies pour leur précision et leur typicité.",
              "Cave Climatisée : Bouteilles conservées à température et hygrométrie contrôlées.",
              "Prêt à Offrir : Coffret soigné pour amateurs exigeants, réceptions ou cadeaux d'affaires."
            ],
            nl: [
              "Sommelierselectie: Een evenwichtige keuze aan cuvées met karakter en precisie.",
              "Geklimatiseerde Kelder: Flessen bewaard onder optimale temperatuur en luchtvochtigheid.",
              "Klaar als Geschenk: Verzorgde presentatie voor wijnliefhebbers en relatiegeschenken."
            ],
            en: [
              "Sommelier Curated: A balanced selection of estate cuvees chosen for precision and character.",
              "Climate-Controlled Cellar: Stored under optimal temperature and humidity conditions.",
              "Gift-Ready Case: Refined presentation ideal for hosts, collectors, and celebrations."
            ],
            de: [
              "Sommelier-Auswahl: Eine harmonische Zusammenstellung präziser Winzer-Cuvées.",
              "Klimatisierter Keller: Gelagert bei kontrollierter Temperatur und Luftfeuchtigkeit.",
              "Geschenkfertig: Stilvolle Präsentation für Gastgeber, Sammler und besondere Anlässe."
            ]
          }
        : {
            fr: [
              "Nez : Arômes nets de fruits mûrs, notes florales et touche minérale délicate.",
              "Bouche : Attaque souple, matière équilibrée et fraîcheur persistante.",
              "Finale : Longue, élégante et harmonieuse."
            ],
            nl: [
              "Neus: Zuivere aroma's van rijp fruit, florale tonen en een verfijnde mineraliteit.",
              "Smaak: Soepele aanzet, mooie structuur en verfrissende zuren.",
              "Afdronk: Lang, elegant en mooi in balans."
            ],
            en: [
              "Aroma: Clean ripe fruit aromatics with delicate floral notes and subtle minerality.",
              "Palate: Balanced structure, fine texture, and refreshing vibrancy.",
              "Finish: Long, poised, and harmonious."
            ],
            de: [
              "Nase: Klare Aromen von reifen Früchten, feinen Blüten und dezenter Mineralität.",
              "Gaumen: Ausgewogene Struktur, feine Textur und lebendige Frische.",
              "Abgang: Lang, elegant und harmonisch."
            ]
          };

      const defaultPairings = newProductForm.isCollection
        ? {
            fr: [
              "Dégustation Comparée : Idéal pour explorer plusieurs appellations autour d'un même dîner.",
              "Accords Gastronomiques : Volaille rôtie, poissons nobles, charcuterie fine et fromages affinés.",
              "Cadeau d'Exception : Parfait pour un anniversaire, une pendaison de crémaillère ou un client.",
              "Tarif Coffret : Avantage immédiat par rapport à l'achat des bouteilles à l'unité."
            ],
            nl: [
              "Proefavond: Ideaal om meerdere appellaties naast elkaar te ontdekken tijdens het diner.",
              "Culinaire Pairing: Gevogelte, verfijnde visgerechten, charcuterie en gerijpte kazen.",
              "Stijlvol Cadeau: Perfect voor verjaardagen, diners of zakelijke relaties.",
              "Voordeelprijs: Extra interessant geprijsd tegenover losse flessen."
            ],
            en: [
              "Comparative Tasting: Ideal for exploring multiple appellations across a dinner table.",
              "Gastronomic Pairings: Roasted poultry, fine fish, artisan charcuterie, and aged cheeses.",
              "Thoughtful Gift: Suitable for birthdays, dinner hosts, or corporate gifting.",
              "Case Savings: Curated pricing compared to purchasing single bottles individually."
            ],
            de: [
              "Vergleichende Verkostung: Ideal, um mehrere Appellationen am Tisch zu entdecken.",
              "Speisenbegleitung: Gebratenes Geflügel, edler Fisch, feine Charcuterie und reifer Käse.",
              "Besonderes Geschenk: Perfekt für Jubiläen, Gastgeber oder Geschäftskunden.",
              "Paketvorteil: Attraktiver Setpreis gegenüber einzelnen Flaschen."
            ]
          }
        : {
            fr: [
              "Apéritif & Entrées : Parfait avec fruits de mer, carpaccio ou bouchées fines.",
              "Plats Principaux : Accompagne volaille rôtie, poisson grillé ou cuisine méditerranéenne.",
              "Fromages & Charcuterie : Idéal avec fromages affinés et spécialités artisanales."
            ],
            nl: [
              "Aperitief & Voorgerechten: Heerlijk bij zeevruchten, carpaccio en fijne hapjes.",
              "Hoofdgerechten: Past mooi bij geroosterd gevogelte, gegrilde vis en mediterrane gerechten.",
              "Kaas & Charcuterie: Uitstekend bij gerijpte kazen en ambachtelijke vleeswaren."
            ],
            en: [
              "Aperitif & Starters: Pairs effortlessly with seafood, carpaccio, and delicate hors d'oeuvres.",
              "Main Courses: Complements roasted poultry, grilled fish, and Mediterranean cuisine.",
              "Cheese & Charcuterie: Ideal alongside aged cheeses and artisan cured meats."
            ],
            de: [
              "Aperitif & Vorspeisen: Ideal zu Meeresfrüchten, Carpaccio und feinen Häppchen.",
              "Hauptgerichte: Begleitet gebratenes Geflügel, gegrillten Fisch und mediterrane Küche.",
              "Käse & Charcuterie: Perfekt zu gereiftem Käse und handwerklicher Charcuterie."
            ]
          };

      const trimmedName = newProductForm.name.trim();
      const res = await createProductAdmin({
        name: { fr: trimmedName, nl: trimmedName, en: trimmedName, de: trimmedName },
        brand: newProductForm.brand?.trim() || 'WeVino Selection',
        price: parseFloat(newProductForm.price) || 0,
        originalPrice: newProductForm.originalPrice ? parseFloat(newProductForm.originalPrice) : undefined,
        description: defaultDesc,
        advantages: defaultNotes,
        usage_signs: defaultPairings,
        stock_quantity: 12,
        badge: newProductForm.badge || (newProductForm.isPreorder ? 'PRE-ORDER' : (newProductForm.isCollection ? 'CASE' : undefined)),
        metadata: {
          is_collection: newProductForm.isCollection,
          is_preorder: newProductForm.isPreorder,
          producer: newProductForm.brand?.trim() || 'WeVino Selection',
          wooden_stand_included: false,
          free_shipping: false,
          subtitle: newProductForm.isCollection ? {
            fr: "Coffret dégustation · bouteilles × 75 cl",
            nl: "Degustatiebox · flessen × 75 cl",
            en: "Tasting case · bottles × 75 cl",
            de: "Degustationspaket · Flaschen × 75 cl"
          } : undefined,
          included_product_slugs: []
        },
        specs: {
          producer: newProductForm.brand?.trim() || 'WeVino Selection'
        }
      });

      if (res.success && res.data?.slug) {
        toast.success(newProductForm.isCollection ? 'Coffret créé ! Ouverture de l’éditeur...' : 'Produit créé !');
        setIsCreateModalOpen(false);
        router.push(`/admin/products/${res.data.slug}`);
      } else {
        toast.error('Erreur lors de la création du produit.');
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Échec de la création.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleSave = async () => {
    if (!selectedProduct) return;
    setIsSaving(true);
    try {
      // Import the server action at the top (already imported, but we'll add saveProductServer)
      const { saveProductServer } = await import('@/app/actions/products');
      
      const formData = new FormData();
      
      // Clean product object before sending
      const cleanProduct = { ...selectedProduct };
      delete cleanProduct._newImageBlob;
      
      formData.append('product', JSON.stringify(cleanProduct));
      
      const cleanVariants = variants.map(v => {
        const { _newImageBlob, ...rest } = v;
        return rest;
      });
      formData.append('variants', JSON.stringify(cleanVariants));
      
      if (selectedProduct._newImageBlob) {
        formData.append('mainImage', selectedProduct._newImageBlob, 'main.jpg');
      }

      variants.forEach(v => {
        if (v._newImageBlob) {
          formData.append(`variantImage_${v.id}`, v._newImageBlob, `variant_${v.id}.jpg`);
        }
      });

      const res = await saveProductServer(formData);
      if (res.success) {
        setSelectedProduct(null);
        fetchProducts();
        toast.success("Produit enregistré avec succès !");
      } else {
        toast.error("Erreur lors de l'enregistrement : " + res.error);
      }
    } catch (err) {
      console.error(err);
      toast.error("Une erreur est survenue lors de l'enregistrement.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectProduct = (product: any) => {
    router.push(`/admin/products/${product.slug}`);
    
    if (product.rawVariants && product.rawVariants.length > 0) {
      setVariants(product.rawVariants);
    } else {
      setVariants([]);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, product: any) => {
    e.stopPropagation();
    setProductToDelete(product);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      const res = await deleteProductServer(productToDelete.id);
      if (res.success) {
        // Optimistically remove from state
        setProducts(prev => prev.filter(p => p.id !== productToDelete.id));
        toast.success("Produit supprimé avec succès !");
      } else {
        toast.error("Une erreur est survenue lors de la suppression du produit.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Une erreur inattendue est survenue.");
    } finally {
      setIsDeleting(false);
      setProductToDelete(null);
    }
  };

  const handleToggleFeaturedOnHome = async (e: React.MouseEvent, product: any) => {
    e.stopPropagation();
    const nextFeatured = !product.featured_on_home;

    // Optimistic UI update
    setProducts(prev => prev.map(p => p.id === product.id ? { ...p, featured_on_home: nextFeatured } : p));

    try {
      await toggleProductFeaturedOnHome(product.id, nextFeatured);
      if (nextFeatured) {
        toast.success(`« ${product.name} » est désormais mis en avant sur l'accueil !`);
      } else {
        toast.success(`« ${product.name} » a été retiré de l'accueil.`);
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Échec de la mise à jour de la mise en avant.");
      // Revert optimistic update
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, featured_on_home: !nextFeatured } : p));
    }
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-700 pb-12 text-slate-900 max-w-6xl mx-auto space-y-8">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl tracking-tight font-bold text-slate-900">Vins & Coffrets Dégustation</h1>
          <p className="text-sm text-slate-500 mt-1">Gérez vos bouteilles à l'unité, coffrets dégustation et précommandes.</p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <button 
            onClick={() => {
              setNewProductForm({
                name: '',
                brand: 'WeVino Selection',
                price: '129',
                originalPrice: '149',
                isCollection: true,
                isPreorder: false,
                badge: '',
              });
              setIsCreateModalOpen(true);
            }}
            className="h-10 px-4 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-sm shadow-amber-500/20 active:scale-95 cursor-pointer"
          >
            <Gift size={16} /> + Ajouter un coffret
          </button>
          <button 
            onClick={() => {
              setNewProductForm({
                name: '',
                brand: 'WeVino Selection',
                price: '29',
                originalPrice: '35',
                isCollection: false,
                isPreorder: false,
                badge: '',
              });
              setIsCreateModalOpen(true);
            }}
            className="h-10 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-sm active:scale-95 cursor-pointer"
          >
            <Plus size={16} /> + Ajouter un vin
          </button>
        </div>
      </div>

      {/* PRODUCTS TABLE */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">

        {/* MOBILE VIEW (Cards) */}
        <div className="md:hidden flex flex-col">
          {products.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">Aucun produit trouvé.</div>
          ) : (
            products.map((product, i) => (
              <div key={i} onClick={() => handleSelectProduct(product)} className="p-4 flex flex-col gap-3 bg-white border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors cursor-pointer group">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
                    ) : (
                      <ImageIcon className="text-slate-300" size={20} />
                    )}
                  </div>
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-bold text-slate-900 leading-tight group-hover:text-[#5E1724] transition-colors">{product.name}</span>
                      {product.is_collection && (
                        <div className="flex items-center gap-1">
                          <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-black uppercase tracking-wider border border-amber-200">Coffret</span>
                          <button
                            type="button"
                            onClick={(e) => handleToggleFeaturedOnHome(e, product)}
                            className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider flex items-center gap-1 transition-all shadow-sm ${
                              product.featured_on_home
                                ? 'bg-amber-500 text-white shadow-amber-500/20'
                                : 'bg-slate-100 text-slate-500 border border-slate-200'
                            }`}
                            title="Afficher ou masquer sur l'accueil"
                          >
                            <Sparkles size={10} />
                            {product.featured_on_home ? '✓ En vedette' : '○ Masqué'}
                          </button>
                        </div>
                      )}
                      {product.is_preorder && (
                        <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 text-[9px] font-black uppercase tracking-wider border border-purple-200">Précommande</span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500 mt-1">{product.variants > 0 ? `${product.variants} variantes` : 'Bouteille à l’unité'}</span>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`px-2 py-1 text-[9px] font-bold uppercase tracking-wider rounded-md ${
                      product.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {product.status === 'active' ? 'Actif' : 'Brouillon'}
                    </span>
                    <span className={`text-xs font-bold mt-1 ${product.inventory > 10 ? 'text-slate-700' : product.inventory > 0 ? 'text-primary' : 'text-red-500'}`}>
                      {product.inventory} en stock
                    </span>
                  </div>
                  <button 
                    onClick={(e) => handleDeleteClick(e, product)}
                    className="p-2 ml-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* 💻 DESKTOP VIEW */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Produit</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Statut</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Accueil</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Stock</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Prix</th>
                <th className="px-6 py-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-sm">Aucun produit trouvé.</td>
                </tr>
              ) : (
                products.map((product, i) => (
                  <tr key={i} onClick={() => handleSelectProduct(product)} className="hover:bg-slate-50/80 transition-colors cursor-pointer group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                          {product.image ? (
                            <img src={product.image} alt={product.name} className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
                          ) : (
                            <ImageIcon className="text-slate-300" size={20} />
                          )}
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900 group-hover:text-[#5E1724] transition-colors">{product.name}</span>
                            {product.is_collection && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-black uppercase tracking-wider border border-amber-200">
                                Coffret
                              </span>
                            )}
                            {product.is_preorder && (
                              <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 text-[9px] font-black uppercase tracking-wider border border-purple-200">
                                Précommande
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-500 mt-0.5">{product.variants > 0 ? `${product.variants} variantes` : 'Bouteille à l’unité'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full ${
                        product.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {product.status === 'active' ? 'Actif' : 'Brouillon'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {product.is_collection ? (
                        <button
                          type="button"
                          onClick={(e) => handleToggleFeaturedOnHome(e, product)}
                          className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all inline-flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer ${
                            product.featured_on_home
                              ? 'bg-amber-500 text-white shadow-amber-500/20 hover:bg-amber-600'
                              : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                          }`}
                          title={product.featured_on_home ? "Cliquer pour masquer de l'accueil" : "Cliquer pour mettre en avant sur l'accueil"}
                        >
                          <Sparkles size={13} className={product.featured_on_home ? 'text-amber-100' : 'text-slate-400'} />
                          {product.featured_on_home ? '✓ En vedette' : '○ Masqué'}
                        </button>
                      ) : (
                        <span className="text-slate-300 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-sm font-bold ${product.inventory > 10 ? 'text-slate-700' : product.inventory > 0 ? 'text-primary' : 'text-red-500'}`}>
                        {product.inventory} en stock
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-slate-700">{product.price}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={(e) => handleDeleteClick(e, product)}
                        className="p-2 inline-flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Supprimer le produit"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 🛠️ EDIT MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={() => setSelectedProduct(null)} />
          <div className="relative bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 custom-scrollbar">
            <div className="p-5 md:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-lg md:text-xl font-black text-slate-900">Modifier le produit</h2>
              <button onClick={() => setSelectedProduct(null)} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-200/50 text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors">
                <X size={16} />
              </button>
            </div>
            
            <div className="p-5 md:p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <label className="relative group w-20 h-20 rounded-2xl bg-slate-100 overflow-hidden border border-slate-200 shrink-0 cursor-pointer block">
                   {selectedProduct.image ? (
                     <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover group-hover:opacity-50 transition-opacity" />
                   ) : (
                     <ImageIcon className="text-slate-300 w-full h-full p-4 group-hover:opacity-50 transition-opacity" />
                   )}
                   <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-900 bg-white/90 px-2 py-1 rounded-md shadow-sm">Modifier</span>
                   </div>
                   <input 
                     type="file" 
                     accept="image/*" 
                     className="hidden" 
                     onChange={(e) => {
                       if(e.target.files && e.target.files[0]) {
                         setCroppingImage({ src: URL.createObjectURL(e.target.files[0]), targetId: 'main' });
                       }
                     }} 
                   />
                </label>
                <div className="flex-1 w-full space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nom du produit</label>
                    <input 
                      type="text" 
                      value={selectedProduct.name} 
                      onChange={(e) => setSelectedProduct({...selectedProduct, name: e.target.value})}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724] shadow-sm" 
                    />
                  </div>
                  <p className="text-xs text-slate-500">ID : {selectedProduct.id}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className={`space-y-2 ${selectedProduct.variant_type === 'size' ? 'col-span-2' : ''}`}>
                  <label className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-wider">Prix (EUR)</label>
                  <input 
                    type="text" 
                    value={selectedProduct.price.replace(' EUR', '')} 
                    onChange={(e) => setSelectedProduct({...selectedProduct, price: e.target.value})}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724] shadow-sm" 
                  />
                </div>
                {selectedProduct.variant_type !== 'size' && (
                  <div className="space-y-2">
                    <label className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-wider">Stock total</label>
                    <input 
                      type="number" 
                      value={selectedProduct.inventory} 
                      onChange={(e) => setSelectedProduct({...selectedProduct, inventory: parseInt(e.target.value) || 0})}
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#5E1724] shadow-sm" 
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-wider">Statut du produit</label>
                  <div className="relative w-full" ref={statusDropdownRef}>
                    <button 
                      onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                      className="w-full flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 hover:border-[#5E1724] transition-colors focus:outline-none focus:border-[#5E1724] shadow-sm"
                    >
                      {productStatusOptions.find(o => o.value === selectedProduct.status)?.label || 'Sélectionner...'}
                      <ChevronDown size={16} className={`transition-transform duration-200 ${isStatusDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isStatusDropdownOpen && (
                      <div className="absolute top-full left-0 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-30 py-1">
                        {productStatusOptions.map(option => (
                          <button
                            key={option.value}
                            onClick={() => { setSelectedProduct({...selectedProduct, status: option.value}); setIsStatusDropdownOpen(false); }}
                            className="w-full text-left px-4 py-2 text-sm font-bold hover:bg-slate-50 flex items-center justify-between transition-colors text-slate-700 hover:text-[#5E1724]"
                          >
                            {option.label}
                            {selectedProduct.status === option.value && <Check size={14} className="text-[#5E1724]" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-wider">Type de variante</label>
                  <div className="relative w-full" ref={variantTypeDropdownRef}>
                    <button 
                      onClick={() => setIsVariantTypeDropdownOpen(!isVariantTypeDropdownOpen)}
                      className="w-full flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 hover:border-[#5E1724] transition-colors focus:outline-none focus:border-[#5E1724] shadow-sm"
                    >
                      {variantTypeOptions.find(o => o.value === (selectedProduct.variant_type || 'size'))?.label || 'Sélectionner...'}
                      <ChevronDown size={16} className={`transition-transform duration-200 ${isVariantTypeDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isVariantTypeDropdownOpen && (
                      <div className="absolute top-full left-0 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-30 py-1">
                        {variantTypeOptions.map(option => (
                          <button
                            key={option.value}
                            onClick={() => { setSelectedProduct({...selectedProduct, variant_type: option.value}); setIsVariantTypeDropdownOpen(false); }}
                            className="w-full text-left px-4 py-2 text-sm font-bold hover:bg-slate-50 flex items-center justify-between transition-colors text-slate-700 hover:text-[#5E1724]"
                          >
                            {option.label}
                            {(selectedProduct.variant_type || 'size') === option.value && <Check size={14} className="text-[#5E1724]" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* VARIANTS SECTION */}
              <div className="pt-6 border-t border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-[12px] font-black text-slate-900 uppercase tracking-wider">Variantes du produit</h4>
                  <button 
                    onClick={() => setVariants([...variants, { id: Date.now().toString(), name: '', image: null, price: '', stock: '', status: 'in_stock' }])}
                    className="text-[10px] font-bold uppercase tracking-wider text-[#5E1724] hover:text-[#3D0E17] flex items-center gap-1 bg-[#5E1724]/10 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <Plus size={14} /> Ajouter une variante
                  </button>
                </div>
                
                <div className="space-y-3">
                  {variants.map(v => (
                    <VariantRow key={v.id} v={v} variants={variants} setVariants={setVariants} setCroppingImage={setCroppingImage} variantType={selectedProduct.variant_type || 'size'} />
                  ))}
                  {variants.length === 0 && (
                    <div className="text-center py-6 border-2 border-dashed border-slate-100 rounded-xl">
                      <p className="text-xs text-slate-400 font-bold">Ce produit n'a pas encore de variantes.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-5 md:p-6 border-t border-slate-100 bg-slate-50/50 flex flex-col gap-3">
              <button 
                onClick={handleSave} 
                disabled={isSaving}
                className="w-full h-12 bg-[#5E1724] text-black rounded-xl font-bold hover:bg-[#3D0E17] transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
              >
                {isSaving ? 'Enregistrement...' : <><Save size={18} /> Enregistrer</>}
              </button>
              <button 
                onClick={() => {
                  const target = selectedProduct;
                  setSelectedProduct(null);
                  setProductToDelete(target);
                }} 
                className="w-full h-12 bg-white border border-red-200 text-red-600 rounded-xl font-bold hover:bg-red-50 hover:border-red-300 transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <Trash2 size={18} /> Supprimer le produit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🗑️ DELETE CONFIRMATION MODAL */}
      {productToDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={() => !isDeleting && setProductToDelete(null)} />
          <div className="relative bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="mx-auto w-12 h-12 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-4">
              <Trash2 size={24} />
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-2">Supprimer ce produit ?</h3>
            <p className="text-sm text-slate-500 mb-6">
              Voulez-vous vraiment supprimer <strong className="text-slate-800">{productToDelete.name}</strong> ? Cette action est irréversible.
            </p>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setProductToDelete(null)}
                disabled={isDeleting}
                className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors disabled:opacity-50"
              >
                Annuler
              </button>
              <button 
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex-1 px-4 py-2.5 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isDeleting ? 'Suppression...' : 'Oui, supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {croppingImage && (
        <ImageCropper
          imageSrc={croppingImage.src}
          aspectRatio={1}
          onCropComplete={(blob) => {
            const url = URL.createObjectURL(blob);
            if (croppingImage.targetId === 'main') {
              setSelectedProduct({ ...selectedProduct, image: url, _newImageBlob: blob });
            } else {
              setVariants(variants.map(va => va.id === croppingImage.targetId ? { ...va, image: url, _newImageBlob: blob } : va));
            }
            setCroppingImage(null);
          }}
          onCancel={() => setCroppingImage(null)}
        />
      )}

      {/* CREATE PRODUCT / TASTING CASE MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 flex flex-col gap-6 transform transition-all animate-scale-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm ${
                  newProductForm.isCollection 
                    ? 'bg-amber-100 text-amber-800' 
                    : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {newProductForm.isCollection ? <Gift className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800">
                    {newProductForm.isCollection ? 'Créer un coffret dégustation' : 'Ajouter un nouveau vin'}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {newProductForm.isCollection 
                      ? 'Coffret cadeau avec sélection dynamique des bouteilles incluses' 
                      : 'Fiche produit pour une bouteille de cave à l’unité'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setNewProductForm(f => ({
                    ...f,
                    isCollection: false,
                    price: f.price === '129.00' || f.price === '129' ? '29.00' : f.price,
                    originalPrice: f.originalPrice === '149.00' || f.originalPrice === '149' ? '35.00' : f.originalPrice
                  }))}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    !newProductForm.isCollection
                      ? 'bg-white text-slate-800 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  Bouteille à l’unité
                </button>
                <button
                  type="button"
                  onClick={() => setNewProductForm(f => ({
                    ...f,
                    isCollection: true,
                    price: f.price === '29.00' || f.price === '29' ? '129.00' : f.price,
                    originalPrice: f.originalPrice === '35.00' || f.originalPrice === '35' ? '149.00' : f.originalPrice
                  }))}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    newProductForm.isCollection
                      ? 'bg-[#5E1724] text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Gift className="w-4 h-4" />
                  Coffret dégustation
                </button>
              </div>

              {/* Title / Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {newProductForm.isCollection ? 'Titre du coffret' : 'Nom du vin'} *
                </label>
                <input
                  type="text"
                  value={newProductForm.name}
                  onChange={(e) => setNewProductForm(f => ({ ...f, name: e.target.value }))}
                  placeholder={newProductForm.isCollection ? 'ex. Coffret Découverte Grands Crus (6 bouteilles)' : 'ex. Château Margaux Pavillon Rouge 2019'}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5E1724]/30 focus:border-[#5E1724]"
                />
              </div>

              {/* Producer / Brand */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Domaine / Producteur
                </label>
                <input
                  type="text"
                  value={newProductForm.brand}
                  onChange={(e) => setNewProductForm(f => ({ ...f, brand: e.target.value }))}
                  placeholder="ex. WeVino Selection"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5E1724]/30 focus:border-[#5E1724]"
                />
              </div>

              {/* Pricing */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Prix de vente (EUR) *
                  </label>
                  <input
                    type="number"
                    value={newProductForm.price}
                    onChange={(e) => setNewProductForm(f => ({ ...f, price: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5E1724]/30 focus:border-[#5E1724]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Ancien prix / Prix barré (EUR)
                  </label>
                  <input
                    type="number"
                    value={newProductForm.originalPrice}
                    onChange={(e) => setNewProductForm(f => ({ ...f, originalPrice: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5E1724]/30 focus:border-[#5E1724]"
                  />
                </div>
              </div>

              {/* Preorder Checkbox */}
              <div className="p-3.5 bg-amber-50/70 border border-amber-200/80 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-amber-950">Activer la précommande</div>
                    <div className="text-[11px] text-amber-800/80">Affiche le badge PRÉCOMMANDE sur la boutique</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={newProductForm.isPreorder}
                  onChange={(e) => setNewProductForm(f => ({ 
                    ...f, 
                    isPreorder: e.target.checked,
                    badge: e.target.checked && !f.badge ? 'PRE-ORDER' : f.badge
                  }))}
                  className="w-5 h-5 text-[#5E1724] rounded-lg border-amber-300 focus:ring-[#5E1724] cursor-pointer"
                />
              </div>

              {/* Badge */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Badge (optionnel)
                </label>
                <input
                  type="text"
                  value={newProductForm.badge}
                  onChange={(e) => setNewProductForm(f => ({ ...f, badge: e.target.value }))}
                  placeholder={newProductForm.isPreorder ? 'PRÉCOMMANDE' : newProductForm.isCollection ? 'COFFRET' : 'BEST-SELLER'}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5E1724]/30 focus:border-[#5E1724]"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <button 
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                disabled={isCreating}
                className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors disabled:opacity-50 text-sm"
              >
                Annuler
              </button>
              <button 
                type="button"
                onClick={handleCreateProduct}
                disabled={isCreating || !newProductForm.name.trim()}
                className="flex-1 px-4 py-3 bg-[#5E1724] text-white font-bold rounded-xl hover:bg-[#3d4d1d] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 text-sm shadow-md"
              >
                {isCreating ? 'Création...' : (
                  newProductForm.isCollection ? 'Créer et configurer' : 'Créer le produit'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
