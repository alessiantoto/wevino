"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function StoreTrafficTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    // Don't track admin pages or API routes
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/api")) {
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

    // ── Smart Throttling for Vercel Free Plan ──
    // Always track critical conversion events (cart, checkout).
    // For standard pageviews, throttle to once every 45s per session to prevent spamming
    // thousands of serverless invocations on rapid subpage browsing.
    if (eventType === "pageview" && typeof window !== "undefined") {
      try {
        const lastTracked = sessionStorage.getItem("pt_last_pv_time");
        const now = Date.now();
        if (lastTracked && now - parseInt(lastTracked, 10) < 45000) {
          return; // Skip redundant serverless invocation
        }
        sessionStorage.setItem("pt_last_pv_time", now.toString());
      } catch {
        // Ignore storage exceptions
      }
    }

    // Non-blocking background fetch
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
    } catch (e) {
      // Ignore
    }
  }, [pathname]);

  return null;
}
