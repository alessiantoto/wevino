import {
  WEVINO_WINES,
  WINE_REGIONS,
  type WineEntry,
  type WineRegion,
} from "@/lib/data/wines";

export type RegionSlug =
  | "bordeaux"
  | "bourgogne"
  | "champagne"
  | "loire"
  | "rhone"
  | "sud-de-la-france"
  | "italie"
  | "espagne"
  | "allemagne"
  | "vins-du-monde";

export interface LocalizedText {
  fr: string;
  nl: string;
  en: string;
  de: string;
}

export interface RegionMeta {
  region: WineRegion;
  slug: RegionSlug;
  name: LocalizedText;
  tagline: LocalizedText;
  intro: LocalizedText;
  image?: string;
}

export interface RegionStats {
  region: WineRegion;
  wines: WineEntry[];
  totalCuvees: number;
  totalBottles: number;
  minPriceIncl: number;
  minPriceExcl: number;
  maxPriceIncl: number;
  maxPriceExcl: number;
  appellations: string[];
  grapes: string[];
  vintages: (number | "NV")[];
}

export const REGION_SLUG_MAP: Record<WineRegion, RegionSlug> = {
  Bordeaux: "bordeaux",
  Bourgogne: "bourgogne",
  Champagne: "champagne",
  Loire: "loire",
  Rhône: "rhone",
  "Sud de la France": "sud-de-la-france",
  Italie: "italie",
  Espagne: "espagne",
  Allemagne: "allemagne",
  "Vins du Monde": "vins-du-monde",
};

export const SLUG_TO_REGION: Record<RegionSlug, WineRegion> = {
  bordeaux: "Bordeaux",
  bourgogne: "Bourgogne",
  champagne: "Champagne",
  loire: "Loire",
  rhone: "Rhône",
  "sud-de-la-france": "Sud de la France",
  italie: "Italie",
  espagne: "Espagne",
  allemagne: "Allemagne",
  "vins-du-monde": "Vins du Monde",
};

export const WINE_REGION_SLUGS: RegionSlug[] = WINE_REGIONS.map(
  (region) => REGION_SLUG_MAP[region]
);

export function getRegionSlug(region: WineRegion): RegionSlug {
  return REGION_SLUG_MAP[region];
}

