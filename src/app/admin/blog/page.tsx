"use client";

import React, { useEffect, useState, useRef } from 'react';
import { 
  Newspaper, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  ExternalLink, 
  Upload, 
  Loader2, 
  Check, 
  X, 
  Calendar, 
  Clock, 
  User, 
  Eye,
  Image as ImageIcon,
  Heading2,
  Heading3,
  Bold,
  Italic,
  List,
  Quote,
  Table as TableIcon,
  Link2,
  Sparkles,
  CheckCircle2,
  Globe,
  ShoppingBag,
  HelpCircle,
  BarChart3,
  Info,
  Wand2,
  ChevronDown,
  BookOpen
} from 'lucide-react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { BlogPost } from '@/lib/data/blog';
import { getBlogArticlesFreshServer, saveBlogArticleServer, deleteBlogArticleServer, uploadBlogImageServer } from '@/app/actions/blog';
import { getProductsServer } from '@/app/actions/products';
import { CUSTOMER_PHOTOS } from '@/lib/data/customer-photos';
import { slugify, extractExcerpt, calcReadTime } from '@/lib/blog-utils';
import { ArticleBody, EmbedProduct } from '@/components/blog/ArticleBody';

export default function AdminBlogPage() {
  const [articles, setArticles] = useState<BlogPost[]>([]);
  const [products, setProducts] = useState<EmbedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal & Editor state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isPhotoPickerOpen, setIsPhotoPickerOpen] = useState(false);
  const [isProductDropdownOpen, setIsProductDropdownOpen] = useState(false);
  const [isGuideDropdownOpen, setIsGuideDropdownOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Partial<BlogPost> | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [articlesData, productsData] = await Promise.all([
        getBlogArticlesFreshServer(),
        getProductsServer().catch(() => [])
      ]);
      setArticles(articlesData);
      const normalizedProducts: EmbedProduct[] = (productsData || []).map((p: any) => ({
        slug: p.slug,
        name: typeof p.name === 'string' ? p.name : (p.name?.ro || p.name?.en || p.slug),
        price: Number(p.price) || 0,
        originalPrice: p.originalPrice ? Number(p.originalPrice) : undefined,
        image: p.image || '/images/wine/hero-cellar.jpg',
        is_active: p.is_active
      }));
      setProducts(normalizedProducts);
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors du chargement des articles du blog.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenCreate = () => {
    setEditingArticle({
      title: '',
      slug: '',
      excerpt: '',
      content: '<h2>Introduction</h2>\n<p>Rédigez le paragraphe d’ouverture ici...</p>\n\n<div class="callout">\n  <b>Note du Sommelier :</b>\n  <p>Ajoutez ici un conseil de dégustation ou d’accord mets et vins.</p>\n</div>\n\n<h2>Points clés</h2>\n<ul>\n  <li>Appellation &amp; caractère du terroir</li>\n  <li>Température de service &amp; accords gastronomiques</li>\n</ul>\n\n[[shop]]',
      category: 'Terroir & Cave',
      author: 'Jurgen De Weghe',
      readTime: '4 min',
      date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
      rawDate: new Date().toISOString().split('T')[0],
      image: '/images/wine/hero-cellar.jpg',
    });
    setActiveTab('edit');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (article: BlogPost) => {
    setEditingArticle({ ...article });
    setActiveTab('edit');
    setIsModalOpen(true);
  };

  // Helper to insert HTML tags at cursor position in textarea
  const insertFormatting = (before: string, after: string = '', defaultText: string = '') => {
    if (!textareaRef.current) return;
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentVal = textarea.value;
    const selectedText = currentVal.substring(start, end) || defaultText;

    const newVal = currentVal.substring(0, start) + before + selectedText + after + currentVal.substring(end);
    
    setEditingArticle(prev => {
      if (!prev) return prev;
      return { 
        ...prev, 
        content: newVal,
        readTime: calcReadTime(newVal)
      };
    });

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length);
    }, 50);
  };

  const handleAutoSlug = () => {
    if (!editingArticle?.title) {
      toast.error("Veuillez d'abord saisir le titre de l'article.");
      return;
    }
    const cleanSlug = slugify(editingArticle.title);
    setEditingArticle(prev => prev ? ({ ...prev, slug: cleanSlug }) : null);
    toast.success("Slug SEO généré avec succès !");
  };

  const handleAutoExcerpt = () => {
    if (!editingArticle?.content) {
      toast.error("Veuillez d'abord rédiger le contenu de l'article.");
      return;
    }
    const cleanExcerpt = extractExcerpt(editingArticle.content, 180);
    setEditingArticle(prev => prev ? ({ ...prev, excerpt: cleanExcerpt }) : null);
    toast.success("Résumé extrait automatiquement !");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await uploadBlogImageServer(formData);
      if (res.success && res.url) {
        setEditingArticle(prev => ({ ...prev, image: res.url }));
        toast.success("Image téléversée avec succès !");
      } else {
        toast.error("Erreur lors du téléversement : " + (res.error || 'Inconnue'));
      }
    } catch (err: any) {
      toast.error(err.message || "Erreur lors du téléversement de l'image.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle?.title?.trim()) {
      toast.error("Veuillez saisir le titre de l'article.");
      return;
    }

    setIsSaving(true);
    try {
      const payload: Partial<BlogPost> = {
        ...editingArticle,
        slug: editingArticle.slug?.trim() ? slugify(editingArticle.slug) : slugify(editingArticle.title),
        excerpt: editingArticle.excerpt?.trim() || extractExcerpt(editingArticle.content || '', 180),
        readTime: calcReadTime(editingArticle.content || ''),
        rawDate: editingArticle.rawDate || new Date().toISOString().split('T')[0],
        date: editingArticle.date || new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
      };

      const res = await saveBlogArticleServer(payload as any);
      if (res.success) {
        toast.success("Article enregistré avec succès !");
        setIsModalOpen(false);
        setEditingArticle(null);
        fetchData();
      } else {
        toast.error("Erreur lors de l'enregistrement : " + (res.error || 'Inconnue'));
      }
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de l'enregistrement.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer l'article « ${title} » ?`)) return;

    try {
      const res = await deleteBlogArticleServer(id);
      if (res.success) {
        toast.success("Article supprimé !");
        fetchData();
      } else {
        toast.error("Erreur lors de la suppression : " + res.error);
      }
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de la suppression.");
    }
  };

  const filteredArticles = articles.filter(a => {
    const q = searchQuery.toLowerCase().trim();
    return !q || 
      a.title.toLowerCase().includes(q) || 
      a.excerpt.toLowerCase().includes(q) || 
      a.author.toLowerCase().includes(q) ||
      (a.category && a.category.toLowerCase().includes(q));
  });

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 pb-24 text-slate-900 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#5E1724]/10 text-[#5E1724] flex items-center justify-center font-bold">
              <Newspaper size={20} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Articles de Blog &amp; Guides Gastronomiques</h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Gérez les {articles.length} articles avec SEO automatique, tableaux responsives et cartes produit interactives.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleOpenCreate}
          className="h-11 px-5 bg-[#5E1724] hover:bg-[#2d3c0f] text-white rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-xs transition-all active:scale-95 cursor-pointer self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Nouvel article</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-2xs">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Rechercher dans les articles par titre, contenu ou catégorie..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-10 pr-4 text-xs sm:text-sm focus:outline-none focus:border-[#5E1724] focus:bg-white text-slate-800"
          />
        </div>
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#5E1724]" />
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <Newspaper className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">Aucun article trouvé</h3>
          <p className="text-xs text-slate-400 mt-1">Cliquez sur le bouton d&apos;ajout pour créer votre premier article.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((art) => (
            <div 
              key={art.id}
              className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-2xs hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col group"
            >
              {/* Cover Image */}
              <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                <Image
                  src={art.image || '/images/wine/hero-cellar.jpg'}
                  alt={art.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider">
                  {art.category || 'Général'}
                </div>
                <div className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-md text-slate-800 text-[10px] font-bold">
                  {art.readTime || '4 min'}
                </div>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-5 flex flex-col flex-1">
                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 mb-1.5">
                  <span className="flex items-center gap-1"><Calendar size={11} /> {art.date}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1"><Clock size={11} /> {art.readTime || '5 min'}</span>
                </div>

                <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug line-clamp-2 mb-2 group-hover:text-[#5E1724] transition-colors">
                  {art.title}
                </h3>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
                  {art.excerpt}
                </p>

                {/* Actions */}
                <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                  <a
                    href={`/fr/blog/${art.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-slate-600 hover:text-[#5E1724] flex items-center gap-1 transition-colors"
                  >
                    <span>Voir en ligne</span>
                    <ExternalLink size={12} />
                  </a>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(art)}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                      title="Modifier l'article"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(art.id, art.title)}
                      className="p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-colors cursor-pointer"
                      title="Supprimer l'article"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL DE RÉDACTION & MISE EN FORME */}
      {isModalOpen && editingArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-5xl w-full shadow-2xl border border-slate-200 my-auto max-h-[95vh] flex flex-col overflow-hidden">
            
            {/* Modal Top Bar */}
            <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between gap-3 bg-white sticky top-0 z-20">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#5E1724]/10 text-[#5E1724] flex items-center justify-center font-bold">
                  <Edit3 size={17} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                    {editingArticle.id ? 'Modifier l’article' : 'Rédiger un nouvel article'}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium hidden sm:block">
                    Mise en forme avancée, insertion de produits, aperçu fidèle.
                  </p>
                </div>
              </div>

              {/* Tabs: Modifier vs Aperçu */}
              <div className="flex items-center gap-2">
                <div className="inline-flex p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setActiveTab('edit')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'edit'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Edit3 size={13} />
                    <span>Modifier</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('preview')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeTab === 'preview'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Eye size={13} />
                    <span>Aperçu en direct</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => { setIsModalOpen(false); setEditingArticle(null); }}
                  className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">

              {activeTab === 'preview' ? (
                /* LIVE PREVIEW TAB */
                <div className="max-w-3xl mx-auto py-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#5E1724]/10 text-[#5E1724] font-bold text-[11px] uppercase tracking-wider">
                      {editingArticle.category || 'Guide Gastronomique'}
                    </span>
                    <span>·</span>
                    <span>{editingArticle.date || 'Aujourd’hui'}</span>
                    <span>·</span>
                    <span>{editingArticle.readTime || calcReadTime(editingArticle.content || '')}</span>
                  </div>

                  <h1 className="text-2xl sm:text-4xl font-black text-zinc-900 tracking-tight leading-[1.2] mb-4">
                    {editingArticle.title || 'Titre de l’article...'}
                  </h1>

                  <p className="text-base sm:text-lg text-zinc-600 leading-relaxed font-normal mb-6 pb-6 border-b border-slate-200">
                    {editingArticle.excerpt || 'Résumé introductif de l’article...'}
                  </p>

                  {editingArticle.image && (
                    <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden mb-8 border border-slate-200 bg-slate-100 shadow-sm">
                      <Image
                        src={editingArticle.image}
                        alt="Aperçu"
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}

                  <ArticleBody 
                    content={editingArticle.content || '<p>Le contenu de l’article s’affichera ici...</p>'}
                    products={products}
                    relatedGuides={articles.map(a => ({
                      slug: a.slug,
                      title: a.title,
                      image: a.image,
                      category: a.category,
                      readTime: a.readTime
                    }))}
                    showToc={true}
                  />
                </div>
              ) : (
                /* EDIT TAB */
                <form onSubmit={handleSave} className="space-y-5">
                  
                  {/* Titre */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Titre de l&apos;article *
                    </label>
                    <input
                      type="text"
                      value={editingArticle.title || ''}
                      onChange={(e) => setEditingArticle(prev => ({ 
                        ...prev, 
                        title: e.target.value,
                        slug: prev?.slug ? prev.slug : slugify(e.target.value)
                      }))}
                      required
                      placeholder="Ex : Bordeaux 2018 vs 2019 : Comment choisir votre Grand Cru"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:bg-white focus:outline-none focus:border-[#5E1724]"
                    />
                  </div>

                  {/* Slug & Catégorie */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Slug URL (Adresse web)
                        </label>
                        <button
                          type="button"
                          onClick={handleAutoSlug}
                          className="text-[11px] font-bold text-[#5E1724] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Wand2 size={11} />
                          <span>Générer depuis le titre</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={editingArticle.slug || ''}
                        onChange={(e) => setEditingArticle(prev => ({ ...prev, slug: slugify(e.target.value) }))}
                        placeholder="bordeaux-grand-cru-guide-conservation"
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium focus:bg-white focus:outline-none focus:border-[#5E1724]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Catégorie
                      </label>
                      <input
                        type="text"
                        value={editingArticle.category || ''}
                        onChange={(e) => setEditingArticle(prev => ({ ...prev, category: e.target.value }))}
                        placeholder="Ex : Guide de dégustation, HoReCa, Accords mets-vins, Terroir & Cave"
                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-[#5E1724]"
                      />
                    </div>
                  </div>

                  {/* Image de couverture */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <ImageIcon size={14} className="text-[#5E1724]" /> 
                        <span>Photo de couverture</span>
                      </label>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsPhotoPickerOpen(!isPhotoPickerOpen)}
                          className="px-3 py-1.5 rounded-xl bg-[#5E1724] hover:bg-[#2d3c0f] text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles size={13} />
                          <span>Photos authentiques des avis ({CUSTOMER_PHOTOS.length})</span>
                        </button>

                        <label className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 transition-colors cursor-pointer flex items-center gap-1.5">
                          <Upload size={13} />
                          <span>{isUploadingImage ? 'Téléversement...' : 'Importer depuis le PC'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            disabled={isUploadingImage}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {isPhotoPickerOpen && (
                      <div className="p-3 bg-white rounded-xl border border-slate-200 max-h-60 overflow-y-auto space-y-2 animate-in fade-in">
                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                          Sélectionnez la photo adaptée :
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                          {CUSTOMER_PHOTOS.map((cp) => (
                            <button
                              key={cp.id}
                              type="button"
                              onClick={() => {
                                setEditingArticle(prev => ({ ...prev, image: cp.image }));
                                setIsPhotoPickerOpen(false);
                                toast.success(`Sélectionné : ${cp.dishName}`);
                              }}
                              className={`relative aspect-[16/10] rounded-lg overflow-hidden border transition-all text-left group cursor-pointer ${
                                editingArticle.image === cp.image 
                                  ? 'border-[#5E1724] ring-2 ring-[#5E1724]' 
                                  : 'border-slate-200 hover:border-slate-400'
                              }`}
                            >
                              <Image
                                src={cp.image}
                                alt={cp.dishName}
                                fill
                                className="object-cover"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-1">
                                <span className="text-[9px] text-white font-bold leading-tight line-clamp-2">
                                  {cp.dishName}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={editingArticle.image || ''}
                        onChange={(e) => setEditingArticle(prev => ({ ...prev, image: e.target.value }))}
                        placeholder="/images/wine/hero-cellar.jpg"
                        className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-600 focus:outline-none focus:border-[#5E1724]"
                      />
                      {editingArticle.image && (
                        <div className="relative w-16 h-10 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                          <Image
                            src={editingArticle.image}
                            alt="Thumb"
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Résumé court (Excerpt) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Résumé court (Chapô &amp; Meta Description) *
                      </label>
                      <button
                        type="button"
                        onClick={handleAutoExcerpt}
                        className="text-[11px] font-bold text-[#5E1724] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Wand2 size={11} />
                        <span>Extraire du texte</span>
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={editingArticle.excerpt || ''}
                      onChange={(e) => setEditingArticle(prev => ({ ...prev, excerpt: e.target.value }))}
                      required
                      placeholder="Introduction de l'article sans clichés, axée sur des faits concrets..."
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:border-[#5E1724] resize-none"
                    />
                  </div>

                  {/* BARRE D'OUTILS AVANCÉE DE L'ÉDITEUR */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Contenu de l&apos;article &amp; outils de mise en forme
                      </label>
                      <span className="text-[11px] font-bold text-[#5E1724]">
                        {calcReadTime(editingArticle.content || '')}
                      </span>
                    </div>

                    {/* Barre de boutons */}
                    <div className="flex items-center gap-1 p-1.5 bg-slate-100 rounded-xl border border-slate-200 flex-wrap mb-2">
                      <button
                        type="button"
                        onClick={() => insertFormatting('<h2>', '</h2>', 'Titre de section')}
                        className="px-2 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        title="Sous-titre H2"
                      >
                        <Heading2 size={13} />
                        <span>H2</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => insertFormatting('<h3>', '</h3>', 'Sous-titre')}
                        className="px-2 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        title="Section H3"
                      >
                        <Heading3 size={13} />
                        <span>H3</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => insertFormatting('<strong>', '</strong>', 'texte en gras')}
                        className="px-2 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        title="Texte en gras"
                      >
                        <Bold size={13} />
                      </button>

                      <button
                        type="button"
                        onClick={() => insertFormatting('<em>', '</em>', 'texte en italique')}
                        className="px-2 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        title="Texte en italique"
                      >
                        <Italic size={13} />
                      </button>

                      <button
                        type="button"
                        onClick={() => insertFormatting('<ul>\n  <li>', '</li>\n  <li>Deuxième point</li>\n</ul>', 'Premier point')}
                        className="px-2 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        title="Liste à puces"
                      >
                        <List size={13} />
                        <span>Liste</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => insertFormatting('<blockquote>', '</blockquote>', 'Citation authentique du domaine')}
                        className="px-2 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        title="Citation"
                      >
                        <Quote size={13} />
                      </button>

                      <span className="w-px h-5 bg-slate-300 mx-0.5" />

                      {/* Tableau responsive */}
                      <button
                        type="button"
                        onClick={() => insertFormatting(
                          '<table>\n  <thead><tr><th>Critère</th><th>Cuvée WeVino</th><th>Distribution classique</th></tr></thead>\n  <tbody>\n    <tr><td>Conservation</td><td>Cave climatisée 12-14 °C</td><td>Entrepôt variable</td></tr>\n    <tr><td>Tarifs</td><td>Prix direct producteur</td><td>Marges d’intermédiaires</td></tr>\n  </tbody>\n</table>'
                        )}
                        className="px-2 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        title="Tableau responsive (converti en cartes sur mobile)"
                      >
                        <TableIcon size={13} />
                        <span>Tableau</span>
                      </button>

                      {/* Encadré conseil / Callout */}
                      <button
                        type="button"
                        onClick={() => insertFormatting(
                          '<div class="callout">\n  <b>Conseil du Sommelier :</b>\n  <p>Décantez les vins rouges jeunes 45 à 60 minutes avant le service à 16–18 °C.</p>\n</div>'
                        )}
                        className="px-2 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        title="Encadré conseil (Callout)"
                      >
                        <Info size={13} />
                        <span>Encadré Conseil</span>
                      </button>

                      {/* Grille Statistiques */}
                      <button
                        type="button"
                        onClick={() => insertFormatting(
                          '<div class="stats">\n  <div class="stat"><b>12–14 °C</b><span>cave climatisée</span></div>\n  <div class="stat"><b>48 h</b><span>livraison sécurisée DPD</span></div>\n  <div class="stat"><b>100 %</b><span>stock physique garanti</span></div>\n</div>'
                        )}
                        className="px-2 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        title="Grille de statistiques"
                      >
                        <BarChart3 size={13} />
                        <span>Statistiques</span>
                      </button>

                      {/* Foire aux questions / FAQ Schema */}
                      <button
                        type="button"
                        onClick={() => insertFormatting(
                          '<details class="faq">\n  <summary>À quelle température conserver les bouteilles ?</summary>\n  <p>Nous recommandons une conservation entre 12 et 14 °C, en position horizontale et à l’abri de la lumière directe.</p>\n</details>'
                        )}
                        className="px-2 py-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        title="Bloc FAQ (génère automatiquement FAQPage JSON-LD)"
                      >
                        <HelpCircle size={13} />
                        <span>FAQ</span>
                      </button>

                      <span className="w-px h-5 bg-slate-300 mx-0.5" />

                      {/* Menu insertion Carte Produit */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setIsProductDropdownOpen(!isProductDropdownOpen)}
                          className="px-2.5 py-1 bg-[#5E1724] hover:bg-[#2d3c0f] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <ShoppingBag size={13} />
                          <span>Insérer un produit</span>
                          <ChevronDown size={12} />
                        </button>

                        {isProductDropdownOpen && (
                          <div className="absolute left-0 top-full mt-1.5 w-72 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-30 max-h-64 overflow-y-auto">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">
                              Choisissez le produit à insérer dans le texte :
                            </p>
                            {products.map((p) => (
                              <button
                                key={p.slug}
                                type="button"
                                onClick={() => {
                                  insertFormatting(`\n\n[[produs:${p.slug}]]\n\n`);
                                  setIsProductDropdownOpen(false);
                                  toast.success(`Carte insérée : ${p.name}`);
                                }}
                                className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-100 flex items-center gap-2 cursor-pointer transition-colors"
                              >
                                <div className="relative w-7 h-7 rounded bg-slate-50 border border-slate-200 shrink-0 overflow-hidden">
                                  <Image src={p.image} alt={p.name} fill className="object-contain p-0.5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-bold text-slate-800 truncate">{p.name}</p>
                                  <p className="text-[10px] text-[#5E1724] font-bold">€{p.price}</p>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Menu insertion Guide Associé */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setIsGuideDropdownOpen(!isGuideDropdownOpen)}
                          className="px-2.5 py-1 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                          <BookOpen size={13} className="text-[#5E1724]" />
                          <span>Insérer un guide</span>
                          <ChevronDown size={12} />
                        </button>

                        {isGuideDropdownOpen && (
                          <div className="absolute left-0 top-full mt-1.5 w-80 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-30 max-h-64 overflow-y-auto">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">
                              Choisissez un guide associé dans la liste :
                            </p>
                            {articles.filter(a => a.id !== editingArticle?.id).slice(0, 30).map((art) => (
                              <button
                                key={art.slug}
                                type="button"
                                onClick={() => {
                                  insertFormatting(`\n\n[[ghid:${art.slug}]]\n\n`);
                                  setIsGuideDropdownOpen(false);
                                  toast.success(`Guide inséré : ${art.title.slice(0, 25)}...`);
                                }}
                                className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-100 flex items-center gap-2 cursor-pointer transition-colors"
                              >
                                <div className="relative w-8 h-6 rounded bg-slate-100 border border-slate-200 shrink-0 overflow-hidden">
                                  <Image src={art.image} alt={art.title} fill className="object-cover" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-bold text-slate-800 truncate">{art.title}</p>
                                  <p className="text-[10px] text-[#5E1724] font-semibold">{art.category}</p>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Bannière Boutique CTA */}
                      <button
                        type="button"
                        onClick={() => insertFormatting('\n\n[[shop]]\n\n')}
                        className="px-2 py-1 bg-[#5E1724]/10 hover:bg-[#5E1724]/20 text-[#5E1724] border border-[#5E1724]/20 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                        title="Bannière Boutique avec garantie bouteille sombre"
                      >
                        <Sparkles size={13} />
                        <span>Bannière Boutique</span>
                      </button>
                    </div>

                    <textarea
                      ref={textareaRef}
                      rows={14}
                      value={editingArticle.content || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditingArticle(prev => prev ? ({ 
                          ...prev, 
                          content: val,
                          readTime: calcReadTime(val)
                        }) : null);
                      }}
                      required
                      placeholder="Rédigez votre texte à l’aide des boutons ci-dessus ou de balises HTML standard. Pour les produits, utilisez [[produs:slug]]..."
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium focus:bg-white focus:outline-none focus:border-[#5E1724] leading-relaxed"
                    />
                  </div>

                  {/* GOOGLE SEO PREVIEW SNIPPET */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                      <Globe size={14} className="text-[#5E1724]" />
                      <span>Aperçu Google Search (SEO 100 % automatique)</span>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                      <p className="text-xs text-slate-500 truncate font-mono">
                        https://www.wevino.be/blog/{editingArticle.slug || 'slug-article'}
                      </p>
                      <h4 className="text-sm font-semibold text-blue-700 hover:underline cursor-pointer line-clamp-1">
                        {editingArticle.title || 'Titre de l’article'} | Le Journal WeVino
                      </h4>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {editingArticle.excerpt || 'Le résumé de l’article s’affichera dans les résultats des moteurs de recherche Google.'}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => { setIsModalOpen(false); setEditingArticle(null); }}
                      disabled={isSaving}
                      className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors disabled:opacity-50 text-xs cursor-pointer"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="flex-1 px-4 py-2.5 bg-[#5E1724] hover:bg-[#2d3c0f] text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50 text-xs shadow-xs cursor-pointer"
                    >
                      {isSaving ? 'Enregistrement...' : 'Enregistrer l’article'}
                    </button>
                  </div>

                </form>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
