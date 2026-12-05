"use client";

import { useState, useEffect, useMemo } from 'react';
import { 
  Mail, 
  MessageSquare, 
  Search, 
  Trash2, 
  Copy, 
  Check, 
  ExternalLink, 
  Send, 
  Clock, 
  Tag, 
  Loader2, 
  X, 
  Users,
  Download
} from 'lucide-react';
import { getAdminLeads, deleteContactMessage, deleteSubscriber } from '@/app/actions/admin-data';
import toast from 'react-hot-toast';

function decodeHtml(html: string = ''): string {
  if (!html) return '';
  return html
    .replace(/&#0*39;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

function classifySubject(rawSubject: string) {
  const s = (rawSubject || '').toLowerCase().trim();
  
  if (s.includes('suport') || s.includes('reclamatii') || s.includes('reclamații') || s.includes('support') || s.includes('tehnic')) {
    return {
      category: 'support' as const,
      displayLabel: 'Suport Tehnic',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/80',
    };
  }
  
  if (s.includes('livrare') || s.includes('comenz') || s.includes('shipping') || s.includes('order')) {
    return {
      category: 'shipping' as const,
      displayLabel: 'Comenzi & Livrare',
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    };
  }
  
  if (s.includes('parteneriat') || s.includes('b2b') || s.includes('sali') || s.includes('săli') || s.includes('gym')) {
    return {
      category: 'b2b' as const,
      displayLabel: 'Parteneriate B2B / Săli',
      badgeClass: 'bg-purple-50 text-purple-700 border-purple-200/80',
    };
  }
  
  if (s.includes('general') || s === 'cerere generala' || s === 'cerere generală' || s.includes('inquiry')) {
    return {
      category: 'general' as const,
      displayLabel: 'Cerere Generală',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200/80',
    };
  }

  // If it starts with "Altele:" or contains "altele"
  if (s.startsWith('altele:') || s.startsWith('altele -') || s === 'altele') {
    const customDetail = rawSubject.replace(/^altele\s*[:\-]?\s*/i, '').trim();
    return {
      category: 'other' as const,
      displayLabel: customDetail ? `Altele: ${customDetail}` : 'Altele',
      customDetail: customDetail || null,
      badgeClass: 'bg-rose-50 text-rose-800 border-rose-200/80',
    };
  }

  // Any other custom subject entered
  return {
    category: 'other' as const,
    displayLabel: rawSubject ? `Altele: ${rawSubject}` : 'Altele',
    customDetail: rawSubject || null,
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200/80',
  };
}

export default function LeadsPage() {
  const [activeTab, setActiveTab] = useState<'contact' | 'subscribers'>('contact');
  const [subjectFilter, setSubjectFilter] = useState<'all' | 'general' | 'support' | 'shipping' | 'b2b' | 'other'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const handleCopy = (text: string, key: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success(`${label} copiat!`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const copyAllSubscribers = () => {
    if (!subscribers.length) return;
    const emails = subscribers.map(s => s.email).join(', ');
    navigator.clipboard.writeText(emails);
    toast.success(`${subscribers.length} adrese de email copiate!`);
  };

  const fetchLeads = async () => {
    try {
      const data = await getAdminLeads();
      
      const parsedContacts = (data.contactMessages || []).map((item: any) => {
        const rawMsg = item.message || '';
        const subjectMatch = rawMsg.match(/^\[Subiect:\s*(.*?)\]\s*\n*/i);
        let subject = 'Cerere Generală';
        let body = rawMsg;
        if (subjectMatch) {
          subject = subjectMatch[1].trim();
          body = rawMsg.substring(subjectMatch[0].length).trim();
        }

        // Exclude affiliate requests since they belong to /admin/affiliates
        const isAffiliate = (
          subject.toLowerCase().includes('afiliere') ||
          subject.toLowerCase().includes('affiliate') ||
          body.toLowerCase().includes('nouă cerere de afiliere') ||
          body.toLowerCase().includes('cerere de afiliere') ||
          body.toLowerCase().includes('secțiunea program afiliați') ||
          body.toLowerCase().includes('cod dorit:')
        );

        const classification = classifySubject(decodeHtml(subject));

        return {
          id: item.id,
          isAffiliate,
          name: decodeHtml(item.name || 'Vizitator'),
          email: item.email || '',
          rawSubject: decodeHtml(subject),
          subject: classification.displayLabel,
          category: classification.category,
          badgeClass: classification.badgeClass,
          message: decodeHtml(body),
          created_at: item.created_at,
          date: new Date(item.created_at || new Date()).toLocaleDateString('ro-RO', { 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        };
      }).filter((c: any) => !c.isAffiliate);

      const parsedSubscribers = (data.subscribers || []).map((item: any) => ({
        id: item.id,
        email: item.email,
        source: item.source || 'Newsletter',
        date: new Date(item.subscribed_at || new Date()).toLocaleDateString('ro-RO', { 
          day: 'numeric', 
          month: 'short', 
          year: 'numeric' 
        })
      }));

      setContacts(parsedContacts);
      setSubscribers(parsedSubscribers);
    } catch (err) {
      console.error(err);
      toast.error('Eroare la încărcarea datelor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // Reset pagination when search, tab, or subject filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeTab, subjectFilter]);

  const handleDeleteContact = async (id: string, name: string) => {
    if (!confirm(`Sigur dorești să ștergi mesajul de la ${name}?`)) return;
    setDeletingId(id);
    try {
      await deleteContactMessage(id);
      setContacts(prev => prev.filter(c => c.id !== id));
      toast.success('Mesaj șters cu succes!');
    } catch (e: any) {
      toast.error('Eroare la ștergerea mesajului.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteSubscriber = async (id: string, email: string) => {
    if (!confirm(`Sigur dorești să ștergi abonatul ${email}?`)) return;
    setDeletingId(id);
    try {
      await deleteSubscriber(id);
      setSubscribers(prev => prev.filter(s => s.id !== id));
      toast.success('Abonat șters cu succes!');
    } catch (e: any) {
      toast.error('Eroare la ștergere.');
    } finally {
      setDeletingId(null);
    }
  };

  // Category counts for contact messages
  const categoryCounts = useMemo(() => {
    return {
      all: contacts.length,
      general: contacts.filter(c => c.category === 'general').length,
      support: contacts.filter(c => c.category === 'support').length,
      shipping: contacts.filter(c => c.category === 'shipping').length,
      b2b: contacts.filter(c => c.category === 'b2b').length,
      other: contacts.filter(c => c.category === 'other').length,
    };
  }, [contacts]);

  // Filter Data based on active tab & category
  const filteredData = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (activeTab === 'contact') {
      let list = contacts;
      if (subjectFilter !== 'all') {
        list = list.filter(c => c.category === subjectFilter);
      }
      if (!q) return list;
      return list.filter(c => 
        c.name.toLowerCase().includes(q) || 
        c.email.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.message.toLowerCase().includes(q)
      );
    }
    if (activeTab === 'subscribers') {
      if (!q) return subscribers;
      return subscribers.filter(s => s.email.toLowerCase().includes(q));
    }
    return [];
  }, [activeTab, contacts, subscribers, searchQuery, subjectFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / itemsPerPage));
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="animate-in fade-in duration-500 pb-16 text-slate-900 max-w-6xl mx-auto space-y-6 sm:space-y-8 p-3.5 sm:p-6">
      
      {/* 🏁 HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl tracking-tight font-black text-slate-900">Contacte & Leads</h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Gestionează mesajele primite prin formularul de contact și abonații la newsletter.
          </p>
        </div>

        {activeTab === 'subscribers' && subscribers.length > 0 && (
          <button
            onClick={copyAllSubscribers}
            className="w-full sm:w-auto h-10 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-98"
          >
            <Download size={14} className="text-secondary" />
            <span>Copiază Toate Emailurile ({subscribers.length})</span>
          </button>
        )}
      </div>

      {/* 🏷️ TABS */}
      <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl w-full sm:w-fit">
        <button 
          onClick={() => setActiveTab('contact')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'contact' 
              ? 'bg-white text-slate-900 shadow-xs' 
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <MessageSquare size={16} className={activeTab === 'contact' ? 'text-[#008ba3]' : 'text-slate-400'} />
          <span>Mesaje Contact</span>
          <span className={`px-2 py-0.5 text-[10px] rounded-full font-black ${
            activeTab === 'contact' ? 'bg-secondary/15 text-[#008ba3]' : 'bg-slate-200 text-slate-600'
          }`}>
            {contacts.length}
          </span>
        </button>

        <button 
          onClick={() => setActiveTab('subscribers')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'subscribers' 
              ? 'bg-white text-slate-900 shadow-xs' 
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Mail size={16} className={activeTab === 'subscribers' ? 'text-[#008ba3]' : 'text-slate-400'} />
          <span>Abonați Notificări</span>
          <span className={`px-2 py-0.5 text-[10px] rounded-full font-black ${
            activeTab === 'subscribers' ? 'bg-secondary/15 text-[#008ba3]' : 'bg-slate-200 text-slate-600'
          }`}>
            {subscribers.length}
          </span>
        </button>
      </div>

      {/* 🔍 SEARCH BAR */}
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input 
          type="text" 
          placeholder={activeTab === 'contact' ? "Caută după nume, email sau mesaj..." : "Caută email abonat..."} 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-10 pr-9 text-base sm:text-sm font-medium focus:outline-none focus:border-[#4A5D23] shadow-2xs transition-colors"
        />
        {searchQuery && (
          <button 
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* 🏷️ SUBJECT CATEGORY FILTERS (Cerere Generală, Suport Tehnic, Comenzi & Livrare, B2B, Altele) */}
      {activeTab === 'contact' && !loading && (
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pb-1">
          <button
            onClick={() => setSubjectFilter('all')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
              subjectFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <span>Toate</span>
            <span className={`px-1.5 py-0.2 rounded-md text-[10px] ${subjectFilter === 'all' ? 'bg-white/20' : 'bg-slate-100 text-slate-700'}`}>
              {categoryCounts.all}
            </span>
          </button>

          <button
            onClick={() => setSubjectFilter('general')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
              subjectFilter === 'general'
                ? 'bg-blue-600 text-white'
                : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/80'
            }`}
          >
            <span>Cerere Generală</span>
            <span className={`px-1.5 py-0.2 rounded-md text-[10px] ${subjectFilter === 'general' ? 'bg-white/20' : 'bg-blue-200/80 text-blue-900'}`}>
              {categoryCounts.general}
            </span>
          </button>

          <button
            onClick={() => setSubjectFilter('support')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
              subjectFilter === 'support'
                ? 'bg-amber-600 text-white'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200/80'
            }`}
          >
            <span>Suport Tehnic</span>
            <span className={`px-1.5 py-0.2 rounded-md text-[10px] ${subjectFilter === 'support' ? 'bg-white/20' : 'bg-amber-200/80 text-amber-900'}`}>
              {categoryCounts.support}
            </span>
          </button>

          <button
            onClick={() => setSubjectFilter('shipping')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
              subjectFilter === 'shipping'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/80'
            }`}
          >
            <span>Comenzi & Livrare</span>
            <span className={`px-1.5 py-0.2 rounded-md text-[10px] ${subjectFilter === 'shipping' ? 'bg-white/20' : 'bg-emerald-200/80 text-emerald-900'}`}>
              {categoryCounts.shipping}
            </span>
          </button>

          <button
            onClick={() => setSubjectFilter('b2b')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
              subjectFilter === 'b2b'
                ? 'bg-purple-600 text-white'
                : 'bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200/80'
            }`}
          >
            <span>Parteneriate B2B / Săli</span>
            <span className={`px-1.5 py-0.2 rounded-md text-[10px] ${subjectFilter === 'b2b' ? 'bg-white/20' : 'bg-purple-200/80 text-purple-900'}`}>
              {categoryCounts.b2b}
            </span>
          </button>

          <button
            onClick={() => setSubjectFilter('other')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
              subjectFilter === 'other'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200/80'
            }`}
          >
            <span>Altele / Personalizate</span>
            <span className={`px-1.5 py-0.2 rounded-md text-[10px] ${subjectFilter === 'other' ? 'bg-white/20' : 'bg-rose-200/80 text-rose-900'}`}>
              {categoryCounts.other}
            </span>
          </button>
        </div>
      )}

      {/* 📩 CONTENT AREA */}
      {loading ? (
        <div className="p-12 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-secondary" />
          <p className="text-xs font-bold text-slate-400">Se încarcă datele...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: MESAJE CONTACT */}
          {activeTab === 'contact' && (
            <div className="space-y-4">
              {paginatedData.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center text-slate-400 text-sm font-bold shadow-sm">
                  {searchQuery || subjectFilter !== 'all' ? 'Niciun mesaj nu corespunde filtrelor selectate.' : 'Nu există mesaje primite în acest moment.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {paginatedData.map((contact: any) => (
                    <div 
                      key={contact.id || contact.created_at} 
                      className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs transition-all space-y-4"
                    >
                      {/* Message Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#4A5D23]/20 to-blue-500/20 text-[#008ba3] flex items-center justify-center font-black text-sm shrink-0">
                            {contact.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                                {contact.name}
                              </h3>
                              <span className={`inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border shadow-2xs ${contact.badgeClass || 'bg-blue-50 text-blue-700 border-blue-200/80'}`}>
                                <Tag size={10} />
                                {contact.subject}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5 font-medium">
                              <span className="break-all">{contact.email}</span>
                              <button
                                onClick={() => handleCopy(contact.email, `email-${contact.id}`, 'Email')}
                                className="text-slate-400 hover:text-slate-900 cursor-pointer p-0.5 shrink-0"
                                title="Copiază emailul"
                              >
                                {copiedKey === `email-${contact.id}` ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-xs text-slate-400 font-medium shrink-0 self-end sm:self-auto">
                          <Clock size={12} />
                          <span>{contact.date}</span>
                        </div>
                      </div>

                      {/* Message Body Bubble */}
                      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap font-medium break-words">
                        {contact.message}
                      </div>

                      {/* Action Bar */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-2 flex-wrap">
                          <a
                            href={`mailto:${contact.email}?subject=Re: ${encodeURIComponent(contact.subject)}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors shadow-2xs"
                          >
                            <Send size={13} className="text-secondary" />
                            <span>Răspunde pe Email</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleCopy(contact.message, `msg-${contact.id}`, 'Mesajul')}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                          >
                            {copiedKey === `msg-${contact.id}` ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                            <span>Copiază Textul</span>
                          </button>
                        </div>

                        <div className="flex items-center justify-end self-end sm:self-auto ml-auto">
                          <button
                            type="button"
                            onClick={() => handleDeleteContact(contact.id, contact.name)}
                            disabled={deletingId === contact.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-red-600 hover:text-red-700 bg-red-50/70 hover:bg-red-100 border border-red-200/60 transition-all cursor-pointer disabled:opacity-50"
                            title="Șterge mesajul"
                          >
                            {deletingId === contact.id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                            <span>Șterge</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ABONAȚI NOTIFICĂRI */}
          {activeTab === 'subscribers' && (
            <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl shadow-sm overflow-hidden">
              {paginatedData.length === 0 ? (
                <div className="p-10 text-center text-slate-400 text-sm font-bold">
                  {searchQuery ? 'Niciun abonat nu corespunde căutării.' : 'Nu există abonați înregistrați încă.'}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {paginatedData.map((sub: any) => (
                    <div 
                      key={sub.id || sub.email} 
                      className="p-4 sm:px-6 sm:py-4 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                          <Mail size={15} />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs sm:text-sm font-black text-slate-900 block truncate">
                            {sub.email}
                          </span>
                          <span className="text-[11px] text-slate-400 font-medium">
                            Abonat la {sub.date}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                          {sub.source}
                        </span>

                        <button
                          onClick={() => handleCopy(sub.email, `sub-${sub.id}`, 'Email')}
                          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Copiază email"
                        >
                          {copiedKey === `sub-${sub.id}` ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                        </button>

                        <button
                          onClick={() => handleDeleteSubscriber(sub.id, sub.email)}
                          disabled={deletingId === sub.id}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                          title="Șterge abonat"
                        >
                          {deletingId === sub.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 📄 PAGINATION */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl shadow-2xs">
              <span className="text-xs font-bold text-slate-500">
                Pagina <span className="font-black text-slate-900">{currentPage}</span> din <span className="font-black text-slate-900">{totalPages}</span>
              </span>
              <div className="flex gap-2">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className="px-3.5 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl text-slate-700 disabled:opacity-40 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Înapoi
                </button>
                <button 
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  className="px-3.5 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl text-slate-700 disabled:opacity-40 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Înainte
                </button>
              </div>
            </div>
          )}
        </>
      )}

    </div>
  );
}
