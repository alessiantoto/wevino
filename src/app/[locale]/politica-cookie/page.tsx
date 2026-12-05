"use client";

import { LegalContent } from "@/components/legal/LegalContent";
import { useWeVinoStore } from "@/store/useWeVinoStore";

export default function CookiePolicyPage() {
  const lang = useWeVinoStore((s) => s.lang);
  const title =
    lang === "nl"
      ? "Cookiebeleid"
      : lang === "en"
      ? "Cookie Policy"
      : lang === "de"
      ? "Cookie-Richtlinie"
      : "Politique Cookies";

  if (lang === "nl") {
    return (
      <LegalContent title={title} lastUpdated="2026">
        <h2>1. Essentiële cookies & voorkeuren</h2>
        <p>
          <strong>wevino.be</strong> gebruikt uitsluitend lokale technische opslag om uw taal (NL / FR / EN / DE), BTW-weergave (incl. / excl. 21% BTW), leeftijdsverificatie (+18 jaar) en winkelmand te onthouden.
        </p>

        <h2>2. Instellingen beheren</h2>
        <p>
          U kunt cookies op elk moment wissen of blokkeren via de voorkeuren van uw browser. Vragen? Neem contact op via{" "}
          <a href="mailto:jdeweghe@wevino.be">jdeweghe@wevino.be</a>.
        </p>
      </LegalContent>
    );
  }

  if (lang === "en") {
    return (
      <LegalContent title={title} lastUpdated="2026">
        <h2>1. Essential Cookies & Preferences</h2>
        <p>
          <strong>wevino.be</strong> exclusively uses local technical storage to remember your language (NL / FR / EN / DE), VAT display mode (Incl. / Excl. 21% VAT), legal age verification (+18) and shopping bag.
        </p>

        <h2>2. Managing Preferences</h2>
        <p>
          You can clear or block cookies anytime from your browser settings. For any questions, write to{" "}
          <a href="mailto:jdeweghe@wevino.be">jdeweghe@wevino.be</a>.
        </p>
      </LegalContent>
    );
  }

  if (lang === "de") {
    return (
      <LegalContent title={title} lastUpdated="2026">
        <h2>1. Notwendige Cookies & Präferenzen</h2>
        <p>
          <strong>wevino.be</strong> verwendet ausschließlich lokale technische Speichermechanismen, um Ihre Sprache (NL / FR / EN / DE), die MwSt.-Anzeige (Inkl. / Exkl. 21% MwSt.), die Altersprüfung (+18 Jahre) sowie Ihren Warenkorb zu speichern.
        </p>

        <h2>2. Einstellungen verwalten</h2>
        <p>
          Sie können Cookies jederzeit in den Einstellungen Ihres Browsers löschen oder blockieren. Bei Fragen schreiben Sie bitte an{" "}
          <a href="mailto:jdeweghe@wevino.be">jdeweghe@wevino.be</a>.
        </p>
      </LegalContent>
    );
  }

  return (
    <LegalContent title={title} lastUpdated="2026">
      <h2>1. Cookies essentiels & préférences</h2>
      <p>
        <strong>wevino.be</strong> utilise exclusivement des traceurs techniques locaux pour mémoriser votre langue (NL / FR / EN / DE), votre mode d&apos;affichage tarifaire (TVAC 21% / HTVA), votre confirmation d&apos;âge légal (+18 ans) et votre panier.
      </p>

      <h2>2. Gestion des paramètres</h2>
      <p>
        Vous pouvez à tout moment effacer ou bloquer les cookies depuis les préférences de votre navigateur. Pour toute question :{" "}
        <a href="mailto:jdeweghe@wevino.be">jdeweghe@wevino.be</a>.
      </p>
    </LegalContent>
  );
}