export const REGIONS_META: Record<WineRegion, RegionMeta> = {
  Bordeaux: {
    region: "Bordeaux",
    slug: "bordeaux",
    name: {
      fr: "Bordeaux",
      nl: "Bordeaux",
      en: "Bordeaux",
      de: "Bordeaux",
    },
    tagline: {
      fr: "Rive Gauche, Rive Droite & Sauternes",
      nl: "Linkeroever, Rechteroever & Sauternes",
      en: "Left Bank, Right Bank & Sauternes",
      de: "Linkes Ufer, Rechtes Ufer & Sauternes",
    },
    intro: {
      fr: "Façonnés par les croupes graveleuses du Médoc et de Pessac-Léognan ainsi que par les plateaux argilo-calcaires de Saint-Émilion et Pomerol, les vins de Bordeaux marient structure tannique, profondeur aromatique et aptitude au vieillissement, complétés par les grands liquoreux de Sauternes.",
      nl: "Gevormd door de kiezelgronden van de Médoc en Pessac-Léognan en de klei-kalksteenplateaus van Saint-Émilion en Pomerol, combineren Bordeauxwijnen verfijnde tanninestructuur met bewaarpotentieel, aangevuld met edelzoete Sauternes.",
      en: "Shaped by the gravel ridges of the Médoc and Pessac-Léognan alongside the clay-limestone slopes of Saint-Émilion and Pomerol, Bordeaux wines unite structured elegance with cellar longevity, complemented by classic botrytised Sauternes.",
      de: "Geprägt von den Kieskuppen des Médoc und von Pessac-Léognan sowie den Ton-Kalk-Plateaus von Saint-Émilion und Pomerol verbinden Bordeaux-Weine präzise Tanninstruktur, aromatische Tiefe und großes Reifepotenzial, ergänzt durch klassische edelsüße Sauternes.",
    },
    image: "/images/regions/bordeaux.jpg",
  },
  Bourgogne: {
    region: "Bourgogne",
    slug: "bourgogne",
    name: {
      fr: "Bourgogne",
      nl: "Bourgondië",
      en: "Burgundy",
      de: "Burgund",
    },
    tagline: {
      fr: "Climats Calcaires, Chardonnay & Pinot Noir",
      nl: "Kalkrijke Climats, Chardonnay & Pinot Noir",
      en: "Limestone Climats, Chardonnay & Pinot Noir",
      de: "Kalk-Climats, Chardonnay & Pinot Noir",
    },
    intro: {
      fr: "De Chablis aux côtes calcaires de Beaune, de Nuits, de la Côte Chalonnaise et du Mâconnais, la Bourgogne exprime avec précision l'identité parcellaire de ses climats à travers deux cépages emblématiques : le Chardonnay en blanc et le Pinot Noir en rouge.",
      nl: "Van de kimmeridgekalk van Chablis tot de hellingen van de Côte de Beaune, Côte de Nuits, Côte Chalonnaise en Mâconnais brengt Bourgondië een pure terroirexpressie van Chardonnay en Pinot Noir.",
      en: "From the Kimmeridgian limestone of Chablis to the slopes of the Côte de Beaune, Côte de Nuits, Côte Chalonnaise and Mâconnais, Burgundy delivers site-specific expressions of Chardonnay and Pinot Noir.",
      de: "Vom Kimmeridge-Kalk in Chablis bis zu den Hängen der Côte de Beaune, Côte de Nuits, Côte Chalonnaise und des Mâconnais bringt Burgund die parzellenscharfe Identität seiner Climats durch Chardonnay im Weißwein und Pinot Noir im Rotwein zum Ausdruck.",
    },
    image: "/images/regions/bourgogne.jpg",
  },
  Champagne: {
    region: "Champagne",
    slug: "champagne",
    name: {
      fr: "Champagne",
      nl: "Champagne",
      en: "Champagne",
      de: "Champagne",
    },
    tagline: {
      fr: "Terroirs Crayeux & Fines Bulles",
      nl: "Krijtbodem & Fijne Pareling",
      en: "Chalk Terroirs & Traditional Method",
      de: "Kreideböden & Klassische Flaschengärung",
    },
    intro: {
      fr: "Issus des sols crayeux du nord de la France, les champagnes associent Chardonnay, Pinot Noir et Pinot Meunier selon la méthode traditionnelle pour offrir tension minérale, effervescence fine et notes briochées.",
      nl: "Afkomstig van krijtbodems in Noord-Frankrijk verenigt Champagne Chardonnay, Pinot Noir en Pinot Meunier via de traditionele methode voor minerale spanning en fijne mousse.",
      en: "Grown on northern French chalk soils, Champagne blends Chardonnay, Pinot Noir and Pinot Meunier using the traditional method to balance crisp mineral tension with brioche complexity.",
      de: "Auf den Kreideböden Nordfrankreichs entstehen durch die traditionelle Flaschengärung aus Chardonnay, Pinot Noir und Pinot Meunier elegante Champagner mit mineralischer Spannung, feiner Perlage und Brioche-Noten.",
    },
  },
  Loire: {
    region: "Loire",
    slug: "loire",
    name: {
      fr: "Vallée de la Loire",
      nl: "Loirevallei",
      en: "Loire Valley",
      de: "Loiretal",
    },
    tagline: {
      fr: "Silex, Caillottes & Tuffeau",
      nl: "Vuursteen, Kalk & Tuffeau",
      en: "Flint, Limestone & Tuffeau",
      de: "Feuerstein, Kalk & Tuffeau",
    },
    intro: {
      fr: "Sur les coteaux de silex et de marnes kimméridgiennes de Sancerre et Pouilly-Fumé comme sur les terroirs de tuffeau du Saumurois, la Loire livre des Sauvignon Blanc tendus et salins ainsi que des Cabernet Franc de belle fraîcheur.",
      nl: "Op de vuursteen- en kalkhellingen van Sancerre en Pouilly-Fumé en de tuffeaukelders van Saumur produceert de Loire strakke, minerale Sauvignon Blancs en elegante Cabernet Francs.",
      en: "Across the flint and limestone hills of Sancerre and Pouilly-Fumé and the tuffeau slopes of Saumur, the Loire yields incisive, mineral Sauvignon Blancs alongside aromatic Cabernet Franc reds.",
      de: "Auf den Feuerstein- und Kalkmergelhängen von Sancerre und Pouilly-Fumé sowie den Tuffeau-Böden um Saumur liefert die Loire straffe, salzig-mineralische Sauvignon Blancs und finessenreiche Cabernet Francs.",
    },
    image: "/images/regions/loire.jpg",
  },
  Rhône: {
    region: "Rhône",
    slug: "rhone",
    name: {
      fr: "Vallée du Rhône",
      nl: "Rhônevallei",
      en: "Rhône Valley",
      de: "Rhônetal",
    },
    tagline: {
      fr: "Granit Septentrional & Galets Roulés",
      nl: "Noordelijk Graniet & Galets Roulés",
      en: "Northern Granite & Southern Galets",
      de: "Nördlicher Granit & Galets Roulés",
    },
    intro: {
      fr: "La Vallée du Rhône réunit deux visages complémentaires : au nord, des coteaux escarpés de granit dédiés à la Syrah, au Viognier, à la Marsanne et à la Roussanne ; au sud, les galets roulés de Châteauneuf-du-Pape et des Côtes du Rhône propices aux assemblages généreux autour du Grenache.",
      nl: "De Rhônevallei verenigt twee contrasterende stijlen: steile graniethellingen in het noorden voor Syrah en Viognier, en zonovergoten keigronden rond Châteauneuf-du-Pape voor krachtige Grenache-blends.",
      en: "The Rhône Valley spans two distinct worlds: steep northern granite slopes dedicated to Syrah, Viognier, Marsanne and Roussanne, and sun-warmed southern cobbles in Châteauneuf-du-Pape and Côtes du Rhône led by Grenache.",
      de: "Das Rhônetal vereint zwei charakteristische Welten: im Norden steile Granitterrassen für Syrah, Viognier, Marsanne und Roussanne; im Süden die runden Kieselböden von Châteauneuf-du-Pape und der Côtes du Rhône für ausdrucksstarke Grenache-Cuvées.",
    },
    image: "/images/regions/rhone.jpg",
  },
  "Sud de la France": {
    region: "Sud de la France",
    slug: "sud-de-la-france",
    name: {
      fr: "Sud de la France",
      nl: "Zuid-Frankrijk",
      en: "Southern France",
      de: "Südfrankreich",
    },
    tagline: {
      fr: "Provence, Languedoc & Corbières",
      nl: "Provence, Languedoc & Corbières",
      en: "Provence, Languedoc & Corbières",
      de: "Provence, Languedoc & Corbières",
    },
    intro: {
      fr: "Des éboulis calcaires des Alpilles en Provence aux terrasses de garrigue et de schistes du Languedoc et des Corbières, le vignoble méridional signe des cuvées solaires et racées de Syrah, Grenache et Cabernet Sauvignon.",
      nl: "Van de kalkhellingen van de Alpilles in de Provence tot de garrigue- en leistenen terrassen van Languedoc en Corbières levert Zuid-Frankrijk karaktervolle rode cuvées van Syrah, Grenache en Cabernet Sauvignon.",
      en: "From the limestone scree of the Alpilles in Provence to the garrigue and schist terraces of Languedoc and Corbières, Southern France produces expressive red blends of Syrah, Grenache and Cabernet Sauvignon.",
      de: "Von den Kalkschutthängen der Alpilles in der Provence bis zu den Garrigue- und Schieferterrassen des Languedoc und der Corbières entstehen im Süden Frankreichs charaktervolle Rotweine aus Syrah, Grenache und Cabernet Sauvignon.",
    },
  },
  Italie: {
    region: "Italie",
    slug: "italie",
    name: {
      fr: "Italie",
      nl: "Italië",
      en: "Italy",
      de: "Italien",
    },
    tagline: {
      fr: "Toscane, Piémont, Vénétie & Sicile",
      nl: "Toscane, Piemonte, Veneto & Sicilië",
      en: "Tuscany, Piedmont, Veneto & Sicily",
      de: "Toskana, Piemont, Venetien & Sizilien",
    },
    intro: {
      fr: "Notre sélection italienne rassemble les grands terroirs classiques : le Nebbiolo du Piémont à Barolo, le Sangiovese de Toscane en Chianti Classico et Brunello di Montalcino, les cuvées de Vénétie en Valpolicella et Amarone, ainsi que les terroirs volcaniques et solaires de Sicile.",
      nl: "Onze Italiaanse selectie omvat toonaangevende herkomstgebieden: Nebbiolo uit Barolo in Piemonte, Sangiovese uit Chianti Classico en Brunello di Montalcino in Toscane, Valpolicella en Amarone uit Veneto, en karaktervolle wijnen uit Sicilië.",
      en: "Our Italian selection brings together classic appellations: Piedmont Nebbiolo in Barolo, Tuscan Sangiovese across Chianti Classico and Brunello di Montalcino, Veneto Valpolicella and Amarone, plus characterful Sicilian bottlings.",
      de: "Unsere italienische Auswahl vereint klassische Herkünfte: Nebbiolo aus Barolo im Piemont, Sangiovese aus der Toskana als Chianti Classico und Brunello di Montalcino, Gewächse aus Venetien wie Valpolicella und Amarone sowie charakterstarke Weine aus Sizilien.",
    },
    image: "/images/regions/italie.jpg",
  },
  Espagne: {
    region: "Espagne",
    slug: "espagne",
    name: {
      fr: "Espagne",
      nl: "Spanje",
      en: "Spain",
      de: "Spanien",
    },
    tagline: {
      fr: "Priorat, Rioja Reserva & Toro",
      nl: "Priorat, Rioja Reserva & Toro",
      en: "Priorat, Rioja Reserva & Toro",
      de: "Priorat, Rioja Reserva & Toro",
    },
    intro: {
      fr: "Des pentes d'ardoise llicorella du Priorat aux vieilles vignes de Tinta de Toro et aux grands élevages traditionnels de Rioja, l'Espagne offre des vins rouges profonds, structurés et taillés pour la garde.",
      nl: "Van de steile leisteenhellingen van Priorat tot de oude Tinta de Toro-stokken en klassieke Rioja Reserva's biedt Spanje geconcentreerde rode wijnen met een indrukwekkende rijpingsstijl.",
      en: "From the steep llicorella slate slopes of Priorat to old-vine Tinta de Toro and traditional long-aged Rioja Reserva, Spain delivers concentrated, structured reds built for maturation.",
      de: "Von den steilen Llicorella-Schieferhängen des Priorat bis zu alten Tinta-de-Toro-Reben und traditionell lange gereiften Rioja Reservas bietet Spanien tiefgründige, strukturierte Rotweine mit großem Lagerpotenzial.",
    },
    image: "/images/regions/espagne.jpg",
  },
  Allemagne: {
    region: "Allemagne",
    slug: "allemagne",
    name: {
      fr: "Allemagne",
      nl: "Duitsland",
      en: "Germany",
      de: "Deutschland",
    },
    tagline: {
      fr: "Pfalz & Spätburgunder de Garde",
      nl: "Pfalz & Spätburgunder Bewaarwijnen",
      en: "Pfalz & Cellar-Worthy Spätburgunder",
      de: "Pfalz & Lagerfähiger Spätburgunder",
    },
    intro: {
      fr: "Bénéficiant d'un microclimat abrité au pied du massif du Haardt dans le Palatinat (Pfalz), nos cuvées allemandes mettent à l'honneur le Spätburgunder (Pinot Noir) élevé avec précision pour allier finesse et tenue en bouteille.",
      nl: "Onder het beschutte microklimaat aan de voet van het Haardtgebergte in de Pfalz tonen onze Duitse cuvées de precisie en bewaarcapaciteit van zorgvuldig opgevoede Spätburgunder (Pinot Noir).",
      en: "Benefiting from the sheltered foothills of the Haardt mountains in the Pfalz, our German selections showcase structured, cellar-worthy Spätburgunder (Pinot Noir).",
      de: "Begünstigt vom geschützten Mikroklima am Fuß des Haardtgebirges in der Pfalz zeigen unsere deutschen Cuvées die Präzision und das Reifepotenzial von sorgfältig ausgebautem Spätburgunder (Pinot Noir).",
    },
  },
  "Vins du Monde": {
    region: "Vins du Monde",
    slug: "vins-du-monde",
    name: {
      fr: "Vins du Monde",
      nl: "Wereldwijnen",
      en: "World Wines",
      de: "Weine der Welt",
    },
    tagline: {
      fr: "Nouvelle-Zélande, Australie, Chili & Californie",
      nl: "Nieuw-Zeeland, Australië, Chili & Californië",
      en: "New Zealand, Australia, Chile & California",
      de: "Neuseeland, Australien, Chile & Kalifornien",
    },
    intro: {
      fr: "Une sélection hors d'Europe axée sur des terroirs de référence : la fraîcheur maritime de Marlborough en Nouvelle-Zélande, la Shiraz de McLaren Vale en Australie, la vallée de Colchagua au Chili et la Napa Valley en Californie.",
      nl: "Een selectie buiten Europa uit gevestigde wijnregio's: de maritieme frisheid van Marlborough in Nieuw-Zeeland, McLaren Vale Shiraz in Australië, Colchagua Valley in Chili en Napa Valley in Californië.",
      en: "A non-European curation focused on benchmark winegrowing regions: coastal Marlborough in New Zealand, McLaren Vale Shiraz in Australia, Chile's Colchagua Valley and California's Napa Valley.",
      de: "Eine außereuropäische Auswahl etablierter Referenzterroirs: die maritime Frische aus Marlborough in Neuseeland, Shiraz aus dem McLaren Vale in Australien, das Colchagua Valley in Chile sowie das kalifornische Napa Valley.",
    },
  },
};

