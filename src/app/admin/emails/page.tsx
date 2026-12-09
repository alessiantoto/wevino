'use client';

import { useState, useEffect } from 'react';
import {
  Mail,
  Save,
  RefreshCw,
  Eye,
  Code,
  ChevronDown,
  Send,
  X,
  Check,
  CheckCircle2,
  AlertCircle,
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
import { getWeVinoAdminBusinessConfigAction } from '@/app/actions/wevino-settings';
import toast from 'react-hot-toast';

type EmailLang = 'fr' | 'nl' | 'en' | 'de';

const LANG_OPTIONS: { code: EmailLang; label: string; short: string }[] = [
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'nl', label: 'Nederlands', short: 'NL' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'de', label: 'Deutsch', short: 'DE' },
];

function fieldKey(prefix: 'subject' | 'heading' | 'body' | 'cta', lang: EmailLang): keyof DBEmailTemplate {
  return `${prefix}_${lang}` as keyof DBEmailTemplate;
}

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
        className={`w-full flex items-center justify-between px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:border-[#5E1724]/50 focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20 transition-all text-left ${className || ''}`}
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
                <div className="px-4 py-3 text-sm text-slate-500">Aucune option disponible.</div>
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
                        ? 'bg-[#5E1724]/10 text-[#5E1724]'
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
  const [lang, setLang] = useState<EmailLang>('fr');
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
  const [adminNotifEmail, setAdminNotifEmail] = useState<string>('jdeweghe@wevino.be');
  const [adminFromEmail, setAdminFromEmail] = useState<string>('noreply@wevino.be');
  const [testLang, setTestLang] = useState<EmailLang>('fr');
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    getWeVinoAdminBusinessConfigAction()
      .then((cfg) => {
        setAdminNotifEmail(cfg.notificationEmail);
        setAdminFromEmail(cfg.fromEmail);
        if (typeof window !== 'undefined') {
          const savedEmail = localStorage.getItem('wevino_last_test_email');
          setTestRecipientEmail(savedEmail || cfg.notificationEmail);
        }
      })
      .catch(() => {
        if (typeof window !== 'undefined') {
          setTestRecipientEmail(localStorage.getItem('wevino_last_test_email') || '');
        }
      });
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
      toast.success("Modèle d'e-mail enregistré !");
      fetchTemplates();
    } catch (err) {
      toast.error("Échec de l'enregistrement du modèle.");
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
      toast.error('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    setIsSendingTest(true);
    setTestResult(null);

    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('wevino_last_test_email', trimmedEmail);
      }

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
        toast.success(`E-mail de test envoyé à ${trimmedEmail} !`);
        setTestResult({
          success: true,
          message: res.message || `E-mail de test envoyé avec succès à ${trimmedEmail} !`
        });
      } else {
        toast.error(res.error || "Erreur lors de l'envoi de l'e-mail de test");
        setTestResult({
          success: false,
          message: res.error || "Une erreur est survenue lors de l'envoi via Resend."
        });
      }
    } catch (err: any) {
      toast.error(err?.message || 'Erreur de connexion au serveur');
      setTestResult({
        success: false,
        message: err?.message || 'Erreur de connexion au serveur.'
      });
    } finally {
      setIsSendingTest(false);
    }
  };

  const selectedTemplate = templates.find((t) => t.id === selectedId);
  const activeTestTemplate = templates.find((t) => t.id === testTemplateId) || selectedTemplate;
  const subjKey = fieldKey('subject', testLang);
  const testSubjectPreview =
    ((testTemplateId === selectedId ? editedTemplate[subjKey] : null) as string | undefined) ||
    (activeTestTemplate?.[subjKey] as string | undefined) ||
    'Notification Cave WeVino';

  const formattedTestSubject = `[TEST] ${testSubjectPreview.replace('{{id}}', 'WV-000123')}`;

  const renderPreview = () => {
    if (!iframeHtml) {
      return (
        <div className="flex items-center justify-center h-full text-slate-400 font-bold animate-pulse">
          Chargement de l&apos;aperçu...
        </div>
      );
    }
    return (
      <div className="bg-slate-100 rounded-xl flex justify-center border border-slate-200 h-full overflow-hidden w-full relative">
        <iframe
          srcDoc={iframeHtml}
          className="w-full h-[800px] border-0"
          sandbox=""
          title="Aperçu du modèle d'e-mail"
        />
      </div>
    );
  };

  if (loading) {
    return <div className="p-8 text-slate-500 animate-pulse">Chargement des modèles d&apos;e-mails...</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">E-mails automatisés</h1>
          <p className="text-slate-500 mt-1 font-medium">
            Gérez les modèles en 4 langues (FR · NL · EN · DE) et testez les envois transactionnels pour WeVino.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openTestModal(selectedId || undefined)}
          className="self-start sm:self-auto flex items-center gap-2.5 bg-[#5E1724] hover:bg-[#3D0E17] text-white px-5 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-[#5E1724]/25 active:scale-95 text-sm cursor-pointer"
        >
          <Send size={16} />
          <span>Envoyer un e-mail de test</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Templates List */}
        <div className="lg:col-span-1 space-y-2">
          <div className="flex items-center justify-between px-2 pb-2">
            <span className="text-xs font-black uppercase tracking-wider text-slate-400">
              Modèles disponibles ({templates.length})
            </span>
          </div>

          {templates.map((tmpl) => {
            const isSelected = selectedId === tmpl.id;
            const getTemplateStatusInfo = (id: string) => {
              switch(id) {
                case 'abandoned_1h': return { text: 'Désactivé (déclencheur 1h en pause)', active: false };
                case 'abandoned_24h': return { text: 'Automatisé (paniers abandonnés 24h)', active: true };
                case 'abandoned_72h': return { text: 'Automatisé (paniers abandonnés 72h)', active: true };
                case 'review-request': return { text: 'Automatisé (7 jours après commande)', active: true };
                case 'awb-tracking': return { text: 'Automatisé (à la remise transporteur)', active: true };
                case 'order-confirmation': return { text: 'Automatisé (à la validation de commande)', active: true };
                case 'welcome-discount': return { text: 'Automatisé (à l\'inscription newsletter)', active: true };
                case 'review-discount': return { text: 'Automatisé (à la publication d\'un avis)', active: true };
                case 'return-confirmation': return { text: 'Automatisé (demande de retour)', active: true };
                default: return { text: 'Modèle actif', active: true };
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
                      ? 'bg-[#5E1724] text-white font-bold shadow-lg shadow-[#5E1724]/20'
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

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openTestModal(tmpl.id);
                    }}
                    title={`Envoyer un e-mail de test pour ${tmpl.name}`}
                    className={`p-1.5 rounded-xl transition-all flex items-center gap-1 shrink-0 ${
                      isSelected
                        ? 'bg-white/20 hover:bg-white/30 text-white'
                        : 'text-slate-400 hover:text-[#5E1724] hover:bg-[#5E1724]/10 opacity-70 group-hover:opacity-100'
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
                {/* 4-Language Switcher */}
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setLang(opt.code)}
                      className={`px-3.5 py-2 text-sm font-bold rounded-lg transition-all ${
                        lang === opt.code
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2.5">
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
                      <Code size={16} /> Éditer
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('preview')}
                      className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-all ${
                        viewMode === 'preview'
                          ? 'bg-white text-[#5E1724] shadow-sm'
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      <Eye size={16} /> Aperçu
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => openTestModal(selectedId || undefined)}
                    className="flex items-center gap-2 bg-[#5E1724]/10 hover:bg-[#5E1724]/20 text-[#5E1724] border border-[#5E1724]/25 px-4 py-2.5 rounded-xl font-bold transition-all shadow-sm active:scale-95 text-sm"
                    title="Envoyer un e-mail de test avec ce modèle"
                  >
                    <Send size={15} />
                    <span>Envoyer un test</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 bg-[#5E1724] hover:bg-[#3D0E17] text-white px-6 py-2.5 rounded-xl font-bold transition-all disabled:opacity-50 text-sm shadow-sm"
                  >
                    {saving ? <RefreshCw size={17} className="animate-spin" /> : <Save size={17} />}
                    Enregistrer
                  </button>
                </div>
              </div>

              {/* Editor Fields */}
              {viewMode === 'edit' ? (
                <div className="space-y-6 flex-1">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Objet de l&apos;e-mail ({lang.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      value={(editedTemplate[fieldKey('subject', lang)] as string) || ''}
                      onChange={(e) => handleChange(fieldKey('subject', lang), e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5E1724]/50 font-medium text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Titre principal ({lang.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      value={(editedTemplate[fieldKey('heading', lang)] as string) || ''}
                      onChange={(e) => handleChange(fieldKey('heading', lang), e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5E1724]/50 font-medium text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Corps du message ({lang.toUpperCase()})
                    </label>
                    <textarea
                      rows={6}
                      value={(editedTemplate[fieldKey('body', lang)] as string) || ''}
                      onChange={(e) => handleChange(fieldKey('body', lang), e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5E1724]/50 font-medium resize-none text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Libellé du bouton (CTA - {lang.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      value={(editedTemplate[fieldKey('cta', lang)] as string) || ''}
                      onChange={(e) => handleChange(fieldKey('cta', lang), e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5E1724]/50 font-medium text-slate-800"
                    />
                  </div>

                  {selectedId === 'welcome-discount' && (
                    <div className="pt-6 border-t border-slate-100">
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        Coupon de bienvenue attribué
                      </label>
                      <CustomSelect
                        value={selectedWelcomeCoupon}
                        onChange={setSelectedWelcomeCoupon}
                        options={activeCoupons.map((c) => ({
                          value: c.code,
                          label: `${c.code} (${c.type === 'percentage' ? `${c.value}%` : `${c.value} EUR`})`
                        }))}
                        placeholder="Sélectionner un coupon existant..."
                      />
                      <p className="text-xs text-slate-500 mt-2">
                        Ce coupon sera envoyé aux nouveaux abonnés à la newsletter.
                      </p>
                    </div>
                  )}

                  {selectedId === 'abandoned_72h' && (
                    <div className="pt-6 border-t border-slate-100">
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        Coupon panier abandonné attribué (72h)
                      </label>
                      <CustomSelect
                        value={selectedAbandoned72hCoupon}
                        onChange={setSelectedAbandoned72hCoupon}
                        options={activeCoupons.map((c) => ({
                          value: c.code,
                          label: `${c.code} (${c.type === 'percentage' ? `${c.value}%` : `${c.value} EUR`})`
                        }))}
                        placeholder="Sélectionner un coupon existant..."
                      />
                      <p className="text-xs text-slate-500 mt-2">
                        Utilisez {'{{coupon}}'} et {'{{value}}'} dans le corps du texte pour insérer dynamiquement ce coupon.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 bg-slate-50 rounded-2xl p-4 overflow-hidden relative">
                  <div className="absolute top-2 right-4 text-xs font-bold text-slate-400 bg-white px-2 py-1 rounded shadow-sm border border-slate-100">
                    Aperçu en direct ({lang.toUpperCase()})
                  </div>
                  {renderPreview()}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* TEST EMAIL MODAL */}
      <AnimatePresence>
        {isTestModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isSendingTest && setIsTestModalOpen(false)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-md cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ type: 'spring', damping: 28, stiffness: 350 }}
              className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-10"
            >
              <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-b from-slate-50/80 to-white">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#5E1724] text-white flex items-center justify-center shadow-md shadow-[#5E1724]/25">
                    <Send size={18} className="translate-x-0.5 -translate-y-0.5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-black text-slate-900 tracking-tight">
                        Test d&apos;e-mail en direct
                      </h3>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Resend
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      Envoyez un exemple d&apos;e-mail directement dans votre boîte de réception.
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

              <div className="p-6 space-y-4 max-h-[calc(85vh-140px)] overflow-y-auto">
                <div className="bg-slate-50/80 border border-slate-200/70 rounded-2xl p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-6">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-1.5">
                        <Layers size={14} className="text-[#5E1724]" />
                        <span>Modèle d&apos;e-mail</span>
                      </label>
                      <CustomSelect
                        value={testTemplateId}
                        onChange={(val) => {
                          setTestTemplateId(val);
                          setTestResult(null);
                        }}
                        options={templates.map((t) => ({ value: t.id, label: t.name }))}
                        placeholder="Sélectionner un modèle..."
                        className="h-[44px]"
                      />
                    </div>

                    <div className="sm:col-span-6">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 mb-1.5">
                        <Globe size={14} className="text-[#5E1724]" />
                        <span>Langue</span>
                      </label>
                      <div className="grid grid-cols-4 gap-1 bg-white border border-slate-200 rounded-xl p-1 h-[44px] items-center">
                        {LANG_OPTIONS.map((opt) => (
                          <button
                            key={opt.code}
                            type="button"
                            onClick={() => setTestLang(opt.code)}
                            className={`h-full text-xs font-bold rounded-lg transition-all flex items-center justify-center ${
                              testLang === opt.code
                                ? 'bg-[#5E1724] text-white shadow-sm'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            {opt.short}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50/80 border border-slate-200/70 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                      <AtSign size={14} className="text-[#5E1724]" />
                      <span>E-mail du destinataire</span>
                    </label>
                    <span className="text-[11px] text-slate-400">Remplissage rapide</span>
                  </div>

                  <div className="relative">
                    <input
                      type="email"
                      value={testRecipientEmail}
                      onChange={(e) => {
                        setTestRecipientEmail(e.target.value);
                        setTestResult(null);
                      }}
                      placeholder="nom@wevino.be"
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5E1724]/30 font-semibold text-sm text-slate-900 shadow-sm"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[adminNotifEmail].filter(Boolean).map((chip) => {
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
                              ? 'bg-[#5E1724] text-white border-[#5E1724] shadow-sm'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200/80 shadow-xs'
                          }`}
                        >
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-[#5E1724]/10 text-[#5E1724] font-black text-[9px] flex items-center justify-center">
                        WV
                      </div>
                      <span className="text-slate-500 font-medium">De :</span>
                      <span className="font-bold text-slate-800">{adminFromEmail}</span>
                    </div>
                    <div className="text-slate-400 text-[11px] font-medium truncate max-w-[170px]">
                      À : <span className="font-bold text-slate-600">{testRecipientEmail || '...'}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block mb-0.5">
                      Objet de l&apos;e-mail
                    </span>
                    <p className="text-sm font-black text-slate-900 line-clamp-2">
                      {formattedTestSubject}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                    <span className="flex items-center gap-1 text-slate-500">
                      <Check size={12} className="text-[#5E1724]" />
                      Données fictives : catalogue WeVino, suivi &amp; coupons
                    </span>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      WeVino
                    </span>
                  </div>
                </div>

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
                          Vérifiez votre boîte de réception ou votre dossier Spam / Promotions.
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={isSendingTest}
                  onClick={() => setIsTestModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl font-bold text-sm text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 transition-colors disabled:opacity-50"
                >
                  Fermer
                </button>

                <button
                  type="button"
                  disabled={isSendingTest || !testRecipientEmail}
                  onClick={handleSendTest}
                  className="flex items-center gap-2 bg-[#5E1724] hover:bg-[#3D0E17] text-white px-6 py-3 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-[#5E1724]/25 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {isSendingTest ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>Envoi via Resend...</span>
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      <span>Envoyer l&apos;e-mail de test</span>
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
