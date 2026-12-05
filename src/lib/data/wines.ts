import type { Product } from "@/lib/api";

export type WineColor = "rouge" | "blanc" | "bulles" | "liquoreux";

export type WineRegion =
  | "Champagne"
  | "Bordeaux"
  | "Bourgogne"
  | "Loire"
  | "Rhône"
  | "Sud de la France"
  | "Italie"
  | "Espagne"
  | "Allemagne"
  | "Vins du Monde";

export interface WineEntry {
  id: string;
  slug: string;
  name: string;
  producer: string;
  vintage: number | "NV";
  region: WineRegion;
  appellation: string;
  country: string;
  color: WineColor;
  format: string;
  stock: number;
  priceExclVat: number;
  priceInclVat: number;
  grapes: string;
  drinkingWindow: string;
  servingTemp: string;
  isRare?: boolean;
  featured?: boolean;
  abv?: string;
  closure?: string;
  certification?: string;
  elevage?: string;
  decanting?: string;
  owcAvailable?: boolean;
  condition?: { level?: string; label?: string; capsule?: string };
  criticScores?: Array<{ source: string; score: string }>;
  tastingNotes: { fr: string; nl: string; en: string; de: string };
  pairings: { fr: string; nl: string; en: string; de: string };
  profile: { body: number; tannins: number; acidity: number; complexity: number };
}

