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
      const stored = localStorage.getItem("primera_consent");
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

  if (!shouldLoad || !gaId) return null;

  return (
    <>
      <Script
        strategy="lazyOnload"
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
      />
      <Script
        id="gtag-init"
        strategy="lazyOnload"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gaId}', {
              page_path: window.location.pathname,
            });
          `,
        }}
      />
    </>
  );
}
