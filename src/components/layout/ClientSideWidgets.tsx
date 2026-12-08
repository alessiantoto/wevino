"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { PopupSettingsConfig } from "@/app/actions/admin-settings";
import type { Product } from "@/lib/api";

const ConsentBanner = dynamic(
  () => import("@/components/legal/ConsentBanner").then((mod) => mod.ConsentBanner),
  { ssr: false }
);
const WeVinoAssistant = dynamic(
  () => import("@/components/layout/WeVinoAssistant").then((mod) => mod.WeVinoAssistant),
  { ssr: false }
);
const ComingSoon = dynamic(
  () => import("@/components/layout/ComingSoon").then((mod) => mod.ComingSoon),
  { ssr: false }
);
const NewsletterPopup = dynamic(
  () => import("@/components/layout/NewsletterPopup").then((mod) => mod.NewsletterPopup),
  { ssr: false }
);
const AgeGateModal = dynamic(
  () => import("@/components/legal/AgeGateModal").then((mod) => mod.AgeGateModal),
  { ssr: false }
);

export function ClientSideWidgets({
  isMaintenanceMode,
  isCookieConsentEnabled = false,
  popupConfig,
  products = [],
}: {
  isMaintenanceMode: boolean;
  isCookieConsentEnabled?: boolean;
  popupConfig?: PopupSettingsConfig;
  products?: Product[];
}) {
  const [assistantReady, setAssistantReady] = useState(false);

  useEffect(() => {
    let activated = false;
    const enable = () => {
      if (activated) return;
      activated = true;
      setAssistantReady(true);
    };
    const timer = window.setTimeout(enable, 3200);
    window.addEventListener("pointerdown", enable, { once: true, passive: true });
    window.addEventListener("scroll", enable, { once: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", enable);
      window.removeEventListener("scroll", enable);
    };
  }, []);

  return (
    <>
      {isCookieConsentEnabled && <ConsentBanner />}
      {!isMaintenanceMode && <AgeGateModal />}
      {!isMaintenanceMode && popupConfig?.enabled && (
        <NewsletterPopup
          config={popupConfig}
          cookieConsentEnabled={isCookieConsentEnabled}
        />
      )}
      {assistantReady && <WeVinoAssistant products={products} />}
      {isMaintenanceMode && <ComingSoon />}
    </>
  );
}
