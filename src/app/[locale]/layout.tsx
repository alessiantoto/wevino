import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getShippingConfig } from "@/app/actions/shipping";
import { getSiteSetting } from "@/app/actions/settings";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getProductsServer } from "@/app/actions/products";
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
import { ClientSideWidgets } from "@/components/layout/ClientSideWidgets";
import { LocaleStoreSync } from "@/components/layout/LocaleStoreSync";

const lora = Lora({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const revalidate = 86400;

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
  const IS_MAINTENANCE_MODE = false;

  const [shippingConfig, cookieConsentRaw, allProducts] = await Promise.all([
    getShippingConfig(),
    getSiteSetting("cookie_consent_enabled"),
    getProductsServer(),
  ]);
  const isCookieConsentEnabled = cookieConsentRaw === "true";

  const products = allProducts.map(
    ({
      description,
      long_description,
      meta_title,
      meta_description,
      specs,
      specs_summary,
      advantages,
      usage_signs,
      ...card
    }) => ({ ...card, description: "" })
  ) as typeof allProducts;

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
          <LocaleStoreSync locale={locale} shippingConfig={shippingConfig} />
          {gaId && (
            <link
              rel="preconnect"
              href="https://www.google-analytics.com"
              crossOrigin="anonymous"
            />
          )}

          <GoogleAnalytics gaId={gaId} />

          <Navbar shippingConfig={shippingConfig} />
          <main className="flex-1">{children}</main>
          <Footer />
          <ClientSideWidgets
            isMaintenanceMode={IS_MAINTENANCE_MODE}
            isCookieConsentEnabled={isCookieConsentEnabled}
            products={products}
          />
        </NextIntlClientProvider>
        <StoreTrafficTracker />
        <Analytics />
      </body>
    </html>
  );
}
