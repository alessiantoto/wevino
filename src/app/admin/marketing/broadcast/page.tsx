"use client";

import { useState, useEffect, useRef } from 'react';
import { Mail, Send, Users, Plus, Image as ImageIcon, Link as LinkIcon, Type, MousePointer2, CheckCircle2, AlertTriangle, Loader2, CheckSquare, Square, Search, Trash2, X } from 'lucide-react';
import { sendMarketingCampaign, uploadCampaignImage, deleteMarketingCampaign } from '@/app/actions/admin-marketing';
import toast from 'react-hot-toast';

export default function BroadcastPage() {
  const [activeTab, setActiveTab] = useState<'campaigns' | 'editor'>('campaigns');
  const [sending, setSending] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [sendResult, setSendResult] = useState<{ success: boolean; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    subject: '',
    title: 'Actualités de la Cave WeVino',
    message: 'Bonjour,\n\nDécouvrez les dernières allocations de notre cave à Liedekerke...',
    ctaText: 'Explorer la Cave',
    ctaLink: 'https://www.wevino.be',
    imageUrl: '',
    segment: 'subscribers' as 'subscribers' | 'customers' | 'test' | 'custom'
  });

  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [allEmails, setAllEmails] = useState<{ email: string; isSubscriber: boolean; isCustomer: boolean }[]>([]);
  const [customRecipients, setCustomRecipients] = useState<string[]>([]);
  const [emailSearch, setEmailSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { getAdminBroadcasts, getAllEmails } = await import('@/app/actions/admin-data');
        const [broadcastsData, emailsData] = await Promise.all([
          getAdminBroadcasts(),
          getAllEmails()
        ]);
        
        const mapped = broadcastsData.map((b: any) => ({
          id: b.id,
          title: b.subject,
          status: b.status,
          recipients: b.sent_to === 'all_subscribers' ? 'Tous les abonnés' : (b.sent_to === 'custom' ? 'Sélection manuelle' : (b.sent_to === 'test' ? 'Test Admin' : 'Clients')),
          openRate: '-',
          date: new Date(b.sent_at).toLocaleDateString('fr-BE'),
          imageUrl: b.image_url
        }));
        
        setCampaigns(mapped);
        setAllEmails(emailsData);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const handleSend = async () => {
    if (!formData.subject || !formData.title || !formData.message) {
      toast.error("Veuillez renseigner l'objet, le titre et le message.");
      return;
    }

    if (formData.segment === 'custom' && customRecipients.length === 0) {
      toast.error("Veuillez sélectionner au moins un destinataire.");
      return;
    }

    setSending(true);
    setSendResult(null);
    try {
      const result = await sendMarketingCampaign({
        ...formData,
        customRecipients: formData.segment === 'custom' ? customRecipients : undefined
      });
      
      if (result.success) {
        setSendResult({ success: true, message: `Campagne envoyée avec succès à ${result.recipientCount} destinataires !` });
        setTimeout(() => setActiveTab('campaigns'), 3000);
      } else {
        setSendResult({ success: false, message: result.error || "Erreur lors de l'envoi de la campagne." });
      }
    } catch (err) {
      setSendResult({ success: false, message: "Erreur réseau." });
    } finally {
      setSending(false);
    }
  };

  const toggleEmail = (email: string) => {
    if (customRecipients.includes(email)) {
      setCustomRecipients(customRecipients.filter(e => e !== email));
    } else {
      setCustomRecipients([...customRecipients, email]);
    }
  };

  const filteredEmails = allEmails.filter(e => e.email.toLowerCase().includes(emailSearch.toLowerCase()));
  const totalPages = Math.ceil(filteredEmails.length / itemsPerPage);
  const paginatedEmails = filteredEmails.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleSelectAllFiltered = () => {
    const newSelected = new Set(customRecipients);
    filteredEmails.forEach(e => newSelected.add(e.email));
    setCustomRecipients(Array.from(newSelected));
  };

  const handleDeselectAllFiltered = () => {
    const filteredEmailsSet = new Set(filteredEmails.map(e => e.email));
    setCustomRecipients(customRecipients.filter(email => !filteredEmailsSet.has(email)));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const uploadForm = new FormData();
      uploadForm.append('file', file);
      const res = await uploadCampaignImage(uploadForm);
      if (res.success && res.url) {
        setFormData(prev => ({ ...prev, imageUrl: res.url }));
        toast.success('Image téléversée !');
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors du téléversement de l'image.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteCampaign = async (id: string, imageUrl?: string) => {
    try {
      const res = await deleteMarketingCampaign(id, imageUrl);
      if (res.success) {
        setCampaigns(prev => prev.filter(c => c.id !== id));
        toast.success('Campagne supprimée.');
      } else {
        toast.error('Erreur lors de la suppression de la campagne.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Erreur lors de la suppression de la campagne.');
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [emailSearch]);

  return (
    <div className="animate-in fade-in zoom-in-95 duration-700 pb-20 text-slate-900 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl tracking-tight font-bold text-slate-900">Diffusions Marketing</h1>
          <p className="text-sm text-slate-500 mt-1">
            {activeTab === 'campaigns' ? 'Historique des campagnes et performances newsletter' : 'Éditeur visuel de campagne e-mail'}
          </p>
        </div>

        <div className="flex gap-4 w-full md:w-auto">
          {activeTab === 'editor' && (
            <button 
              onClick={() => setActiveTab('campaigns')}
              className="h-10 px-4 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-bold hover:bg-slate-50 transition-all flex-1 md:flex-none"
            >
              Annuler
            </button>
          )}
          <button 
            onClick={() => setActiveTab('editor')}
            className="h-10 px-4 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 flex-1 md:flex-none bg-[#5E1724] text-white hover:bg-[#3D0E17] shadow-sm"
          >
            <Plus size={16} /> {activeTab === 'editor' ? 'Éditeur actif' : 'Nouvelle campagne'}
          </button>
        </div>
      </div>

      {activeTab === 'campaigns' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-500">
          {campaigns.map((camp) => (
            <div key={camp.id || camp.title} className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm group hover:shadow-md transition-shadow relative overflow-hidden">
              <div className="flex items-start justify-between mb-6 gap-4">
                <div className="flex flex-col">
                  <h3 className="text-xl font-black text-slate-900 leading-tight">{camp.title}</h3>
                  <span className="text-xs text-slate-500 font-bold mt-2">Créée le {camp.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${camp.status === 'sent' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>
                    {camp.status === 'sent' ? 'Envoyée' : 'Brouillon'}
                  </span>
                  <button 
                    onClick={() => handleDeleteCampaign(camp.id, camp.imageUrl)}
                    className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Supprimer la campagne"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1 mb-2"><Users size={12} /> Destinataires</p>
                  <p className="text-lg font-black text-slate-900">{camp.recipients}</p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1 mb-2"><MousePointer2 size={12} /> Taux d&apos;ouverture</p>
                  <p className="text-lg font-black text-[#5E1724]">{camp.openRate}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="lg:col-span-3 bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden flex flex-col h-[850px]">
             <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
               <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Mail className="text-[#5E1724]" size={20} /> Paramètres de la campagne
               </h2>
             </div>
             
             <div className="p-6 flex-1 overflow-y-auto space-y-8 custom-scrollbar">
                <div>
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Objet de l&apos;e-mail *</label>
                   <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input 
                        type="text" 
                        value={formData.subject}
                        onChange={(e) => setFormData({...formData, subject: e.target.value})}
                        placeholder="ex. Nouveaux Grands Crus disponibles..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-6 text-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all"
                      />
                   </div>
                </div>

                <div className="pt-6 border-t border-slate-100 space-y-6">
                   <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                     <Type size={14} /> Contenu visuel
                   </h3>

                   <div>
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Titre H1 *</label>
                      <input 
                        type="text" 
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all font-bold"
                      />
                   </div>

                   <div>
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Image principale</label>
                      <div className="flex items-center gap-4">
                        {formData.imageUrl ? (
                          <div className="relative w-20 h-20 bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
                            <img src={formData.imageUrl} alt="Aperçu" className="w-full h-full object-cover" />
                            <button 
                              onClick={() => setFormData(prev => ({...prev, imageUrl: ''}))}
                              className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 m-2 shadow-sm hover:bg-red-600 z-10"
                            >
                              <X size={12} className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex-1">
                            <input 
                              type="file" 
                              accept="image/*"
                              onChange={handleImageUpload}
                              ref={fileInputRef}
                              className="hidden" 
                            />
                            <button
                              onClick={() => fileInputRef.current?.click()}
                              disabled={isUploading}
                              className="w-full h-12 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center gap-2 text-sm font-bold text-slate-500 hover:border-[#5E1724] hover:text-[#5E1724] transition-colors disabled:opacity-50"
                            >
                              {isUploading ? <Loader2 className="animate-spin" size={16} /> : <ImageIcon size={16} />}
                              {isUploading ? 'Téléversement...' : 'Choisir une image'}
                            </button>
                          </div>
                        )}
                      </div>
                   </div>

                   <div>
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Message principal *</label>
                      <textarea 
                        value={formData.message}
                        onChange={(e) => setFormData({...formData, message: e.target.value})}
                        rows={6}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-4 px-5 text-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all min-h-[150px] leading-relaxed"
                      />
                      <p className="text-[10px] text-slate-400 mt-2">Utilisez &lt;br/&gt; ou Entrée pour les sauts de ligne, et &lt;b&gt;texte&lt;/b&gt; pour le gras.</p>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Texte du bouton CTA</label>
                        <input 
                          type="text" 
                          value={formData.ctaText}
                          onChange={(e) => setFormData({...formData, ctaText: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Lien CTA</label>
                        <div className="relative">
                          <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                          <input 
                            type="text" 
                            value={formData.ctaLink}
                            onChange={(e) => setFormData({...formData, ctaLink: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all"
                          />
                        </div>
                      </div>
                   </div>
                </div>

                <div className="pt-6 border-t border-slate-100">
                   <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                     <Users size={14} /> Segment d&apos;audience
                   </h3>
                   <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <button 
                        onClick={() => setFormData({...formData, segment: 'subscribers'})}
                        className={`py-3 px-2 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-colors ${formData.segment === 'subscribers' ? 'bg-[#5E1724]/10 text-[#5E1724] border-[#5E1724]/30' : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-300'}`}
                      >
                        Tous les abonnés
                      </button>
                      <button 
                        onClick={() => setFormData({...formData, segment: 'customers'})}
                        className={`py-3 px-2 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-colors ${formData.segment === 'customers' ? 'bg-[#5E1724]/10 text-[#5E1724] border-[#5E1724]/30' : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-300'}`}
                      >
                        Clients
                      </button>
                      <button 
                        onClick={() => setFormData({...formData, segment: 'test'})}
                        className={`py-3 px-2 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-colors ${formData.segment === 'test' ? 'bg-indigo-50 text-indigo-500 border-indigo-200' : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-300'}`}
                      >
                        Test Admin
                      </button>
                      <button 
                        onClick={() => setFormData({...formData, segment: 'custom'})}
                        className={`py-3 px-2 rounded-xl border text-[10px] font-bold uppercase tracking-wider transition-colors ${formData.segment === 'custom' ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-300'}`}
                      >
                        Sélection manuelle
                      </button>
                   </div>
                   
                   {formData.segment === 'custom' && (
                     <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-4 animate-in fade-in slide-in-from-top-2 flex flex-col h-[350px]">
                       <div className="flex items-center justify-between mb-3 shrink-0">
                         <span className="text-xs font-bold text-slate-500 uppercase">Sélectionner les destinataires ({customRecipients.length})</span>
                         <div className="flex gap-3">
                           <button 
                              onClick={handleSelectAllFiltered} 
                              className="text-[10px] text-[#5E1724] font-bold uppercase hover:underline"
                           >
                             Tout sélectionner
                           </button>
                           <button 
                              onClick={handleDeselectAllFiltered} 
                              className="text-[10px] text-slate-400 font-bold uppercase hover:underline hover:text-slate-600"
                           >
                             Tout désélectionner
                           </button>
                         </div>
                       </div>
                       
                       <div className="relative mb-3 shrink-0">
                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                         <input 
                            type="text" 
                            placeholder="Rechercher un e-mail..." 
                            value={emailSearch}
                            onChange={(e) => setEmailSearch(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg py-2 pl-9 pr-3 text-xs focus:outline-none focus:border-[#5E1724]"
                         />
                       </div>

                       <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar pr-2">
                         {filteredEmails.length === 0 ? (
                           <div className="text-xs text-slate-400 text-center py-8">Aucun e-mail trouvé</div>
                         ) : (
                           paginatedEmails.map(item => (
                             <div 
                               key={item.email} 
                               onClick={() => toggleEmail(item.email)}
                               className="flex items-center justify-between p-2.5 hover:bg-white border border-transparent hover:border-slate-200 hover:shadow-sm rounded-lg cursor-pointer transition-all group"
                             >
                               <div className="flex items-center gap-3">
                                 {customRecipients.includes(item.email) ? (
                                   <CheckSquare className="text-[#5E1724] shrink-0" size={18} />
                                 ) : (
                                   <Square className="text-slate-300 shrink-0 group-hover:text-slate-400 transition-colors" size={18} />
                                 )}
                                 <span className="text-xs font-bold text-slate-700">{item.email}</span>
                               </div>
                               <div className="flex gap-1.5 shrink-0">
                                 {item.isSubscriber && <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-[#5E1724]/10 text-[#5E1724]">Abonné</span>}
                                 {item.isCustomer && <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-purple-100 text-purple-600">Commande</span>}
                               </div>
                             </div>
                           ))
                         )}
                       </div>
                       
                       {totalPages > 1 && (
                         <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-200 shrink-0">
                           <span className="text-[10px] font-bold text-slate-400">Page {currentPage} sur {totalPages}</span>
                           <div className="flex gap-2">
                             <button 
                               disabled={currentPage === 1}
                               onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                               className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-white border border-slate-200 rounded text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-colors"
                             >
                               Précédent
                             </button>
                             <button 
                               disabled={currentPage === totalPages}
                               onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                               className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-white border border-slate-200 rounded text-slate-600 disabled:opacity-50 hover:bg-slate-50 transition-colors"
                             >
                               Suivant
                             </button>
                           </div>
                         </div>
                       )}
                     </div>
                   )}
                </div>
             </div>

             <div className="p-6 border-t border-slate-100 bg-slate-50 mt-auto">
               {sendResult && (
                 <div className={`mb-4 p-4 rounded-xl flex items-center gap-3 ${sendResult.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                   {sendResult.success ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                   <p className="text-xs font-bold uppercase tracking-wider">{sendResult.message}</p>
                 </div>
               )}
               <button 
                 onClick={handleSend}
                 disabled={sending || (formData.segment === 'custom' && customRecipients.length === 0)}
                 className="w-full h-12 bg-black text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-black/90 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
               >
                 {sending ? <Loader2 className="animate-spin" size={18} /> : <><Send size={18} /> Envoyer la campagne maintenant</>}
               </button>
             </div>
          </div>

          <div className="lg:col-span-2">
            <div className="sticky top-8">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                 Aperçu en direct
              </h3>
              <div className="bg-[#f9f9f9] border-[8px] border-[#222] rounded-[40px] overflow-hidden shadow-2xl h-[750px] overflow-y-auto custom-scrollbar">
                 <div className="bg-white min-h-full pb-10">
                    <div className="bg-[#190D10] p-6 text-center border-b-2 border-[#C8A253]">
                      <span className="text-[#FAF6F0] text-2xl font-extrabold tracking-[0.25em] uppercase">WEVINO</span>
                    </div>

                    {formData.imageUrl && (
                      <div className="w-full bg-[#111]">
                        <img src={formData.imageUrl} alt="Aperçu principal" className="w-full h-auto object-contain max-h-[300px]" onError={(e) => (e.currentTarget.style.display = 'none')} />
                      </div>
                    )}

                    <div className="p-8 space-y-6 text-center">
                      <h2 className="text-2xl font-black text-[#000] leading-tight uppercase tracking-tight">
                        {formData.title || 'Titre de la campagne'}
                      </h2>
                      <div 
                        className="text-[#333] text-[15px] leading-relaxed whitespace-pre-wrap font-medium max-w-[90%] mx-auto"
                      >
                        {formData.message || 'Rédigez votre message ici...'}
                      </div>

                      {formData.ctaText && (
                        <div className="pt-6">
                          <a 
                            href={formData.ctaLink || '#'} 
                            className="inline-block px-8 py-4 bg-[#190D10] text-white font-black uppercase tracking-widest text-[11px] rounded-lg text-center shadow-lg"
                          >
                            {formData.ctaText}
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="bg-[#190D10] p-8 text-center mt-6 border-t-2 border-[#C8A253]">
                      <span className="text-[#FAF6F0] text-sm font-bold tracking-[0.25em] uppercase block mb-2">WEVINO</span>
                      <p className="text-[9px] uppercase font-bold text-[#C8A253] tracking-widest">© {new Date().getFullYear()} WEVINO | 1770 LIEDEKERKE, BELGIQUE</p>
                    </div>
                 </div>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
