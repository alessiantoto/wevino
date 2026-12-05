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
    id: "cp-trufa-1",
    image: "/images/recenzii/recenzie_ulei_trufa.webp",
    dishName: "Bruschete Gourmet cu Trufă Neagră & Afine",
    customerName: "Andreea V.",
    rating: 5,
    comment: "Aroma de trufe este incredibil de nobilă și naturală, deloc chimică. Bruschetele au fost senzația serii!",
    productSlug: "ulei-extravirgin-trufe-250ml",
    productName: "Ulei cu Trufe Negre 250ml",
    tag: "Trufă Neagră Nobilă"
  },
  {
    id: "cp-picante-1",
    image: "/images/recenzii/recenzie_ulei_anima_picante.webp",
    dishName: "Pizza Artizanală Picantă cu Salam",
    customerName: "Marius D.",
    rating: 5,
    comment: "Nivelul de iuțeală perfect pentru pizza! Uleiul are gust de măsline proaspete și o căldură plăcută care nu acoperă celelalte gusturi.",
    productSlug: "ulei-de-masline-extravirgin-cu-chilli",
    productName: "Ulei cu Chilli Anima Piccante 250ml",
    tag: "Chilli Extra Iute"
  },
  {
    id: "cp-picante-2",
    image: "/images/recenzii/recenzie_ulei_anima_picante_2.webp",
    dishName: "Focaccia Picantă la Cuptor",
    customerName: "Cristian P.",
    rating: 5,
    comment: "Cea mai bună alegere pentru iubitorii de picant. Îl pun peste orice preparat cald.",
    productSlug: "ulei-de-masline-extravirgin-cu-chilli",
    productName: "Ulei cu Chilli Anima Piccante 250ml",
    tag: "Chilli Extra Iute"
  },
  {
    id: "cp-masline-2",
    image: "/images/recenzii/recenzie_ulei_masline_2.webp",
    dishName: "Pui Rumenit cu Sos Fin de Smântână și Roșii Cherry",
    customerName: "Chef Voicu",
    rating: 5,
    comment: "Uleiul de bază pentru bucătăria mea. Sticla de 1L este foarte practică, iar calitatea este net superioară oricărui ulei din comerț.",
    productSlug: "ulei-extravirgin-1000ml",
    productName: "Ulei Extravirgin Aceites Peset 1L",
    tag: "Format Pur Zilnic"
  },
  {
    id: "cp-masline-3",
    image: "/images/recenzii/recenzie_ulei_masline_3.webp",
    dishName: "Piept de Pui Gourmet cu Piure Fin de Cartofi",
    customerName: "Sorina B.",
    rating: 5,
    comment: "O lingură din acest ulei la finalul piureului schimbă complet textura și gustul. Mătăsos și aromat!",
    productSlug: "ulei-extravirgin-1000ml",
    productName: "Ulei Extravirgin Aceites Peset 1L",
    tag: "Format Pur Zilnic"
  },
  {
    id: "cp-masline-4",
    image: "/images/recenzii/recenzie_ulei_masline_4.webp",
    dishName: "Rulouri Calde cu Verdețuri și Brânză la Cuptor",
    customerName: "Elena M.",
    rating: 5,
    comment: "Unse cu uleiul de 1L înainte de coacere — au căpătat o crustă aurie și un miros divin în toată casa.",
    productSlug: "ulei-extravirgin-1000ml",
    productName: "Ulei Extravirgin Aceites Peset 1L",
    tag: "Format Pur Zilnic"
  },
  {
    id: "cp-busuioc-1",
    image: "/images/recenzii/recenzie_ulei_busuioc.webp",
    dishName: "Paste Calde cu Roșii și Busuioc Mediteranean",
    customerName: "Diana T.",
    rating: 5,
    comment: "Miroase exact ca o tufă de busuioc proaspăt culeasă din grădină. O minunăție peste paste!",
    productSlug: "ulei-extravirgin-busuioc-250ml",
    productName: "Ulei cu Busuioc 250ml",
    tag: "Busuioc Proaspăt"
  },
  {
    id: "cp-busuioc-2",
    image: "/images/recenzii/recenzie_ulei_busuioc_2.jpg",
    dishName: "Salată Caprese cu Mozzarella și Busuioc",
    customerName: "Ioana C.",
    rating: 5,
    comment: "Salata mea de vară preferată. Uleiul leagă perfect roșiile cu brânza proaspătă.",
    productSlug: "ulei-extravirgin-busuioc-250ml",
    productName: "Ulei cu Busuioc 250ml",
    tag: "Busuioc Proaspăt"
  },
  {
    id: "cp-oregano-1",
    image: "/images/recenzii/recenzie_ulei_oregano.webp",
    dishName: "Focaccia Rustică cu Oregano Sălbatic",
    customerName: "Bogdan K.",
    rating: 5,
    comment: "Gustul de oregano de munte este intens și curat. Pâinea prăjită cu acest ulei este de ajuns pentru un mic dejun regal.",
    productSlug: "ulei-extravirgin-oregano-250ml",
    productName: "Ulei cu Oregano 250ml",
    tag: "Oregano Sălbatic"
  },
  {
    id: "cp-oregano-2",
    image: "/images/recenzii/recenzie_ulei_oregano_2.jpg",
    dishName: "Salată Grecească cu Brânză Feta și Măsline",
    customerName: "Simona F.",
    rating: 5,
    comment: "Echilibrul perfect între măsline și aroma de oregano. Nelipsit din salatele noastre.",
    productSlug: "ulei-extravirgin-oregano-250ml",
    productName: "Ulei cu Oregano 250ml",
    tag: "Oregano Sălbatic"
  },
  {
    id: "cp-oregano-3",
    image: "/images/recenzii/recenzie_ulei_oregano_3.webp",
    dishName: "Brânzeturi Maturate Stropite cu Oregano",
    customerName: "Gabriel R.",
    rating: 5,
    comment: "Merge fantastic pe un platou de aperitive cu brânză de capră și nuci.",
    productSlug: "ulei-extravirgin-oregano-250ml",
    productName: "Ulei cu Oregano 250ml",
    tag: "Oregano Sălbatic"
  },
  {
    id: "cp-usturoi-1",
    image: "/images/recenzii/recenzie_ulei_usturoi.webp",
    dishName: "Paste Aglio, Olio e Peperoncino",
    customerName: "Radu A.",
    rating: 5,
    comment: "Uleiul cu usturoi nu dă arsuri deloc, este o macerare delicată și foarte aromată.",
    productSlug: "ulei-extravirgin-usturoi-250ml",
    productName: "Ulei cu Usturoi 250ml",
    tag: "Usturoi Copt"
  },
  {
    id: "cp-usturoi-2",
    image: "/images/recenzii/recenzie_ulei_usturoi_2.webp",
    dishName: "Bruschete Calde cu Roșii și Usturoi",
    customerName: "Alina D.",
    rating: 5,
    comment: "Pâine prăjită pe plită, frecată ușor și stropită cu acest ulei. Gustul copilăriei reinterpretat gourmet.",
    productSlug: "ulei-extravirgin-usturoi-250ml",
    productName: "Ulei cu Usturoi 250ml",
    tag: "Usturoi Copt"
  },
  {
    id: "cp-portocale-1",
    image: "/images/recenzii/recenzie_ulei_portocale.webp",
    dishName: "File de Somon la Grătar cu Ulei de Portocale",
    customerName: "Laura N.",
    rating: 5,
    comment: "Somonul a ieșit incredibil de fraged, cu o notă citrică subtilă și elegantă.",
    productSlug: "ulei-extravirgin-portocala-250ml",
    productName: "Ulei cu Portocale 250ml",
    tag: "Portocală de Valencia"
  },
  {
    id: "cp-portocale-2",
    image: "/images/recenzii/recenzie_ulei_portocale_2.webp",
    dishName: "Salată Gourmet de Rucola, Fenicul și Portocale",
    customerName: "Patricia S.",
    rating: 5,
    comment: "Nu am crezut că uleiul cu portocale poate fi atât de versatil. O explozie de arome!",
    productSlug: "ulei-extravirgin-portocala-250ml",
    productName: "Ulei cu Portocale 250ml",
    tag: "Portocală de Valencia"
  },
  {
    id: "cp-portocale-3",
    image: "/images/recenzii/recenzie_ulei_portocale_3.webp",
    dishName: "Chec cu Ulei de Măsline și Coajă de Portocale",
    customerName: "Mihaela Z.",
    rating: 5,
    comment: "L-am folosit la deserturi în loc de unt. Textură pufoasă și parfum de citrice minunat.",
    productSlug: "ulei-extravirgin-portocala-250ml",
    productName: "Ulei cu Portocale 250ml",
    tag: "Portocală de Valencia"
  },
  {
    id: "cp-piper-1",
    image: "/images/recenzii/recenzie_ulei_piper.webp",
    dishName: "Mușchi de Vită la Tigaie cu Piper Zdrobite",
    customerName: "Alexandru V.",
    rating: 5,
    comment: "Picant, pământiu, dă o savoare de steakhouse oricărei bucăți de carne bună.",
    productSlug: "ulei-extravirgin-piper-250ml",
    productName: "Ulei cu Piper Negru 250ml",
    tag: "Piper Negru Nobil"
  },
  {
    id: "cp-piper-2",
    image: "/images/recenzii/recenzie_ulei_piper_2.webp",
    dishName: "Cartofi Rumeniți la Cuptor cu Piper și Ulei",
    customerName: "Costin B.",
    rating: 5,
    comment: "Cartofi crocanți la exterior și moi în interior, cu aromă caldă de piper.",
    productSlug: "ulei-extravirgin-piper-250ml",
    productName: "Ulei cu Piper Negru 250ml",
    tag: "Piper Negru Nobil"
  },
  {
    id: "cp-lamaie-1",
    image: "/images/recenzii/recenzie_ulei_lamaie.webp",
    dishName: "Păstrăv la Cuptor cu Lămâie și Ierburi",
    customerName: "Dana I.",
    rating: 5,
    comment: "Proaspăt, curat, ideal pentru pește alb și salate crocante de vară.",
    productSlug: "ulei-extravirgin-lamaie-250ml",
    productName: "Ulei cu Lămâie 250ml",
    tag: "Lămâie Proaspătă"
  },
  {
    id: "cp-lamaie-2",
    image: "/images/recenzii/recenzie_ulei_piper_lamaie.webp",
    dishName: "Carpaccio de Vită cu Piper și Lămâie",
    customerName: "Valentin M.",
    rating: 5,
    comment: "Asocierea clasică de pește și carne crudă — un dressing complet într-o singură sticlă.",
    productSlug: "ulei-extravirgin-lamaie-250ml",
    productName: "Ulei cu Lămâie 250ml",
    tag: "Citrice & Piper"
  },
  {
    id: "cp-rozmarin-1",
    image: "/images/recenzii/recenzie_piper_rozmarin.webp",
    dishName: "Friptură de Miel la Cuptor cu Rozmarin Rustic",
    customerName: "George D.",
    rating: 5,
    comment: "Mirosul de rozmarin sălbatic infuzat la rece face toată diferența la cuptor.",
    productSlug: "ulei-extravirgin-rozmarin-250ml",
    productName: "Ulei cu Rozmarin 250ml",
    tag: "Rozmarin Sălbatic"
  },
  {
    id: "cp-set-1",
    image: "/images/recenzii/recenzie_ulei_masline.webp",
    dishName: "Colecția de 5 Arome pe Masă la Pizza Party",
    customerName: "Familia Popescu",
    rating: 5,
    comment: "Suportul de lemn este o bijuterie pe masă. Fiecare invitat și-a pus aroma preferată pe felia de pizza!",
    productSlug: "set-gourmet-5-arome",
    productName: "Colecția Gourmet - Set 5 Arome",
    tag: "Set Complet cu Suport"
  },
  {
    id: "cp-set-2",
    image: "/images/recenzii/recenzie_ulei_oregano_usturoi.webp",
    dishName: "Degustare Festivă: Oregano & Usturoi pe Pâine Caldă",
    customerName: "Anca S.",
    rating: 5,
    comment: "Am comandat setul pentru cadou, dar l-am păstrat pentru noi când am văzut cât de frumos e ambalat.",
    productSlug: "set-mediterana-5-arome",
    productName: "Colecția Mediterana - Set 5 Arome",
    tag: "Set Mediterana"
  },
  {
    id: "cp-set-3",
    image: "/images/recenzii/recenzie_ulei_oregano_piper.webp",
    dishName: "Masa de Sărbătoare cu Suportul de Degustare",
    customerName: "Cătălin B.",
    rating: 5,
    comment: "Calitate fără compromis. Oaspeții noștri au fost fascinați de diversitatea gusturilor.",
    productSlug: "set-cadou-gourmet",
    productName: "Set Cadou Gourmet",
    tag: "Set Cadou Gourmet"
  }
];