function makeSlug(name: string, vintage: number | "NV", appellation: string): string {
  const base = `${name}-${vintage}-${appellation}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return base;
}

type RawWineTuple = [
  qty: number,
  name: string,
  vintage: number | "NV",
  region: WineRegion,
  appellation: string,
  priceExclVat: number,
  priceInclVat: number,
  color: WineColor,
  featured?: boolean
];

const RAW_WINES: RawWineTuple[] = [
  // Champagne
  [12, "Champagne De Castellane", "NV", "Champagne", "Champagne", 22.31, 27.0, "bulles", true],

  // Bordeaux
  [3, "Château Gruaud Larose", 2021, "Bordeaux", "Saint-Julien", 61.98, 75.0, "rouge"],
  [6, "Château Tour de Mons", 2020, "Bordeaux", "Margaux", 20.66, 25.0, "rouge"],
  [6, "Château Phélan Ségur", 2020, "Bordeaux", "Saint-Estèphe", 35.54, 43.0, "rouge"],
  [18, "Château Prieuré-Lichine", 2020, "Bordeaux", "Margaux", 34.71, 42.0, "rouge", true],
  [44, "Château Branaire-Ducru", 2020, "Bordeaux", "Saint-Julien", 45.45, 55.0, "rouge", true],
  [56, "Château Gruaud Larose", 2020, "Bordeaux", "Saint-Julien", 61.98, 75.0, "rouge", true],
  [5, "Château La Tour Blanche", 2020, "Bordeaux", "Sauternes", 31.4, 38.0, "liquoreux"],
  [15, "Château La Gaffelière", 2019, "Bordeaux", "Saint-Émilion", 57.85, 70.0, "rouge", true],
  [30, "Château Trotte Vieille", 2019, "Bordeaux", "Saint-Émilion", 61.98, 75.0, "rouge"],
  [24, "Château Gruaud Larose", 2019, "Bordeaux", "Saint-Julien", 61.98, 75.0, "rouge"],
  [30, "Château La Lagune", 2019, "Bordeaux", "Haut-Médoc", 31.4, 38.0, "rouge"],
  [9, "Château La Tour Carnet", 2019, "Bordeaux", "Haut-Médoc", 27.27, 33.0, "rouge"],
  [9, "Château Haut-Bages Libéral", 2019, "Bordeaux", "Pauillac", 37.19, 45.0, "rouge"],
  [6, "Château Gruaud Larose", 2018, "Bordeaux", "Saint-Julien", 61.98, 75.0, "rouge"],
  [4, "Clos Badon - Thunevin", 2018, "Bordeaux", "Saint-Émilion", 26.45, 32.0, "rouge"],
  [6, "Château Saint-Pierre", 2018, "Bordeaux", "Saint-Julien", 48.76, 59.0, "rouge"],
  [36, "Dame de Trotte Vieille", 2016, "Bordeaux", "Saint-Émilion", 28.93, 35.0, "rouge"],
  [5, "Château Latour à Pomerol", 2017, "Bordeaux", "Pomerol", 53.72, 65.0, "rouge", true],
  [1, "Domaine Allary - Haut-Brion", 2010, "Bordeaux", "Pessac-Léognan", 454.55, 550.0, "rouge", true],
  [1, "Château Cos d'Estournel", 2008, "Bordeaux", "Saint-Estèphe", 115.7, 140.0, "rouge", true],

  // Bourgogne
  [24, "Rémi Jobard, Bourgogne Blanc", 2023, "Bourgogne", "Bourgogne", 33.06, 40.0, "blanc"],
  [3, "Rémi Jobard, Meursault Les Chevalières", 2023, "Bourgogne", "Meursault", 86.78, 105.0, "blanc", true],
  [3, "Rémi Jobard, Meursault 1er Cru Les Charmes", 2023, "Bourgogne", "Meursault", 119.83, 145.0, "blanc", true],
  [3, "Rémi Jobard, Meursault 1er Cru Le Poruzot Dessus", 2023, "Bourgogne", "Meursault", 119.83, 145.0, "blanc", true],
  [6, "Rémi Jobard, Meursault 1er Cru Les Genevrières", 2023, "Bourgogne", "Meursault", 119.83, 145.0, "blanc", true],
  [6, "Françoise et Denis Clair, Saint-Aubin 1er Cru Sur le Sentier de Clou", 2023, "Bourgogne", "Saint-Aubin", 28.93, 35.0, "blanc"],
  [12, "Domaine Besson, Les Grandes Vignes, Givry 1er Cru Blanc", 2023, "Bourgogne", "Givry", 28.1, 34.0, "blanc"],
  [24, "Maison Régnard, Bourgogne Chardonnay", 2023, "Bourgogne", "Bourgogne", 15.29, 18.5, "blanc"],
  [24, "Maison Régnard, Chablis Saint-Pierre", 2023, "Bourgogne", "Chablis", 20.66, 25.0, "blanc"],
  [12, "Jean Collet, Chablis Village", 2023, "Bourgogne", "Chablis", 21.49, 26.0, "blanc"],
  [18, "Jean Collet, Chablis 1er Cru Montée de Tonnerre", 2023, "Bourgogne", "Chablis", 34.71, 42.0, "blanc", true],
  [6, "Domaine Famille Paquet, Les 99 Coupées", 2022, "Bourgogne", "Saint-Véran", 23.97, 29.0, "blanc"],
  [3, "Jean Collet, Chablis 1er Cru Vaillons", 2022, "Bourgogne", "Chablis", 34.71, 42.0, "blanc"],
  [10, "Dureuil-Janthial, Rully Blanc", 2022, "Bourgogne", "Rully", 34.71, 42.0, "blanc"],
  [9, "Dureuil-Janthial, Rully Mazières Blanc", 2022, "Bourgogne", "Rully", 40.5, 49.0, "blanc"],
  [2, "Dureuil-Janthial, Rully Meix Cadot", 2022, "Bourgogne", "Rully", 53.72, 65.0, "blanc"],
  [6, "Dureuil-Janthial, Bourgogne Rouge", 2022, "Bourgogne", "Bourgogne", 27.27, 33.0, "rouge"],
  [6, "Domaine Régnard, Maranges 1er Cru 'Les Clos Roussots'", 2022, "Bourgogne", "Maranges", 27.27, 33.0, "rouge"],
  [2, "Dureuil-Janthial, Nuits-Saint-Georges 1er Cru Clos des Argillières", 2021, "Bourgogne", "Nuits-Saint-Georges", 90.91, 110.0, "rouge", true],
  [3, "Dureuil-Janthial, Nuits-Saint-Georges 1er Cru Clos des Argillières", 2022, "Bourgogne", "Nuits-Saint-Georges", 90.91, 110.0, "rouge"],
  [4, "Vincent Dauvissat, Chablis 1er Cru Vaillons", 2020, "Bourgogne", "Chablis", 119.83, 145.0, "blanc", true],
  [2, "Jean-Paul & Benoît Droin, Chablis 1er Cru Montmains", 2018, "Bourgogne", "Chablis", 35.54, 43.0, "blanc"],
  [1, "Rossignol-Trapet, Savigny-lès-Beaune Bas Liards", 2014, "Bourgogne", "Savigny-lès-Beaune", 26.45, 32.0, "rouge"],
  [2, "Domaine Anne et Hervé Sigaut, Morey-Saint-Denis 1er Cru Les Millandes", 2014, "Bourgogne", "Morey-Saint-Denis", 53.72, 65.0, "rouge"],
  [1, "Domaine Mouton, Givry 1er Cru Clos Jus", 2013, "Bourgogne", "Givry", 24.79, 30.0, "rouge"],
  [2, "Domaine Mouton, Givry 1er Cru Les Grands Prétans", 2013, "Bourgogne", "Givry", 24.79, 30.0, "rouge"],
  [1, "Henri Gouges, Nuits-Saint-Georges 1er Cru Les Chaignots", 2013, "Bourgogne", "Nuits-Saint-Georges", 61.98, 75.0, "rouge"],

  // Loire
  [9, "François Cotat, Sancerre La Grande Côte", 2023, "Loire", "Sancerre", 47.93, 58.0, "blanc", true],
  [9, "François Cotat, Sancerre Les Monts Damnés", 2023, "Loire", "Sancerre", 47.93, 58.0, "blanc", true],
  [11, "François Cotat, Sancerre Les Caillottes", 2023, "Loire", "Sancerre", 37.19, 45.0, "blanc"],
  [5, "Michel Girault, Pouilly-Fumé La Grappe d'Or", 2023, "Loire", "Pouilly-Fumé", 15.7, 19.0, "blanc"],
  [6, "Florian Mollet, Pouilly-Fumé Roc de l'Abbaye", 2023, "Loire", "Pouilly-Fumé", 17.36, 21.0, "blanc"],
  [8, "Claude Riffault, Sancerre Les Chasseignes", 2021, "Loire", "Sancerre", 31.4, 38.0, "blanc"],
  [2, "Sylvain Dittière, La Porte Saint-Jean", 2015, "Loire", "Saumur-Champigny", 20.66, 25.0, "rouge"],
  [1, "Domaine Porte Saint-Jean, Saumur Rouge Les Cormiers", 2015, "Loire", "Saumur", 30.58, 37.0, "rouge"],
  [2, "Pascal Cotat, Sancerre Les Monts Damnés", 2014, "Loire", "Sancerre", 86.78, 105.0, "blanc"],

  // Rhône
  [12, "Domaine de la Janasse, Châteauneuf-du-Pape", 2022, "Rhône", "Châteauneuf-du-Pape", 34.71, 42.0, "rouge", true],
  [6, "Domaine de la Janasse, Côtes du Rhône", 2022, "Rhône", "Côtes du Rhône", 10.74, 13.0, "rouge"],
  [21, "Domaine Bott, First Flight Viognier", 2022, "Rhône", "Rhône", 18.18, 22.0, "blanc"],
  [2, "Domaine Farge, Saint-Péray Grain de Silex", 2018, "Rhône", "Saint-Péray", 20.66, 25.0, "blanc"],
  [6, "Domaine Farge, Saint-Joseph Terroir de Granit", 2018, "Rhône", "Saint-Joseph", 20.66, 25.0, "rouge"],

  // Southern France
  [3, "Domaine de Trévallon Rouge", 2019, "Sud de la France", "Provence / Alpilles", 90.91, 110.0, "rouge", true],
  [8, "Domaine Vaïsse, Galibaou du Russe", 2017, "Sud de la France", "Languedoc", 26.45, 32.0, "rouge"],
  [2, "Domaine d'Aupilhac, Les Cocalières", 2015, "Sud de la France", "Languedoc", 18.18, 22.0, "rouge"],
  [1, "Cave de Castelmaure, Cuvée N°3 (Magnum 1.5L)", 2012, "Sud de la France", "Corbières", 33.06, 40.0, "rouge"],

  // Italy
  [20, "Petrolo, Boggina Bianco", 2023, "Italie", "Toscana", 53.72, 65.0, "blanc", true],
  [3, "Principe Corsini, Per Filo Sangiovese", 2019, "Italie", "Toscana", 61.98, 75.0, "rouge"],
  [2, "Principe Corsini, Fico Sangiovese", 2019, "Italie", "Toscana", 111.57, 135.0, "rouge"],
  [5, "Nicolo Grippaldi, Spinasanta", 2019, "Italie", "Sicilia", 42.98, 52.0, "rouge"],
  [9, "Castello Banfi, Brunello di Montalcino", 2018, "Italie", "Brunello di Montalcino", 37.19, 45.0, "rouge", true],
  [22, "Ruffino, Chianti Classico Aziano", 2018, "Italie", "Chianti Classico", 6.61, 8.0, "rouge"],
  [1, "Villa Le Corti, Cortevecchia Chianti Classico Riserva", 2018, "Italie", "Chianti Classico", 18.18, 22.0, "rouge"],
  [6, "Meroni, Valpolicella Ripasso 'Carlo Meroni'", 2018, "Italie", "Veneto", 24.79, 30.0, "rouge"],
  [6, "Podere del Visciolo, Brunello di Montalcino", 2018, "Italie", "Brunello di Montalcino", 33.06, 40.0, "rouge"],
  [6, "Castello di Perno, Barolo", 2016, "Italie", "Barolo", 28.1, 34.0, "rouge", true],
  [3, "Villa Le Corti, Don Tommaso Chianti Classico Gran Selezione", 2016, "Italie", "Chianti Classico", 28.1, 34.0, "rouge"],
  [5, "Tenuta Marsiliana, Costa Toscana Rosso IGT Organic", 2016, "Italie", "Costa Toscana", 27.27, 33.0, "rouge"],
  [3, "Principe Corsini, Zac Chianti Classico Gran Selezione Organic", 2016, "Italie", "Chianti Classico", 47.93, 58.0, "rouge"],
  [1, "Meroni, Amarone della Valpolicella 'Il Velluto'", 2015, "Italie", "Veneto", 57.85, 70.0, "rouge"],
  [4, "Cupio Pinino, Brunello di Montalcino", 2013, "Italie", "Brunello di Montalcino", 24.79, 30.0, "rouge"],

  // Germany
  [2, "Weingut Neiss, Spätburgunder Bockenheim (Magnum 1.5L)", 2015, "Allemagne", "Pfalz", 28.93, 35.0, "rouge"],
  [3, "Weingut Neiss, Glockenspiel Réserve", 2015, "Allemagne", "Pfalz", 41.32, 50.0, "rouge"],

  // Spain
  [24, "Laurel de Clos Erasmus", 2018, "Espagne", "Priorat", 37.19, 45.0, "rouge", true],
  [6, "Bernard Magrez, Paciencia", 2015, "Espagne", "Toro", 12.4, 15.0, "rouge"],
  [3, "López de Heredia, Viña Tondonia Rioja Reserva", 2011, "Espagne", "Rioja", 34.71, 42.0, "rouge", true],

  // World Wines
  [12, "Aotearoa Sauvignon Blanc", 2022, "Vins du Monde", "Marlborough · New Zealand", 11.57, 14.0, "blanc"],
  [10, "Cloudy Bay, Sauvignon Blanc", 2023, "Vins du Monde", "Marlborough · New Zealand", 20.66, 25.0, "blanc", true],
  [10, "Cloudy Bay, Chardonnay", 2022, "Vins du Monde", "Marlborough · New Zealand", 24.79, 30.0, "blanc"],
  [3, "Mitolo, Angela Shiraz", 2017, "Vins du Monde", "McLaren Vale · Australia", 15.7, 19.0, "rouge"],
  [6, "Viña Ventisquero / Edwards, Doña Bernarda", 2017, "Vins du Monde", "Colchagua Valley · Chile", 20.66, 25.0, "rouge"],
  [3, "Mitolo, 7th Son Grenache Shiraz", 2016, "Vins du Monde", "McLaren Vale · Australia", 15.7, 19.0, "rouge"],
  [4, "Othello by Christian Moueix", 2018, "Vins du Monde", "Napa Valley · USA", 28.93, 35.0, "rouge"],
  [6, "Othello by Christian Moueix", 2019, "Vins du Monde", "Napa Valley · USA", 28.93, 35.0, "rouge"],
];

function getCountry(region: WineRegion, appellation: string): string {
  if (["Champagne", "Bordeaux", "Bourgogne", "Loire", "Rhône", "Sud de la France"].includes(region)) {
    return "France";
  }
  if (region === "Italie") return "Italie";
  if (region === "Espagne") return "Espagne";
  if (region === "Allemagne") return "Allemagne";
  if (appellation.includes("New Zealand")) return "Nouvelle-Zélande";
  if (appellation.includes("Australia")) return "Australie";
  if (appellation.includes("Chile")) return "Chili";
  if (appellation.includes("USA")) return "États-Unis";
  return "Monde";
}

function getGrapes(region: WineRegion, appellation: string, color: WineColor, name: string): string {
  const lower = name.toLowerCase();
  if (color === "bulles") return "Chardonnay, Pinot Noir, Pinot Meunier";
  if (color === "liquoreux") return "Sémillon, Sauvignon Blanc, Muscadelle";
  if (region === "Bordeaux") {
    if (appellation.includes("Pomerol") || appellation.includes("Saint-Émilion")) return "Merlot, Cabernet Franc";
    return "Cabernet Sauvignon, Merlot, Petit Verdot";
  }
  if (region === "Bourgogne") return color === "blanc" ? "100% Chardonnay" : "100% Pinot Noir";
  if (region === "Loire") return color === "blanc" ? "100% Sauvignon Blanc" : "100% Cabernet Franc";
  if (region === "Rhône") {
    if (lower.includes("viognier")) return "100% Viognier";
    if (color === "blanc") return "Marsanne, Roussanne";
    if (appellation.includes("Saint-Joseph")) return "100% Syrah";
    return "Grenache, Syrah, Mourvèdre";
  }
  if (region === "Sud de la France") {
    if (appellation.includes("Alpilles")) return "Syrah, Cabernet Sauvignon";
    return "Syrah, Grenache, Carignan";
  }
  if (region === "Italie") {
    if (lower.includes("barolo")) return "100% Nebbiolo";
    if (lower.includes("brunello") || lower.includes("chianti") || lower.includes("sangiovese")) return "100% Sangiovese";
    if (lower.includes("amarone") || lower.includes("valpolicella")) return "Corvina, Rondinella, Molinara";
    if (appellation.includes("Sicilia")) return "Nero d'Avola";
    if (color === "blanc") return "100% Trebbiano Toscano";
    return "Sangiovese, Cabernet Sauvignon";
  }
  if (region === "Allemagne") return "100% Spätburgunder (Pinot Noir)";
  if (region === "Espagne") {
    if (appellation === "Priorat") return "Garnacha, Syrah, Cabernet Sauvignon";
    if (appellation === "Toro") return "100% Tinta de Toro";
    return "Tempranillo, Garnacha, Graciano";
  }
  if (lower.includes("sauvignon")) return "100% Sauvignon Blanc";
  if (lower.includes("chardonnay")) return "100% Chardonnay";
  if (lower.includes("shiraz")) return "Shiraz, Grenache";
  return "Cabernet Sauvignon, Merlot, Cabernet Franc";
}

function buildSensory(region: WineRegion, color: WineColor, price: number, vintage: number | "NV", appellation: string, name: string) {
  const isMagnum = name.toLowerCase().includes("magnum");
  const isAged = typeof vintage === "number" && vintage <= 2016;
  const isGrandCru = price >= 60;

  if (color === "bulles") {
    return {
      drinkingWindow: "2025 – 2029",
      servingTemp: "8 – 10 °C",
      profile: { body: 2, tannins: 1, acidity: 4, complexity: 4 },
      tastingNotes: {
        fr: "Bulle fine et persistante, brioche toastée, pomme verte croquante et minéralité crayeuse.",
        nl: "Fijne pareling, geroosterde brioche, knapperige groene appel en krijtachtige mineraliteit.",
        en: "Fine persistent mousse, toasted brioche, crisp green apple and chalky Champagne minerality.",
        de: "Feine, anhaltende Perlage, geröstete Brioche, knackiger grüner Apfel und kreidige Champagne-Mineralität.",
      },
      pairings: {
        fr: "Apéritif d'honneur, huîtres, saint-jacques poêlées ou comté affiné.",
        nl: "Feestelijk aperitief, oesters, gebakken coquilles of gerijpte Comté.",
        en: "Celebratory aperitif, oysters, pan-seared scallops or aged Comté.",
        de: "Festlicher Aperitif, Austern, gebratene Jakobsmuscheln oder gereifter Comté.",
      },
    };
  }

  if (color === "liquoreux") {
    return {
      drinkingWindow: "2026 – 2042",
      servingTemp: "10 – 12 °C",
      profile: { body: 4, tannins: 1, acidity: 4, complexity: 5 },
      tastingNotes: {
        fr: "1er Grand Cru Classé de Sauternes : abricot confit, miel d'acacia, safran et fraîcheur citronnée remarquable.",
        nl: "1er Grand Cru Classé uit Sauternes: gekonfijte abrikoos, acaciahoning, saffraan en verfijnde frisheid.",
        en: "1er Grand Cru Classé Sauternes: candied apricot, acacia honey, saffron and vibrant citrus lift.",
        de: "1er Grand Cru Classé aus Sauternes: kandierte Aprikose, Akazienhonig, Safran und bemerkenswerte Zitrusfrische.",
      },
      pairings: {
        fr: "Foie gras mi-cuit, fromages bleus (Roquefort), tarte tatin ou volaille rôtie.",
        nl: "Foie gras, blauwaderkaas (Roquefort), tarte tatin of geroosterde gevogelte.",
        en: "Foie gras, Roquefort blue cheese, tarte tatin or roasted spiced poultry.",
        de: "Foie gras, Blauschimmelkäse (Roquefort), Tarte Tatin oder zart gewürztes Geflügel.",
      },
    };
  }

  if (color === "blanc") {
    const isRich = region === "Bourgogne" || appellation.includes("Toscana") || name.toLowerCase().includes("chardonnay");
    return {
      drinkingWindow: isGrandCru ? "2025 – 2035" : "2025 – 2030",
      servingTemp: isRich ? "11 – 13 °C" : "9 – 11 °C",
      profile: {
        body: isRich ? 4 : 3,
        tannins: 1,
        acidity: 4,
        complexity: isGrandCru ? 5 : 4,
      },
      tastingNotes: isRich
        ? {
            fr: "Texture ample et ciselée, noisette grillée, poire mûre, beurre frais et grande tension calcaire en finale.",
            nl: "Rijke en strakke structuur, geroosterde hazelnoot, rijpe peer, subtiel eiken en minerale afdronk.",
            en: "Chiseled yet generous texture, toasted hazelnut, white orchard fruit and tense limestone finish.",
            de: "Dichte, präzise Textur, geröstete Haselnuss, reife Birne, zarte Butter und spannungsvolle Kalkmineralik im Finale.",
          }
        : {
            fr: "Bouquet vibrant d'agrumes, pierre à fusil, fleur blanche et salinité saline typique du terroir.",
            nl: "Levendig bouquet van citrus, vuursteen, witte bloesem en verfrissende zilte mineraliteit.",
            en: "Vibrant citrus zest, wet flint, white blossom and crisp, mouth-watering salinity.",
            de: "Lebendiges Bouquet von Zitrusfrüchten, Feuerstein, weißen Blüten und terroirgeprägter Salzmineralität.",
          },
      pairings: {
        fr: "Turbot au beurre blanc, homard grillé, ceviche de bar ou chèvre cendré.",
        nl: "Tarbot in beurre blanc, gegrilde kreeft, zeebaars ceviche of gerijpte geitenkaas.",
        en: "Roasted turbot, grilled lobster, sea bass ceviche or aged Loire goat cheese.",
        de: "Steinbutt in Beurre blanc, gegrillter Hummer, Wolfsbarsch-Ceviche oder gereifter Ziegenkäse.",
      },
    };
  }

  const endYear = isAged ? 2032 : isGrandCru ? 2040 : 2033;
  return {
    drinkingWindow: `${typeof vintage === "number" ? Math.max(2025, vintage + 4) : 2025} – ${endYear}`,
    servingTemp: isMagnum ? "16 – 17 °C (Carafer 1h)" : "16 – 18 °C",
    profile: {
      body: region === "Bourgogne" || region === "Allemagne" ? 3 : 5,
      tannins: region === "Bourgogne" || region === "Allemagne" ? 3 : 4,
      acidity: region === "Italie" || region === "Bourgogne" ? 4 : 3,
      complexity: isGrandCru || isAged ? 5 : 4,
    },
    tastingNotes: isAged
      ? {
          fr: `Millésime évolué (${vintage}) à pleine expression tertiaire : cassis confit, cèdre, truffe noire, cuir fin et tanins de velours.`,
          nl: `Gerijpt topjaar (${vintage}) op dronk: zwarte bessen, cederhout, truffel, fijn leder en zijdezachte tannines.`,
          en: `Mature vintage (${vintage}) in prime drinking window: cassis, cedarwood, black truffle, tobacco leaf and velvety tannins.`,
          de: `Gereifter Jahrgang (${vintage}) im idealen Trinkfenster: eingelegte Cassis, Zedernholz, schwarzer Trüffel, feines Leder und samtige Tannine.`,
        }
      : {
          fr: `Cuvée de ${appellation} alliant fruit noir intense, épices nobles, élevage en fût de chêne maîtrisé et finale longue.`,
          nl: `Karaktervolle ${appellation} met diep donker fruit, fijne kruiden, subtiele houtlagering en lange afdronk.`,
          en: `Expressive ${appellation} offering concentrated dark berry fruit, noble spices, integrated French oak and lingering finish.`,
          de: `Ausdrucksstarker ${appellation} mit konzentrierter dunkler Frucht, edlen Gewürzen, feinem Barrique-Ausbau und langem Nachhall.`,
        },
    pairings: {
      fr: "Entrecôte maturée, carré d'agneau aux herbes, gibier à plumes ou vieux gouda / parmesan.",
      nl: "Gerijpte entrecôte, lamskroon met kruiden, wildgerechten of oude kazen.",
      en: "Dry-aged ribeye, herb-crusted rack of lamb, game dishes or aged hard cheeses.",
      de: "Gereiftes Entrecôte, Lammkarree mit Kräutern, Federwild oder gereifter Hartkäse.",
    },
  };
}

export const WEVINO_WINES: WineEntry[] = RAW_WINES.map(
  ([stock, name, vintage, region, appellation, priceExclVat, priceInclVat, color, featured]) => {
    const slug = makeSlug(name, vintage, appellation);
    const producer = name.split(",")[0].split(" - ")[0].trim();
    const format = name.toLowerCase().includes("magnum") ? "Magnum 1.5 L" : "75 cl";
    const sensory = buildSensory(region, color, priceInclVat, vintage, appellation, name);
    return {
      id: `wine-${slug}`,
      slug,
      name,
      producer,
      vintage,
      region,
      appellation,
      country: getCountry(region, appellation),
      color,
      format,
      stock,
      priceExclVat,
      priceInclVat,
      grapes: getGrapes(region, appellation, color, name),
      drinkingWindow: sensory.drinkingWindow,
      servingTemp: sensory.servingTemp,
      isRare: stock <= 3 || priceInclVat >= 100,
      featured: Boolean(featured),
      tastingNotes: sensory.tastingNotes,
      pairings: sensory.pairings,
      profile: sensory.profile,
    };
  }
);

export const WINE_REGIONS: WineRegion[] = [
  "Bordeaux",
  "Bourgogne",
  "Loire",
  "Rhône",
  "Champagne",
  "Sud de la France",
  "Italie",
  "Espagne",
  "Allemagne",
  "Vins du Monde",
];

export function wineToProduct(w: WineEntry): Product {
  const vintageLabel = w.vintage === "NV" ? "NV" : String(w.vintage);
  const isGrandCru =
    /grand\s*cru/i.test(w.name) || /grand\s*cru/i.test(w.appellation);
  return {
    id: w.id,
    slug: w.slug,
    name: {
      fr: `${w.name} ${vintageLabel}`,
      nl: `${w.name} ${vintageLabel}`,
      en: `${w.name} ${vintageLabel}`,
      de: `${w.name} ${vintageLabel}`,
      ro: `${w.name} ${vintageLabel}`,
    },
    price: { EUR: w.priceInclVat, RON: w.priceInclVat },
    description: {
      fr: w.tastingNotes.fr,
      nl: w.tastingNotes.nl,
      en: w.tastingNotes.en,
      de: w.tastingNotes.de,
      ro: w.tastingNotes.fr,
    },
    image: "/images/wine/red-wine-cutout.png",
    images: ["/images/wine/red-wine-cutout.png"],
    badge: w.isRare
      ? isGrandCru
        ? "GRAND CRU · RARE"
        : "CUVÉE RARE"
      : w.region.toUpperCase(),
    stock_quantity: w.stock,
    weight: w.format.includes("Magnum") ? 2.6 : 1.35,
    length_mm: 90,
    width_mm: 90,
    height_mm: 320,
    is_active: true,
    brand: w.producer,
    category: w.region,
    advantages: {
      fr: [`Cépages: ${w.grapes}`, `Dégustation: ${w.tastingNotes.fr}`],
      nl: [`Druiven: ${w.grapes}`, `Proefnotitie: ${w.tastingNotes.nl}`],
      en: [`Varietals: ${w.grapes}`, `Tasting: ${w.tastingNotes.en}`],
      de: [`Rebsorten: ${w.grapes}`, `Verkostung: ${w.tastingNotes.de}`],
      ro: [`Cépages: ${w.grapes}`, `Dégustation: ${w.tastingNotes.fr}`],
    },
    usage_signs: {
      fr: [`Accords mets & vins: ${w.pairings.fr}`, `Température de service: ${w.servingTemp}`],
      nl: [`Gastronomie: ${w.pairings.nl}`, `Serveertemperatuur: ${w.servingTemp}`],
      en: [`Food pairings: ${w.pairings.en}`, `Serving temp: ${w.servingTemp}`],
      de: [`Speiseempfehlung: ${w.pairings.de}`, `Serviertemperatur: ${w.servingTemp}`],
      ro: [`Accords mets & vins: ${w.pairings.fr}`, `Température de service: ${w.servingTemp}`],
    },
    metadata: {
      producer: w.producer,
      vintage: w.vintage,
      region: w.region,
      appellation: w.appellation,
      country: w.country,
      color: w.color,
      format: w.format,
      price_excl_vat: w.priceExclVat,
      price_incl_vat: w.priceInclVat,
      grapes: w.grapes,
      drinking_window: w.drinkingWindow,
      serving_temp: w.servingTemp,
      is_rare: w.isRare,
      featured: w.featured,
      profile: w.profile,
      tasting_notes: w.tastingNotes,
      pairings: w.pairings,
      ...(w.abv !== undefined ? { abv: w.abv } : {}),
      ...(w.closure !== undefined ? { closure: w.closure } : {}),
      ...(w.certification !== undefined ? { certification: w.certification } : {}),
      ...(w.elevage !== undefined ? { elevage: w.elevage } : {}),
      ...(w.decanting !== undefined ? { decanting: w.decanting } : {}),
      ...(w.owcAvailable !== undefined ? { owc_available: w.owcAvailable } : {}),
      ...(w.condition !== undefined ? { condition: w.condition } : {}),
      ...(w.criticScores !== undefined ? { critic_scores: w.criticScores } : {}),
    },
  };
}

export const WEVINO_PRODUCTS: Product[] = WEVINO_WINES.map(wineToProduct);

export function getWineBySlug(slug: string): WineEntry | undefined {
  return WEVINO_WINES.find((w) => w.slug === slug);
}

export function getSiblingVintages(slug: string): WineEntry[] {
  const current = getWineBySlug(slug);
  if (!current) return [];
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const key = `${normalize(current.name)}-${normalize(current.appellation)}`;
  return WEVINO_WINES.filter(
    (w) => `${normalize(w.name)}-${normalize(w.appellation)}` === key
  ).sort((a, b) => {
    const va = a.vintage === "NV" ? 0 : a.vintage;
    const vb = b.vintage === "NV" ? 0 : b.vintage;
    return vb - va;
  });
}
