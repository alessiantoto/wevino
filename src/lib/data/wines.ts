import type { Product } from "@/lib/api";
import {
  getWineMediaBySlug,
  PLACEHOLDER_BOTTLE_IMAGE,
  type WineELabelData,
} from "./wine-media";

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
  image?: string;
  images?: string[];
  eLabel?: WineELabelData;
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

function exclVat(inclVat: number): number {
  return Number((inclVat / 1.21).toFixed(2));
}

type RawWineTuple = [
  qty: number,
  name: string,
  vintage: number | "NV",
  region: WineRegion,
  appellation: string,
  priceInclVat: number,
  color: WineColor,
  featured?: boolean
];

/**
 * Authoritative 102-SKU cellar inventory aligned with liste des vins (1).xlsx (prices TVAC EUR).
 */
const RAW_WINES: RawWineTuple[] = [
  // Champagne (7)
  [12, "Champagne De Castellane", "NV", "Champagne", "Champagne", 25.0, "bulles", true],
  [3, "Champagne Lallier, Réflexion R020", "NV", "Champagne", "Champagne", 40.0, "bulles", true],
  [5, "Champagne Lallier, Blanc de Blancs", "NV", "Champagne", "Champagne", 55.0, "bulles", true],
  [1, "Champagne Pommery, Cuvée Louise Édition Parcelle", 2005, "Champagne", "Champagne", 180.0, "bulles", true],
  [2, "Champagne Siret, Réserve Perpétuelle Extra Brut", 2017, "Champagne", "Champagne", 75.0, "bulles"],
  [1, "Champagne Siret, Blanc de Noirs Extra Brut", 2018, "Champagne", "Champagne", 125.0, "bulles"],
  [1, "Champagne Siret, Rosé de Saignée Extra Brut", 2018, "Champagne", "Champagne", 95.0, "bulles"],

  // Bordeaux (12)
  [4, "Château Gruaud Larose", 2021, "Bordeaux", "Saint-Julien", 65.0, "rouge"],
  [37, "Château Branaire-Ducru", 2020, "Bordeaux", "Saint-Julien", 48.0, "rouge", true],
  [5, "Château La Tour Blanche", 2020, "Bordeaux", "Sauternes", 35.0, "liquoreux"],
  [3, "Château La Gaffelière", 2019, "Bordeaux", "Saint-Émilion", 65.0, "rouge", true],
  [4, "Château Trotte Vieille", 2019, "Bordeaux", "Saint-Émilion", 70.0, "rouge"],
  [24, "Château La Lagune", 2019, "Bordeaux", "Haut-Médoc", 38.0, "rouge"],
  [9, "Château Haut-Bages Libéral", 2019, "Bordeaux", "Pauillac", 42.0, "rouge"],
  [4, "Château Gruaud Larose", 2018, "Bordeaux", "Saint-Julien", 65.0, "rouge"],
  [4, "Clos Badon - Thunevin", 2018, "Bordeaux", "Saint-Émilion", 30.0, "rouge"],
  [5, "Château Latour à Pomerol", 2017, "Bordeaux", "Pomerol", 65.0, "rouge", true],
  [1, "Domaine Allary - Haut-Brion", 2010, "Bordeaux", "Pessac-Léognan", 495.0, "rouge", true],
  [1, "Château Cos d'Estournel", 2008, "Bordeaux", "Saint-Estèphe", 140.0, "rouge", true],

  // Bourgogne (28)
  [24, "Jean Collet, Chablis Village", 2025, "Bourgogne", "Chablis", 26.0, "blanc"],
  [2, "Armand Rousseau, Gevrey-Chambertin", 2024, "Bourgogne", "Gevrey-Chambertin", 350.0, "rouge", true],
  [11, "Domaine Pigneret, Rully 1er Cru La Chaume", 2024, "Bourgogne", "Rully", 25.0, "blanc"],
  [18, "Françoise et Denis Clair, Saint-Aubin 1er Cru Sur le Sentier du Clou", 2024, "Bourgogne", "Saint-Aubin", 45.0, "blanc", true],
  [25, "Rémi Jobard, Bourgogne Blanc", 2023, "Bourgogne", "Bourgogne", 34.0, "blanc"],
  [3, "Rémi Jobard, Meursault Les Chevalières", 2023, "Bourgogne", "Meursault", 95.0, "blanc", true],
  [3, "Rémi Jobard, Meursault 1er Cru Les Charmes", 2023, "Bourgogne", "Meursault", 135.0, "blanc", true],
  [3, "Rémi Jobard, Meursault 1er Cru Le Poruzot Dessus", 2023, "Bourgogne", "Meursault", 135.0, "blanc", true],
  [6, "Rémi Jobard, Meursault 1er Cru Les Genevrières", 2023, "Bourgogne", "Meursault", 135.0, "blanc", true],
  [6, "Françoise et Denis Clair, Saint-Aubin 1er Cru Sur le Sentier de Clou", 2023, "Bourgogne", "Saint-Aubin", 35.0, "rouge"],
  [6, "Domaine Besson, Les Grandes Vignes, Givry 1er Cru Blanc", 2023, "Bourgogne", "Givry", 34.0, "blanc"],
  [3, "Maison Régnard, Bourgogne Chardonnay", 2023, "Bourgogne", "Bourgogne", 20.0, "blanc"],
  [5, "Maison Régnard, Chablis Saint-Pierre", 2023, "Bourgogne", "Chablis", 27.0, "blanc"],
  [4, "Domaine Famille Paquet, Les 99 Coupées", 2022, "Bourgogne", "Saint-Véran", 29.0, "blanc"],
  [17, "Domaine Michelot, La Carrière", 2022, "Bourgogne", "Vin de France · Bourgogne", 25.0, "blanc"],
  [10, "Dureuil-Janthial, Rully Blanc", 2022, "Bourgogne", "Rully", 42.0, "blanc"],
  [3, "Dureuil-Janthial, Rully Mazières Blanc", 2022, "Bourgogne", "Rully", 48.0, "blanc"],
  [2, "Dureuil-Janthial, Rully Meix Cadot", 2022, "Bourgogne", "Rully", 70.0, "blanc"],
  [6, "Domaine Régnard, Maranges 1er Cru 'Les Clos Roussots'", 2022, "Bourgogne", "Maranges", 30.0, "rouge"],
  [3, "Dureuil-Janthial, Nuits-Saint-Georges 1er Cru Clos des Argillières", 2022, "Bourgogne", "Nuits-Saint-Georges", 98.0, "rouge"],
  [2, "Dureuil-Janthial, Nuits-Saint-Georges 1er Cru Clos des Argillières", 2021, "Bourgogne", "Nuits-Saint-Georges", 98.0, "rouge", true],
  [5, "Vincent Dauvissat, Chablis 1er Cru Vaillons", 2020, "Bourgogne", "Chablis", 145.0, "blanc", true],
  [1, "Goisot, Saint-Bris Corps de Garde", 2017, "Bourgogne", "Saint-Bris", 19.0, "blanc"],
  [2, "Goisot, Côtes d'Auxerre Corps de Garde", 2017, "Bourgogne", "Bourgogne Côtes d'Auxerre", 19.0, "blanc"],
  [1, "Goisot, Côtes d'Auxerre Gondonne", 2017, "Bourgogne", "Bourgogne Côtes d'Auxerre", 25.0, "blanc"],
  [1, "Rossignol-Trapet, Savigny-lès-Beaune Bas Liards", 2014, "Bourgogne", "Savigny-lès-Beaune", 28.0, "rouge"],
  [2, "Domaine Anne et Hervé Sigaut, Morey-Saint-Denis 1er Cru Les Millandes", 2014, "Bourgogne", "Morey-Saint-Denis", 70.0, "rouge"],
  [1, "Domaine Mouton, Givry 1er Cru Clos Jus", 2013, "Bourgogne", "Givry", 25.0, "rouge"],
  [2, "Domaine Mouton, Givry 1er Cru Les Grands Prétans", 2013, "Bourgogne", "Givry", 25.0, "rouge"],
  [1, "Henri Gouges, Nuits-Saint-Georges 1er Cru Les Chaignots", 2013, "Bourgogne", "Nuits-Saint-Georges", 65.0, "rouge"],

  // Loire (12)
  [9, "François Cotat, Sancerre La Grande Côte", 2023, "Loire", "Sancerre", 60.0, "blanc", true],
  [9, "François Cotat, Sancerre Les Monts Damnés", 2023, "Loire", "Sancerre", 60.0, "blanc", true],
  [11, "François Cotat, Sancerre Les Caillottes", 2023, "Loire", "Sancerre", 45.0, "blanc"],
  [5, "Michel Girault, Pouilly-Fumé La Grappe d'Or", 2023, "Loire", "Pouilly-Fumé", 18.0, "blanc"],
  [6, "Florian Mollet, Pouilly-Fumé Roc de l'Abbaye", 2023, "Loire", "Pouilly-Fumé", 20.0, "blanc"],
  [12, "Domaine de Coquin, Menetou-Salon", 2023, "Loire", "Menetou-Salon", 13.0, "blanc"],
  [8, "Claude Riffault, Sancerre Les Chasseignes", 2021, "Loire", "Sancerre", 38.0, "blanc"],
  [6, "François Cotat, Sancerre La Grande Côte", 2020, "Loire", "Sancerre", 55.0, "blanc"],
  [4, "François Cotat, Sancerre Les Caillottes", 2020, "Loire", "Sancerre", 43.0, "blanc"],
  [2, "Pascal Cotat, Sancerre La Grande Côte (Magnum 1.5L)", 2016, "Loire", "Sancerre", 170.0, "blanc", true],
  [2, "Sylvain Dittière, La Porte Saint-Jean", 2015, "Loire", "Saumur-Champigny", 35.0, "rouge"],
  [1, "Domaine Porte Saint-Jean, Saumur Rouge Les Cormiers", 2015, "Loire", "Saumur", 65.0, "rouge"],

  // Rhône (6)
  [6, "Domaine de la Janasse, Châteauneuf-du-Pape", 2022, "Rhône", "Châteauneuf-du-Pape", 42.0, "rouge", true],
  [1, "Roger Sabon, Lirac", 2020, "Rhône", "Lirac", 14.0, "rouge"],
  [1, "Château Pesquié, Terrasses", 2019, "Rhône", "Ventoux", 12.0, "rouge"],
  [2, "Domaine Farge, Saint-Péray Grain de Silex", 2018, "Rhône", "Saint-Péray", 22.0, "blanc"],
  [6, "Domaine Farge, Saint-Joseph Terroir de Granit", 2018, "Rhône", "Saint-Joseph", 22.0, "rouge"],
  [1, "Domaine Farge, Cornas Reynard", 2018, "Rhône", "Cornas", 80.0, "rouge"],

  // Sud de la France (4)
  [3, "Domaine de Trévallon Rouge", 2019, "Sud de la France", "Provence / Alpilles", 115.0, "rouge", true],
  [7, "Domaine Vaïsse, Galibaou du Russe", 2017, "Sud de la France", "Languedoc", 30.0, "rouge"],
  [2, "Domaine d'Aupilhac, Les Cocalières", 2015, "Sud de la France", "Languedoc", 23.0, "rouge"],
  [1, "Cave de Castelmaure, Cuvée N°3 (Magnum 1.5L)", 2012, "Sud de la France", "Corbières", 40.0, "rouge"],

  // Italie (21)
  [22, "Petrolo, Boggina Bianco", 2023, "Italie", "Toscana", 65.0, "blanc", true],
  [1, "Comm. G.B. Burlotto, Verduno Pelaverga", 2020, "Italie", "Verduno Pelaverga", 22.0, "rouge"],
  [3, "Principe Corsini, Per Filo Sangiovese", 2019, "Italie", "Toscana", 70.0, "rouge"],
  [2, "Principe Corsini, Fico Sangiovese", 2019, "Italie", "Toscana", 140.0, "rouge"],
  [5, "Nicolo Grippaldi, Spinasanta", 2019, "Italie", "Sicilia", 52.0, "rouge"],
  [1, "Comm. G.B. Burlotto, Barbera d'Alba Aves", 2019, "Italie", "Barbera d'Alba", 23.0, "rouge"],
  [9, "Castello Banfi, Brunello di Montalcino", 2018, "Italie", "Brunello di Montalcino", 45.0, "rouge", true],
  [22, "Ruffino, Chianti Classico Aziano", 2018, "Italie", "Chianti Classico", 10.0, "rouge"],
  [1, "Villa Le Corti, Cortevecchia Chianti Classico Riserva", 2018, "Italie", "Chianti Classico", 22.0, "rouge"],
  [6, "Meroni, Valpolicella Ripasso 'Carlo Meroni'", 2018, "Italie", "Veneto", 30.0, "rouge"],
  [6, "Podere del Visciolo, Brunello di Montalcino", 2018, "Italie", "Brunello di Montalcino", 40.0, "rouge"],
  [3, "Villa Le Corti, Don Tommaso Chianti Classico Gran Selezione", 2016, "Italie", "Chianti Classico", 34.0, "rouge"],
  [5, "Tenuta Marsiliana, Costa Toscana Rosso IGT Organic", 2016, "Italie", "Costa Toscana", 33.0, "rouge"],
  [3, "Principe Corsini, Zac Chianti Classico Gran Selezione Organic", 2016, "Italie", "Chianti Classico", 58.0, "rouge"],
  [1, "Comm. G.B. Burlotto, Barolo Monvigliero", 2016, "Italie", "Barolo", 500.0, "rouge", true],
  [3, "Agricola Brandini, Barolo Cerretta", 2016, "Italie", "Barolo", 65.0, "rouge"],
  [3, "Agricola Brandini, Barolo Annunziata", 2016, "Italie", "Barolo", 70.0, "rouge"],
  [5, "Masseria Setteporte, Etna Rosso", 2016, "Italie", "Etna Rosso", 12.0, "rouge"],
  [4, "Comm. G.B. Burlotto, Barolo", 2015, "Italie", "Barolo", 60.0, "rouge", true],
  [1, "Meroni, Amarone della Valpolicella 'Il Velluto'", 2015, "Italie", "Veneto", 70.0, "rouge"],
  [1, "Comm. G.B. Burlotto, Barolo Monvigliero", 2014, "Italie", "Barolo", 400.0, "rouge", true],

  // Allemagne (2)
  [2, "Weingut Neiss, Spätburgunder Bockenheim (Magnum 1.5L)", 2015, "Allemagne", "Pfalz", 39.0, "rouge"],
  [3, "Weingut Neiss, Glockenspiel Réserve", 2015, "Allemagne", "Pfalz", 45.0, "rouge"],

  // Espagne (2)
  [20, "Laurel de Clos Erasmus", 2018, "Espagne", "Priorat", 42.0, "rouge", true],
  [6, "López de Heredia, Viña Tondonia Rioja Reserva", 2011, "Espagne", "Rioja", 35.0, "rouge", true],

  // Vins du Monde, Porto Vintage & Spiritueux (6)
  [7, "Aotearoa Sauvignon Blanc", 2022, "Vins du Monde", "Marlborough · New Zealand", 13.0, "blanc"],
  [6, "Viña Ventisquero / Edwards, Doña Bernarda", 2017, "Vins du Monde", "Colchagua Valley · Chile", 23.0, "rouge"],
  [4, "Othello by Christian Moueix", 2018, "Vins du Monde", "Napa Valley · USA", 40.0, "rouge"],
  [6, "Othello by Christian Moueix", 2019, "Vins du Monde", "Napa Valley · USA", 40.0, "rouge"],
  [6, "Burmester, Vintage Porto DOP", 1997, "Vins du Monde", "Porto Vintage · Douro", 55.0, "liquoreux", true],
  [26, "Cognac Frapin XO, Trésor du Château Fontpinot 15 Years", "NV", "Vins du Monde", "Cognac Grande Champagne 1er Cru", 75.0, "liquoreux", true],
];

