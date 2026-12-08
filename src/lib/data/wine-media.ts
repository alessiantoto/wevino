export interface LocalizedTextMap {
  fr: string;
  nl: string;
  en: string;
  de: string;
}

export interface WineELabelData {
  eLabelUrl?: string;
  techSheetUrl?: string;
  abv?: string;
  volumeMl?: number;
  organic?: boolean;
  energyKjPer100ml?: number;
  energyKcalPer100ml?: number;
  fatPer100ml?: string;
  saturatedFatPer100ml?: string;
  carbsPer100ml?: string;
  sugarsPer100ml?: string;
  proteinPer100ml?: string;
  saltPer100ml?: string;
  ingredients?: LocalizedTextMap;
  allergens?: LocalizedTextMap;
  productionNotes?: LocalizedTextMap;
  bottledBy?: string;
  ean?: string;
  dosage?: string;
  disgorgement?: string;
}

export const PLACEHOLDER_BOTTLE_IMAGE = "/images/wine/red-wine-cutout.png";

export function isRealWineImage(src?: string | null): boolean {
  if (!src || typeof src !== "string") return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.includes("red-wine-cutout.png") || trimmed.includes("wevino-logo.jpg")) {
    return false;
  }
  return true;
}

function pImg(filename: string): string {
  return encodeURI(`/images/vins/produits/${filename}`);
}

function lImg(filename: string): string {
  return encodeURI(`/images/vins/photo_etiquette/${filename}`);
}

/**
 * Exact visual match map: catalog slug -> verified product photos (front first, back/crate secondary).
 * Covers 99/102 products from liste des vins (1).xlsx across 101 verified local photos.
 */
