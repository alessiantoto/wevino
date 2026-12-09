"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Product } from "@/lib/api";
import { getAdminProductsServer as getProducts, getAdminProductBySlugServer as getProductBySlug } from "@/app/actions/products";
import { updateProductAdmin } from "@/app/actions/admin-products";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import Link from "next/link";
import { GeneralInfoTab } from "../../components/product-editor/GeneralInfoTab";
import { VariantsEditor } from "../../components/product-editor/VariantsEditor";
import { ImageManager } from "../../components/product-editor/ImageManager";
import { EliteFrame } from "../../components/EliteFrame";
import toast from 'react-hot-toast';

export default function ProductEditorPage() {
  const { slug } = useParams();
  const router = useRouter();
  
  const [product, setProduct] = useState<Partial<Product> | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'variants' | 'images'>('general');

  useEffect(() => {
    async function load() {
      try {
        const [data, prods] = await Promise.all([
          getProductBySlug(slug as string),
          getProducts()
        ]);
        if (data) {
          setProduct(data);
        }
        if (prods) {
          setAllProducts(prods);
        }
      } catch (err) {
        console.error("Error loading product", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug]);

  const handleChange = (field: string, value: any) => {
    setProduct(prev => prev ? { ...prev, [field]: value } : null);
  };

  const handleSave = async () => {
    if (!product || !product.id) return;
    setSaving(true);
    try {
      await updateProductAdmin(product as any);
      toast.success("Produit mis à jour avec succès !");
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error("Une erreur est survenue lors de l'enregistrement du produit.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
        <div className="flex items-center justify-center py-20 mt-8">
          <Loader2 className="w-8 h-8 animate-spin text-[#5E1724]" />
        </div>
    );
  }

  if (!product) {
    return (
        <div className="py-20 mt-8 text-center bg-white rounded-3xl border border-slate-100 max-w-lg mx-auto shadow-sm">
          <p className="text-slate-500 font-bold mb-4">Produit introuvable.</p>
          <Link href="/admin/products" className="text-[#5E1724] font-black hover:underline">
            Retour aux produits
          </Link>
        </div>
    );
  }

  const productName = typeof product.name === 'object' ? (product.name.fr || product.name.en || product.name.nl || product.name.de) : product.name;

  return (
      <div className="max-w-5xl mx-auto space-y-6 pb-20 mt-4 md:mt-8 px-4 md:px-0">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link 
              href="/admin/products"
              className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-sm"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-slate-900">{productName}</h1>
              <p className="text-sm text-slate-500 font-medium">/{product.slug}</p>
            </div>
          </div>
          
          <button
            onClick={handleSave}
            disabled={saving}
            className="h-12 px-6 rounded-xl bg-[#5E1724] text-black font-black flex items-center gap-2 hover:bg-[#3D0E17] transition-all disabled:opacity-50 shadow-sm"
          >
            {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
            Enregistrer
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('general')}
            className={`px-6 py-4 text-sm font-black uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'general' ? 'border-[#5E1724] text-[#5E1724]' : 'border-transparent text-slate-400 hover:text-slate-900'}`}
          >
            Informations générales
          </button>
          {product.variants && (
            <button
              onClick={() => setActiveTab('variants')}
              className={`px-6 py-4 text-sm font-black uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'variants' ? 'border-[#5E1724] text-[#5E1724]' : 'border-transparent text-slate-400 hover:text-slate-900'}`}
            >
              Variantes
            </button>
          )}
          <button
            onClick={() => setActiveTab('images')}
            className={`px-6 py-4 text-sm font-black uppercase tracking-wider transition-colors border-b-2 whitespace-nowrap ${activeTab === 'images' ? 'border-[#5E1724] text-[#5E1724]' : 'border-transparent text-slate-400 hover:text-slate-900'}`}
          >
            Images
          </button>
        </div>

        {/* Content */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          {activeTab === 'general' && (
            <GeneralInfoTab product={product} allProducts={allProducts} onChange={handleChange} />
          )}
          
          {activeTab === 'variants' && product.variants && (
            <VariantsEditor product={product} onChange={handleChange} />
          )}

          {activeTab === 'images' && (
            <ImageManager product={product} onChange={handleChange} />
          )}
        </div>
      </div>
  );
}


