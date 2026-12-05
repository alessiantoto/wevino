"use client";

import dynamic from "next/dynamic";

const ConsentBanner = dynamic(
  () => import("@/components/legal/ConsentBanner").then((mod) => mod.ConsentBanner),
  { ssr: false }
);
const PrimeraAssistant = dynamic(
  () => import("@/components/layout/PrimeraAssistant").then((mod) => mod.PrimeraAssistant),
  { ssr: false }
);
const ComingSoon = dynamic(
  () => import("@/components/layout/ComingSoon").then((mod) => mod.ComingSoon),
  { ssr: false }
);

export function ClientSideWidgets({
  isMaintenanceMode,
  isCookieConsentEnabled = false,
  products = [],
}: {
  isMaintenanceMode: boolean;
  isCookieConsentEnabled?: boolean;
  products?: any[];
}) {
  return (
    <>
      {isCookieConsentEnabled && <ConsentBanner />}
      <PrimeraAssistant products={products} />
      {isMaintenanceMode && <ComingSoon />}
    </>
  );
}