export const WINE_PHOTOS_BY_SLUG: Record<string, string[]> = {
  // Champagne
  "champagne-de-castellane-nv-champagne": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.53 (4).jpeg"),
    lImg("WhatsApp Image 2026-12-06 at 17.00.31 (2).jpeg"),
  ],
  "champagne-lallier-reflexion-r020-nv-champagne": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.46 (5).jpeg"),
    lImg("WhatsApp Image 2026-12-06 at 17.00.31 (1).jpeg"),
  ],
  "champagne-lallier-blanc-de-blancs-nv-champagne": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.46 (6).jpeg"),
    lImg("WhatsApp Image 2026-12-06 at 17.00.31.jpeg"),
  ],
  "champagne-pommery-cuvee-louise-edition-parcelle-2005-champagne": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.45 (2).jpeg"),
  ],
  "champagne-siret-reserve-perpetuelle-extra-brut-2017-champagne": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.50 (4).jpeg"),
  ],
  "champagne-siret-blanc-de-noirs-extra-brut-2018-champagne": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.50 (2).jpeg"),
  ],
  "champagne-siret-rose-de-saignee-extra-brut-2018-champagne": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.51.jpeg"),
  ],

  // Bordeaux
  "chateau-gruaud-larose-2021-saint-julien": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.49 (3).jpeg"),
  ],
  "chateau-branaire-ducru-2020-saint-julien": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.48 (2).jpeg"),
  ],
  "chateau-la-tour-blanche-2020-sauternes": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.47 (1).jpeg"),
  ],
  "chateau-la-gaffeliere-2019-saint-emilion": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.46 (1).jpeg"),
  ],
  "chateau-trotte-vieille-2019-saint-emilion": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.46 (4).jpeg"),
  ],
  "chateau-la-lagune-2019-haut-medoc": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.50.jpeg"),
  ],
  "chateau-haut-bages-liberal-2019-pauillac": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.57 (2).jpeg"),
  ],
  "chateau-gruaud-larose-2018-saint-julien": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.48.jpeg"),
  ],
  "clos-badon-thunevin-2018-saint-emilion": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.54 (4).jpeg"),
  ],
  "chateau-latour-a-pomerol-2017-pomerol": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.49 (1).jpeg"),
  ],
  "domaine-allary-haut-brion-2010-pessac-leognan": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.56.jpeg"),
  ],
  "chateau-cos-d-estournel-2008-saint-estephe": [
    pImg("WhatsApp Image 2026-12-06 at 14.23.00.jpeg"),
  ],

  // Bourgogne
  "jean-collet-chablis-village-2025-chablis": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.45 (3).jpeg"),
  ],
  "domaine-pigneret-rully-1er-cru-la-chaume-2024-rully": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.46 (2).jpeg"),
  ],
  "remi-jobard-bourgogne-blanc-2023-bourgogne": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.52 (4).jpeg"),
  ],
  "remi-jobard-meursault-les-chevalieres-2023-meursault": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.52 (3).jpeg"),
  ],
  "remi-jobard-meursault-1er-cru-les-charmes-2023-meursault": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.53.jpeg"),
  ],
  "remi-jobard-meursault-1er-cru-le-poruzot-dessus-2023-meursault": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.52 (1).jpeg"),
  ],
  "remi-jobard-meursault-1er-cru-les-genevrieres-2023-meursault": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.52 (2).jpeg"),
  ],
  "francoise-et-denis-clair-saint-aubin-1er-cru-sur-le-sentier-du-clou-2024-saint-aubin": [
    pImg("clair-saint-aubin-sentier-du-clou-2024.jpeg"),
  ],
  "francoise-et-denis-clair-saint-aubin-1er-cru-sur-le-sentier-de-clou-2023-saint-aubin": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.47.jpeg"),
  ],
  "domaine-besson-les-grandes-vignes-givry-1er-cru-blanc-2023-givry": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.47 (3).jpeg"),
  ],
  "maison-regnard-bourgogne-chardonnay-2023-bourgogne": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.52.jpeg"),
  ],
  "maison-regnard-chablis-saint-pierre-2023-chablis": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.50 (3).jpeg"),
  ],
  "domaine-famille-paquet-les-99-coupees-2022-saint-veran": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.48 (1).jpeg"),
  ],
  "domaine-michelot-la-carriere-2022-vin-de-france-bourgogne": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.45 (5).jpeg"),
  ],
  "dureuil-janthial-rully-blanc-2022-rully": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.53 (5).jpeg"),
  ],
  "dureuil-janthial-rully-mazieres-blanc-2022-rully": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.53 (3).jpeg"),
  ],
  "dureuil-janthial-rully-meix-cadot-2022-rully": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.54.jpeg"),
  ],
  "domaine-regnard-maranges-1er-cru-les-clos-roussots-2022-maranges": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.53 (1).jpeg"),
  ],
  "dureuil-janthial-nuits-saint-georges-1er-cru-clos-des-argillieres-2022-nuits-saint-georges": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.53 (2).jpeg"),
  ],
  "dureuil-janthial-nuits-saint-georges-1er-cru-clos-des-argillieres-2021-nuits-saint-georges": [
    pImg("dureuil-janthial-nuits-saint-georges-argillieres-2021.jpeg"),
  ],
  "vincent-dauvissat-chablis-1er-cru-vaillons-2020-chablis": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.49.jpeg"),
  ],
  "goisot-saint-bris-corps-de-garde-2017-saint-bris": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.57 (8).jpeg"),
  ],
  "goisot-cotes-d-auxerre-corps-de-garde-2017-bourgogne-cotes-d-auxerre": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.57 (5).jpeg"),
  ],
  "goisot-cotes-d-auxerre-gondonne-2017-bourgogne-cotes-d-auxerre": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.57 (7).jpeg"),
  ],
  "rossignol-trapet-savigny-les-beaune-bas-liards-2014-savigny-les-beaune": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.59 (9).jpeg"),
  ],
  "domaine-anne-et-herve-sigaut-morey-saint-denis-1er-cru-les-millandes-2014-morey-saint-denis": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.59 (8).jpeg"),
  ],
  "domaine-mouton-givry-1er-cru-clos-jus-2013-givry": [
    pImg("WhatsApp Image 2026-12-06 at 14.23.00 (1).jpeg"),
  ],
  "domaine-mouton-givry-1er-cru-les-grands-pretans-2013-givry": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.59 (10).jpeg"),
  ],
  "henri-gouges-nuits-saint-georges-1er-cru-les-chaignots-2013-nuits-saint-georges": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.59 (6).jpeg"),
  ],

  // Loire
  "francois-cotat-sancerre-la-grande-cote-2023-sancerre": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.55 (1).jpeg"),
  ],
  "francois-cotat-sancerre-les-monts-damnes-2023-sancerre": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.54 (3).jpeg"),
  ],
  "francois-cotat-sancerre-les-caillottes-2023-sancerre": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.54 (2).jpeg"),
  ],
  "michel-girault-pouilly-fume-la-grappe-d-or-2023-pouilly-fume": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.54 (1).jpeg"),
  ],
  "florian-mollet-pouilly-fume-roc-de-l-abbaye-2023-pouilly-fume": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.53 (6).jpeg"),
  ],
  "domaine-de-coquin-menetou-salon-2023-menetou-salon": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.50 (1).jpeg"),
  ],
  "claude-riffault-sancerre-les-chasseignes-2021-sancerre": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.59.jpeg"),
  ],
  "francois-cotat-sancerre-la-grande-cote-2020-sancerre": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.57 (4).jpeg"),
  ],
  "francois-cotat-sancerre-les-caillottes-2020-sancerre": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.57 (3).jpeg"),
  ],
  "pascal-cotat-sancerre-la-grande-cote-magnum-1-5l-2016-sancerre": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.59 (3).jpeg"),
  ],
  "sylvain-dittiere-la-porte-saint-jean-2015-saumur-champigny": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.59 (7).jpeg"),
  ],
  "domaine-porte-saint-jean-saumur-rouge-les-cormiers-2015-saumur": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.59 (4).jpeg"),
  ],

  // Rhône
  "domaine-de-la-janasse-chateauneuf-du-pape-2022-chateauneuf-du-pape": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.53 (7).jpeg"),
  ],
  "roger-sabon-lirac-2020-lirac": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.57 (9).jpeg"),
  ],
  "chateau-pesquie-terrasses-2019-ventoux": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.45.jpeg"),
  ],
  "domaine-farge-saint-peray-grain-de-silex-2018-saint-peray": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.57.jpeg"),
  ],
  "domaine-farge-saint-joseph-terroir-de-granit-2018-saint-joseph": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.57 (1).jpeg"),
  ],
  "domaine-farge-cornas-reynard-2018-cornas": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.58.jpeg"),
  ],

  // Sud de la France
  "domaine-de-trevallon-rouge-2019-provence-alpilles": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.49 (2).jpeg"),
  ],
  "domaine-vaisse-galibaou-du-russe-2017-languedoc": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.59 (1).jpeg"),
  ],
  "domaine-d-aupilhac-les-cocalieres-2015-languedoc": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.59 (5).jpeg"),
  ],
  "cave-de-castelmaure-cuvee-n-3-magnum-1-5l-2012-corbieres": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.58 (2).jpeg"),
  ],

  // Italie
  "petrolo-boggina-bianco-2023-toscana": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.47 (2).jpeg"),
  ],
  "comm-g-b-burlotto-verduno-pelaverga-2020-verduno-pelaverga": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.58 (6).jpeg"),
  ],
  "principe-corsini-per-filo-sangiovese-2019-toscana": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.56 (5).jpeg"),
  ],
  "principe-corsini-fico-sangiovese-2019-toscana": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.56 (2).jpeg"),
  ],
  "nicolo-grippaldi-spinasanta-2019-sicilia": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.55 (2).jpeg"),
  ],
  "comm-g-b-burlotto-barbera-d-alba-aves-2019-barbera-d-alba": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.58 (7).jpeg"),
  ],
  "castello-banfi-brunello-di-montalcino-2018-brunello-di-montalcino": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.46 (7).jpeg"),
  ],
  "ruffino-chianti-classico-aziano-2018-chianti-classico": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.58 (1).jpeg"),
  ],
  "villa-le-corti-cortevecchia-chianti-classico-riserva-2018-chianti-classico": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.56 (6).jpeg"),
  ],
  "meroni-valpolicella-ripasso-carlo-meroni-2018-veneto": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.55 (6).jpeg"),
  ],
  "podere-del-visciolo-brunello-di-montalcino-2018-brunello-di-montalcino": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.55 (3).jpeg"),
  ],
  "villa-le-corti-don-tommaso-chianti-classico-gran-selezione-2016-chianti-classico": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.56 (7).jpeg"),
  ],
  "tenuta-marsiliana-costa-toscana-rosso-igt-organic-2016-costa-toscana": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.56 (3).jpeg"),
  ],
  "principe-corsini-zac-chianti-classico-gran-selezione-organic-2016-chianti-classico": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.56 (4).jpeg"),
  ],
  "comm-g-b-burlotto-barolo-monvigliero-2016-barolo": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.58 (3).jpeg"),
  ],
  "agricola-brandini-barolo-cerretta-2016-barolo": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.56 (1).jpeg"),
  ],
  "agricola-brandini-barolo-annunziata-2016-barolo": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.55 (7).jpeg"),
  ],
  "masseria-setteporte-etna-rosso-2016-etna-rosso": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.45 (1).jpeg"),
  ],
  "comm-g-b-burlotto-barolo-2015-barolo": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.58 (5).jpeg"),
  ],
  "meroni-amarone-della-valpolicella-il-velluto-2015-veneto": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.55 (5).jpeg"),
  ],
  "comm-g-b-burlotto-barolo-monvigliero-2014-barolo": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.58 (4).jpeg"),
  ],

  // Allemagne
  "weingut-neiss-spatburgunder-bockenheim-magnum-1-5l-2015-pfalz": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.58 (8).jpeg"),
  ],
  "weingut-neiss-glockenspiel-reserve-2015-pfalz": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.59 (2).jpeg"),
  ],

  // Espagne
  "laurel-de-clos-erasmus-2018-priorat": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.54 (5).jpeg"),
  ],
  "lopez-de-heredia-vina-tondonia-rioja-reserva-2011-rioja": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.55.jpeg"),
  ],

  // Vins du Monde & Prestige Spirits/Porto
  "aotearoa-sauvignon-blanc-2022-marlborough-new-zealand": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.52 (5).jpeg"),
  ],
  "vina-ventisquero-edwards-dona-bernarda-2017-colchagua-valley-chile": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.57 (6).jpeg"),
  ],
  "othello-by-christian-moueix-2018-napa-valley-usa": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.46.jpeg"),
  ],
  "othello-by-christian-moueix-2019-napa-valley-usa": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.46 (3).jpeg"),
  ],
  "burmester-vintage-porto-dop-1997-porto-vintage-douro": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.55 (4).jpeg"),
  ],
  "cognac-frapin-xo-tresor-du-chateau-fontpinot-15-years-nv-cognac-grande-champagne-1er-cru": [
    pImg("WhatsApp Image 2026-12-06 at 14.22.45 (6).jpeg"),
  ],
};

