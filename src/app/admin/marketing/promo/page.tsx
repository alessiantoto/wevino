"use client";

import { useState, useEffect, useRef } from 'react';
import { Tag, Loader2, Save, Image as ImageIcon, Upload, Settings, X, Crop as CropIcon, Trash2, Calendar, Ticket, ChevronDown, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { getSiteSetting, updateSiteSetting, uploadPromoImage, deletePromoImage } from '@/app/actions/settings';
import { getCoupons } from '@/app/actions/coupons';
import Image from 'next/image';
import ReactCrop, { type Crop, type PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, setHours, setMinutes } from 'date-fns';
import { fr } from 'date-fns/locale';
import toast from 'react-hot-toast';

function centerAspectCrop(mediaWidth: number, mediaHeight: number, aspect: number) {
  return centerCrop(
    makeAspectCrop(
      { unit: '%', width: 90 },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
}

export default function PromoSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [imgSrc, setImgSrc] = useState('');
  const imgRef = useRef<HTMLImageElement>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [aspect, setAspect] = useState<number | undefined>(4 / 5);

  const [settings, setSettings] = useState({
    isActive: false,
    endDate: "",
    couponId: "",
    image: "",
    fr: {
      title: "Sélection de Saison",
      description: "Découvrez notre sélection de cuvées rares en cave.",
      badge: "Offre Limitée",
      button: "Découvrir"
    },
    en: {
      title: "Seasonal Allocation",
      description: "Explore our curated selection of rare cellar vintages.",
      badge: "Limited Offer",
      button: "Shop Now"
    }
  });

  const [isCouponDropdownOpen, setIsCouponDropdownOpen] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const selectedDate = settings.endDate ? new Date(settings.endDate) : null;

  const handleDaySelect = (day: Date) => {
    let newDate = day;
    if (selectedDate) {
      newDate = setHours(newDate, selectedDate.getHours());
      newDate = setMinutes(newDate, selectedDate.getMinutes());
    } else {
      newDate = setHours(newDate, 23);
      newDate = setMinutes(newDate, 59);
    }
    setSettings({...settings, endDate: format(newDate, "yyyy-MM-dd'T'HH:mm")});
  };

  const handleTimeChange = (type: 'hours' | 'minutes', value: string) => {
    if (!selectedDate) return;
    let newDate = new Date(selectedDate);
    if (type === 'hours') newDate = setHours(newDate, parseInt(value) || 0);
    if (type === 'minutes') newDate = setMinutes(newDate, parseInt(value) || 0);
    setSettings({...settings, endDate: format(newDate, "yyyy-MM-dd'T'HH:mm")});
  };

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDateGrid = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const dateFormat = "MMMM yyyy";
  const days = eachDayOfInterval({ start: startDate, end: endDateGrid });

  useEffect(() => {
    async function fetchData() {
      try {
        const [promoSettings, activeCoupons] = await Promise.all([
          getSiteSetting('active_promotion'),
          getCoupons()
        ]);
        
        if (promoSettings) {
          setSettings((prev) => ({
            ...prev,
            ...promoSettings,
            fr: promoSettings.fr || promoSettings.ro || prev.fr,
            en: promoSettings.en || prev.en,
          }));
        }
        if (activeCoupons) {
          setCoupons(activeCoupons.filter((c: any) => c.is_active));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSiteSetting('active_promotion', settings);
      toast.success('Paramètres de promotion enregistrés avec succès !');
    } catch (e: any) {
      console.error(e);
      toast.error("Erreur lors de l'enregistrement : " + e.message);
    } finally {
      setSaving(false);
    }
  };

  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setCrop(undefined);
      const reader = new FileReader();
      reader.addEventListener('load', () =>
        setImgSrc(reader.result?.toString() || '')
      );
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (aspect) {
      const { width, height } = e.currentTarget;
      setCrop(centerAspectCrop(width, height, aspect));
    }
  };

  const getCroppedImg = async (image: HTMLImageElement, crop: PixelCrop): Promise<Blob | null> => {
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = crop.width;
    canvas.height = crop.height;
    const ctx = canvas.getContext('2d');

    if (!ctx) return null;

    ctx.drawImage(
      image,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      crop.width,
      crop.height
    );

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob);
      }, 'image/webp', 0.9);
    });
  };

  const handleDeleteImage = async () => {
    if (!settings.image) return;
    
    try {
      await deletePromoImage(settings.image);
      setSettings({ ...settings, image: '' });
      toast.success('Image promotionnelle supprimée.');
    } catch (e) {
      console.error("Could not delete image from storage", e);
      toast.error("Erreur lors de la suppression de l'image.");
    }
  };

  const handleCropUpload = async () => {
    if (!imgRef.current || !completedCrop) return;
    
    setUploadingImage(true);
    try {
      const blob = await getCroppedImg(imgRef.current, completedCrop);
      if (!blob) throw new Error("Failed to create crop blob");
      
      const previousImage = settings.image;

      const file = new File([blob], `promo-${Date.now()}.webp`, { type: 'image/webp' });
      const formData = new FormData();
      formData.append('file', file);

      const res = await uploadPromoImage(formData);
      if (!res.success) throw new Error("Failed to upload via server action");

      setSettings({ ...settings, image: res.url });
      setImgSrc('');

      if (previousImage && previousImage !== res.url) {
        await deletePromoImage(previousImage);
      }
    } catch (error: any) {
      console.error('Error uploading image:', error);
      toast.error("Erreur lors du téléversement de l'image : " + error.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleTextChange = (lang: 'fr' | 'en', field: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      [lang]: {
        ...prev[lang],
        [field]: value
      }
    }));
  };

  const handleAspectChange = (newAspect: number | undefined) => {
    setAspect(newAspect);
    if (newAspect && imgRef.current) {
      const { width, height } = imgRef.current;
      setCrop(centerAspectCrop(width, height, newAspect));
    }
  };

  if (loading) {
    return <div className="p-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-secondary" /></div>;
  }

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6 sm:space-y-8 animate-in fade-in duration-500 pb-10 sm:pb-12">
      
      {imgSrc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg sm:text-xl font-black flex items-center gap-2">
                <CropIcon size={20} className="text-secondary" /> Recadrer l&apos;image
              </h3>
              <button onClick={() => setImgSrc('')} className="p-1.5 sm:p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors">
                <X size={18} />
              </button>
            </div>
            
            <div className="flex gap-1.5 sm:gap-2 mb-4 overflow-x-auto pb-2 custom-scrollbar">
              <button onClick={() => handleAspectChange(4/5)} className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold ${aspect === 4/5 ? 'bg-secondary text-white' : 'bg-slate-100 text-slate-600'}`}>Portrait (4:5)</button>
              <button onClick={() => handleAspectChange(3/4)} className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold ${aspect === 3/4 ? 'bg-secondary text-white' : 'bg-slate-100 text-slate-600'}`}>Portrait (3:4)</button>
              <button onClick={() => handleAspectChange(1)} className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold ${aspect === 1 ? 'bg-secondary text-white' : 'bg-slate-100 text-slate-600'}`}>Carré (1:1)</button>
              <button onClick={() => handleAspectChange(4/3)} className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold ${aspect === 4/3 ? 'bg-secondary text-white' : 'bg-slate-100 text-slate-600'}`}>Paysage (4:3)</button>
              <button onClick={() => handleAspectChange(undefined)} className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold ${aspect === undefined ? 'bg-secondary text-white' : 'bg-slate-100 text-slate-600'}`}>Libre</button>
            </div>

            <div className="bg-black rounded-xl overflow-hidden flex items-center justify-center p-2 sm:p-4 min-h-[240px] sm:min-h-[300px]">
              <ReactCrop
                crop={crop}
                onChange={(_, percentCrop) => setCrop(percentCrop)}
                onComplete={(c) => setCompletedCrop(c)}
                aspect={aspect}
                className="max-h-[50vh]"
              >
                <img
                  ref={imgRef}
                  alt="Recadrer l'image"
                  src={imgSrc}
                  onLoad={onImageLoad}
                  className="max-h-[50vh] object-contain"
                />
              </ReactCrop>
            </div>

            <div className="flex flex-col sm:flex-row justify-end mt-4 sm:mt-6 gap-2 sm:gap-3">
              <button onClick={() => setImgSrc('')} className="order-2 sm:order-1 w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors text-sm">
                Annuler
              </button>
              <button 
                onClick={handleCropUpload} 
                disabled={uploadingImage || !completedCrop?.width}
                className="order-1 sm:order-2 w-full sm:w-auto flex items-center justify-center gap-2 bg-secondary text-white px-6 py-3 rounded-xl font-black hover:bg-[#3B4A1C] transition-all disabled:opacity-50 text-sm shadow-md shadow-[#4A5D23]/20"
              >
                {uploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload size={16} />}
                {uploadingImage ? 'Téléversement...' : 'Recadrer et enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div className="flex items-center gap-3 sm:gap-3.5">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-secondary/10 border border-[#4A5D23]/20 flex items-center justify-center text-secondary shrink-0 shadow-sm">
            <Tag size={22} className="sm:w-6 sm:h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Promotion active</h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">Configurer la bannière promotionnelle et l&apos;offre de la page d&apos;accueil</p>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-secondary hover:bg-[#3B4A1C] active:scale-[0.98] text-white px-6 py-3.5 sm:py-3 rounded-xl sm:rounded-2xl font-black shadow-md shadow-[#4A5D23]/20 transition-all disabled:opacity-50 text-sm sm:text-base"
        >
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save size={18} />}
          <span>{saving ? 'Enregistrement...' : 'Enregistrer les modifications'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
        <div className="lg:col-span-1 space-y-5 sm:space-y-6">
          <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm">
            <h2 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider mb-5 flex items-center gap-2">
              <Settings size={18} className="text-secondary" />
              Statut &amp; Configuration
            </h2>
            
            <div className="space-y-5">
              <div>
                <label className="flex items-center justify-between cursor-pointer group p-1">
                  <div>
                    <span className="block text-sm font-bold text-slate-900">Activer la promotion</span>
                    <span className="block text-xs text-slate-500">Afficher la bannière sur la page d&apos;accueil</span>
                  </div>
                  <div className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${settings.isActive ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                    <input type="checkbox" className="sr-only" checked={settings.isActive} onChange={(e) => setSettings({...settings, isActive: e.target.checked})} />
                    <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${settings.isActive ? 'translate-x-8' : 'translate-x-1'} shadow-sm`} />
                  </div>
                </label>
              </div>

              <div className="relative">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Date d&apos;expiration</label>
                <div 
                  className="flex items-center justify-between w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 sm:px-4 py-3 text-sm font-medium hover:border-[#4A5D23] transition-colors cursor-pointer"
                  onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Calendar size={18} className="text-slate-400 shrink-0" />
                    <span className={`truncate ${settings.endDate ? "text-slate-900 font-bold" : "text-slate-400"}`}>
                      {settings.endDate ? format(selectedDate!, "dd MMMM yyyy, HH:mm", { locale: fr }) : "Sélectionner la date et l'heure..."}
                    </span>
                  </div>
                </div>

                {isDatePickerOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsDatePickerOpen(false)} />
                    <div className="absolute top-full mt-2 left-0 w-full sm:w-[320px] max-w-[calc(100vw-2.5rem)] bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 p-4 animate-in slide-in-from-top-2 fade-in duration-200">
                      <div className="flex items-center justify-between mb-4">
                        <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><ChevronLeft size={16} /></button>
                        <span className="font-bold text-slate-900 capitalize text-sm">{format(currentMonth, dateFormat, { locale: fr })}</span>
                        <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><ChevronRight size={16} /></button>
                      </div>

                      <div className="grid grid-cols-7 gap-1 mb-2">
                        {['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'].map(day => (
                          <div key={day} className="text-center text-xs font-bold text-slate-400 py-1">{day}</div>
                        ))}
                      </div>

                      <div className="grid grid-cols-7 gap-1 mb-4">
                        {days.map((day, i) => {
                          const isSelected = selectedDate && isSameDay(day, selectedDate);
                          const isCurrentMonth = isSameMonth(day, monthStart);
                          return (
                            <button
                              key={i}
                              onClick={() => handleDaySelect(day)}
                              className={`aspect-square flex items-center justify-center text-xs sm:text-sm font-medium rounded-full transition-colors ${!isCurrentMonth ? 'text-slate-300' : 'text-slate-700 hover:bg-slate-100'} ${isSelected ? 'bg-secondary text-white font-black hover:bg-[#3B4A1C]' : ''}`}
                            >
                              {format(day, 'd')}
                            </button>
                          );
                        })}
                      </div>

                      <div className="w-full h-px bg-slate-100 my-4" />

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600">
                          <Clock size={16} className="text-slate-400" /> Heure
                        </div>
                        <div className="flex items-center gap-2">
                          <input 
                            type="number" min="0" max="23"
                            className="bg-slate-50 border border-slate-200 rounded-lg w-12 text-center py-1.5 text-sm font-bold focus:outline-none focus:border-[#4A5D23] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            value={selectedDate ? format(selectedDate, 'HH') : '23'}
                            onChange={(e) => handleTimeChange('hours', e.target.value)}
                          />
                          <span className="font-bold text-slate-400">:</span>
                          <input 
                            type="number" min="0" max="59"
                            className="bg-slate-50 border border-slate-200 rounded-lg w-12 text-center py-1.5 text-sm font-bold focus:outline-none focus:border-[#4A5D23] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            value={selectedDate ? format(selectedDate, 'mm') : '59'}
                            onChange={(e) => handleTimeChange('minutes', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="relative">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Coupon associé</label>
                <div 
                  className="flex items-center justify-between w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 sm:px-4 py-3 text-sm font-medium hover:border-[#4A5D23] transition-colors cursor-pointer"
                  onClick={() => setIsCouponDropdownOpen(!isCouponDropdownOpen)}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Ticket size={18} className="text-slate-400 shrink-0" />
                    <span className={`truncate ${settings.couponId ? "text-slate-900 font-bold" : "text-slate-400"}`}>
                      {settings.couponId ? `${settings.couponId} (${coupons.find(c => c.code === settings.couponId)?.value}${coupons.find(c => c.code === settings.couponId)?.type === 'percentage' ? '%' : ' EUR'})` : "Aucun coupon appliqué"}
                    </span>
                  </div>
                  <ChevronDown size={18} className={`text-slate-400 shrink-0 transition-transform ${isCouponDropdownOpen ? 'rotate-180' : ''}`} />
                </div>

                {isCouponDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsCouponDropdownOpen(false)} />
                    <div className="absolute top-full mt-2 left-0 w-full bg-white border border-slate-100 rounded-2xl shadow-xl z-50 overflow-hidden py-1 animate-in slide-in-from-top-2 fade-in duration-200 max-h-60 overflow-y-auto custom-scrollbar">
                      <div 
                        className={`px-4 py-3 text-sm font-medium hover:bg-slate-50 cursor-pointer transition-colors ${!settings.couponId ? 'text-secondary bg-blue-50/50 font-bold' : 'text-slate-700'}`}
                        onClick={() => { setSettings({...settings, couponId: ""}); setIsCouponDropdownOpen(false); }}
                      >
                        Aucun coupon appliqué
                      </div>
                      {coupons.map(c => (
                        <div 
                          key={c.code}
                          className={`px-4 py-3 text-sm font-medium hover:bg-slate-50 cursor-pointer transition-colors flex items-center justify-between ${settings.couponId === c.code ? 'text-secondary bg-blue-50/50 font-bold' : 'text-slate-700'}`}
                          onClick={() => { setSettings({...settings, couponId: c.code}); setIsCouponDropdownOpen(false); }}
                        >
                          <span className="font-bold">{c.code}</span>
                          <span className="text-xs font-bold bg-slate-100 px-2 py-1 rounded-md text-slate-500">
                            {c.value}{c.type === 'percentage' ? '%' : ' EUR'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm">
            <h2 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider mb-5 flex items-center gap-2">
              <ImageIcon size={18} className="text-secondary" />
              Image promotionnelle
            </h2>
            
            <div className="space-y-3">
              {settings.image ? (
                <div className="space-y-3">
                  <div className="relative aspect-video rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 group shadow-inner">
                    <Image src={settings.image} alt="Promo" fill className="object-cover" />
                    <div className="hidden sm:flex absolute inset-0 bg-black/60 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity gap-3">
                      <label className="cursor-pointer bg-white text-black px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors shadow">
                        Changer l&apos;image
                        <input type="file" accept="image/*" className="hidden" onChange={onSelectFile} />
                      </label>
                      <button 
                        onClick={handleDeleteImage}
                        className="bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-red-600 transition-colors flex items-center gap-2 shadow"
                      >
                        <Trash2 size={14} /> Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center aspect-video rounded-xl sm:rounded-2xl border-2 border-dashed border-slate-200 hover:border-[#4A5D23] bg-slate-50 hover:bg-slate-100 active:bg-slate-200/60 cursor-pointer transition-colors p-4">
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 shadow-sm">
                      <Upload size={20} />
                    </div>
                    <span className="text-xs font-bold text-slate-600">Cliquer pour téléverser</span>
                    <span className="text-[11px] text-slate-400 text-center">PNG, JPG, WEBP</span>
                  </div>
                  <input type="file" accept="image/*" className="hidden" onChange={onSelectFile} />
                </label>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-5 sm:space-y-6">
          <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm">
            <h2 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider mb-5 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-black">FR</span>
              Texte français
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Badge (Étiquette supérieure)</label>
                <input
                  type="text"
                  value={settings.fr.badge}
                  onChange={(e) => handleTextChange('fr', 'badge', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-base sm:text-sm font-medium focus:outline-none focus:border-[#4A5D23] focus:ring-1 focus:ring-[#4A5D23]/20"
                />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Titre principal</label>
                <input
                  type="text"
                  value={settings.fr.title}
                  onChange={(e) => handleTextChange('fr', 'title', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-base sm:text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23] focus:ring-1 focus:ring-[#4A5D23]/20"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Description courte</label>
                <textarea
                  value={settings.fr.description}
                  onChange={(e) => handleTextChange('fr', 'description', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-base sm:text-sm font-medium focus:outline-none focus:border-[#4A5D23] focus:ring-1 focus:ring-[#4A5D23]/20 h-24 resize-none leading-relaxed"
                />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Libellé du bouton</label>
                <input
                  type="text"
                  value={settings.fr.button}
                  onChange={(e) => handleTextChange('fr', 'button', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-base sm:text-sm font-bold focus:outline-none focus:border-[#4A5D23] focus:ring-1 focus:ring-[#4A5D23]/20"
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm">
            <h2 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider mb-5 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-[10px] font-black">EN</span>
              Texte anglais
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Badge (Étiquette supérieure)</label>
                <input
                  type="text"
                  value={settings.en.badge}
                  onChange={(e) => handleTextChange('en', 'badge', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-base sm:text-sm font-medium focus:outline-none focus:border-[#4A5D23] focus:ring-1 focus:ring-[#4A5D23]/20"
                />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Titre principal</label>
                <input
                  type="text"
                  value={settings.en.title}
                  onChange={(e) => handleTextChange('en', 'title', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-base sm:text-sm font-bold text-slate-900 focus:outline-none focus:border-[#4A5D23] focus:ring-1 focus:ring-[#4A5D23]/20"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Description courte</label>
                <textarea
                  value={settings.en.description}
                  onChange={(e) => handleTextChange('en', 'description', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-base sm:text-sm font-medium focus:outline-none focus:border-[#4A5D23] focus:ring-1 focus:ring-[#4A5D23]/20 h-24 resize-none leading-relaxed"
                />
              </div>
              <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Texte du bouton</label>
                <input
                  type="text"
                  value={settings.en.button}
                  onChange={(e) => handleTextChange('en', 'button', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-base sm:text-sm font-bold focus:outline-none focus:border-[#4A5D23] focus:ring-1 focus:ring-[#4A5D23]/20"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
