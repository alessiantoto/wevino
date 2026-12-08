"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const BOT_UA_REGEX =
  /bot|crawl|spider|slurp|mediapartners|bingpreview|facebookexternalhit|facebot|ia_archiver|lighthouse|pagespeed|headless|phantom|playwright|puppeteer|curl|wget|python|scrapy|semrush|ahrefs|mj12bot|dotbot|bytespider|gptbot|claudebot|anthropic|applebot|yandex|baiduspider|duckduckbot/i;

const PV_THROTTLE_MS = 180_000; // 3 minutes between pageview pings per session
const PV_DEBOUNCE_MS = 350;

export function StoreTrafficTracker({ requireConsent = false }: { requireConsent?: boolean }) {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    const checkAndTrack = () => {
      // GDPR consent gate: skip analytics tracking cookies when consent banner is active without consent
      if (requireConsent && typeof window !== "undefined") {
        try {
          const raw = localStorage.getItem("wevino_consent");
          const parsed = raw ? JSON.parse(raw) : null;
          if (!parsed?.analytics) return;
        } catch {
          return;
        }
      }
    // 1. Skip admin, API, auth, and internal Next.js routes
    if (
      !pathname ||
      pathname.startsWith("/admin") ||
      pathname.startsWith("/api") ||
      pathname.startsWith("/auth") ||
      pathname.startsWith("/_next")
    ) {
      return;
    }

    // 2. Skip automated browsers, bots, and background prerenders
    if (typeof navigator !== "undefined") {
      if (navigator.webdriver || BOT_UA_REGEX.test(navigator.userAgent || "")) {
        return;
      }
    }
    if (typeof document !== "undefined" && (document as { visibilityState?: string }).visibilityState === "prerender") {
      return;
    }

    if (lastTrackedPath.current === pathname) {
      return;
    }
    lastTrackedPath.current = pathname;

    const eventType = pathname.includes("/checkout")
      ? "checkout"
      : pathname.includes("/cart")
      ? "cart"
      : "pageview";

    // 3. Deduplicate & throttle via sessionStorage while preserving unique-session funnel counts
    if (typeof window !== "undefined") {
      try {
        if (eventType === "cart" || eventType === "checkout") {
          // Admin conversion funnel counts unique session_id per stage, so once per session is exact
          const funnelKey = `wv_funnel_${eventType}`;
          if (sessionStorage.getItem(funnelKey) === "1") {
            return;
          }
          sessionStorage.setItem(funnelKey, "1");
        } else {
          // Deduplicate identical paths within the same browser session
          const rawPaths = sessionStorage.getItem("wv_pv_paths");
          const seenPaths: string[] = rawPaths ? JSON.parse(rawPaths) : [];
          if (Array.isArray(seenPaths) && seenPaths.includes(pathname)) {
            return;
          }

          // Throttle repeated pageview invocations to at most once every 3 minutes
          const lastTracked = sessionStorage.getItem("pt_last_pv_time");
          const now = Date.now();
          if (lastTracked && now - parseInt(lastTracked, 10) < PV_THROTTLE_MS) {
            return;
          }

          sessionStorage.setItem("pt_last_pv_time", now.toString());
          const updatedPaths = Array.isArray(seenPaths) ? [...seenPaths.slice(-49), pathname] : [pathname];
          sessionStorage.setItem("wv_pv_paths", JSON.stringify(updatedPaths));
        }
      } catch {
        // Ignore storage exceptions (private mode / quota)
      }
    }

    const sendEvent = () => {
      try {
        fetch("/api/analytics/track", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            event: eventType,
            path: pathname,
            search: typeof window !== "undefined" ? window.location.search : "",
            url: typeof window !== "undefined" ? window.location.href : "",
            referrer: typeof document !== "undefined" ? document.referrer : "",
          }),
          keepalive: true,
        }).catch(() => {
          // Silently ignore analytics errors
        });
      } catch {
        // Ignore
      }
    };

    // Debounce standard pageviews so rapid route switches/prefetch clicks don't spam functions
    if (eventType === "pageview") {
      const timer = setTimeout(sendEvent, PV_DEBOUNCE_MS);
      return () => clearTimeout(timer);
    }

    sendEvent();
    };

    const cleanupInner = checkAndTrack();
    const onConsent = () => {
      lastTrackedPath.current = null;
      checkAndTrack();
    };
    window.addEventListener("consent_updated", onConsent);
    return () => {
      window.removeEventListener("consent_updated", onConsent);
      if (typeof cleanupInner === "function") cleanupInner();
    };
  }, [pathname, requireConsent]);

  return null;
}
