"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { Send, Loader2, CheckCircle2 } from "lucide-react";
import { useWeVinoStore, type WeVinoLang } from "@/store/useWeVinoStore";
import { WeVinoSelect } from "@/components/ui/WeVinoSelect";

type InquiryType = "horeca" | "corporate" | "cellar";
type BottlesKey = "12-24" | "24-60" | "60-120" | "120+";
type BudgetKey = "under500" | "500-1500" | "1500-5000" | "5000+";

export function HorecaForm() {
  const { businessConfig } = useWeVinoStore();
  const lang = useLocale() as WeVinoLang;

  const [inquiryType, setInquiryType] = useState<InquiryType>("horeca");
  const [company, setCompany] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bottlesKey, setBottlesKey] = useState<BottlesKey>("24-60");
  const [budgetKey, setBudgetKey] = useState<BudgetKey>("500-1500");
  const [message, setMessage] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const copy = {
    fr: {
      title: "Votre demande",
      types: [
        { id: "horeca" as const, label: "Horeca" },
        { id: "corporate" as const, label: "Entreprises" },
        { id: "cellar" as const, label: "Cave privée" },
      ],
      companyLabel: "Société / Établissement *",
      companyPh: "Bistro Terroir SRL",
      nameLabel: "Nom *",
      namePh: "Votre nom",
      emailLabel: "E-mail *",
      emailPh: "nom@societe.be",
      phoneLabel: "Téléphone",
      phonePh: "+32 ...",
      bottlesLabel: "Volume",
      bottlesOptions: [
        { key: "12-24" as const, label: "12–24 btl" },
        { key: "24-60" as const, label: "24–60 btl" },
        { key: "60-120" as const, label: "60–120 btl" },
        { key: "120+" as const, label: "120+ btl" },
      ],
      budgetLabel: "Budget HTVA",
      budgetOptions: [
        { key: "under500" as const, label: "< € 500" },
        { key: "500-1500" as const, label: "€ 500 – € 1.500" },
        { key: "1500-5000" as const, label: "€ 1.500 – € 5.000" },
        { key: "5000+" as const, label: "€ 5.000+" },
      ],
      notesLabel: "Cuvées ou précisions",
      notesPh: "Appellations souhaitées, coffrets, délais...",
      submit: "Envoyer la demande",
      sending: "Envoi...",
      missingErr: "Indiquez votre société, nom et e-mail valide.",
      genericErr: `Erreur d'envoi. Contactez ${businessConfig.contactEmail}.`,
      okTitle: "Demande transmise",
      okBody:
        "Merci {name}. L'équipe WeVino reviendra vers vous rapidement pour {company}.",
      okAgain: "Nouvelle demande",
    },
    nl: {
      title: "Uw aanvraag",
      types: [
        { id: "horeca" as const, label: "Horeca" },
        { id: "corporate" as const, label: "Bedrijven" },
        { id: "cellar" as const, label: "Privékelder" },
      ],
      companyLabel: "Bedrijf / Zaak *",
      companyPh: "Bistro Terroir BV",
      nameLabel: "Naam *",
      namePh: "Uw naam",
      emailLabel: "E-mail *",
      emailPh: "naam@bedrijf.be",
      phoneLabel: "Telefoon",
      phonePh: "+32 ...",
      bottlesLabel: "Volume",
      bottlesOptions: [
        { key: "12-24" as const, label: "12–24 fl." },
        { key: "24-60" as const, label: "24–60 fl." },
        { key: "60-120" as const, label: "60–120 fl." },
        { key: "120+" as const, label: "120+ fl." },
      ],
      budgetLabel: "Budget Excl. btw",
      budgetOptions: [
        { key: "under500" as const, label: "< € 500" },
        { key: "500-1500" as const, label: "€ 500 – € 1.500" },
        { key: "1500-5000" as const, label: "€ 1.500 – € 5.000" },
        { key: "5000+" as const, label: "€ 5.000+" },
      ],
      notesLabel: "Wensen of referenties",
      notesPh: "Gewenste wijnen, geschenkdozen, levering...",
      submit: "Aanvraag versturen",
      sending: "Verzenden...",
      missingErr: "Vul uw bedrijf, naam en geldig e-mailadres in.",
      genericErr: `Verzenden mislukt. Mail naar ${businessConfig.contactEmail}.`,
      okTitle: "Aanvraag ontvangen",
      okBody:
        "Bedankt {name}. Het WeVino-team neemt spoedig contact op voor {company}.",
      okAgain: "Nieuwe aanvraag",
    },
    en: {
      title: "Request a quote",
      types: [
        { id: "horeca" as const, label: "Hospitality" },
        { id: "corporate" as const, label: "Corporate" },
        { id: "cellar" as const, label: "Private cellar" },
      ],
      companyLabel: "Company / Venue *",
      companyPh: "Bistro Terroir BV",
      nameLabel: "Name *",
      namePh: "Full name",
      emailLabel: "Email *",
      emailPh: "name@company.be",
      phoneLabel: "Phone",
      phonePh: "+32 ...",
      bottlesLabel: "Volume",
      bottlesOptions: [
        { key: "12-24" as const, label: "12–24 btls" },
        { key: "24-60" as const, label: "24–60 btls" },
        { key: "60-120" as const, label: "60–120 btls" },
        { key: "120+" as const, label: "120+ btls" },
      ],
      budgetLabel: "Budget Excl. VAT",
      budgetOptions: [
        { key: "under500" as const, label: "< € 500" },
        { key: "500-1500" as const, label: "€ 500 – € 1,500" },
        { key: "1500-5000" as const, label: "€ 1,500 – € 5,000" },
        { key: "5000+" as const, label: "€ 5,000+" },
      ],
      notesLabel: "Requested wines or notes",
      notesPh: "Appellations, gift cases, timing...",
      submit: "Send inquiry",
      sending: "Sending...",
      missingErr: "Please fill in your company, name and valid email.",
      genericErr: `Failed to send. Contact ${businessConfig.contactEmail}.`,
      okTitle: "Inquiry received",
      okBody:
        "Thank you {name}. The WeVino team will follow up shortly regarding {company}.",
      okAgain: "New inquiry",
    },
    de: {
      title: "Ihre Anfrage",
      types: [
        { id: "horeca" as const, label: "Gastronomie" },
        { id: "corporate" as const, label: "Firmen" },
        { id: "cellar" as const, label: "Privatkeller" },
      ],
      companyLabel: "Unternehmen / Betrieb *",
      companyPh: "Bistro Terroir GmbH",
      nameLabel: "Name *",
      namePh: "Ihr Name",
      emailLabel: "E-Mail *",
      emailPh: "name@unternehmen.de",
      phoneLabel: "Telefon",
      phonePh: "+32 / +49 ...",
      bottlesLabel: "Menge",
      bottlesOptions: [
        { key: "12-24" as const, label: "12–24 Fl." },
        { key: "24-60" as const, label: "24–60 Fl." },
        { key: "60-120" as const, label: "60–120 Fl." },
        { key: "120+" as const, label: "120+ Fl." },
      ],
      budgetLabel: "Budget Exkl. MwSt.",
      budgetOptions: [
        { key: "under500" as const, label: "< € 500" },
        { key: "500-1500" as const, label: "€ 500 – € 1.500" },
        { key: "1500-5000" as const, label: "€ 1.500 – € 5.000" },
        { key: "5000+" as const, label: "€ 5.000+" },
      ],
      notesLabel: "Gewünschte Weine",
      notesPh: "Appellationen, Geschenkboxen, Termin...",
      submit: "Anfrage senden",
      sending: "Wird gesendet...",
      missingErr: "Bitte Unternehmen, Name und gültige E-Mail angeben.",
      genericErr: `Fehler beim Senden. Mail an ${businessConfig.contactEmail}.`,
      okTitle: "Anfrage gesendet",
      okBody:
        "Vielen Dank {name}. Das WeVino-Team meldet sich in Kürze zu {company}.",
      okAgain: "Neue Anfrage",
    },
  }[lang];

  const selectedTypeLabel =
    copy.types.find((t) => t.id === inquiryType)?.label || inquiryType;
  const selectedBottlesLabel =
    copy.bottlesOptions.find((o) => o.key === bottlesKey)?.label || bottlesKey;
  const selectedBudgetLabel =
    copy.budgetOptions.find((o) => o.key === budgetKey)?.label || budgetKey;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!company.trim() || !name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(copy.missingErr);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/horeca-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "horeca",
          lang,
          inquiryType: selectedTypeLabel,
          company: company.trim(),
          vatNumber: "",
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          bottlesEstimate: selectedBottlesLabel,
          budgetEstimate: selectedBudgetLabel,
          message: message.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || copy.genericErr);
      }
      setSuccess(true);
    } catch (err: any) {
      setError(err?.message || copy.genericErr);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-xl bg-white border border-[#5E1724]/12 p-7 sm:p-10 text-center space-y-4">
        <div className="w-11 h-11 rounded-lg bg-[#176B4A]/10 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-5 h-5 text-[#176B4A]" />
        </div>
        <h3 className="font-editorial text-2xl font-bold text-[#190D10]">
          {copy.okTitle}
        </h3>
        <p className="text-sm text-[#3D3134] max-w-md mx-auto">
          {copy.okBody.replace("{name}", name).replace("{company}", company)}
        </p>
        <button
          type="button"
          onClick={() => {
            setSuccess(false);
            setMessage("");
          }}
          className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs font-bold transition-colors cursor-pointer"
        >
          {copy.okAgain}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl bg-white border border-[#5E1724]/12 p-5 sm:p-7 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <h2 className="font-editorial text-2xl font-bold text-[#190D10]">
          {copy.title}
        </h2>

        {/* Segmented Control */}
        <div className="grid grid-cols-3 bg-[#FAF6F0] p-1 rounded-lg border border-[#5E1724]/12">
          {copy.types.map((t) => {
            const active = inquiryType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setInquiryType(t.id)}
                className={`h-8 px-2.5 sm:px-3 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-[#5E1724] text-white"
                    : "text-[#4A3D40] hover:text-[#190D10]"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Essential Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label
            htmlFor="horeca-company"
            className="block text-xs font-bold text-[#190D10] mb-1.5"
          >
            {copy.companyLabel}
          </label>
          <input
            id="horeca-company"
            type="text"
            required
            autoComplete="organization"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder={copy.companyPh}
            className="w-full h-11 px-3.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/18 text-base sm:text-sm text-[#190D10] placeholder-[#7A6B6E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
          />
        </div>

        <div>
          <label
            htmlFor="horeca-name"
            className="block text-xs font-bold text-[#190D10] mb-1.5"
          >
            {copy.nameLabel}
          </label>
          <input
            id="horeca-name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={copy.namePh}
            className="w-full h-11 px-3.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/18 text-base sm:text-sm text-[#190D10] placeholder-[#7A6B6E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
          />
        </div>

        <div>
          <label
            htmlFor="horeca-email"
            className="block text-xs font-bold text-[#190D10] mb-1.5"
          >
            {copy.emailLabel}
          </label>
          <input
            id="horeca-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={copy.emailPh}
            className="w-full h-11 px-3.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/18 text-base sm:text-sm text-[#190D10] placeholder-[#7A6B6E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
          />
        </div>

        <div>
          <label
            htmlFor="horeca-phone"
            className="block text-xs font-bold text-[#190D10] mb-1.5"
          >
            {copy.phoneLabel}
          </label>
          <input
            id="horeca-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={copy.phonePh}
            className="w-full h-11 px-3.5 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/18 text-base sm:text-sm text-[#190D10] placeholder-[#7A6B6E] focus:outline-none focus:bg-white focus:border-[#5E1724]"
          />
        </div>

        <div>
          <label
            htmlFor="horeca-bottles"
            className="block text-xs font-bold text-[#190D10] mb-1.5"
          >
            {copy.bottlesLabel}
          </label>
          <WeVinoSelect
            id="horeca-bottles"
            value={bottlesKey}
            onChange={(val) => setBottlesKey(val as BottlesKey)}
            options={copy.bottlesOptions.map((opt) => ({
              value: opt.key,
              label: opt.label,
            }))}
            menuClassName="w-full"
          />
        </div>

        <div>
          <label
            htmlFor="horeca-budget"
            className="block text-xs font-bold text-[#190D10] mb-1.5"
          >
            {copy.budgetLabel}
          </label>
          <WeVinoSelect
            id="horeca-budget"
            value={budgetKey}
            onChange={(val) => setBudgetKey(val as BudgetKey)}
            options={copy.budgetOptions.map((opt) => ({
              value: opt.key,
              label: opt.label,
            }))}
            menuClassName="w-full"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="horeca-notes"
          className="block text-xs font-bold text-[#190D10] mb-1.5"
        >
          {copy.notesLabel}
        </label>
        <textarea
          id="horeca-notes"
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={copy.notesPh}
          className="w-full p-3 rounded-lg bg-[#FAF6F0] border border-[#5E1724]/18 text-base sm:text-sm text-[#190D10] placeholder-[#7A6B6E] focus:outline-none focus:bg-white focus:border-[#5E1724] resize-y"
        />
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-[#5E1724]/8 border border-[#5E1724]/25 text-xs font-semibold text-[#5E1724]">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-[#5E1724] hover:bg-[#3D0E17] text-white text-xs sm:text-sm font-bold tracking-wide transition-colors disabled:opacity-60 cursor-pointer"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-[#DFC078]" />
            <span>{copy.sending}</span>
          </>
        ) : (
          <>
            <Send className="w-3.5 h-3.5 text-[#DFC078]" />
            <span>{copy.submit}</span>
          </>
        )}
      </button>
    </form>
  );
}
