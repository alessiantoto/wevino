"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  Mail,
  Phone,
  Landmark,
  ShieldCheck,
  Database,
  Save,
  Loader2,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  getWeVinoAdminBusinessConfigAction,
  saveWeVinoBusinessConfigAction,
  syncMissingCatalogAndBlogAction,
} from "@/app/actions/wevino-settings";
import {
  DEFAULT_WEVINO_BUSINESS_CONFIG,
  type WeVinoBusinessConfig,
} from "@/lib/wevino-config-types";

export function WeVinoBusinessTab() {
  const [form, setForm] = useState<WeVinoBusinessConfig>(
    DEFAULT_WEVINO_BUSINESS_CONFIG
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getWeVinoAdminBusinessConfigAction()
      .then((data) => {
        if (active && data) setForm(data);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error loading WeVino configuration.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateField = <K extends keyof WeVinoBusinessConfig>(
    key: K,
    value: WeVinoBusinessConfig[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveWeVinoBusinessConfigAction(form);
      setForm(res.data);
      setLastSaved(
        new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
      toast.success(
        "All WeVino details (contact, emails, phone, BCE, SEPA) have been saved to Supabase!"
      );
    } catch (err: any) {
      toast.error(err?.message || "Failed to save configuration.");
    } finally {
      setSaving(false);
    }
  };

  const handleSyncCatalog = async () => {
    setSyncing(true);
    try {
      const res = await syncMissingCatalogAndBlogAction();
      toast.success(res.message);
    } catch (err: any) {
      toast.error(err?.message || "Error syncing with Supabase.");
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-200 flex items-center justify-center gap-3 text-slate-500 font-bold text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-[#5E1724]" />
        Loading WeVino identity & settings from Supabase...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 animate-in fade-in duration-200">
      <div className="bg-gradient-to-r from-[#5E1724]/5 via-[#FAF6F0] to-amber-50/40 border border-[#5E1724]/15 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#5E1724] text-white flex items-center justify-center shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-black text-slate-900">
              WeVino Identity, Contact, Emails, BCE/KBO & SEPA (Live from Supabase)
            </h2>
            <p className="text-xs text-slate-600 font-medium mt-0.5">
              Changes saved here immediately update the public storefront (Footer, Contact, Horeca, PDF Wine List, Proforma Invoices, Checkout, SEO Schema) and notification addresses. SEPA and notification fields remain private server-side.
            </p>
          </div>
        </div>
        {lastSaved && (
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full shrink-0">
            <CheckCircle2 size={14} /> Saved at {lastSaved}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Brand & Location */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <Building2 className="w-5 h-5 text-[#5E1724]" />
            <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">
              Brand & Cellar Location
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Brand Name</label>
              <input
                type="text"
                value={form.brandName}
                onChange={(e) => updateField("brandName", e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Founder / Sommelier</label>
              <input
                type="text"
                value={form.founderName}
                onChange={(e) => updateField("founderName", e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Founded Year</label>
              <input
                type="text"
                value={form.foundedYear}
                onChange={(e) => updateField("foundedYear", e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Official Site URL</label>
              <input
                type="url"
                value={form.siteUrl}
                onChange={(e) => updateField("siteUrl", e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => updateField("city", e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Postal Code</label>
              <input
                type="text"
                value={form.postalCode}
                onChange={(e) => updateField("postalCode", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Private Billing / Invoice Street (shown ONLY on PDF invoices, NEVER publicly on site)
              </label>
              <input
                type="text"
                value={form.street}
                onChange={(e) => updateField("street", e.target.value)}
                placeholder="Optional"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Country</label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => updateField("country", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">ISO Country Code</label>
              <input
                type="text"
                maxLength={2}
                value={form.countryCode}
                onChange={(e) => updateField("countryCode", e.target.value.toUpperCase())}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold uppercase focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Contact & Social */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <Phone className="w-5 h-5 text-[#5E1724]" />
            <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">
              Phone, WhatsApp & Social
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Public Phone (shown on site & PDF)
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                WhatsApp Number (digits only, e.g. 32475398755)
              </label>
              <input
                type="text"
                value={form.whatsappNumber}
                onChange={(e) =>
                  updateField("whatsappNumber", e.target.value.replace(/[^\d]/g, ""))
                }
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Instagram URL
              </label>
              <input
                type="url"
                value={form.instagramUrl}
                onChange={(e) => updateField("instagramUrl", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-3 pb-2 border-b border-slate-100">
            <Mail className="w-5 h-5 text-[#5E1724]" />
            <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">
              Contact, Notification & Sender Emails
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Public Contact Email (site, PDF, footer)
              </label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => updateField("contactEmail", e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Admin Notification Email (private)
              </label>
              <input
                type="email"
                value={form.notificationEmail}
                onChange={(e) => updateField("notificationEmail", e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Sender Display Name (From Name)
              </label>
              <input
                type="text"
                value={form.fromName}
                onChange={(e) => updateField("fromName", e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Sender Email Address (Resend From)
              </label>
              <input
                type="email"
                value={form.fromEmail}
                onChange={(e) => updateField("fromEmail", e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Reply-To Email (customer replies)
              </label>
              <input
                type="email"
                value={form.replyToEmail}
                onChange={(e) => updateField("replyToEmail", e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
          </div>
        </div>

        {/* Card 3: Legal BE / BCE / VAT / SEPA */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4 lg:col-span-2">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <Landmark className="w-5 h-5 text-[#5E1724]" />
            <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">
              Belgian Legal Details (BCE / KBO / VAT) & SEPA Account (Transfer + EPC QR)
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Belgian BCE / KBO / VAT No.
              </label>
              <input
                type="text"
                value={form.bceNumber}
                onChange={(e) => updateField("bceNumber", e.target.value)}
                placeholder="e.g. BE 0891.049.720"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                VAT Rate (%)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="30"
                value={form.vatRatePercent}
                onChange={(e) => updateField("vatRatePercent", Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                SEPA Beneficiary
              </label>
              <input
                type="text"
                value={form.sepaBeneficiary}
                onChange={(e) => updateField("sepaBeneficiary", e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                SEPA IBAN
              </label>
              <input
                type="text"
                value={form.sepaIban}
                onChange={(e) => updateField("sepaIban", e.target.value.toUpperCase())}
                placeholder="BE00 0000 0000 0000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                SEPA BIC / SWIFT
              </label>
              <input
                type="text"
                value={form.sepaBic}
                onChange={(e) => updateField("sepaBic", e.target.value.toUpperCase())}
                placeholder="e.g. KREDBEBB"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-[#5E1724]/20"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleSyncCatalog}
              disabled={syncing}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              {syncing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Database className="w-4 h-4 text-[#5E1724]" />
              )}
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync Missing Wines & Articles to Supabase</span>
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#5E1724] hover:bg-[#49111B] text-white text-sm font-black shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save All WeVino Settings</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
