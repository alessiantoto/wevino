export interface SetBottleInfo {
  slug: string;
  name: string;
  nameEn: string;
  spanishLabel: string;
  bg: string;
  text: string;
  border: string;
  image: string;
  volume: string;
}

export const SET_COMPONENTS: Record<string, SetBottleInfo[]> = {
  "set-mediterana-5-arome": [
    {
      slug: "ulei-extravirgin-portocala-250ml",
      name: "Ulei Extravirgin cu Portocală",
      nameEn: "Extra Virgin Olive Oil with Orange",
      spanishLabel: "Naranja",
      bg: "#FEF0E0",
      text: "#C96A00",
      border: "#F5A855",
      image: "/images/poze/250ml/naranja/naranja_250.webp",
      volume: "250 ml",
    },
    {
      slug: "ulei-extravirgin-lamaie-250ml",
      name: "Ulei Extravirgin cu Lămâie",
      nameEn: "Extra Virgin Olive Oil with Lemon",
      spanishLabel: "Limón",
      bg: "#FEFCE8",
      text: "#8A7200",
      border: "#D4B800",
      image: "/images/poze/250ml/limon/limon_250.webp",
      volume: "250 ml",
    },
    {
      slug: "ulei-extravirgin-rozmarin-250ml",
      name: "Ulei Extravirgin cu Rozmarin",
      nameEn: "Extra Virgin Olive Oil with Rosemary",
      spanishLabel: "Romero",
      bg: "#EDFAEE",
      text: "#2E6B32",
      border: "#5BAD64",
      image: "/images/poze/250ml/remero/romero_250.webp",
      volume: "250 ml",
    },
    {
      slug: "ulei-extravirgin-busuioc-250ml",
      name: "Ulei Extravirgin cu Busuioc",
      nameEn: "Extra Virgin Olive Oil with Basil",
      spanishLabel: "Albahaca",
      bg: "#D4EDD4",
      text: "#0F3A0F",
      border: "#1D6B1D",
      image: "/images/poze/250ml/albahaca/albahaca_250.webp",
      volume: "250 ml",
    },
    {
      slug: "ulei-extravirgin-trufe-250ml",
      name: "Ulei Extravirgin cu Trufe Negre",
      nameEn: "Extra Virgin Olive Oil with Truffle",
      spanishLabel: "Trufa Negra",
      bg: "#EFEFEF",
      text: "#2C2C2C",
      border: "#7A7A7A",
      image: "/images/poze/250ml/trufa/trufa_250.webp",
      volume: "250 ml",
    },
  ],
  "set-gourmet-5-arome": [
    {
      slug: "ulei-extravirgin-cayenne-250ml",
      name: "Ulei Extravirgin cu Ardei Cayenne",
      nameEn: "Extra Virgin Olive Oil with Cayenne",
      spanishLabel: "Cayena",
      bg: "#FEECEC",
      text: "#B82020",
      border: "#E05050",
      image: "/images/poze/250ml/cayena/cayena_250.webp",
      volume: "250 ml",
    },
    {
      slug: "ulei-extravirgin-usturoi-250ml",
      name: "Ulei Extravirgin cu Usturoi",
      nameEn: "Extra Virgin Olive Oil with Garlic",
      spanishLabel: "Ajo",
      bg: "#F8F3EA",
      text: "#6B5232",
      border: "#A68B5B",
      image: "/images/poze/250ml/ajo/ajo_250.webp",
      volume: "250 ml",
    },
    {
      slug: "ulei-extravirgin-rozmarin-250ml",
      name: "Ulei Extravirgin cu Rozmarin",
      nameEn: "Extra Virgin Olive Oil with Rosemary",
      spanishLabel: "Romero",
      bg: "#EDFAEE",
      text: "#2E6B32",
      border: "#5BAD64",
      image: "/images/poze/250ml/remero/romero_250.webp",
      volume: "250 ml",
    },
    {
      slug: "ulei-extravirgin-busuioc-250ml",
      name: "Ulei Extravirgin cu Busuioc",
      nameEn: "Extra Virgin Olive Oil with Basil",
      spanishLabel: "Albahaca",
      bg: "#D4EDD4",
      text: "#0F3A0F",
      border: "#1D6B1D",
      image: "/images/poze/250ml/albahaca/albahaca_250.webp",
      volume: "250 ml",
    },
    {
      slug: "ulei-extravirgin-piper-250ml",
      name: "Ulei Extravirgin cu Piper Negru",
      nameEn: "Extra Virgin Olive Oil with Pepper",
      spanishLabel: "Pimienta",
      bg: "#F0EFEF",
      text: "#383838",
      border: "#888888",
      image: "/images/poze/250ml/pimienta/pimienta_250.webp",
      volume: "250 ml",
    },
  ],
  "set-cadou-premium-ulei-de-masline-extravirgin-cu-trufe-negre-rozmarin-2-x-250ml": [
    {
      slug: "ulei-extravirgin-trufe-250ml",
      name: "Ulei Extravirgin cu Trufe Negre",
      nameEn: "Extra Virgin Olive Oil with Black Truffle",
      spanishLabel: "Trufa",
      bg: "#F5F3EF",
      text: "#3A3528",
      border: "#8C7A5E",
      image: "/images/poze/250ml/trufa/trufa_250.webp",
      volume: "250 ml",
    },
    {
      slug: "ulei-extravirgin-rozmarin-250ml",
      name: "Ulei Extravirgin cu Rozmarin",
      nameEn: "Extra Virgin Olive Oil with Rosemary",
      spanishLabel: "Romero",
      bg: "#EDFAEE",
      text: "#2E6B32",
      border: "#5BAD64",
      image: "/images/poze/250ml/remero/romero_250.webp",
      volume: "250 ml",
    },
  ],
  "set-cadou-gourmet": [
    {
      slug: "ulei-extravirgin-cayenne-250ml",
      name: "Ulei Extravirgin cu Ardei Cayenne",
      nameEn: "Extra Virgin Olive Oil with Cayenne",
      spanishLabel: "Cayena",
      bg: "#FDF2F2",
      text: "#B91C1C",
      border: "#FCA5A5",
      image: "/images/poze/250ml/guindilla/guindilla_250.jpg",
      volume: "250 ml",
    },
    {
      slug: "ulei-extravirgin-usturoi-250ml",
      name: "Ulei Extravirgin cu Usturoi",
      nameEn: "Extra Virgin Olive Oil with Garlic",
      spanishLabel: "Ajo",
      bg: "#FBFBEE",
      text: "#4D4B15",
      border: "#D1CD66",
      image: "/images/poze/250ml/ajo/ajo_250.webp",
      volume: "250 ml",
    },
  ],
  "set-gourmet": [
    {
      slug: "ulei-extravirgin-rozmarin-250ml",
      name: "Ulei Extravirgin cu Rozmarin",
      nameEn: "Extra Virgin Olive Oil with Rosemary",
      spanishLabel: "Romero",
      bg: "#EDFAEE",
      text: "#2E6B32",
      border: "#5BAD64",
      image: "/images/poze/250ml/remero/romero_250.webp",
      volume: "250 ml",
    },
    {
      slug: "ulei-extravirgin-busuioc-250ml",
      name: "Ulei Extravirgin cu Busuioc",
      nameEn: "Extra Virgin Olive Oil with Basil",
      spanishLabel: "Albahaca",
      bg: "#D4EDD4",
      text: "#0F3A0F",
      border: "#1D6B1D",
      image: "/images/poze/250ml/albahaca/albahaca_250.webp",
      volume: "250 ml",
    },
  ],
};

