import type { WeVinoLang } from "@/store/useWeVinoStore";
import { WEVINO_WINES } from "@/lib/data/wines";

const WINE_COUNT = WEVINO_WINES.length;

export const WEVINO_COPY: Record<
  WeVinoLang,
  {
    nav: {
      home: string;
      catalog: string;
      rare: string;
      horeca: string;
      about: string;
      contact: string;
      cart: string;
      tvac: string;
      htva: string;
    };
    announcement: string[];
    hero: {
      eyebrow1: string;
      title1: string;
      sub1: string;
      eyebrow2: string;
      title2: string;
      sub2: string;
      eyebrow3: string;
      title3: string;
      sub3: string;
      ctaCatalog: string;
      ctaWhatsApp: string;
      kpi1: string;
      kpi2: string;
      kpi3: string;
    };
    catalog: {
      eyebrow: string;
      title: string;
      titleAccent: string;
      subtitle: string;
      searchPlaceholder: string;
      viewGrid: string;
      viewTable: string;
      allColors: string;
      allRegions: string;
      allVintages: string;
      inStockOnly: string;
      rareOnly: string;
      sortFeatured: string;
      sortPriceAsc: string;
      sortPriceDesc: string;
      sortVintageAsc: string;
      sortVintageDesc: string;
      inclVatLabel: string;
      exclVatLabel: string;
      bottlesLeft: string;
      lastCase: string;
      outOfStock: string;
      addToCart: string;
      added: string;
      orderWhatsApp: string;
      alertStock: string;
      colWine: string;
      colRegion: string;
      colVintage: string;
      colPrice: string;
      colStock: string;
      colAction: string;
      noResults: string;
      resetFilters: string;
    };
    colors: Record<string, string>;
    footer: {
      tagline: string;
      newsletterTitle: string;
      newsletterPlaceholder: string;
      newsletterOk: string;
      pages: string;
      legal: string;
      contact: string;
      pickup: string;
      shippingTitle: string;
      alcoholWarning: string;
    };
    ageGate: {
      badge: string;
      title: string;
      subtitle: string;
      confirm: string;
      deny: string;
      deniedMsg: string;
    };
  }