function getCountry(region: WineRegion, appellation: string): string {
  if (
    ["Champagne", "Bordeaux", "Bourgogne", "Loire", "Rhône", "Sud de la France"].includes(
      region
    ) ||
    appellation.includes("Cognac")
  ) {
    return "France";
  }
  if (region === "Italie") return "Italie";
  if (region === "Espagne") return "Espagne";
  if (region === "Allemagne") return "Allemagne";
  if (appellation.includes("Porto") || appellation.includes("Douro")) return "Portugal";
  if (appellation.includes("New Zealand")) return "Nouvelle-Zélande";
  if (appellation.includes("Australia")) return "Australie";
  if (appellation.includes("Chile")) return "Chili";
  if (appellation.includes("USA")) return "États-Unis";
  return "Monde";
}

function getGrapes(region: WineRegion, appellation: string, color: WineColor, name: string): string {
  const lower = name.toLowerCase();
  const appLower = appellation.toLowerCase();
  if (appLower.includes("cognac")) return "100% Ugni Blanc (Grande Champagne 1er Cru)";
  if (appLower.includes("porto")) return "Touriga Nacional, Touriga Franca, Tinta Roriz, Tinta Barroca";
  if (color === "bulles") {
    if (lower.includes("blanc de blancs")) return "100% Chardonnay";
    if (lower.includes("blanc de noirs") || lower.includes("rosé de saignée")) return "100% Pinot Noir";
    return "Chardonnay, Pinot Noir, Pinot Meunier";
  }
  if (color === "liquoreux") return "Sémillon, Sauvignon Blanc, Muscadelle";
  if (region === "Bordeaux") {
    if (appellation.includes("Pomerol") || appellation.includes("Saint-Émilion")) {
      return "Merlot, Cabernet Franc";
    }
    return "Cabernet Sauvignon, Merlot, Petit Verdot";
  }
  if (region === "Bourgogne") {
    if (appLower.includes("saint-bris")) return "100% Sauvignon Blanc";
    return color === "blanc" ? "100% Chardonnay" : "100% Pinot Noir";
  }
  if (region === "Loire") {
    return color === "blanc" ? "100% Sauvignon Blanc" : "100% Cabernet Franc";
  }
  if (region === "Rhône") {
    if (lower.includes("viognier")) return "100% Viognier";
    if (color === "blanc") return "Marsanne, Roussanne";
    if (appellation.includes("Saint-Joseph") || appLower.includes("cornas")) return "100% Syrah";
    return "Grenache, Syrah, Mourvèdre";
  }
  if (region === "Sud de la France") {
    if (appellation.includes("Alpilles")) return "Syrah, Cabernet Sauvignon";
    return "Syrah, Grenache, Carignan";
  }
  if (region === "Italie") {
    if (lower.includes("barolo")) return "100% Nebbiolo";
    if (appLower.includes("pelaverga")) return "100% Pelaverga Piccolo";
    if (appLower.includes("barbera")) return "100% Barbera";
    if (appLower.includes("etna")) return "Nerello Mascalese, Nerello Cappuccio";
    if (lower.includes("brunello") || lower.includes("chianti") || lower.includes("sangiovese")) {
      return "100% Sangiovese";
    }
    if (lower.includes("amarone") || lower.includes("valpolicella")) {
      return "Corvina, Rondinella, Molinara";
    }
    if (appellation.includes("Sicilia")) return "Nero d'Avola";
    if (color === "blanc") return "100% Trebbiano Toscano";
    return "Sangiovese, Cabernet Sauvignon";
  }
  if (region === "Allemagne") return "100% Spätburgunder (Pinot Noir)";
  if (region === "Espagne") {
    if (appellation === "Priorat") return "Garnacha, Syrah, Cabernet Sauvignon";
    return "Tempranillo, Garnacha, Graciano";
  }
  if (lower.includes("sauvignon")) return "100% Sauvignon Blanc";
  if (lower.includes("chardonnay")) return "100% Chardonnay";
  return "Cabernet Sauvignon, Merlot, Cabernet Franc";
}

