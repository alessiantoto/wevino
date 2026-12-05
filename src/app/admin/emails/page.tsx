'use client';

import { useState, useEffect } from 'react';
import {
  Mail,
  Save,
  RefreshCw,
  Eye,
  Code,
  Languages,
  ChevronDown,
  Send,
  X,
  Check,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  AtSign,
  Layers,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  getEmailTemplates,
  updateEmailTemplate,
  EmailTemplate as DBEmailTemplate
} from '@/app/actions/email-templates';
import { getCoupons } from '@/app/actions/coupons';
import { getSiteSetting, updateSiteSetting } from '@/app/actions/settings';
import toast from 'react-hot-toast';

function CustomSelect({
  value,
  onChange,
  options,
  placeholder,
  className
}: {
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  className?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find((o) => o.value === value);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:border-[#4A5D23]/50 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]/20 transition-all text-left ${className || ''}`}
      >
        <span className="truncate pr-2">{selectedOption ? selectedOption.label : placeholder}</span>
        <ChevronDown
          size={16}
          className={`text-slate-400 transition-transform shrink-0 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-2 bg-white border border-slate-100 rounded-xl shadow-xl overflow-hidden"
          >
            <div className="max-h-60 overflow-y-auto p-1">
              {options.length === 0 ? (
                <div className="px-4 py-3 text-sm text-slate-500">Nu s-au găsit opțiuni.</div>
              ) : (
                options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm font-bold rounded-lg transition-colors ${
                      value === opt.value
                        ? 'bg-secondary/10 text-secondary'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AdminEmailsPage() {
  const [templates, setTemplates] = useState<DBEmailTemplate[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lang, setLang] = useState<'ro' | 'en'>('ro');
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [editedTemplate, setEditedTemplate] = useState<Partial<DBEmailTemplate>>({});

  const [activeCoupons, setActiveCoupons] = useState<any[]>([]);
  const [selectedWelcomeCoupon, setSelectedWelcomeCoupon] = useState<string>('');
  const [selectedAbandoned72hCoupon, setSelectedAbandoned72hCoupon] = useState<string>('');
  const [iframeHtml, setIframeHtml] = useState<string>('');

  // Test modal state
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [testTemplateId, setTestTemplateId] = useState<string>('');
  const [testRecipientEmail, setTestRecipientEmail] = useState<string>('');
  const [testLang, setTestLang] = useState<'ro' | 'en'>('ro');
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedEmail = localStorage.getItem('primera_last_test_email');
      if (savedEmail) {
        setTestRecipientEmail(savedEmail);
      } else {
        setTestRecipientEmail('office@primeratop.ro');
      }
    }
  }, []);

  useEffect(() => {
    if (viewMode === 'preview' && selectedId && editedTemplate) {
      fetch('/api/admin/preview-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedId,
          lang,
          editedTemplate,
          activeCoupons,
          selectedWelcomeCoupon,
          selectedAbandoned72hCoupon
        })
      })
        .then((res) => res.text())
        .then((html) => setIframeHtml(html))
        .catch((err) => console.error(err));
    }
  }, [viewMode, selectedId, lang, editedTemplate, activeCoupons, selectedWelcomeCoupon, selectedAbandoned72hCoupon]);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    const [data, coupons, welcomeSetting, abandoned72hSetting] = await Promise.all([
      getEmailTemplates(),
      getCoupons(),
      getSiteSetting('welcome_email_coupon'),
      getSiteSetting('abandoned_72h_coupon')
    ]);

    setTemplates(data);
    setActiveCoupons(
      coupons.filter(
        (c: any) =>
          c.is_active &&
          !c.code.startsWith('SCRATCH-') &&
          !c.code.startsWith('AFF-') &&
          !c.code.startsWith('REVIEW')
      )
    );
    if (welcomeSetting) setSelectedWelcomeCoupon(welcomeSetting);
    if (abandoned72hSetting) setSelectedAbandoned72hCoupon(abandoned72hSetting);

    if (data.length > 0 && !selectedId) {
      setSelectedId(data[0].id);
      setEditedTemplate(data[0]);
    }
    setLoading(false);
  };

  const handleSelect = (tmpl: DBEmailTemplate) => {
    setSelectedId(tmpl.id);
    setEditedTemplate(tmpl);
    setViewMode('edit');
  };

  const handleChange = (field: keyof DBEmailTemplate, value: string) => {
    setEditedTemplate((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!selectedId) return;
    setSaving(true);
    try {
      await updateEmailTemplate(selectedId, editedTemplate);
      if (selectedId === 'welcome-discount' && selectedWelcomeCoupon) {
        await updateSiteSetting('welcome_email_coupon', selectedWelcomeCoupon);
      }
      if (selectedId === 'abandoned_72h' && selectedAbandoned72hCoupon) {
        await updateSiteSetting('abandoned_72h_coupon', selectedAbandoned72hCoupon);
      }
      toast.success('Template salvat cu succes!');
      fetchTemplates(); // refresh
    } catch (err) {
      toast.error('Eroare la salvare.');
    } finally {
      setSaving(false);
    }
  };

  const openTestModal = (targetTemplateId?: string) => {
    const chosenId = targetTemplateId || selectedId || (templates[0]?.id ?? '');
    setTestTemplateId(chosenId);
    setTestLang(lang);
    setTestResult(null);
    setIsTestModalOpen(true);
  };

  const handleSendTest = async () => {
    const trimmedEmail = (testRecipientEmail || '').trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      toast.error('Te rugăm să introduci o adresă de e-mail validă');
      return;
    }

    setIsSendingTest(true);
    setTestResult(null);

    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('primera_last_test_email', trimmedEmail);
      }

      // If testing current selected template, pass unsaved edits so admin can test preview immediately
      const isCurrentActive = testTemplateId === selectedId;
      const customTemplate = isCurrentActive ? editedTemplate : undefined;

      const response = await fetch('/api/admin/send-test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: testTemplateId,
          recipientEmail: trimmedEmail,
          lang: testLang,
          customTemplate,
          selectedWelcomeCoupon,
          selectedAbandoned72hCoupon
        })
      });

      const res = await response.json();

      if (res.success) {
        toast.success(`E-mail de test expediat către ${trimmedEmail}!`);
        setTestResult({
          success: true,
          message: res.message || `E-mail de test trimis cu succes către ${trimmedEmail}!`
        });
      } else {
        toast.error(res.error || 'Eroare la trimiterea e-mailului');
        setTestResult({
          success: false,
          message: res.error || 'A apărut o eroare la expedierea e-mailului prin Resend.'
        });
      }
    } catch (err: any) {
      toast.error(err?.message || 'Eroare de conexiune la server');
      setTestResult({
        success: false,
        message: err?.message || 'Eroare de conexiune la server.'
      });
    } finally {
      setIsSendingTest(false);
    }
  };

  const selectedTemplate = templates.find((t) => t.id === selectedId);

  // Template currently selected in test modal
  const activeTestTemplate = templates.find((t) => t.id === testTemplateId) || selectedTemplate;
  const testSubjectPreview =
    testLang === 'en'
      ? (testTemplateId === selectedId ? editedTemplate.subject_en : null) ||
        activeTestTemplate?.subject_en ||
        'Order Confirmed - Primera Top'
      : (testTemplateId === selectedId ? editedTemplate.subject_ro : null) ||
        activeTestTemplate?.subject_ro ||
        'Notificare Primera Top';

  const formattedTestSubject = `[TEST] ${testSubjectPreview.replace('{{id}}', 'PT-89421')}`;

  const renderPreview = () => {
    if (!iframeHtml) {
      return (
        <div className="flex items-center justify-center h-full text-slate-400 font-bold animate-pulse">
          Încărcare Preview...
        </div>
      );
    }
    return (
      <div className="bg-slate-100 rounded-xl flex justify-center border border-slate-200 h-full overflow-hidden w-full relative">
        <iframe
          srcDoc={iframeHtml}
          className="w-full h-[800px] border-0"
          sandbox="allow-same-origin allow-scripts"
        />
      </div>
    );
  };

  if (loading) {
    return <div className="p-8 text-slate-500 animate-pulse">Se încarcă template-urile...</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">E-mailuri Automate</h1>
          <p className="text-slate-500 mt-1 font-medium">
            Gestionează textele, șabloanele și testează livrarea notificărilor trimise clienților Primera Top.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openTestModal(selectedId || undefined)}
          className="self-start sm:self-auto flex items-center gap-2.5 bg-[#4A5D23] hover:bg-[#3B4A1C] text-white px-5 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-[#4A5D23]/25 active:scale-95 text-sm cursor-pointer"
        >
          <Send size={16} />
          <span>Trimite E-mail de Test</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Templates List */}
        <div className="lg:col-span-1 space-y-2">
          <div className="flex items-center justify-between px-2 pb-2">
            <span className="text-xs font-black uppercase tracking-wider text-slate-400">
              Șabloane Disponibile ({templates.length})
            </span>
          </div>

          {templates.map((tmpl) => {
            const isSelected = selectedId === tmpl.id;
            const getTemplateStatusInfo = (id: string) => {
              switch(id) {
                case 'abandoned_1h': return { text: "Dezactivat - Nu mai există", active: false };
                case 'abandoned_24h': return { text: "Automat (Zilnic pt. coșuri de 24h)", active: true };
                case 'abandoned_72h': return { text: "Automat (Zilnic pt. coșuri de 72h)", active: true };
                case 'review-request': return { text: "Automat (La 7 zile după comandă)", active: true };
                case 'awb-tracking': return { text: "Automat (La preluare curier)", active: true };
                case 'order-confirmation': return { text: "Automat (La plasarea comenzii)", active: true };
                case 'welcome-discount': return { text: "Automat (La abonare Newsletter)", active: true };
                case 'review-discount': return { text: "Automat (La publicarea recenziei)", active: true };
                default: return { text: "Stare necunoscută", active: true };
              }
            };
            const info = getTemplateStatusInfo(tmpl.id);
            return (
              <div key={tmpl.id} className="relative group">
                <div
                  onClick={() => handleSelect(tmpl)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelect(tmpl);
                    }
                  }}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl text-left transition-all cursor-pointer select-none ${
                    isSelected
                      ? 'bg-secondary text-white font-bold shadow-lg shadow-[#4A5D23]/20'
                      : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    <Mail
                      size={18}
                      className={isSelected ? 'text-white shrink-0' : 'text-slate-400 shrink-0'}
                    />
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-bold whitespace-normal leading-tight mb-0.5">{tmpl.name}</span>
                      <span className={`text-[10px] whitespace-normal leading-tight ${isSelected ? 'text-white/90' : (info.active ? 'text-emerald-600/90 font-semibold' : 'text-red-500/90 font-semibold')}`}>
                        {info.text}
                      </span>
                    </div>
                  </div>

                  {/* Quick test button per template */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openTestModal(tmpl.id);
                    }}
                    title={`Trimite test pentru ${tmpl.name}`}
                    className={`p-1.5 rounded-xl transition-all flex items-center gap-1 shrink-0 ${
                      isSelected
                        ? 'bg-white/20 hover:bg-white/30 text-white'
                        : 'text-slate-400 hover:text-[#4A5D23] hover:bg-[#4A5D23]/10 opacity-70 group-hover:opacity-100'
                    }`}
                  >
                    <Send size={13} />
                    <span className="text-[11px] font-extrabold hidden xl:inline">Test</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Editor Area */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-6 lg:p-8 shadow-sm border border-slate-100 min-h-[600px] flex flex-col">
          {selectedTemplate && (
            <>
              {/* Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-100">
                {/* Language Switcher */}
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setLang('ro')}
                    className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${
                      lang === 'ro'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Română
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${
                      lang === 'en'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Engleză
                  </button>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2.5">
                  {/* View Mode Toggle */}
                  <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setViewMode('edit')}
                      className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-all ${
                        viewMode === 'edit'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      <Code size={16} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('preview')}
                      className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-all ${
                        viewMode === 'preview'
                          ? 'bg-white text-secondary shadow-sm'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      <Eye size={16} /> Preview
                    </button>
                  </div>

                  {/* Send Test Button */}
                  <button
                    type="button"
                    onClick={() => openTestModal(selectedId || undefined)}
                    className="flex items-center gap-2 bg-[#4A5D23]/10 hover:bg-[#4A5D23]/20 text-[#4A5D23] border border-[#4A5D23]/25 px-4 py-2.5 rounded-xl font-bold transition-all shadow-sm active:scale-95 text-sm"
                    title="Trimite un email de test cu acest șablon"
                  >
                    <Send size={15} />
                    <span>Trimite Test</span>
                  </button>

                  {/* Save Button */}
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 bg-secondary hover:bg-[#3B4A1C] text-white px-6 py-2.5 rounded-xl font-bold transition-all disabled:opacity-50 text-sm shadow-sm"
                  >
                    {saving ? <RefreshCw size={17} className="animate-spin" /> : <Save size={17} />}
                    Salvează
                  </button>
                </div>
              </div>

              {/* Editor Fields */}
              {viewMode === 'edit' ? (
                <div className="space-y-6 flex-1">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Subiect E-mail ({lang.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      value={(lang === 'ro' ? editedTemplate.subject_ro : editedTemplate.subject_en) || ''}
                      onChange={(e) =>
                        handleChange(lang === 'ro' ? 'subject_ro' : 'subject_en', e.target.value)
                      }
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4A5D23]/50 font-medium text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Titlu Principal (Heading)
                    </label>
                    <input
                      type="text"
                      value={(lang === 'ro' ? editedTemplate.heading_ro : editedTemplate.heading_en) || ''}
                      onChange={(e) =>
                        handleChange(lang === 'ro' ? 'heading_ro' : 'heading_en', e.target.value)
                      }
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4A5D23]/50 font-medium text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Mesaj Principal (Body)
                    </label>
                    <textarea
                      rows={6}
                      value={(lang === 'ro' ? editedTemplate.body_ro : editedTemplate.body_en) || ''}
                      onChange={(e) =>
                        handleChange(lang === 'ro' ? 'body_ro' : 'body_en', e.target.value)
                      }
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4A5D23]/50 font-medium resize-none text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Text Buton (CTA) - dacă există
                    </label>
                    <input
                      type="text"
                      value={(lang === 'ro' ? editedTemplate.cta_ro : editedTemplate.cta_en) || ''}
                      onChange={(e) =>
                        handleChange(lang === 'ro' ? 'cta_ro' : 'cta_en', e.target.value)
                      }
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4A5D23]/50 font-medium text-slate-800"
                    />
                  </div>

                  {selectedId === 'welcome-discount' && (
                    <div className="pt-6 border-t border-slate-100">
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        Cupon Reducere Atribuit (Welcome)
                      </label>
                      <CustomSelect
                        value={selectedWelcomeCoupon}
                        onChange={setSelectedWelcomeCoupon}
                        options={activeCoupons.map((c) => ({
                          value: c.code,
                          label: `${c.code} (${c.type === 'percentage' ? `${c.value}%` : `${c.value} RON`})`
                        }))}
                        placeholder="Selectează un cupon existent..."
                      />
                      <p className="text-xs text-slate-500 mt-2">
                        Acest cupon va fi generat și trimis clienților care se abonează la newsletter.
                      </p>
                    </div>
                  )}

                  {selectedId === 'abandoned_72h' && (
                    <div className="pt-6 border-t border-slate-100">
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        Cupon Reducere Atribuit (Coș Abandonat)
                      </label>
                      <CustomSelect
                        value={selectedAbandoned72hCoupon}
                        onChange={setSelectedAbandoned72hCoupon}
                        options={activeCoupons.map((c) => ({
                          value: c.code,
                          label: `${c.code} (${c.type === 'percentage' ? `${c.value}%` : `${c.value} RON`})`
                        }))}
                        placeholder="Selectează un cupon existent..."
                      />
                      <p className="text-xs text-slate-500 mt-2">
                        Folosește {'{{coupon}}'} și {'{{value}}'} în corpul mail-ului, iar noi le vom înlocui automat cu valoarea acestui cupon.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 bg-slate-50 rounded-2xl p-4 overflow-hidden relative">
                  <div className="absolute top-2 right-4 text-xs font-bold text-slate-400 bg-white px-2 py-1 rounded shadow-sm border border-slate-100">
                    Live Preview ({lang.toUpperCase()})
                  </div>
                  {renderPreview()}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* MODERN TEST EMAIL MODAL */}
      <AnimatePresence>
        {isTestModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            {/* Backdrop with luxury dark blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isSendingTest && setIsTestModalOpen(false)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-md cursor-pointer"
            />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ type: 'spring', damping: 28, stiffness: 350 }}
              className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10"
            >
              {/* Header */}
              <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-b from-slate-50/80 to-white">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#4A5D23] text-white flex items-center justify-center shadow-md shadow-[#4A5D23]/25">
                    <Send size={18} className="translate-x-0.5 -translate-y-0.5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-black text-slate-900 tracking-tight">
                        Testare E-mail Live
                      </h3>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Resend
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      Expediază o simulare reală a notificării către căsuța ta poștală.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isSendingTest}
                  onClick={() => setIsTestModalOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4 max-h-[calc(85vh-140px)] overflow-y-auto">
                {/* 1. Config Section: Template & Language in a balanced grid */}
                <div className="bg-slate-50/80 border border-slate-200/70 rounded-2xl p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    {/* Template selector (7 cols) */}
                    <div className="sm:col-span-7">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-1.5">
                        <Layers size={14} className="text-[#4A5D23]" />
                        <span>Șablon e-mail</span>
                      </label>
                      <CustomSelect
                        value={testTemplateId}
                        onChange={(val) => {
                          setTestTemplateId(val);
                          setTestResult(null);
                        }}
                        options={templates.map((t) => ({ value: t.id, label: t.name }))}
                        placeholder="Alege șablonul..."
                        className="h-[44px]"
                      />
                    </div>

                    {/* Language segmented pill switch (5 cols) */}
                    <div className="sm:col-span-5">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-1.5">
                        <Globe size={14} className="text-[#4A5D23]" />
                        <span>Limbă</span>
                      </label>
                      <div className="grid grid-cols-2 gap-1 bg-white border border-slate-200 rounded-xl p-1 h-[44px] items-center">
                        <button
                          type="button"
                          onClick={() => setTestLang('ro')}
                          className={`h-full text-xs font-bold rounded-lg transition-all flex items-center justify-center ${
                            testLang === 'ro'
                              ? 'bg-[#4A5D23] text-white shadow-sm'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          RO
                        </button>
                        <button
                          type="button"
                          onClick={() => setTestLang('en')}
                          className={`h-full text-xs font-bold rounded-lg transition-all flex items-center justify-center ${
                            testLang === 'en'
                              ? 'bg-[#4A5D23] text-white shadow-sm'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          EN
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Recipient Section: Clean input + highlighted interactive chips */}
                <div className="bg-slate-50/80 border border-slate-200/70 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                      <AtSign size={14} className="text-[#4A5D23]" />
                      <span>Destinatar e-mail</span>
                    </label>
                    <span className="text-[11px] text-slate-400">Sugestii rapide</span>
                  </div>

                  <div className="relative">
                    <input
                      type="email"
                      value={testRecipientEmail}
                      onChange={(e) => {
                        setTestRecipientEmail(e.target.value);
                        setTestResult(null);
                      }}
                      placeholder="exemplu@gmail.com"
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4A5D23]/30 font-semibold text-sm text-slate-900 shadow-sm"
                    />
                  </div>

                  {/* Quick-fill chips with active pill highlight */}
                  <div className="flex flex-wrap gap-1.5">
                    {['office@primeratop.ro', 'alessiannew@gmail.com', 'fanbets@yahoo.com'].map((chip) => {
                      const isSelectedChip = testRecipientEmail.trim().toLowerCase() === chip.toLowerCase();
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => {
                            setTestRecipientEmail(chip);
                            setTestResult(null);
                          }}
                          className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all border ${
                            isSelectedChip
                              ? 'bg-[#4A5D23] text-white border-[#4A5D23] shadow-sm'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200/80 shadow-xs'
                          }`}
                        >
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Realistic Email Preview Card (Inbox Style) */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-[#4A5D23]/10 text-[#4A5D23] font-black text-[9px] flex items-center justify-center">
                        PT
                      </div>
                      <span className="text-slate-500 font-medium">De la:</span>
                      <span className="font-bold text-slate-800">noreply@primeratop.ro</span>
                    </div>
                    <div className="text-slate-400 text-[11px] font-medium truncate max-w-[170px]">
                      Către: <span className="font-bold text-slate-600">{testRecipientEmail || '...'}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block mb-0.5">
                      Subiect E-mail
                    </span>
                    <p className="text-sm font-black text-slate-900 line-clamp-2">
                      {formattedTestSubject}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                    <span className="flex items-center gap-1 text-slate-500">
                      <Check size={12} className="text-[#4A5D23]" />
                      Date simulate: produse, AWB & cupoane
                    </span>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Primera Top
                    </span>
                  </div>
                </div>

                {/* Feedback Result Banner */}
                {testResult && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-2xl flex items-start gap-3 text-xs font-semibold ${
                      testResult.success
                        ? 'bg-emerald-50/90 border border-emerald-200 text-emerald-900 shadow-sm'
                        : 'bg-rose-50 border border-rose-200 text-rose-800 shadow-sm'
                    }`}
                  >
                    {testResult.success ? (
                      <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle size={18} className="text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <div className="font-bold">{testResult.message}</div>
                      {testResult.success && (
                        <div className="text-[11px] text-emerald-700/80 font-normal mt-0.5">
                          Verifică căsuța Inbox sau secțiunea Spam/Promoții.
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={isSendingTest}
                  onClick={() => setIsTestModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl font-bold text-sm text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 transition-colors disabled:opacity-50"
                >
                  Închide
                </button>

                <button
                  type="button"
                  disabled={isSendingTest || !testRecipientEmail}
                  onClick={handleSendTest}
                  className="flex items-center gap-2 bg-[#4A5D23] hover:bg-[#3B4A1C] text-white px-6 py-3 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-[#4A5D23]/25 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {isSendingTest ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>Se expediază prin Resend...</span>
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      <span>Trimite E-mail de Test</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
