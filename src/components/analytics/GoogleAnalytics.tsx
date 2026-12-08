"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { useConsent } from "@/hooks/useConsent";

export function GoogleAnalytics({ gaId }: { gaId: string }) {
  const { consent, isLoaded } = useConsent();
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (isLoaded && consent?.analytics) {
      setShouldLoad(true);
    } else {
      setShouldLoad(false);
    }

    // Listen for updates in the same session
    const handleUpdate = () => {
      const stored = localStorage.getItem("wevino_consent");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setShouldLoad(!!parsed.analytics);
        } catch (e) {}
      }
    };

    window.addEventListener("consent_updated", handleUpdate);
    return () => window.removeEventListener("consent_updated", handleUpdate);
  }, [isLoaded, consent]);

  const safeGaId = /^[A-Z0-9-]+$/i.test(gaId) ? gaId : "";
  if (!shouldLoad || !safeGaId) return null;

  return (
    <>
      <Script
        strategy="lazyOnload"
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(safeGaId)}`}
      />
      <Script
        id="gtag-init"
        strategy="lazyOnload"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', ${JSON.stringify(safeGaId)}, {
              page_path: window.location.pathname,
            });
          `,
        }}
      />
    </>
  );
}