function buildSensory(
  region: WineRegion,
  color: WineColor,
  price: number,
  vintage: number | "NV",
  appellation: string,
  name: string
) {
  const lower = name.toLowerCase();
  const appLower = appellation.toLowerCase();
  const isMagnum = lower.includes("magnum");
  const isAged = typeof vintage === "number" && vintage <= 2016;
  const isGrandCru = price >= 60;

  if (appLower.includes("cognac")) {
    return {
      drinkingWindow: "Prêt à déguster (garde infinie en bouteille)",
      servingTemp: "18 – 20 °C",
      decanting: "Dégustation pure en verre tulipe à température ambiante",
      profile: { body: 5, tannins: 2, acidity: 3, complexity: 5 },
      tastingNotes: {
        fr: "Cognac Grande Champagne 1er Cru (15 ans en fût de chêne du Limousin, brut de fût 45,3 % vol., non filtré à froid) : rancio noble, figue séchée, abricot confit, miel de bruyère et épices douces.",
        nl: "Cognac Grande Champagne 1er Cru (15 jaar Limousin-eik, cask strength 45,3% vol., ongefilterd): edele rancio, gedroogde vijg, gekonfijte abrikoos, heidehoning en zachte kruiden.",
        en: "1er Cru Grande Champagne Cognac (15 years Limousin French oak, unchill-filtered cask strength 45.3% vol.): noble rancio, dried fig, candied apricot, heather honey and warm spice.",
        de: "Cognac Grande Champagne 1er Cru (15 Jahre Limousin-Eiche, Fassstärke 45,3 % Vol., nicht kältefiltriert): edler Rancio, getrocknete Feige, kandierte Aprikose, Heidehonig und feine Würze.",
      },
      pairings: {
        fr: "Digestif de dégustation, chocolat noir 75 %, tarte aux poires caramélisées ou cigare fin.",
        nl: "Degustatiedigestief, pure chocolade 75%, gekarameliseerde perentaart of fijne sigaar.",
        en: "Tasting digestif, 75% dark chocolate, caramelized pear tart or fine cigar pairing.",
        de: "Degustations-Digestif, dunkle Schokolade 75 %, karamellisierte Birnentarte oder feine Zigarre.",
      },
    };
  }

  if (appLower.includes("porto")) {
    return {
      drinkingWindow: "2024 – 2045",
      servingTemp: "16 – 18 °C",
      decanting: "Carafer impérativement 2h avant service (dépôt naturel)",
      profile: { body: 5, tannins: 4, acidity: 4, complexity: 5 },
      tastingNotes: {
        fr: "Vintage Porto 1997 de la vallée du Douro : prune noire confite, cacao amer, figue rôtie, eucalyptus et structure veloutée d'une grande profondeur.",
        nl: "Vintage Porto 1997 uit de Douro-vallei: gekonfijte zwarte pruim, pure cacao, geroosterde vijg, eucalyptus en fluweelzachte diepgang.",
        en: "1997 Douro Vintage Port: stewed black plum, bitter cocoa, roasted fig, eucalyptus lift and remarkable velvety depth.",
        de: "1997er Douro Vintage Port: eingelegte dunkle Pflaume, dunkler Kakao, geröstete Feige, Eukalyptus und samtige Tiefe.",
      },
      pairings: {
        fr: "Fromage Stilton affiné, desserts au chocolat noir, noix grillées ou dégustation méditative.",
        nl: "Gerijpte Stiltonkaas, pure chocoladedesserts, geroosterde noten of als degustatiewijn.",
        en: "Aged Stilton blue cheese, dark chocolate ganache, roasted walnuts or after-dinner sipping.",
        de: "Gereifter Stilton, Desserts mit dunkler Schokolade, geröstete Walnüsse oder als Solist.",
      },
    };
  }

  if (color === "bulles") {
    return {
      drinkingWindow: isAged ? "2024 – 2032" : "2025 – 2030",
      servingTemp: "8 – 10 °C",
      profile: { body: 3, tannins: 1, acidity: 4, complexity: isGrandCru ? 5 : 4 },
      tastingNotes: {
        fr: "Bulle fine et persistante, brioche toastée, agrumes confits, pomme croquante et minéralité crayeuse.",
        nl: "Fijne pareling, geroosterde brioche, gekonfijte citrus, knapperige appel en krijtachtige mineraliteit.",
        en: "Fine persistent mousse, toasted brioche, candied citrus, crisp orchard fruit and chalky minerality.",
        de: "Feine, anhaltende Perlage, geröstete Brioche, kandierte Zitrusfrüchte, knackiger Apfel und kreidige Mineralität.",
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
        nl: "Foie gras, blauwaderkaas (Roquefort), tarte tatin of geroosterd gevogelte.",
        en: "Foie gras, Roquefort blue cheese, tarte tatin or roasted spiced poultry.",
        de: "Foie gras, Blauschimmelkäse (Roquefort), Tarte Tatin oder zart gewürztes Geflügel.",
      },
    };
  }

  if (color === "blanc") {
    const isRich =
      region === "Bourgogne" ||
      appellation.includes("Toscana") ||
      lower.includes("chardonnay");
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
            fr: "Bouquet vibrant d'agrumes, pierre à fusil, fleur blanche et belle salinité typique du terroir.",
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

  const endYear = isAged ? 2034 : isGrandCru ? 2042 : 2033;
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
  ([stock, name, vintage, region, appellation, priceInclVat, color, featured]) => {
    const slug = makeSlug(name, vintage, appellation);
    const producer = name.split(",")[0].split(" - ")[0].trim();
    const isCognac = appellation.toLowerCase().includes("cognac");
    const format = isCognac
      ? "70 cl"
      : name.toLowerCase().includes("magnum")
      ? "Magnum 1.5 L"
      : "75 cl";
    const sensory = buildSensory(region, color, priceInclVat, vintage, appellation, name);
    const media = getWineMediaBySlug(slug);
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
      priceExclVat: exclVat(priceInclVat),
      priceInclVat,
      grapes: getGrapes(region, appellation, color, name),
      drinkingWindow: sensory.drinkingWindow,
      servingTemp: sensory.servingTemp,
      isRare: stock <= 3 || priceInclVat >= 100,
      featured: Boolean(featured),
      image: media.image,
      images: media.images,
      ...(media.eLabel?.abv ? { abv: media.eLabel.abv } : {}),
      ...(media.eLabel?.organic ? { certification: "Agriculture biologique / Organic" } : {}),
      ...("decanting" in sensory && sensory.decanting ? { decanting: sensory.decanting } : {}),
      ...(media.eLabel ? { eLabel: media.eLabel } : {}),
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
  const isCognac = w.appellation.toLowerCase().includes("cognac");
  return {
    id: w.id,
    slug: w.slug,
    name: {
      fr: w.vintage === "NV" ? w.name : `${w.name} ${vintageLabel}`,
      nl: w.vintage === "NV" ? w.name : `${w.name} ${vintageLabel}`,
      en: w.vintage === "NV" ? w.name : `${w.name} ${vintageLabel}`,
      de: w.vintage === "NV" ? w.name : `${w.name} ${vintageLabel}`,
    },
    price: { EUR: w.priceInclVat },
    description: {
      fr: w.tastingNotes.fr,
      nl: w.tastingNotes.nl,
      en: w.tastingNotes.en,
      de: w.tastingNotes.de,
    },
    image: w.image || PLACEHOLDER_BOTTLE_IMAGE,
    images:
      w.images && w.images.length > 0
        ? w.images
        : [w.image || PLACEHOLDER_BOTTLE_IMAGE],
    badge: isCognac
      ? "COGNAC 1ER CRU · 15 ANS"
      : w.isRare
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
    },
    usage_signs: {
      fr: [`Accords mets & vins: ${w.pairings.fr}`, `Température de service: ${w.servingTemp}`],
      nl: [`Gastronomie: ${w.pairings.nl}`, `Serveertemperatuur: ${w.servingTemp}`],
      en: [`Food pairings: ${w.pairings.en}`, `Serving temp: ${w.servingTemp}`],
      de: [`Speiseempfehlung: ${w.pairings.de}`, `Serviertemperatur: ${w.servingTemp}`],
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
      ...(w.eLabel !== undefined ? { e_label: w.eLabel } : {}),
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