/**
 * Official EU Regulation (2021/2117) E-Label Nutrition, Ingredients, ABV and Technical Data
 * extracted directly from producer QR-code portals & back-label bottle photographs.
 */
export const WINE_ELABELS_BY_SLUG: Record<string, WineELabelData> = {
  "champagne-de-castellane-nv-champagne": {
    eLabelUrl:
      "https://elabel.scantrust.com/default/#/?uid=aeb5de25-2597-4f4e-93b8-2a7821d627ef&api_key=eyJjYW1wYWlnbl9pZCI6MzA4NTB9%3A1xaEWa%3A0GlZPu-rmqepdqvZydR3qpDKXqr3RykhsM5SbV7iiT4&qr=Dfb9ef2243ebd",
    abv: "12% vol",
    volumeMl: 750,
    energyKjPer100ml: 271,
    energyKcalPer100ml: 65,
    fatPer100ml: "0 g",
    saturatedFatPer100ml: "0 g",
    carbsPer100ml: "0.94 g",
    sugarsPer100ml: "0.94 g",
    proteinPer100ml: "0 g",
    saltPer100ml: "0 g",
    ingredients: {
      fr: "Raisins, saccharose, vin, liqueur d'expédition (saccharose, vin), liqueur de tirage, conservateurs (sulfites).",
      nl: "Druiven, sacharose, wijn, dosagelikeur (sacharose, wijn), liqueur de tirage, conserveermiddelen (sulfieten).",
      en: "Grapes, sucrose, wine, expedition liqueur (sucrose, wine), tirage liqueur, preservative (sulphites).",
      de: "Trauben, Saccharose, Wein, Versanddosage (Saccharose, Wein), Fülldosage, Konservierungsstoffe (Sulfite).",
    },
    allergens: {
      fr: "Contient des sulfites",
      nl: "Bevat sulfieten",
      en: "Contains sulphites",
      de: "Enthält Sulfite",
    },
    bottledBy: "Champagne de Castellane, 63 Avenue de Champagne, 51200 Épernay",
    ean: "3113870000029",
  },

  "champagne-lallier-reflexion-r020-nv-champagne": {
    eLabelUrl:
      "https://www.camparigroup.info/qrcode/d2170b5a-08e7-48d9-b556-6866a57cf65c/?lang=en",
    abv: "12.5% vol",
    volumeMl: 750,
    energyKjPer100ml: 314,
    energyKcalPer100ml: 75,
    fatPer100ml: "0 g",
    saturatedFatPer100ml: "0 g",
    carbsPer100ml: "0.8 g",
    sugarsPer100ml: "0.8 g",
    proteinPer100ml: "0.3 g",
    saltPer100ml: "0 g",
    ingredients: {
      fr: "Raisins, sucre, liqueur de tirage, liqueur d'expédition, conservateurs : sulfites (E220). (Pinot Noir 49%, Chardonnay 44%, Meunier 7% · Dosage 7 g/L)",
      nl: "Druiven, suiker, liqueur de tirage, dosagelikeur, conserveermiddelen: sulfieten (E220). (Pinot Noir 49%, Chardonnay 44%, Meunier 7% · Dosage 7 g/L)",
      en: "Grapes, sugar, tirage liqueur, expedition liqueur, preservatives: sulphites (E220). (Pinot Noir 49%, Chardonnay 44%, Meunier 7% · Dosage 7 g/L)",
      de: "Trauben, Zucker, Tiragelikör, Versanddosage, Konservierungsstoffe: Sulfite (E220). (Pinot Noir 49%, Chardonnay 44%, Meunier 7% · Dosage 7 g/L)",
    },
    allergens: {
      fr: "Contient des sulfites (E220)",
      nl: "Bevat sulfieten (E220)",
      en: "Contains sulphites (E220)",
      de: "Enthält Sulfite (E220)",
    },
    dosage: "7 g/L",
    bottledBy: "Champagne Lallier, 4 Place de la Libération, 51160 Aÿ, France",
    ean: "3554569240133",
  },

  "champagne-lallier-blanc-de-blancs-nv-champagne": {
    abv: "12.5% vol",
    volumeMl: 750,
    dosage: "8 g/L",
    disgorgement: "12-2023",
    productionNotes: {
      fr: "100% Chardonnay issu exclusivement des terroirs Grands Crus d'Aÿ et de la Côte des Blancs. Vieillissement minimum 3 ans sur lies. Dosage : 8 g/L.",
      nl: "100% Chardonnay afkomstig uit Grands Crus van Aÿ en de Côte des Blancs. Minimaal 3 jaar rijping op droesem. Dosage: 8 g/L.",
      en: "100% Chardonnay sourced exclusively from Grand Cru vineyards of Aÿ and Côte des Blancs. Aged minimum 3 years on lees. Dosage: 8 g/L.",
      de: "100% Chardonnay aus Grand-Cru-Lagen von Aÿ und der Côte des Blancs. Mindestens 3 Jahre Hefelager. Dosage: 8 g/L.",
    },
    allergens: {
      fr: "Contient des sulfites",
      nl: "Bevat sulfieten",
      en: "Contains sulphites",
      de: "Enthält Sulfite",
    },
    bottledBy: "Champagne Lallier, 4 Place de la Libération, 51160 Aÿ, France",
    ean: "3554560011305",
  },

  "domaine-pigneret-rully-1er-cru-la-chaume-2024-rully": {
    eLabelUrl: "https://app.qr-code-vin.com/label/369d945c-5164-4f73-8015-d51f0d7a7112",
    volumeMl: 750,
    energyKjPer100ml: 328,
    energyKcalPer100ml: 74,
    fatPer100ml: "0 g",
    saturatedFatPer100ml: "0 g",
    carbsPer100ml: "0 g",
    sugarsPer100ml: "0 g",
    proteinPer100ml: "0 g",
    saltPer100ml: "0 g",
    ingredients: {
      fr: "Raisins, sucre, conservateurs et antioxydants : bisulfite de potassium (E228 · sulfites), stabilisants : carboxyméthylcellulose (E466).",
      nl: "Druiven, suiker, conserveermiddelen en antioxidanten: kaliumbisulfiet (E228 · sulfieten), stabilisatoren: carboxymethylcellulose (E466).",
      en: "Grapes, sugar, preservatives and antioxidants: potassium bisulphite (E228 · sulphites), stabilisers: carboxymethylcellulose (E466).",
      de: "Trauben, Zucker, Konservierungsstoffe und Antioxidantien: Kaliumbisulfit (E228 · Sulfite), Stabilisatoren: Carboxymethylcellulose (E466).",
    },
    allergens: {
      fr: "Contient des sulfites (E228)",
      nl: "Bevat sulfieten (E228)",
      en: "Contains sulphites (E228)",
      de: "Enthält Sulfite (E228)",
    },
    bottledBy: "Domaine Pigneret Fils, Rully, Bourgogne, France",
  },

  "remi-jobard-bourgogne-blanc-2023-bourgogne": {
    eLabelUrl: "https://www.wid.fr/get/app?uid=E0020807DD5E7291",
    abv: "13% vol",
    volumeMl: 750,
    energyKjPer100ml: 328,
    energyKcalPer100ml: 78,
    fatPer100ml: "0 g",
    saturatedFatPer100ml: "0 g",
    carbsPer100ml: "0.15 g",
    sugarsPer100ml: "0.15 g",
    proteinPer100ml: "0 g",
    saltPer100ml: "0 g",
    ingredients: {
      fr: "Raisins, sucre (ou saccharose), conservateurs et antioxydants (sulfites), régulateurs d'acidité (acide tartrique - E334). Mis en bouteille sous atmosphère protectrice.",
      nl: "Druiven, suiker (of sacharose), conserveermiddelen en antioxidanten (sulfieten), zuurteregelaars (wijnsteenzuur - E334). Gebotteld onder beschermende atmosfeer.",
      en: "Grapes, sugar (or sucrose), preservatives and antioxidants (sulphites), acidity regulators (tartaric acid - E334). Bottled in a protective atmosphere.",
      de: "Trauben, Zucker (oder Saccharose), Konservierungsstoffe und Antioxidantien (Sulfite), Säureregulatoren (Weinsäure - E334). Unter Schutzatmosphäre abgefüllt.",
    },
    allergens: {
      fr: "Contient des sulfites et traces de lait",
      nl: "Bevat sulfieten en sporen van melk",
      en: "Contains sulphites and traces of milk",
      de: "Enthält Sulfite und Spuren von Milch",
    },
    bottledBy: "Domaine Rémi Jobard, Meursault, Côte-d'Or, France",
  },

  "remi-jobard-meursault-1er-cru-les-charmes-2023-meursault": {
    eLabelUrl: "https://www.wid.fr/get/app?uid=E0020807DD68EBC1",
    abv: "13.5% vol",
    volumeMl: 750,
    energyKjPer100ml: 328,
    energyKcalPer100ml: 78,
    fatPer100ml: "0 g",
    saturatedFatPer100ml: "0 g",
    carbsPer100ml: "0.15 g",
    sugarsPer100ml: "0.15 g",
    proteinPer100ml: "0 g",
    saltPer100ml: "0 g",
    ingredients: {
      fr: "Raisins*, sucre (ou saccharose)*, conservateurs et antioxydants (sulfites), régulateurs d'acidité (acide tartrique - E334). Mis en bouteille sous atmosphère protectrice (*issu de l'agriculture biologique).",
      nl: "Druiven*, suiker (of sacharose)*, conserveermiddelen en antioxidanten (sulfieten), zuurteregelaars (wijnsteenzuur - E334). Gebotteld onder beschermende atmosfeer (*afkomstig uit biologische landbouw).",
      en: "Grapes*, sugar (or sucrose)*, preservatives and antioxidants (sulphites), acidity regulators (tartaric acid - E334). Bottled in a protective atmosphere (*certified organic farming).",
      de: "Trauben*, Zucker (oder Saccharose)*, Konservierungsstoffe und Antioxidantien (Sulfite), Säureregulatoren (Weinsäure - E334). Unter Schutzatmosphäre abgefüllt (*aus biologischem Anbau).",
    },
    allergens: {
      fr: "Contient des sulfites et traces de lait",
      nl: "Bevat sulfieten en sporen van melk",
      en: "Contains sulphites and traces of milk",
      de: "Enthält Sulfite und Spuren von Milch",
    },
    bottledBy: "Domaine Rémi Jobard, Meursault, Côte-d'Or, France",
  },

  "remi-jobard-meursault-1er-cru-le-poruzot-dessus-2023-meursault": {
    eLabelUrl: "https://www.wid.fr/get/app?uid=E0020807DD6834A9",
    abv: "13.5% vol",
    volumeMl: 750,
    organic: true,
    energyKjPer100ml: 328,
    energyKcalPer100ml: 78,
    fatPer100ml: "0 g",
    saturatedFatPer100ml: "0 g",
    carbsPer100ml: "0.15 g",
    sugarsPer100ml: "0.15 g",
    proteinPer100ml: "0 g",
    saltPer100ml: "0 g",
    ingredients: {
      fr: "Raisins*, sucre (ou saccharose)*, conservateurs et antioxydants (sulfites), régulateurs d'acidité (acide tartrique - E334). (*Issu de l'agriculture biologique.) Mis en bouteille sous atmosphère protectrice.",
      nl: "Druiven*, suiker (of sacharose)*, conserveermiddelen en antioxidanten (sulfieten), zuurteregelaars (wijnsteenzuur - E334). (*Van biologische landbouw.) Gebotteld onder beschermende atmosfeer.",
      en: "Grapes*, sugar (or sucrose)*, preservatives and antioxidants (sulphites), acidity regulators (tartaric acid - E334). (*From organic farming.) Bottled in a protective atmosphere.",
      de: "Trauben*, Zucker (oder Saccharose)*, Konservierungsstoffe und Antioxidantien (Sulfite), Säureregulatoren (Weinsäure - E334). (*Aus ökologischem Landbau.) Unter Schutzatmosphäre abgefüllt.",
    },
    allergens: {
      fr: "Contient des sulfites et traces de lait",
      nl: "Bevat sulfieten en sporen van melk",
      en: "Contains sulphites and traces of milk",
      de: "Enthält Sulfite und Spuren von Milch",
    },
    bottledBy: "Domaine Rémi Jobard, Meursault, Côte-d'Or, France",
  },

  "remi-jobard-meursault-les-chevalieres-2023-meursault": {
    eLabelUrl: "https://www.wid.fr/get/app?uid=E0020807DD6A7C01",
    abv: "13.5% vol",
    volumeMl: 750,
    organic: true,
    energyKjPer100ml: 328,
    energyKcalPer100ml: 78,
    fatPer100ml: "0 g",
    saturatedFatPer100ml: "0 g",
    carbsPer100ml: "0.15 g",
    sugarsPer100ml: "0.15 g",
    proteinPer100ml: "0 g",
    saltPer100ml: "0 g",
    ingredients: {
      fr: "Raisins*, sucre (ou saccharose)*, conservateurs et antioxydants (sulfites), régulateurs d'acidité (acide tartrique - E334). (*Issu de l'agriculture biologique.) Peut être mis en bouteille sous atmosphère protectrice.",
      nl: "Druiven*, suiker (of sacharose)*, conserveermiddelen en antioxidanten (sulfieten), zuurteregelaars (wijnsteenzuur - E334). (*Van biologische landbouw.) Kan gebotteld zijn onder beschermende atmosfeer.",
      en: "Grapes*, sugar (or sucrose)*, preservatives and antioxidants (sulphites), acidity regulators (tartaric acid - E334). (*From organic farming.) May be bottled in a protective atmosphere.",
      de: "Trauben*, Zucker (oder Saccharose)*, Konservierungsstoffe und Antioxidantien (Sulfite), Säureregulatoren (Weinsäure - E334). (*Aus ökologischem Landbau.) Kann unter Schutzatmosphäre abgefüllt werden.",
    },
    allergens: {
      fr: "Contient des sulfites et traces de lait",
      nl: "Bevat sulfieten en sporen van melk",
      en: "Contains sulphites and traces of milk",
      de: "Enthält Sulfite und Spuren von Milch",
    },
    bottledBy: "Domaine Rémi Jobard, Meursault, Côte-d'Or, France",
  },

  "francoise-et-denis-clair-saint-aubin-1er-cru-sur-le-sentier-de-clou-2023-saint-aubin": {
    eLabelUrl: "https://b9.lu/n/shptJ",
    abv: "13.5% vol",
    volumeMl: 750,
    energyKjPer100ml: 328,
    energyKcalPer100ml: 79,
    fatPer100ml: "0 g",
    saturatedFatPer100ml: "0 g",
    carbsPer100ml: "0 g",
    sugarsPer100ml: "0 g",
    proteinPer100ml: "0 g",
    saltPer100ml: "0 g",
    ingredients: {
      fr: "Raisins, enrichissement / édulcoration (sucre), conservateurs et antioxydants (sulfites).",
      nl: "Druiven, verrijking / verzoeting (suiker), conserveermiddelen en antioxidanten (sulfieten).",
      en: "Grapes, enrichment / sweetening (sugar), preservatives and antioxidants (sulphites).",
      de: "Trauben, Anreicherung / Süßung (Zucker), Konservierungsstoffe und Antioxidantien (Sulfite).",
    },
    allergens: {
      fr: "Contient des sulfites",
      nl: "Bevat sulfieten",
      en: "Contains sulphites",
      de: "Enthält Sulfite",
    },
    bottledBy: "Françoise & Denis Clair, Santenay, Côte-d'Or, France",
  },

  "jean-collet-chablis-village-2025-chablis": {
    eLabelUrl: "https://b9.lu/n/5I075",
    volumeMl: 750,
    energyKjPer100ml: 293,
    energyKcalPer100ml: 75,
    fatPer100ml: "0 g",
    saturatedFatPer100ml: "0 g",
    carbsPer100ml: "1.9 g",
    sugarsPer100ml: "1.2 g",
    proteinPer100ml: "0 g",
    saltPer100ml: "0 g",
    ingredients: {
      fr: "Raisins, enrichissement / édulcoration (sucre), conservateurs et antioxydants (sulfites), stabilisant (carboxyméthylcellulose).",
      nl: "Druiven, verrijking / verzoeting (suiker), conserveermiddelen en antioxidanten (sulfieten), stabilisator (carboxymethylcellulose).",
      en: "Grapes, enrichment / sweetening (sugar), preservatives and antioxidants (sulphites), stabiliser (carboxymethylcellulose).",
      de: "Trauben, Anreicherung / Süßung (Zucker), Konservierungsstoffe und Antioxidantien (Sulfite), Stabilisator (Carboxymethylcellulose).",
    },
    allergens: {
      fr: "Contient des sulfites",
      nl: "Bevat sulfieten",
      en: "Contains sulphites",
      de: "Enthält Sulfite",
    },
    bottledBy: "Domaine Jean Collet & Fils, Chablis, France",
  },

  "florian-mollet-pouilly-fume-roc-de-l-abbaye-2023-pouilly-fume": {
    eLabelUrl:
      "https://elabel.scantrust.com/default/#/?uid=1045f9e8-4c9c-4bc0-b083-90371ca47972&api_key=eyJjYW1wYWlnbl9pZCI6NTU2MTV9%3A1xaESy%3ARI8f_yGrjy8oKjwVDNNPSgomxYY0f6kAi8fwAZBy60E&qr=AOPPFRDA",
    volumeMl: 750,
    energyKjPer100ml: 331,
    energyKcalPer100ml: 79,
    fatPer100ml: "0 g",
    saturatedFatPer100ml: "0 g",
    carbsPer100ml: "0.9 g",
    sugarsPer100ml: "0.2 g",
    proteinPer100ml: "0 g",
    saltPer100ml: "0 g",
    ingredients: {
      fr: "Raisins, conservateurs (sulfites), agents stabilisateurs (carboxyméthylcellulose, acide citrique), régulateurs d'acidité (acide tartrique (L(+)-)). Mis en bouteille sous atmosphère protectrice.",
      nl: "Druiven, conserveermiddelen (sulfieten), stabilisatoren (carboxymethylcellulose, citroenzuur), zuurteregelaars (wijnsteenzuur (L(+)-)). Gebotteld onder beschermende atmosfeer.",
      en: "Grapes, preservative (sulphites), stabilising agents (carboxymethylcellulose, citric acid), acidity regulators (tartaric acid (L(+)-)). Bottled in a protective atmosphere.",
      de: "Trauben, Konservierungsstoffe (Sulfite), Stabilisatoren (Carboxymethylcellulose, Citronensäure), Säureregulatoren (Weinsäure (L(+)-)). Unter Schutzatmosphäre abgefüllt.",
    },
    allergens: {
      fr: "Contient des sulfites",
      nl: "Bevat sulfieten",
      en: "Contains sulphites",
      de: "Enthält Sulfite",
    },
    bottledBy: "Roc de l'Abbaye (Florian Mollet), 18300 Verdigny, France",
  },

  "petrolo-boggina-bianco-2023-toscana": {
    eLabelUrl: "https://www.petrolo.it/en/wines/boggina-b/",
    techSheetUrl:
      "https://www.petrolo.it/wp-content/uploads/2026/02/schede-boggina-b-2023-15-eng.pdf",
    volumeMl: 750,
    organic: true,
    productionNotes: {
      fr: "100% Trebbiano Toscano (IGT Toscana). Récolte manuelle en cagettes, tri rigoureux, fermentation spontanée aux levures indigènes en tonneaux de chêne français. Élevage sur lies de plus de 15 mois avec bâtonnages dégressifs, sans soutirage jusqu'à la mise. Production ~14 000 bouteilles.",
      nl: "100% Trebbiano Toscano (IGT Toscana). Handmatige oogst in kistjes, selectietafel, natuurlijke fermentatie met wilde gisten in Franse eiken tonneaux. Meer dan 15 maanden rijping op fijne droesem (sur lies). Productie ~14.000 flessen.",
      en: "100% Tuscan Trebbiano (IGT Toscana). Hand harvested in crates with sorting table; natural fermentation with native yeasts in French oak tonneaux. Aged sur lies over 15 months with gradual bâtonnage, never racked until bottling. Approx. 14,000 bottles produced.",
      de: "100% toskanischer Trebbiano (IGT Toscana). Handlese in Kisten mit Sortiertisch, Spontangärung mit wilden Hefen in französischen Eichen-Tonneaux. Über 15 Monate Hefelager (sur lies), Produktion ca. 14.000 Flaschen.",
    },
    bottledBy: "Petrolo Società Agricola s.s., Loc. Petrolo 30, Mercatale Valdarno (AR), Italia",
  },

  "cognac-frapin-xo-tresor-du-chateau-fontpinot-15-years-nv-cognac-grande-champagne-1er-cru": {
    abv: "45.3% vol",
    volumeMl: 700,
    productionNotes: {
      fr: "1er Cru de Cognac — Grande Champagne. Récolté, distillé et vieilli 15 ans au Château Fontpinot en fûts de chêne du Limousin. Embouteillé en octobre 2025 brut de fût (45,3% vol.), non filtré à froid. Édition limitée à 3 000 flacons.",
      nl: "1er Cru de Cognac — Grande Champagne. Geoogst, gedistilleerd en 15 jaar gerijpt op Château Fontpinot in Frans Limousin-eiken. Ongefilterd gebotteld op vatsterkte (45,3% vol., okt. 2025). Gelimiteerd tot 3.000 flessen.",
      en: "1er Cru de Cognac — Grande Champagne. Harvested, distilled, and aged 15 years at Château Fontpinot in Limousin French oak. Unchill-filtered cask strength (45.3% vol.), bottled Oct. 2025. Limited edition of 3,000 bottles.",
      de: "1er Cru de Cognac — Grande Champagne. Geerntet, destilliert und 15 Jahre in Limousin-Eiche auf Château Fontpinot gereift. Nicht kältefiltriert in Fassstärke abgefüllt (45,3% vol., Okt. 2025). Limitiert auf 3.000 Flaschen.",
    },
    bottledBy: "Cognac Frapin — Château Fontpinot, Grande Champagne, France",
  },

  // Label-verified ABVs directly read from bottle photography
  "vincent-dauvissat-chablis-1er-cru-vaillons-2020-chablis": { abv: "13% vol", volumeMl: 750 },
  "othello-by-christian-moueix-2018-napa-valley-usa": { abv: "14.5% vol", volumeMl: 750 },
  "clos-badon-thunevin-2018-saint-emilion": { abv: "14.5% vol", volumeMl: 750 },
  "francois-cotat-sancerre-les-caillottes-2023-sancerre": { abv: "13% vol", volumeMl: 750 },
  "francois-cotat-sancerre-la-grande-cote-2023-sancerre": { abv: "13.5% vol", volumeMl: 750 },
  "francois-cotat-sancerre-la-grande-cote-2020-sancerre": { abv: "13.5% vol", volumeMl: 750 },
  "pascal-cotat-sancerre-la-grande-cote-magnum-1-5l-2016-sancerre": { abv: "13% vol", volumeMl: 1500 },
  "meroni-valpolicella-ripasso-carlo-meroni-2018-veneto": { abv: "15.5% vol", volumeMl: 750 },
  "sylvain-dittiere-la-porte-saint-jean-2015-saumur-champigny": { abv: "12.5% vol", volumeMl: 750 },
  "comm-g-b-burlotto-barolo-monvigliero-2016-barolo": { abv: "14.5% vol", volumeMl: 750 },
  "comm-g-b-burlotto-barolo-2015-barolo": { abv: "14.5% vol", volumeMl: 750 },
  "comm-g-b-burlotto-verduno-pelaverga-2020-verduno-pelaverga": { abv: "13.5% vol", volumeMl: 750 },
  "comm-g-b-burlotto-barbera-d-alba-aves-2019-barbera-d-alba": { abv: "14.5% vol", volumeMl: 750 },
};

export function getWineMediaBySlug(slug: string): {
  image: string;
  images: string[];
  hasRealPhoto: boolean;
  eLabel?: WineELabelData;
} {
  const photos = WINE_PHOTOS_BY_SLUG[slug];
  const hasRealPhoto = Boolean(photos && photos.length > 0);
  return {
    image: hasRealPhoto ? photos![0] : PLACEHOLDER_BOTTLE_IMAGE,
    images: hasRealPhoto ? photos! : [PLACEHOLDER_BOTTLE_IMAGE],
    hasRealPhoto,
    eLabel: WINE_ELABELS_BY_SLUG[slug],
  };
}