export function getRegionBySlug(slug: string): RegionMeta | undefined {
  const normalized = slug.toLowerCase().trim() as RegionSlug;
  const region = SLUG_TO_REGION[normalized];
  if (!region) return undefined;
  return REGIONS_META[region];
}

export function getRegionStats(region: WineRegion, sourceWines: WineEntry[] = WEVINO_WINES): RegionStats {
  const wines = sourceWines.filter((w) => w.region === region);
  const totalCuvees = wines.length;
  const totalBottles = wines.reduce((sum, w) => sum + w.stock, 0);

  const minPriceIncl =
    totalCuvees > 0 ? Math.min(...wines.map((w) => w.priceInclVat)) : 0;
  const minPriceExcl =
    totalCuvees > 0 ? Math.min(...wines.map((w) => w.priceExclVat)) : 0;
  const maxPriceIncl =
    totalCuvees > 0 ? Math.max(...wines.map((w) => w.priceInclVat)) : 0;
  const maxPriceExcl =
    totalCuvees > 0 ? Math.max(...wines.map((w) => w.priceExclVat)) : 0;

  const appellations = Array.from(
    new Set(wines.map((w) => w.appellation))
  ).sort((a, b) => a.localeCompare(b, "fr"));

  const grapeSet = new Set<string>();
  for (const w of wines) {
    for (const part of w.grapes.split(",")) {
      const cleaned = part.trim();
      if (cleaned) grapeSet.add(cleaned);
    }
  }
  const grapes = Array.from(grapeSet).sort((a, b) => a.localeCompare(b, "fr"));

  const vintages = Array.from(new Set(wines.map((w) => w.vintage))).sort(
    (a, b) => {
      if (a === "NV" && b === "NV") return 0;
      if (a === "NV") return 1;
      if (b === "NV") return -1;
      return b - a;
    }
  );

  return {
    region,
    wines,
    totalCuvees,
    totalBottles,
    minPriceIncl,
    minPriceExcl,
    maxPriceIncl,
    maxPriceExcl,
    appellations,
    grapes,
    vintages,
  };
}
