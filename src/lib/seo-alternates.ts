import { SITE_URL } from "@/lib/site-config";

function normalizePath(path: string): string {
  if (!path || path === "/") return "";
  const withLeadingSlash = path.startsWith("/") ? path : `/${path}`;
  return withLeadingSlash.replace(/\/+$/, "");
}

/**
 * Builds the canonical absolute URL for a route path and locale.
 * Default locale `fr` uses unprefixed URLs; `nl`, `en` and `de` are prefixed.
 */
export function buildLocaleUrl(path: string, locale: string): string {
  const cleanPath = normalizePath(path);
  if (locale === "nl") return `${SITE_URL}/nl${cleanPath}`;
  if (locale === "en") return `${SITE_URL}/en${cleanPath}`;
  if (locale === "de") return `${SITE_URL}/de${cleanPath}`;
  return `${SITE_URL}${cleanPath}`;
}

/**
 * Builds Next.js Metadata `alternates` (`canonical` + `hreflang` map)
 * for Belgian French (`fr-BE`), Belgian Dutch (`nl-BE`), English (`en`),
 * German (`de-DE`), and `x-default` pointing to the default unprefixed French URL.
 */
export function buildLocaleAlternates(path: string, locale: string) {
  const frUrl = buildLocaleUrl(path, "fr");
  const nlUrl = buildLocaleUrl(path, "nl");
  const enUrl = buildLocaleUrl(path, "en");
  const deUrl = buildLocaleUrl(path, "de");

  return {
    canonical: buildLocaleUrl(path, locale),
    languages: {
      "fr-BE": frUrl,
      "nl-BE": nlUrl,
      en: enUrl,
      "de-DE": deUrl,
      "x-default": frUrl,
    },
  };
}

export const DEFAULT_WEVINO_OG_IMAGE = {
  url: "/images/wine/hero-cellar.jpg",
  width: 1200,
  height: 630,
  alt: "WEVINO — Grands Crus & Cave Sommelier en Belgique",
};

/**
 * Returns the OpenGraph locale identifier for a route locale.
 */
export function getOgLocale(locale: string): string {
  if (locale === "nl") return "nl_BE";
  if (locale === "en") return "en_GB";
  if (locale === "de") return "de_DE";
  return "fr_BE";
}