> = {
  fr: {
    nav: {
      home: "Accueil",
      catalog: "La Cave",
      rare: "Grands Crus",
      horeca: "Horeca & B2B",
      about: "Notre Passion",
      contact: "Contact",
      cart: "Panier",
      tvac: "TVAC 21%",
      htva: "HTVA",
    },
    announcement: [
      "Cave climatisée Liedekerke · Depuis 2007",
      "Expédition 48h · Retrait gratuit Liedekerke",
      "Grands Crus en stock réel · Particuliers & Pro",
    ],
    hero: {
      eyebrow1: "WEVINO · LIEDEKERKE · 2007",
      title1: "Grands Crus.\nPrix Directs.",
      sub1: `${WINE_COUNT} cuvées d'exception à prix justes, livrées depuis notre cave climatisée.`,
      eyebrow2: "BOURGOGNE & LOIRE",
      title2: "L'Âme des\nTerroirs Blancs.",
      sub2: "Rémi Jobard, Dauvissat, François Cotat : allocations confidentielles en cave.",
      eyebrow3: "ALLOCATIONS RARES",
      title3: "Millésimes\nde Collection.",
      sub3: "Haut-Brion 2010, Cos d'Estournel 2008, Tondonia 2011. Stock réel et prix HTVA/TVAC.",
      ctaCatalog: "Explorer la Cave",
      ctaWhatsApp: "Conseil WhatsApp",
      kpi1: `${WINE_COUNT} Cuvées en Stock Réel`,
      kpi2: "Expédition DPD 48h · BE/NL/FR",
      kpi3: "0% Frais Cachés · Prix Directs",
    },
    catalog: {
      eyebrow: "CAVE DE LIEDEKERKE · INVENTAIRE LIVE",
      title: "La Carte des",
      titleAccent: "Vins WeVino",
      subtitle: "Grands Crus et pépites de terroir conservés en cave climatisée, avec affichage clair HTVA & TVAC 21%.",
      searchPlaceholder: "Rechercher un domaine, cru, cépage...",
      viewGrid: "Cartes Cave",
      viewTable: "Tableau Sommelier",
      allColors: "Toutes couleurs",
      allRegions: "Toutes régions",
      allVintages: "Tous millésimes",
      inStockOnly: "En stock uniquement",
      rareOnly: "Pépites & Rares (≤3 btl)",
      sortFeatured: "Sélection Sommelier",
      sortPriceAsc: "Prix croissant",
      sortPriceDesc: "Prix décroissant",
      sortVintageAsc: "Millésimes anciens d'abord",
      sortVintageDesc: "Millésimes récents d'abord",
      inclVatLabel: "TVAC 21%",
      exclVatLabel: "HTVA",
      bottlesLeft: "btl en cave",
      lastCase: "Dernières btl",
      outOfStock: "Épuisé",
      addToCart: "Ajouter au panier",
      added: "Ajouté",
      orderWhatsApp: "WhatsApp 1-Clic",
      alertStock: "Demander une alerte",
      colWine: "Bouteille & Domaine",
      colRegion: "Région / Appellation",
      colVintage: "Millésime",
      colPrice: "Prix",
      colStock: "Disponibilité",
      colAction: "Action 1-Clic",
      noResults: "Aucune cuvée ne correspond à vos filtres actuels.",
      resetFilters: "Réinitialiser les filtres",
    },
    colors: {
      rouge: "Rouge",
      blanc: "Blanc",
      bulles: "Champagne & Bulles",
      liquoreux: "Liquoreux",
      rose: "Rosé",
    },
    footer: {
      tagline:
        "Passionné de grands vins depuis plus de 25 ans, WeVino sélectionne depuis 2007 des Grands Crus et pépites internationales à des tarifs imbattables grâce à une structure 100% directe.",
      newsletterTitle: "Recevez nos nouvelles allocations & arrivages",
      newsletterPlaceholder: "Votre adresse e-mail",
      newsletterOk: "Merci. Vous recevrez nos prochaines allocations.",
      pages: "Navigation",
      legal: "Informations & Conditions",
      contact: "Cave & Retrait",
      pickup: "Retrait gratuit sur RDV à Liedekerke",
      shippingTitle: "Livraison DPD (~48h)",
      alcoholWarning: "L'abus d'alcool est dangereux pour la santé. Vente interdite aux moins de 18 ans.",
    },
    ageGate: {
      badge: "CONFORMITÉ LÉGALE BELGE · +18 ANS",
      title: "Avez-vous l'âge légal pour consommer de l'alcool ?",
      subtitle: "Conformément à la législation belge, l'accès au catalogue WeVino est strictement réservé aux personnes majeures (18 ans et plus).",
      confirm: "Oui, j'ai 18 ans ou plus",
      deny: "Non, quitter le site",
      deniedMsg: "Nous sommes désolés, vous devez avoir au moins 18 ans pour consulter notre carte des vins.",
    },
  },
  nl: {
    nav: {
      home: "Startpagina",
      catalog: "De Kelder",
      rare: "Grands Crus",
      horeca: "Horeca & B2B",
      about: "Over Ons",
      contact: "Contact",
      cart: "Winkelmand",
      tvac: "Incl. 21% BTW",
      htva: "Excl. BTW",
    },
    announcement: [
      "Gekoelde kelder Liedekerke · Sinds 2007",
      "DPD 48u verzending · Gratis afhaling",
      "Grands Crus op echte stock · Particulier & B2B",
    ],
    hero: {
      eyebrow1: "WEVINO · LIEDEKERKE · 2007",
      title1: "Exclusieve Wijnen.\nEerlijke Prijzen.",
      sub1: `${WINE_COUNT} uitzonderlijke cuvées uit geconditioneerde kelder, rechtstreeks voor u.`,
      eyebrow2: "BOURGOGNE & LOIRE",
      title2: "Puurheid van\nGrote Terroirs.",
      sub2: "Rémi Jobard, Dauvissat, François Cotat : rechtstreeks geselecteerde allocaties.",
      eyebrow3: "ZELDZAME FLESSEN",
      title3: "Verzamelaars &\nRijpe Jaargangen.",
      sub3: "Haut-Brion 2010, Cos d'Estournel 2008, Tondonia 2011. Actuele voorraad excl. & incl. BTW.",
      ctaCatalog: "Bekijk de Wijnkelder",
      ctaWhatsApp: "WhatsApp Advies",
      kpi1: `${WINE_COUNT} Wijnen Direct op Voorraad`,
      kpi2: "DPD Levering ~2 dagen · BE/NL/FR",
      kpi3: "Scherpe Prijzen Zonder Winkelkosten",
    },
    catalog: {
      eyebrow: "KELDER LIEDEKERKE · LIVE VOORRAAD",
      title: "De WeVino",
      titleAccent: "Wijnkelder",
      subtitle: "Grands Crus en terroirwijnen op temperatuur bewaard, met transparante prijzen excl. & incl. 21% BTW.",
      searchPlaceholder: "Zoek domein, château, streek of jaargang...",
      viewGrid: "Wijnkaarten",
      viewTable: "Sommelier Tabel",
      allColors: "Alle kleuren",
      allRegions: "Alle regio's",
      allVintages: "Alle jaargangen",
      inStockOnly: "Enkel op voorraad",
      rareOnly: "Zeldzaam (≤3 flessen)",
      sortFeatured: "Sommelier Selectie",
      sortPriceAsc: "Prijs: laag naar hoog",
      sortPriceDesc: "Prijs: hoog naar laag",
      sortVintageAsc: "Oudste jaargang eerst",
      sortVintageDesc: "Jongste jaargang eerst",
      inclVatLabel: "Incl. BTW",
      exclVatLabel: "Excl. BTW",
      bottlesLeft: "op stock",
      lastCase: "Laatste flessen",
      outOfStock: "Uitverkocht",
      addToCart: "In winkelmand",
      added: "Toegevoegd",
      orderWhatsApp: "WhatsApp 1-Klik",
      alertStock: "Vraag beschikbaarheid",
      colWine: "Wijn & Domein",
      colRegion: "Regio / Appellatie",
      colVintage: "Jaargang",
      colPrice: "Prijs",
      colStock: "Voorraad",
      colAction: "1-Klik Actie",
      noResults: "Geen wijnen gevonden voor deze filters.",
      resetFilters: "Filters wissen",
    },
    colors: {
      rouge: "Rood",
      blanc: "Wit",
      bulles: "Champagne & Bubbels",
      liquoreux: "Zoet / Sauternes",
      rose: "Rosé",
    },
    footer: {
      tagline:
        "Al meer dan 25 jaar gepassioneerd door grote wijnen. Sinds 2007 biedt WeVino een gevarieerd gamma topwijnen en zeldzame flessen aan zeer competitieve prijzen.",
      newsletterTitle: "Ontvang onze nieuwe wijnen & promoties",
      newsletterPlaceholder: "Uw e-mailadres",
      newsletterOk: "Bedankt. U bent ingeschreven op onze wijnupdates.",
      pages: "Navigatie",
      legal: "Voorwaarden & Beleid",
      contact: "Kelder & Afhaling",
      pickup: "Gratis afhaling na afspraak in Liedekerke",
      shippingTitle: "DPD Verzending (~2 dagen)",
      alcoholWarning: "Alcoholmisbruik schaadt de gezondheid. Verkoop enkel aan +18 jaar.",
    },
    ageGate: {
      badge: "BELGISCHE WETGEVING · +18 JAAR",
      title: "Bent u 18 jaar of ouder?",
      subtitle: "Volgens de Belgische wetgeving is de toegang tot onze wijnlijst voorbehouden aan meerderjarigen (18+).",
      confirm: "Ja, ik ben 18 jaar of ouder",
      deny: "Nee, verlaat de website",
      deniedMsg: "Sorry, u moet minstens 18 jaar oud zijn om deze website te bezoeken.",
    },
  },
  en: {
    nav: {
      home: "Home",
      catalog: "The Cellar",
      rare: "Grand Crus",
      horeca: "HoReCa & Trade",
      about: "Our Story",
      contact: "Contact",
      cart: "Bag",
      tvac: "Incl. 21% VAT",
      htva: "Excl. VAT",
    },
    announcement: [
      "Cellar-stored in Liedekerke · Est. 2007",
      "48h insured DPD · Free pickup Liedekerke",
      "Grands Crus in real stock · Private & Trade",
    ],
    hero: {
      eyebrow1: "WEVINO · LIEDEKERKE · 2007",
      title1: "Grand Crus.\nDirect Prices.",
      sub1: `${WINE_COUNT} curated cuvées from our temperature-controlled cellar, priced without retail markups.`,
      eyebrow2: "BURGUNDY & LOIRE",
      title2: "Pure Expression\nof Great Terroirs.",
      sub2: "Rémi Jobard, Dauvissat, François Cotat: cellar-aged allocations sourced directly.",
      eyebrow3: "RARE ALLOCATIONS",
      title3: "Collector\nVintages.",
      sub3: "Haut-Brion 2010, Cos d'Estournel 2008, Tondonia 2011. Real stock & Excl./Incl. VAT.",
      ctaCatalog: "Explore the Cellar",
      ctaWhatsApp: "WhatsApp Sommelier",
      kpi1: `${WINE_COUNT} Wines in Real Stock`,
      kpi2: "DPD 48h Shipping · BE/NL/FR",
      kpi3: "Excl. & Incl. 21% VAT Clarity",
    },
    colors: {
      rouge: "Red",
      blanc: "White",
      bulles: "Sparkling & Champagne",
      liquoreux: "Sweet / Sauternes",
      rose: "Rosé",
    },
    catalog: {
      eyebrow: "LIEDEKERKE CELLAR · LIVE INVENTORY",
      title: "The WeVino",
      titleAccent: "Wine List",
      subtitle: "Cellar-aged Grand Crus and artisan cuvées with transparent Excl. & Incl. 21% VAT Belgian pricing.",
      searchPlaceholder: "Search estate, château, region or vintage...",
      viewGrid: "Cellar Cards",
      viewTable: "Sommelier Table",
      allColors: "All Colors",
      allRegions: "All Regions",
      allVintages: "All Vintages",
      inStockOnly: "In stock only",
      rareOnly: "Rare allocations (≤3 btl)",
      sortFeatured: "Sommelier Curated",
      sortPriceAsc: "Price: Low to High",
      sortPriceDesc: "Price: High to Low",
      sortVintageAsc: "Oldest Vintage First",
      sortVintageDesc: "Newest Vintage First",
      inclVatLabel: "Incl. VAT",
      exclVatLabel: "Excl. VAT",
      bottlesLeft: "in cellar",
      lastCase: "Final bottles",
      outOfStock: "Sold Out",
      addToCart: "Add to bag",
      added: "Added",
      orderWhatsApp: "1-Click WhatsApp",
      alertStock: "Request alert",
      colWine: "Bottle & Estate",
      colRegion: "Region / Appellation",
      colVintage: "Vintage",
      colPrice: "Price",
      colStock: "Availability",
      colAction: "1-Click Action",
      noResults: "No wines match your current selection.",
      resetFilters: "Reset all filters",
    },
    footer: {
      tagline:
        "Over 25 years of passion for fine wine. Founded in 2007 in Liedekerke, WeVino curates young ready-to-drink gems and rare mature Grand Crus at highly competitive prices.",
      newsletterTitle: "Receive private allocations & new arrivals",
      newsletterPlaceholder: "Your email address",
      newsletterOk: "Thank you. You are subscribed to cellar alerts.",
      pages: "Explore",
      legal: "Terms & Legal",
      contact: "Cellar & Pickup",
      pickup: "Free collection by appointment in Liedekerke",
      shippingTitle: "DPD Shipping (~2 days)",
      alcoholWarning: "Drink responsibly. Alcohol sales strictly prohibited under 18.",
    },
    ageGate: {
      badge: "BELGIAN COMPLIANCE · 18+ ONLY",
      title: "Are you of legal drinking age?",
      subtitle: "In accordance with Belgian regulations, access to the WeVino cellar catalog is restricted to visitors aged 18 and over.",
      confirm: "Yes, I am 18 or older",
      deny: "No, leave site",
      deniedMsg: "Sorry, you must be at least 18 years old to browse this wine catalog.",
    },
  },
  de: {
    nav: {
      home: "Startseite",
      catalog: "Weinkeller",
      rare: "Grands Crus",
      horeca: "HoReCa & B2B",
      about: "Über uns",
      contact: "Kontakt",
      cart: "Warenkorb",
      tvac: "Inkl. 21% MwSt.",
      htva: "Exkl. MwSt.",
    },
    announcement: [
      "Klimatisierter Keller Liedekerke · Seit 2007",
      "DPD 48h Versand · Gratis Abholung",
      "Grands Crus ab Lager · Privat & Gewerbe",
    ],
    hero: {
      eyebrow1: "WEVINO · LIEDEKERKE · 2007",
      title1: "Grands Crus.\nDirektpreise.",
      sub1: `${WINE_COUNT} erlesene Cuvées zu fairen Preisen direkt aus unserem klimatisierten Weinkeller.`,
      eyebrow2: "BURGUND & LOIRE",
      title2: "Die Seele großer\nweißer Terroirs.",
      sub2: "Rémi Jobard, Dauvissat, François Cotat: streng limitierte Keller-Allokationen.",
      eyebrow3: "SELTENE ALLOKATIONEN",
      title3: "Jahrgänge für\nSammler.",
      sub3: "Haut-Brion 2010, Cos d'Estournel 2008, Tondonia 2011. Echtbestand und Preise Exkl./Inkl. MwSt.",
      ctaCatalog: "Weinkeller entdecken",
      ctaWhatsApp: "WhatsApp-Beratung",
      kpi1: `${WINE_COUNT} Weine im Echtbestand`,
      kpi2: "DPD-Versand 48 Std. · BE/NL/DE/FR",
      kpi3: "0% Versteckte Gebühren · Direktpreise",
    },
    catalog: {
      eyebrow: "KELLER LIEDEKERKE · LIVE-BESTAND",
      title: "Die Weinkarte",
      titleAccent: "von WeVino",
      subtitle: "Grands Crus und Terroir-Schätze aus klimatisiertem Keller mit transparenter Anzeige Exkl. & Inkl. 21% MwSt.",
      searchPlaceholder: "Suche nach Weingut, Château, Region...",
      viewGrid: "Keller-Karten",
      viewTable: "Sommelier-Tabelle",
      allColors: "Alle Farben",
      allRegions: "Alle Regionen",
      allVintages: "Alle Jahrgänge",
      inStockOnly: "Nur vorrätig",
      rareOnly: "Raritäten (≤3 Fl.)",
      sortFeatured: "Sommelier-Auswahl",
      sortPriceAsc: "Preis aufsteigend",
      sortPriceDesc: "Preis absteigend",
      sortVintageAsc: "Älteste Jahrgänge zuerst",
      sortVintageDesc: "Jüngste Jahrgänge zuerst",
      inclVatLabel: "MwSt. inkl.",
      exclVatLabel: "Exkl. MwSt.",
      bottlesLeft: "Fl. im Keller",
      lastCase: "Letzte Flaschen",
      outOfStock: "Ausverkauft",
      addToCart: "In den Warenkorb",
      added: "Hinzugefügt",
      orderWhatsApp: "1-Klick WhatsApp",
      alertStock: "Verfügbarkeit anfragen",
      colWine: "Flasche & Weingut",
      colRegion: "Region / Appellation",
      colVintage: "Jahrgang",
      colPrice: "Preis",
      colStock: "Verfügbarkeit",
      colAction: "1-Klick-Aktion",
      noResults: "Keine Cuvée entspricht Ihren aktuellen Filtern.",
      resetFilters: "Filter zurücksetzen",
    },
    colors: {
      rouge: "Rotwein",
      blanc: "Weißwein",
      bulles: "Champagner & Schaumwein",
      liquoreux: "Edelsüß",
      rose: "Rosé",
    },
    footer: {
      tagline:
        "Seit über 25 Jahren von großen Weinen begeistert, wählt WeVino seit 2007 Grands Crus und internationale Entdeckungen dank 100% direkter Struktur zu unschlagbaren Preisen aus.",
      newsletterTitle: "Neue Allokationen & Eingänge erhalten",
      newsletterPlaceholder: "Ihre E-Mail-Adresse",
      newsletterOk: "Vielen Dank. Sie erhalten künftig unsere nächsten Allokationen.",
      pages: "Navigation",
      legal: "Informationen & Bedingungen",
      contact: "Keller & Abholung",
      pickup: "Kostenlose Abholung nach Vereinbarung in Liedekerke",
      shippingTitle: "DPD-Versand (~48 Std.)",
      alcoholWarning: "Alkoholmissbrauch schadet der Gesundheit. Verkauf verboten an Personen unter 18 Jahren.",
    },
    ageGate: {
      badge: "BELGISCHES RECHT · AB 18 JAHREN",
      title: "Haben Sie das gesetzliche Mindestalter für Alkoholkonsum erreicht?",
      subtitle: "Gemäß der belgischen Gesetzgebung ist der Zugang zum WeVino-Katalog ausschließlich Volljährigen (ab 18 Jahren) vorbehalten.",
      confirm: "Ja, ich bin 18 Jahre oder älter",
      deny: "Nein, Website verlassen",
      deniedMsg: "Es tut uns leid, Sie müssen mindestens 18 Jahre alt sein, um unsere Weinkarte einzusehen.",
    },
  },
};
