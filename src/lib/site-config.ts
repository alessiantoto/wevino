/**
 * Canonical Site Configuration for WeVino
 */
export const SITE_URL = "https://www.wevino.be";
export const BRAND_NAME = "WEVINO";
export const FOUNDER_NAME = "Jurgen De Weghe";
export const FOUNDED_YEAR = "2007";
export const CONTACT_EMAIL = "jdeweghe@wevino.be";
export const CONTACT_PHONE = "+32 475 39 87 55";
export const WHATSAPP_NUMBER = "32475398755";
export const INSTAGRAM_URL = "https://www.instagram.com/wevino.be";

export const SITE_ADDRESS = {
  street: "Vijfhoekstraat 55",
  postalCode: "1770",
  city: "Liedekerke",
  country: "Belgium",
  countryCode: "BE",
} as const;

export const DPD_SHIPPING_RATES_EUR = {
  BE: 12,
  NL: 18,
  LU: 18,
  DE: 18,
  FR: 25,
} as const;