/**
 * Get customer photos matching a product slug or related slugs
 */
export function getCustomerPhotosForProduct(slug: string): CustomerPhoto[] {
  // Normalize aliases
  const normalized = slug === "ulei-extravirgin-picant-250ml" ? "ulei-de-masline-extravirgin-cu-chilli" : slug;

  const matches = CUSTOMER_PHOTOS.filter(cp => {
    if (cp.productSlug === normalized) return true;
    if (normalized.includes("farga") && cp.productSlug === "ulei-extravirgin-1000ml") return true;
    if (normalized.includes("set") && cp.productSlug.includes("set")) return true;
    return false;
  });

  return matches;
}

/**
 * Resolves a reliable local bottle image for a customer photo's product
 */
export function resolveBottleImage(productSlug: string): string {
  const s = (productSlug || "").toLowerCase();
  if (s.includes("1000") || s.includes("1l") || s.includes("1-litru")) return "/images/poze/1000ml/ulei_1000.webp";
  if (s.includes("trufe") || s.includes("trufa")) return "/images/poze/250ml/trufa/trufa_250.webp";
  if (s.includes("chilli") || s.includes("picant")) return "/images/poze/250ml/picante/picante_250.webp";
  if (s.includes("cayenne") || s.includes("cayena")) return "/images/poze/250ml/cayena/cayena_250.webp";
  if (s.includes("busuioc") || s.includes("albahaca")) return "/images/poze/250ml/albahaca/albahaca_250.webp";
  if (s.includes("usturoi") || s.includes("ajo")) return "/images/poze/250ml/ajo/ajo_250.webp";
  if (s.includes("lamaie") || s.includes("limon")) return "/images/poze/250ml/limon/limon_250.webp";
  if (s.includes("portocala") || s.includes("naranja")) return "/images/poze/250ml/naranja/naranja_250.webp";
  if (s.includes("oregano")) return "/images/poze/250ml/oregano/oregano_250.webp";
  if (s.includes("rozmarin") || s.includes("romero")) return "/images/poze/250ml/remero/romero_250.webp";
  if (s.includes("piper") || s.includes("pimienta")) return "/images/poze/250ml/pimienta/pimienta_250.webp";
  if (s.includes("hribi") || s.includes("boletus")) return "/images/poze/250ml/boletus/boletus_250.webp";
  if (s.includes("milenarios")) return "/images/poze/500ml/milenarios/ulei_500_milenarios_1.webp";
  if (s.includes("500ml")) return "/images/poze/500ml/normal/ulei_500.webp";
  if (s.includes("mediterana")) return "/images/poze/colectii/mediterana/coperta_mediterana.webp";
  if (s.includes("gourmet") || s.includes("set")) return "/images/poze/colectii/gourmet/coperta_gourmet.webp";
  return "/images/poze/500ml/normal/ulei_500.webp";
}