export const ALL_BOTTLE_INFOS: Record<string, SetBottleInfo> = {
  "ulei-extravirgin-portocala-250ml": {
    slug: "ulei-extravirgin-portocala-250ml",
    name: "Ulei Extravirgin cu Portocală",
    nameEn: "Extra Virgin Olive Oil with Orange",
    spanishLabel: "Naranja",
    bg: "#FEF0E0",
    text: "#C96A00",
    border: "#F5A855",
    image: "/images/poze/250ml/naranja/naranja_250.webp",
    volume: "250 ml",
  },
  "ulei-extravirgin-lamaie-250ml": {
    slug: "ulei-extravirgin-lamaie-250ml",
    name: "Ulei Extravirgin cu Lămâie",
    nameEn: "Extra Virgin Olive Oil with Lemon",
    spanishLabel: "Limón",
    bg: "#FEFCE8",
    text: "#8A7200",
    border: "#D4B800",
    image: "/images/poze/250ml/limon/limon_250.webp",
    volume: "250 ml",
  },
  "ulei-extravirgin-rozmarin-250ml": {
    slug: "ulei-extravirgin-rozmarin-250ml",
    name: "Ulei Extravirgin cu Rozmarin",
    nameEn: "Extra Virgin Olive Oil with Rosemary",
    spanishLabel: "Romero",
    bg: "#EDFAEE",
    text: "#2E6B32",
    border: "#5BAD64",
    image: "/images/poze/250ml/remero/romero_250.webp",
    volume: "250 ml",
  },
  "ulei-extravirgin-busuioc-250ml": {
    slug: "ulei-extravirgin-busuioc-250ml",
    name: "Ulei Extravirgin cu Busuioc",
    nameEn: "Extra Virgin Olive Oil with Basil",
    spanishLabel: "Albahaca",
    bg: "#D4EDD4",
    text: "#0F3A0F",
    border: "#1D6B1D",
    image: "/images/poze/250ml/albahaca/albahaca_250.webp",
    volume: "250 ml",
  },
  "ulei-extravirgin-trufe-250ml": {
    slug: "ulei-extravirgin-trufe-250ml",
    name: "Ulei Extravirgin cu Trufe Negre",
    nameEn: "Extra Virgin Olive Oil with Truffle",
    spanishLabel: "Trufa Negra",
    bg: "#EFEFEF",
    text: "#2C2C2C",
    border: "#7A7A7A",
    image: "/images/poze/250ml/trufa/trufa_250.webp",
    volume: "250 ml",
  },
  "ulei-extravirgin-cayenne-250ml": {
    slug: "ulei-extravirgin-cayenne-250ml",
    name: "Ulei Extravirgin cu Ardei Cayenne",
    nameEn: "Extra Virgin Olive Oil with Cayenne",
    spanishLabel: "Cayena",
    bg: "#FEECEC",
    text: "#B82020",
    border: "#E05050",
    image: "/images/poze/250ml/cayena/cayena_250.webp",
    volume: "250 ml",
  },
  "ulei-extravirgin-usturoi-250ml": {
    slug: "ulei-extravirgin-usturoi-250ml",
    name: "Ulei Extravirgin cu Usturoi",
    nameEn: "Extra Virgin Olive Oil with Garlic",
    spanishLabel: "Ajo",
    bg: "#F8F3EA",
    text: "#6B5232",
    border: "#A68B5B",
    image: "/images/poze/250ml/ajo/ajo_250.webp",
    volume: "250 ml",
  },
  "ulei-extravirgin-piper-250ml": {
    slug: "ulei-extravirgin-piper-250ml",
    name: "Ulei Extravirgin cu Piper Negru",
    nameEn: "Extra Virgin Olive Oil with Pepper",
    spanishLabel: "Pimienta",
    bg: "#F0EFEF",
    text: "#383838",
    border: "#888888",
    image: "/images/poze/250ml/pimienta/pimienta_250.webp",
    volume: "250 ml",
  },
  "ulei-extravirgin-picant-250ml": {
    slug: "ulei-extravirgin-picant-250ml",
    name: "Ulei Extravirgin Picant",
    nameEn: "Extra Virgin Olive Oil Spicy",
    spanishLabel: "Picante",
    bg: "#FEF2F2",
    text: "#DC2626",
    border: "#F87171",
    image: "/images/poze/250ml/picant/picant_250.jpg",
    volume: "250 ml",
  },
  "ulei-extravirgin-oregano-250ml": {
    slug: "ulei-extravirgin-oregano-250ml",
    name: "Ulei Extravirgin cu Oregano",
    nameEn: "Extra Virgin Olive Oil with Oregano",
    spanishLabel: "Orégano",
    bg: "#F0FDF4",
    text: "#16A34A",
    border: "#86EFAC",
    image: "/images/poze/250ml/oregano/oregano_250.webp",
    volume: "250 ml",
  },
};

