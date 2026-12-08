export interface CustomerPhoto {
  id: string;
  image: string;
  dishName: string;
  customerName: string;
  rating: number;
  comment: string;
  productSlug: string;
  productName: string;
  tag: string;
}

export const CUSTOMER_PHOTOS: CustomerPhoto[] = [
  {
    id: "cp-wevino-1",
    image: "/images/wine/hero-burgundy.webp",
    dishName: "Rémi Jobard · Meursault Les Chevalières 2023",
    customerName: "Laurent M.",
    rating: 5,
    comment: "Precision, minerality, and immaculate cellar provenance from Liedekerke.",
    productSlug: "remi-jobard-meursault-les-chevalieres-2023-meursault",
    productName: "Rémi Jobard, Meursault Les Chevalières",
    tag: "Bourgogne",
  },
  {
    id: "cp-wevino-2",
    image: "/images/wine/cellar-crates.jpg",
    dishName: "Château Gruaud Larose · Saint-Julien 2020",
    customerName: "Pieter V.",
    rating: 5,
    comment: "DPD protective shipping and authentic wood-case cellar bottles.",
    productSlug: "chateau-gruaud-larose-2020-saint-julien",
    productName: "Château Gruaud Larose 2020",
    tag: "Bordeaux",
  },
  {
    id: "cp-wevino-3",
    image: "/images/wine/vineyard-tasting.jpg",
    dishName: "Champagne De Castellane · Brut",
    customerName: "Sophie D.",
    rating: 5,
    comment: "Fast pickup in Liedekerke and crisp festive pairings for our reception.",
    productSlug: "champagne-de-castellane-nv-champagne",
    productName: "Champagne De Castellane",
    tag: "Champagne",
  },
  {
    id: "cp-wevino-4",
    image: "/images/wine/hero-cellar.jpg",
    dishName: "Château La Gaffelière · Saint-Émilion 2019",
    customerName: "Thomas K.",
    rating: 5,
    comment: "Rare allocations with clear Excl. VAT and Incl. VAT pricing.",
    productSlug: "chateau-la-gaffeliere-2019-saint-emilion",
    productName: "Château La Gaffelière 2019",
    tag: "Grand Cru",
  },
];

/**
 * Get customer photos matching a product slug or related region
 */
export function getCustomerPhotosForProduct(slug: string): CustomerPhoto[] {
  const s = (slug || "").toLowerCase();
  const matches = CUSTOMER_PHOTOS.filter((cp) => {
    if (cp.productSlug === s) return true;
    if (s.includes("champagne") && cp.tag === "Champagne") return true;
    if ((s.includes("bordeaux") || s.includes("gruaud") || s.includes("gaffeliere")) && cp.tag === "Bordeaux") return true;
    if ((s.includes("meursault") || s.includes("bourgogne") || s.includes("chablis")) && cp.tag === "Bourgogne") return true;
    return false;
  });

  return matches.length > 0 ? matches : CUSTOMER_PHOTOS;
}

/**
 * Resolves a reliable local image for a customer photo's featured cuvée
 */
export function resolveBottleImage(productSlug: string): string {
  const s = (productSlug || "").toLowerCase();
  if (s.includes("champagne")) return "/images/wine/vineyard-tasting.jpg";
  if (s.includes("gruaud") || s.includes("gaffeliere")) return "/images/wine/cellar-crates.jpg";
  if (s.includes("meursault") || s.includes("bourgogne")) return "/images/wine/hero-burgundy.webp";
  return "/images/wine/red-wine-cutout.png";
}
