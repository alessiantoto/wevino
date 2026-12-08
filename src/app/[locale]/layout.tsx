import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getShippingConfig } from "@/app/actions/shipping";
import { getSiteSetting } from "@/app/actions/settings";
import { getMaintenanceMode, getPopupSettings } from "@/app/actions/admin-settings";
import { getWeVinoPublicConfig } from "@/lib/wevino-settings";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getActiveProductCountServer } from "@/app/actions/products";
import { routing } from "@/i18n/routing";
import { ReactNode } from "react";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { StoreTrafficTracker } from "@/components/analytics/StoreTrafficTracker";
import {
  Lora,
  Inter,
  JetBrains_Mono,
} from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { unstable_cache } from "next/cache";
import { ClientSideWidgets } from "@/components/layout/ClientSideWidgets";
import { LocaleStoreSync } from "@/components/layout/LocaleStoreSync";

const lora = Lora({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
  preload: false,
  display: "swap",
});

export const revalidate = 604800;

const getCachedLayoutPublicConfig = unstable_cache(
  async () => getWeVinoPublicConfig(),
  ["layout-public-business-config-v1"],
  { revalidate: 604800, tags: ["settings", "store_settings"] }
);

const getCachedCookieConsentEnabled = unstable_cache(
  async () => {
    const raw = await getSiteSetting("cookie_consent_enabled");
    return raw === "true" || raw === true;
  },
  ["layout-cookie-consent-v1"],
  { revalidate: 604800, tags: ["settings", "store_settings"] }
);

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const resolvedParams = await params;
  const locale = resolvedParams.locale;

  if (!locale || !routing.locales.includes(locale as any)) {
    notFound();
  }

  setRequestLocale(locale);

  let messages;
  try {
    const rawMessages = await getMessages();
    if (rawMessages && typeof rawMessages === "object") {
      messages = locale in rawMessages ? (rawMessages as any)[locale] : rawMessages;
    } else {
      messages = {};
    }
  } catch {
    messages = {};
  }

  const gaId = process.env.NEXT_PUBLIC_GA_ID || "";
  const [IS_MAINTENANCE_MODE, shippingConfig, businessConfig, isCookieConsentEnabled, popupConfig, wineCount] = await Promise.all([
    getMaintenanceMode().catch(() => false),
    getShippingConfig(),
    getCachedLayoutPublicConfig(),
    getCachedCookieConsentEnabled().catch(() => false),
    getPopupSettings().catch(() => undefined),
    getActiveProductCountServer(),
  ]);

  return (
    <html
      lang={locale}
      className={`${lora.variable} ${inter.variable} ${jetbrainsMono.variable} antialiased`}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <body
        className="min-h-full flex flex-col font-sans selection:bg-[#5E1724] selection:text-white bg-background text-foreground"
        suppressHydrationWarning
      >
        <NextIntlClientProvider messages={messages} locale={locale}>
          <LocaleStoreSync
            locale={locale}
            shippingConfig={shippingConfig}
            businessConfig={businessConfig}
          />

          <GoogleAnalytics gaId={gaId} />

          <Navbar shippingConfig={shippingConfig} />
          <main className="flex-1">{children}</main>
          <Footer wineCount={wineCount} />
          <ClientSideWidgets
            isMaintenanceMode={IS_MAINTENANCE_MODE}
            isCookieConsentEnabled={isCookieConsentEnabled}
            popupConfig={popupConfig}
          />
        </NextIntlClientProvider>
        <StoreTrafficTracker requireConsent={isCookieConsentEnabled} />
        <Analytics />
      </body>
    </html>
  );
}