/**
 * Check if a product is considered a collection / gift set
 */
export function isProductCollection(product: { slug?: string; metadata?: any }): boolean {
  if (!product) return false;
  if (product.metadata?.is_collection === true) return true;
  if (product.slug?.startsWith('set-')) return true;
  if (Array.isArray(product.metadata?.included_product_slugs) && product.metadata.included_product_slugs.length > 0) return true;
  return false;
}

/**
 * Returns dynamic list of bottle components for a set / collection.
 * Reads from product.metadata.included_product_slugs first, falling back to static SET_COMPONENTS.
 */
export function getBottlesForProduct(
  product: { slug: string; metadata?: any },
  catalogLookup?: Record<string, { name: string | Record<string, string>; image?: string }>
): SetBottleInfo[] {
  const dynamicSlugs = product?.metadata?.included_product_slugs;

  if (Array.isArray(dynamicSlugs) && dynamicSlugs.length > 0) {
    return dynamicSlugs.map((slug: string) => {
      if (ALL_BOTTLE_INFOS[slug]) {
        return ALL_BOTTLE_INFOS[slug];
      }

      // Catalog lookup fallback or formatted title
      const catalogItem = catalogLookup?.[slug];
      const rawName = typeof catalogItem?.name === 'object' 
        ? ((catalogItem.name as any).ro || (catalogItem.name as any).en || slug) 
        : (catalogItem?.name || slug.replace(/-/g, ' '));

      // Clean spanish label derivation
      const parts = slug.replace(/^ulei-extravirgin-/, '').replace(/-250ml$/, '').split('-');
      const spanishLabel = parts[0] ? parts[0].charAt(0).toUpperCase() + parts[0].slice(1) : slug;

      return {
        slug,
        name: rawName,
        nameEn: rawName,
        spanishLabel,
        bg: "#FAF8F5",
        text: "#3A4D13",
        border: "#D6D1C7",
        image: catalogItem?.image || "/images/placeholder.jpg",
        volume: "250 ml",
      };
    });
  }

  // Fallback to static mapping if metadata not yet configured
  return SET_COMPONENTS[product.slug] || [];
}

