import { WEVINO_WINES, type WineEntry } from "@/lib/data/wines";

export type GuideLocale = "fr" | "nl" | "en" | "de";

export type LocalizedGuideText = Record<GuideLocale, string>;

export type GuideSlug =
  | "bordeaux-grands-crus"
  | "bourgogne-terroirs"
  | "champagne-guide"
  | "conservation-cave-service"
  | "piemont-toscane"
  | "rhone-loire"
  | "magnum-vieillissement"
  | "cadeaux-affaires-horeca";

export interface GuideSection {
  heading: LocalizedGuideText;
  body: LocalizedGuideText;
}

export interface WineGuide {
  slug: GuideSlug;
  category: LocalizedGuideText;
  readingMinutes: number;
  updatedAt: string;
  title: LocalizedGuideText;
  subtitle: LocalizedGuideText;
  metaDescription: LocalizedGuideText;
  intro: LocalizedGuideText;
  sections: GuideSection[];
  checklistTitle: LocalizedGuideText;
  checklist: LocalizedGuideText[];
  shopHref: string;
  filterWines: (wines: WineEntry[]) => WineEntry[];
}

export const WINE_GUIDES: WineGuide[] = [
  {
    slug: "bordeaux-grands-crus",
    category: {
      fr: "Guide Terroir",
      nl: "Terroirgids",
      en: "Terroir Guide",
      de: "Terroir-Leitfaden",
    },
    readingMinutes: 5,
    updatedAt: "2026-12-01",
    title: {
      fr: "Bordeaux : Rive Gauche, Rive Droite & Sauternes",
      nl: "Bordeaux: Linkeroever, Rechteroever & Sauternes",
      en: "Bordeaux: Left Bank, Right Bank & Sauternes",
      de: "Bordeaux: Linkes Ufer, Rechtes Ufer & Sauternes",
    },
    subtitle: {
      fr: "Comprendre les sols de graves, d'argile calcaire et l'art de l'assemblage bordelais.",
      nl: "Inzicht in kiezelgronden, kalkklei en de kunst van de Bordeaux-assemblage.",
      en: "Understanding gravel ridges, clay-limestone plateaus and the art of the Bordeaux blend.",
      de: "Kiesböden, Kalkton-Plateaus und die Kunst der Bordeaux-Assemblage verstehen.",
    },
    metaDescription: {
      fr: "Guide œnologique Bordeaux : différences Rive Gauche (Saint-Julien, Margaux, Pauillac, Saint-Estèphe) vs Rive Droite (Saint-Émilion, Pomerol) et Sauternes, avec nos cuvées en cave.",
      nl: "Bordeaux-wijngids: verschillen tussen Linkeroever (Saint-Julien, Margaux, Pauillac, Saint-Estèphe), Rechteroever (Saint-Émilion, Pomerol) en Sauternes met voorraad.",
      en: "Bordeaux wine guide: Left Bank vs Right Bank terroirs, Saint-Émilion, Pomerol and Sauternes explained alongside live bottles in our Liedekerke cellar.",
      de: "Bordeaux-Weinleitfaden: Linkes Ufer vs. Rechtes Ufer, Saint-Émilion, Pomerol und Sauternes fachlich erklärt mit sofort verfügbaren Flaschen.",
    },
    intro: {
      fr: "Traversé par la Garonne, la Dordogne et l'estuaire de la Gironde, le vignoble bordelais repose sur un dialogue précis entre géologie et assemblage. Chaque rive privilégie un cépage dominant adapté à la nature de son sous-sol et à son régime thermique.",
      nl: "Doorkruist door de Garonne, Dordogne en Gironde steunt Bordeaux op een nauwkeurig samenspel tussen bodemtype en assemblage. Elke oever geeft voorrang aan het druivenras dat het best rijpt op de lokale ondergrond.",
      en: "Divided by the Garonne, Dordogne and Gironde estuary, Bordeaux relies on a clear geological logic: each bank matches its dominant grape variety to the drainage and thermal profile of its soils.",
      de: "Geteilt durch Garonne, Dordogne und Gironde-Mündung folgt das Bordelais einer klaren geologischen Logik: Jedes Ufer verbindet seine Leitrebsorte mit Drainage und Wärmespeicher des Bodens.",
    },
    sections: [
      {
        heading: {
          fr: "La Rive Gauche : croupes de graves et Cabernet Sauvignon",
          nl: "De Linkeroever: kiezelruggen en Cabernet Sauvignon",
          en: "The Left Bank: deep gravel ridges and Cabernet Sauvignon",
          de: "Das Linke Ufer: tiefe Kieskuppen und Cabernet Sauvignon",
        },
        body: {
          fr: "Dans le Médoc (Saint-Estèphe, Pauillac, Saint-Julien, Margaux, Haut-Médoc) et à Pessac-Léognan, les croupes de graves garonnaises assurent un drainage rapide et restituent la chaleur diurne aux racines. Le Cabernet Sauvignon y développe une trame tannique droite, des notes de cassis, de cèdre et de graphite, assouplie par le Merlot.",
          nl: "In de Médoc (Saint-Estèphe, Pauillac, Saint-Julien, Margaux, Haut-Médoc) en Pessac-Léognan zorgen diepe kiezelbanken voor vlotte drainage en warmteopslag. Cabernet Sauvignon levert er een strakke tanninestructuur met cassis, ceder en grafiet, afgerond door Merlot.",
          en: "Across the Médoc (Saint-Estèphe, Pauillac, Saint-Julien, Margaux, Haut-Médoc) and Pessac-Léognan, deep gravel beds promote drainage and retain daytime warmth. Cabernet Sauvignon thrives here, building firm tannins, cassis, cedar and graphite character softened by Merlot.",
          de: "Im Médoc (Saint-Estèphe, Pauillac, Saint-Julien, Margaux, Haut-Médoc) und in Pessac-Léognan sorgen tiefe Kiesbänke für rasche Drainage und Wärmespeicherung. Cabernet Sauvignon entwickelt hier straffe Tannine sowie Noten von Cassis, Zeder und Graphit, abgerundet durch Merlot.",
        },
      },
      {
        heading: {
          fr: "La Rive Droite : argile, calcaire et Merlot en majesté",
          nl: "De Rechteroever: klei, kalksteen en Merlot in de hoofdrol",
          en: "The Right Bank: clay, limestone and expressive Merlot",
          de: "Das Rechte Ufer: Ton, Kalkstein und ausdrucksstarker Merlot",
        },
        body: {
          fr: "À Saint-Émilion et Pomerol, les sols plus frais d'argile bleue, de molasse et de calcaire à astéries conviennent naturellement au Merlot et au Cabernet Franc. Les vins offrent une texture plus charnue dès la jeunesse, avec une belle fraîcheur minérale sur les plateaux calcaires.",
          nl: "In Saint-Émilion en Pomerol bieden koelere bodems van blauwe klei en kalksteen ideale omstandigheden voor Merlot en Cabernet Franc. Deze wijnen tonen vroeger een ronde, fluwelige textuur met frisse kalkmineraliteit.",
          en: "In Saint-Émilion and Pomerol, cooler blue clay and limestone soils favour Merlot and Cabernet Franc. The resulting wines deliver generous, plush mid-palate texture earlier in life while keeping limestone freshness.",
          de: "In Saint-Émilion und Pomerol begünstigen kühlere Böden aus blauem Ton und Kalkstein Merlot und Cabernet Franc. Diese Weine zeigen bereits früher eine füllige, samtige Textur bei präziser Kalkfrische.",
        },
      },
      {
        heading: {
          fr: "Sauternes : l'équilibre de la pourriture noble",
          nl: "Sauternes: het evenwicht van edele rotting",
          en: "Sauternes: the balance of botrytis cinerea",
          de: "Sauternes: das Gleichgewicht der Edelfäule",
        },
        body: {
          fr: "À la confluence du Ciron froid et de la Garonne plus douce, les brumes matinales suivies d'après-midis ensoleillés favorisent le Botrytis cinerea sur Sémillon, Sauvignon Blanc et Muscadelle. Cette concentration naturelle donne des vins liquoreux riches en arômes d'abricot confit et de miel, portés par une acidité indispensable.",
          nl: "Waar de koele Ciron in de Garonne stroomt, stimuleert ochtendmist gevolgd door middagzon Botrytis cinerea op Sémillon, Sauvignon Blanc en Muscadelle. Dit levert complexe edelzoete wijnen op met gekonfijte abrikoos, honing en onmisbare zuren.",
          en: "Where the cool Ciron meets the warmer Garonne, morning mist followed by sunny afternoons fosters Botrytis cinerea on Sémillon, Sauvignon Blanc and Muscadelle. Natural dehydration concentrates apricot, honey and saffron flavours balanced by bright acidity.",
          de: "Wo der kühle Ciron in die wärmere Garonne mündet, fördern Morgennebel und sonnige Nachmittage Botrytis cinerea auf Sémillon, Sauvignon Blanc und Muscadelle. So entstehen komplexe edelsüße Weine mit kandierter Aprikose, Honig und tragender Säure.",
        },
      },
      {
        heading: {
          fr: "Millésimes récents vs bouteilles à maturité",
          nl: "Jonge jaargangen versus rijpe flessen",
          en: "Young vintages versus mature cellar bottles",
          de: "Junge Jahrgänge im Vergleich zu gereiften Flaschen",
        },
        body: {
          fr: "Un Bordeaux jeune (2019–2021) exprime l'éclat du fruit noir et demande une aération généreuse en carafe avant le service. Un millésime plus évolué (2008, 2010, 2016 ou 2017) gagne à être manipulé avec douceur et décanté juste avant le service pour séparer le dépôt naturel sans dissiper les arômes tertiaires.",
          nl: "Een jonge Bordeaux (2019–2021) toont puur donker fruit en vraagt ruime beluchting in karaf. Oudere jaargangen (2008, 2010, 2016 of 2017) verdienen een rustige behandeling en kortstondig decanteren om eventueel depot te scheiden.",
          en: "Younger vintages (2019–2021) highlight primary dark fruit and benefit from generous decanting. Mature bottles (2008, 2010, 2016 or 2017) should stand upright beforehand and be gently decanted off sediment shortly before pouring.",
          de: "Jüngere Jahrgänge (2019–2021) zeigen primäre dunkle Frucht und profitieren von kräftigem Karaffieren. Gereifte Flaschen (2008, 2010, 2016 oder 2017) sollten zuvor ruhig stehen und erst kurz vor dem Genuss behutsam vom Depot dekantiert werden.",
        },
      },
    ],
    checklistTitle: {
      fr: "Repères de service & d'achat Bordeaux",
      nl: "Praktische richtlijnen voor aankoop & service",
      en: "Practical Bordeaux buying & serving checklist",
      de: "Praxis-Checkliste für Einkauf & Service",
    },
    checklist: [
      {
        fr: "Servir les rouges entre 16 °C et 18 °C ; les Sauternes entre 10 °C et 12 °C.",
        nl: "Serveer rode Bordeaux op 16–18 °C; Sauternes op 10–12 °C.",
        en: "Serve red Bordeaux at 16–18 °C; chill Sauternes to 10–12 °C.",
        de: "Roten Bordeaux bei 16–18 °C servieren; Sauternes auf 10–12 °C kühlen.",
      },
      {
        fr: "Carafer les millésimes de moins de 6 ans 1 à 2 heures avant le repas.",
        nl: "Karaffeer jaargangen jonger dan 6 jaar 1 tot 2 uur vóór het serveren.",
        en: "Decant vintages under 6 years old for 1 to 2 hours before dinner.",
        de: "Jahrgänge unter 6 Jahren 1 bis 2 Stunden vor dem Essen karaffieren.",
      },
      {
        fr: "Laisser reposer les flacons de plus de 10 ans verticalement 24 h avant ouverture.",
        nl: "Zet flessen ouder dan 10 jaar 24 uur rechtop voor het openen.",
        en: "Stand bottles over 10 years old upright for 24 hours before opening.",
        de: "Flaschen über 10 Jahre vor dem Öffnen 24 Stunden aufrecht ruhen lassen.",
      },
      {
        fr: "Associer Rive Gauche aux viandes rouges rôties et Rive Droite au gibier à plumes ou aux champignons.",
        nl: "Combineer Linkeroever met gegrild rundvlees en Rechteroever met gevogelte of paddenstoelen.",
        en: "Pair Left Bank with roast beef or lamb, and Right Bank with game birds or mushroom dishes.",
        de: "Linkes Ufer zu geschmortem/gegrilltem Rind und Lamm, Rechtes Ufer zu Federwild oder Pilzgerichten.",
      },
    ],
    shopHref: "/shop?region=Bordeaux",
    filterWines: (wines) => wines.filter((w) => w.region === "Bordeaux"),
  },
  {
    slug: "bourgogne-terroirs",
    category: {
      fr: "Guide Terroir",
      nl: "Terroirgids",
      en: "Terroir Guide",
      de: "Terroir-Leitfaden",
    },
    readingMinutes: 5,
    updatedAt: "2026-12-01",
    title: {
      fr: "Bourgogne : Climats, Chablis, Côte de Beaune & Côte de Nuits",
      nl: "Bourgondië: Climats, Chablis, Côte de Beaune & Côte de Nuits",
      en: "Burgundy: Climats, Chablis, Côte de Beaune & Côte de Nuits",
      de: "Burgund: Climats, Chablis, Côte de Beaune & Côte de Nuits",
    },
    subtitle: {
      fr: "Lire la hiérarchie parcellaire du Chardonnay et du Pinot Noir du nord au sud.",
      nl: "De perceelsindeling van Chardonnay en Pinot Noir van noord naar zuid begrijpen.",
      en: "Reading Burgundy's parcel hierarchy for Chardonnay and Pinot Noir from north to south.",
      de: "Die Parzellenhierarchie von Chardonnay und Pinot Noir von Nord nach Süd verstehen.",
    },
    metaDescription: {
      fr: "Comprendre les Climats de Bourgogne : Chablis, Meursault, Saint-Aubin, Nuits-Saint-Georges, Rully et Givry. Conseils de service et sélection en cave.",
      nl: "Begrijp de Climats van Bourgondië: Chablis, Meursault, Saint-Aubin, Nuits-Saint-Georges, Rully en Givry. Serveertips en actuele voorraad.",
      en: "Understand Burgundy Climats across Chablis, Meursault, Saint-Aubin, Nuits-Saint-Georges, Rully and Givry, paired with cellar stock.",
      de: "Burgunds Climats verstehen: Chablis, Meursault, Saint-Aubin, Nuits-Saint-Georges, Rully und Givry mit Serviertipps und Lagerbestand.",
    },
    intro: {
      fr: "En Bourgogne, le cépage s'efface devant le lieu : presque tous les grands blancs sont issus du Chardonnay et les grands rouges du Pinot Noir. La diversité des expressions provient de l'exposition des coteaux, de la teneur en calcaire et en marnes, et du découpage historique en Climats.",
      nl: "In Bourgondië staat niet het druivenras maar de wijngaard centraal: vrijwel alle grote witte wijnen zijn Chardonnay en de rode Pinot Noir. De nuances ontstaan door expositie, kalk- en mergelgehalte en de historische indeling in Climats.",
      en: "In Burgundy, site speaks louder than variety: white wines showcase Chardonnay and reds showcase Pinot Noir. Subtle shifts in slope aspect, limestone-marl proportions and vineyard microclimate define each Climat.",
      de: "Im Burgund steht die Lage über der Rebsorte: Weißweine bestehen fast ausschließlich aus Chardonnay, Rotweine aus Pinot Noir. Hangneigung, Kalk-Mergel-Anteil und die historische Parzellierung in Climats prägen jedes Gewächs.",
    },
    sections: [
      {
        heading: {
          fr: "Chablis : marnes kimméridgiennes et pureté saline",
          nl: "Chablis: kimmeridgekalk en zilte zuiverheid",
          en: "Chablis: Kimmeridgian limestone and saline precision",
          de: "Chablis: Kimmeridge-Kalk und salzige Präzision",
        },
        body: {
          fr: "Situé au nord de la région, Chablis repose sur des marnes kimméridgiennes riches en fossiles marins. L'élevage souvent discret en fût neutre ou en cuve préserve une tension citronnée, des notes de pierre blanche et une finale incisive, particulièrement affirmées sur les Premiers Crus comme Montée de Tonnerre, Vaillons ou Montmains.",
          nl: "In het noorden van Bourgondië rust Chablis op kimmeridgemergel vol fossiele oesterschelpjes. Een terughoudende opvoeding bewaart de citrustension, natte steen en strakke mineraliteit van Premiers Crus zoals Montée de Tonnerre, Vaillons en Montmains.",
          en: "In northern Burgundy, Chablis grows on fossil-rich Kimmeridgian marl. Restrained cellar aging preserves brisk citrus tension, wet stone and laser-like precision in Premier Cru sites such as Montée de Tonnerre, Vaillons and Montmains.",
          de: "Im Norden Burgunds wurzelt Chablis auf fossilreichem Kimmeridge-Mergel. Ein zurückhaltender Ausbau bewahrt Zitrusspannung, kühle Steinmineralität und straffe Länge in Premiers Crus wie Montée de Tonnerre, Vaillons oder Montmains.",
        },
      },
      {
        heading: {
          fr: "Côte de Beaune : Meursault, Saint-Aubin et le grand Chardonnay",
          nl: "Côte de Beaune: Meursault, Saint-Aubin en grote Chardonnay",
          en: "Côte de Beaune: Meursault, Saint-Aubin and textured Chardonnay",
          de: "Côte de Beaune: Meursault, Saint-Aubin und tiefgründiger Chardonnay",
        },
        body: {
          fr: "Plus au sud, les terroirs de Meursault et Saint-Aubin associent élevage sur lies en pièces bourguignonnes et sous-sols calcaires fracturés. Les cuvées gagnent en ampleur — noisette grillée, poire fraîche, beurre fin — tout en conservant une colonne vertébrale minérale qui autorise plusieurs années de garde.",
          nl: "Zuidelijker combineren Meursault en Saint-Aubin rijping op de droesem in eiken vaten met gebroken kalksteen. Dit geeft diepte — geroosterde hazelnoot, witte perzik en zachte boter — zonder aan spanning in te boeten.",
          en: "Further south, Meursault and Saint-Aubin combine barrel fermentation and lees contact with fractured limestone subsoils. Wines gain richness—toasted hazelnut, orchard fruit and supple texture—without losing mineral cut.",
          de: "Weiter südlich verbinden Meursault und Saint-Aubin den Ausbau auf der Feinhefe im Holzfass mit zerklüftetem Kalkstein. Dadurch entstehen Fülle, geröstete Haselnuss und Kernobst bei zugleich straffer mineralischer Struktur.",
        },
      },
      {
        heading: {
          fr: "Côte de Nuits & Côte Chalonnaise : finesse du Pinot Noir",
          nl: "Côte de Nuits & Côte Chalonnaise: verfijning van Pinot Noir",
          en: "Côte de Nuits & Côte Chalonnaise: nuances of Pinot Noir",
          de: "Côte de Nuits & Côte Chalonnaise: Nuancen des Pinot Noir",
        },
        body: {
          fr: "De Morey-Saint-Denis et Nuits-Saint-Georges à Savigny-lès-Beaune, Rully, Givry et Maranges, le Pinot Noir traduit fidèlement la structure de son terroir : plus épicé et terrien en Côte de Nuits, souvent plus souple et accessible jeune en Côte Chalonnaise, tout en vieillissant harmonieusement sur 8 à 15 ans pour les Premiers Crus.",
          nl: "Van Morey-Saint-Denis en Nuits-Saint-Georges tot Savigny-lès-Beaune, Rully, Givry en Maranges weerspiegelt Pinot Noir zijn herkomst: kruidiger en dieper in de Côte de Nuits, vlotter in de Côte Chalonnaise, met mooi bewaarpotentieel voor 1ers Crus.",
          en: "From Morey-Saint-Denis and Nuits-Saint-Georges to Savigny-lès-Beaune, Rully, Givry and Maranges, Pinot Noir mirrors site character: structured and earthy in the Côte de Nuits, supple and vibrant in the Côte Chalonnaise, with 8–15 years of evolution in Premier Cru bottlings.",
          de: "Von Morey-Saint-Denis und Nuits-Saint-Georges über Savigny-lès-Beaune bis Rully, Givry und Maranges spiegelt Pinot Noir sein Terroir wider: würzig und tief in der Côte de Nuits, geschmeidig in der Côte Chalonnaise, mit hohem Reifepotenzial bei Premiers Crus.",
        },
      },
    ],
    checklistTitle: {
      fr: "Conseils pratiques pour déguster la Bourgogne",
      nl: "Praktische tips voor het schenken van Bourgogne",
      en: "Practical tips for enjoying Burgundy",
      de: "Praxistipps für den Burgunder-Genuss",
    },
    checklist: [
      {
        fr: "Éviter le sur-refroidissement des grands blancs : viser 11–13 °C pour Meursault et 9–11 °C pour Chablis.",
        nl: "Serveer grote witte Bourgogne niet te koud: 11–13 °C voor Meursault, 9–11 °C voor Chablis.",
        en: "Avoid over-chilling white Burgundy: aim for 11–13 °C for Meursault and 9–11 °C for Chablis.",
        de: "Weiße Burgunder nicht zu kalt servieren: 11–13 °C für Meursault, 9–11 °C für Chablis.",
      },
      {
        fr: "Utiliser un verre à calice large en forme de tulipe évasée pour ouvrir le bouquet du Pinot Noir et du Chardonnay.",
        nl: "Kies een ruim tulpvormig Bourgogneglas om de fijne aroma's van Pinot Noir en Chardonnay te ontplooien.",
        en: "Use a wide-bowled Burgundy glass so delicate Pinot Noir and Chardonnay aromatics can open.",
        de: "Ein bauchiges Burgunderglas verwenden, damit sich die feine Aromatik entfalten kann.",
      },
      {
        fr: "Servir les Pinot Noir entre 15 °C et 16,5 °C et privilégier une simple mise au verre plutôt qu'un carafage prolongé sur les millésimes âgés.",
        nl: "Schenk Pinot Noir op 15–16,5 °C en verkies rustige beluchting in het glas bij oudere jaargangen.",
        en: "Pour Pinot Noir at 15–16.5 °C and let older vintages breathe gently in the glass rather than vigorous decanting.",
        de: "Pinot Noir bei 15–16,5 °C ausschenken und ältere Jahrgänge behutsam im Glas atmen lassen.",
      },
      {
        fr: "Explorer Rully, Givry et Saint-Aubin pour découvrir des Premiers Crus précis à tarifs directs.",
        nl: "Ontdek Rully, Givry en Saint-Aubin voor precieze Premiers Crus met sterke prijs-kwaliteit.",
        en: "Explore Rully, Givry and Saint-Aubin for site-driven Premier Cru character at direct pricing.",
        de: "Rully, Givry und Saint-Aubin bieten präzise Premiers Crus mit starkem Preis-Genuss-Verhältnis.",
      },
    ],
    shopHref: "/shop?region=Bourgogne",
    filterWines: (wines) => wines.filter((w) => w.region === "Bourgogne"),
  },
  {
    slug: "champagne-guide",
    category: {
      fr: "Guide Effervescents",
      nl: "Mousserende Gids",
      en: "Sparkling Guide",
      de: "Schaumwein-Leitfaden",
    },
    readingMinutes: 4,
    updatedAt: "2026-12-01",
    title: {
      fr: "Champagne : terroirs crayeux, méthode traditionnelle & service",
      nl: "Champagne: krijtbodems, traditionele methode & serveerkunst",
      en: "Champagne: chalk terroirs, traditional method & service",
      de: "Champagne: Kreideböden, klassische Flaschengärung & Service",
    },
    subtitle: {
      fr: "Comprendre les trois cépages champenois, la prise de mousse en bouteille et la température idéale.",
      nl: "Inzicht in de drie champagnedruiven, tweede gisting op fles en ideale schenktemperatuur.",
      en: "Understanding Champagne's three key grapes, bottle fermentation and ideal glassware.",
      de: "Die drei Champagne-Rebsorten, Flaschengärung und die richtige Glaswahl verstehen.",
    },
    metaDescription: {
      fr: "Guide Champagne : rôle du Chardonnay, Pinot Noir et Pinot Meunier, sols crayeux, vieillissement sur lattes et conseils de dégustation.",
      nl: "Champagnegids: rol van Chardonnay, Pinot Noir en Pinot Meunier, krijtbodems, rijping op fles en serveertips.",
      en: "Champagne guide covering Chardonnay, Pinot Noir and Pinot Meunier, chalk soils, lees aging and serving temperature.",
      de: "Champagne-Leitfaden über Chardonnay, Pinot Noir und Pinot Meunier, Kreideböden, Hefelager und ideale Serviertemperatur.",
    },
    intro: {
      fr: "Au nord-est de la France, le climat frais et le sous-sol de craie à bélemnites confèrent au Champagne une acidité naturelle et une finesse d'effervescence uniques. La maîtrise de l'assemblage et du vieillissement sur lies en caves fraîches façonne l'équilibre entre vivacité et rondeur.",
      nl: "In Noordoost-Frankrijk zorgen het koele klimaat en de belemnietenkrijtbodem voor een uitgesproken frisheid en fijne pareling. De assemblage en de rijping op de droesem in koele kelders bepalen de balans tussen spanning en brioche.",
      en: "In northern France, a cool climate and deep belemnite chalk subsoils yield natural acidity and fine effervescence. Careful blending and prolonged lees aging in cool cellars create balance between tension and brioche depth.",
      de: "Im Nordosten Frankreichs verleihen das kühle Klima und tiefe Kreideböden dem Champagner seine natürliche Säure und feine Perlage. Assemblage und Hefelager in kühlen Kellern schaffen Balance zwischen Frische und Brioche-Schmelz.",
    },
    sections: [
      {
        heading: {
          fr: "L'équilibre des trois cépages majeurs",
          nl: "De balans van de drie belangrijkste druivenrassen",
          en: "The balance of Champagne's three classic grapes",
          de: "Das Zusammenspiel der drei klassischen Rebsorten",
        },
        body: {
          fr: "Le Chardonnay apporte finesse florale, fraîcheur citronnée et aptitude au vieillissement ; le Pinot Noir offre structure, longueur et fruit rouge ; le Pinot Meunier enrichit l'assemblage d'une rondeur accessible et d'un bouquet fruité immédiat.",
          nl: "Chardonnay brengt florale elegantie, citrusfrisheid en bewaarspanning; Pinot Noir geeft ruggengraat, lengte en rood fruit; Pinot Meunier voegt souplesse en directe fruitigheid toe.",
          en: "Chardonnay contributes floral lift, citrus energy and longevity; Pinot Noir provides structure, length and red-berry depth; Pinot Meunier adds approachable mid-palate suppleness and immediate fruit.",
          de: "Chardonnay liefert florale Eleganz, Zitrusfrische und Reifepotenzial; Pinot Noir sorgt für Struktur, Länge und rote Frucht; Pinot Meunier schenkt Geschmeidigkeit und zugängliche Frucht.",
        },
      },
      {
        heading: {
          fr: "La prise de mousse et l'élevage sur lattes",
          nl: "Tweede gisting op fles en rijping op lattes",
          en: "Second fermentation and cellar lees aging",
          de: "Zweite Gärung in der Flasche und Hefelager",
        },
        body: {
          fr: "Selon la méthode traditionnelle, une seconde fermentation s'effectue directement dans la bouteille close grâce à la liqueur de tirage. Le contact prolongé avec les lies fines (autolyse des levures) développe les arômes caractéristiques de brioche toastée et de noisette tout en affinant la bulle.",
          nl: "Volgens de traditionele methode vindt de tweede gisting plaats in de gesloten fles. Langdurig contact met de fijne gisten (autolyse) ontwikkelt tonen van geroosterde brioche en hazelnoot en verfijnt de mousse.",
          en: "Under the traditional method, second fermentation takes place inside the sealed bottle. Extended contact with spent yeast cells (autolysis) builds toasted brioche and hazelnut notes while refining the mousse.",
          de: "Bei der klassischen Flaschengärung findet die zweite Gärung direkt in der verschlossenen Flasche statt. Langer Hefekontakt (Autolyse) erzeugt Noten von gerösteter Brioche und Haselnuss und verfeinert die Perlage.",
        },
      },
      {
        heading: {
          fr: "Température, verre et gastronomie",
          nl: "Temperatuur, glaswerk en gastronomie",
          en: "Temperature, glassware and table pairings",
          de: "Temperatur, Glasform und Speisebegleitung",
        },
        body: {
          fr: "Servir un Champagne trop glacé fige ses arômes. Entre 8 °C et 10 °C dans un verre à vin blanc tulipe — plutôt qu'une flûte étroite — il exprime autant sa fraîcheur crayeuse que sa texture briochée, permettant de l'accompagner des huîtres aux poissons nobles et au comté affiné.",
          nl: "Te koud geserveerde Champagne sluit zijn aroma's af. Op 8–10 °C in een tulpvormig witwijnglas — liever dan een smalle flûte — komen zowel krijtmineraliteit als brioche tot hun recht bij oesters, coquilles of gerijpte Comté.",
          en: "Over-chilling mutes Champagne's aromatics. Served at 8–10 °C in a tulip white-wine glass rather than a narrow flute, both chalky salinity and brioche nuance shine alongside oysters, scallops or aged Comté.",
          de: "Zu stark gekühlter Champagner verschließt seine Aromatik. Bei 8–10 °C in einem tulpenförmigen Weißweinglas statt einer engen Flöte entfalten sich Kreidemineralität und Brioche ideal zu Austern, Jakobsmuscheln oder gereiftem Comté.",
        },
      },
    ],
    checklistTitle: {
      fr: "Checklist de service du Champagne",
      nl: "Serveerchecklist voor Champagne",
      en: "Champagne serving checklist",
      de: "Checkliste für den Champagne-Service",
    },
    checklist: [
      {
        fr: "Refroidir lentement au réfrigérateur (3–4 h) ou 25 minutes dans un seau moitié eau, moitié glace.",
        nl: "Koel rustig 3–4 uur in de koelkast of 25 minuten in een ijsemmer met half water, half ijs.",
        en: "Chill gradually for 3–4 hours in the fridge or 25 minutes in an ice-and-water bucket.",
        de: "Schonend 3–4 Stunden im Kühlschrank oder 25 Minuten im Eis-Wasser-Bad kühlen.",
      },
      {
        fr: "Viser 8–10 °C à l'ouverture ; éviter le congélateur qui choque le vin.",
        nl: "Mik op 8–10 °C bij het openen; vermijd de diepvries.",
        en: "Target 8–10 °C at pouring; avoid freezing compartments.",
        de: "8–10 °C beim Öffnen anpeilen; das Gefrierfach vermeiden.",
      },
      {
        fr: "Tenir le bouchon fermement et faire pivoter la bouteille en douceur pour préserver le gaz dissous.",
        nl: "Houd de kurk vast en draai rustig aan de fles om het koolzuur subtiel te bewaren.",
        en: "Hold the cork firmly and turn the bottle slowly to preserve fine carbonation.",
        de: "Korken festhalten und die Flasche behutsam drehen, um die feine Kohlensäure zu bewahren.",
      },
      {
        fr: "Conserver les bouteilles couchées à l'abri de la lumière et des variations thermiques.",
        nl: "Bewaar flessen liggend, donker en bij constante temperatuur.",
        en: "Store bottles horizontally away from light and temperature swings.",
        de: "Flaschen liegend, dunkel und bei konstanter Temperatur lagern.",
      },
    ],
    shopHref: "/shop?region=Champagne",
    filterWines: (wines) => wines.filter((w) => w.region === "Champagne"),
  },
  {
    slug: "conservation-cave-service",
    category: {
      fr: "Cave & Service",
      nl: "Kelder & Service",
      en: "Cellar & Service",
      de: "Keller & Service",
    },
    readingMinutes: 5,
    updatedAt: "2026-12-01",
    title: {
      fr: "Conservation en cave, températures & art du carafage",
      nl: "Kelderbewaring, serveertemperaturen & karafgebruik",
      en: "Cellar storage, serving temperatures & decanting",
      de: "Kellerlagerung, Serviertemperaturen & Dekantieren",
    },
    subtitle: {
      fr: "Les paramètres physiques qui protègent les grands millésimes et les bonnes pratiques à l'ouverture.",
      nl: "De fysieke parameters die grote jaargangen beschermen en de juiste aanpak bij het openen.",
      en: "The physical conditions that preserve fine vintages and best practices when opening.",
      de: "Die physikalischen Bedingungen für reifende Weine und der richtige Umgang beim Öffnen.",
    },
    metaDescription: {
      fr: "Comment conserver vos grands vins (11–13 °C, hygrométrie 70–75%, obscurité) et quand carafer ou décanter selon l'âge du millésime.",
      nl: "Hoe bewaart u topwijnen (11–13 °C, 70–75% luchtvochtigheid, duisternis) en wanneer karafferen of decanteren naargelang de leeftijd.",
      en: "How to store fine wines (11–13 °C, 70–75% humidity, darkness) and when to aerate young wines vs decant mature vintages.",
      de: "Wie Sie Spitzenweine lagern (11–13 °C, 70–75 % Luftfeuchtigkeit, Dunkelheit) und wann junge vs. gereifte Jahrgänge dekantiert werden.",
    },
    intro: {
      fr: "La longévité d'un vin dépend autant de la qualité de son terroir que des conditions dans lesquelles il repose entre sa mise en bouteille et sa dégustation. Chez WeVino à Liedekerke, chaque flacon est conservé en cave climatisée avant expédition.",
      nl: "De levensduur van een wijn hangt evenzeer af van zijn herkomst als van de bewaaromstandigheden tussen botteling en schenken. Bij WeVino in Liedekerke rust elke fles in een geklimatiseerde kelder.",
      en: "A bottle's evolution depends just as much on storage environment as on vineyard origin. At WeVino in Liedekerke, every cuvée rests in temperature-controlled cellar conditions prior to dispatch.",
      de: "Die Entwicklung eines Weins hängt ebenso von den Lagerbedingungen wie vom Terroir ab. Bei WeVino in Liedekerke lagert jede Flasche vor dem Versand in einem klimatisierten Keller.",
    },
    sections: [
      {
        heading: {
          fr: "Les 4 piliers d'une cave saine",
          nl: "De 4 pijlers van een optimale wijnkelder",
          en: "The 4 pillars of cellar conservation",
          de: "Die 4 Säulen optimaler Weinlagerung",
        },
        body: {
          fr: "Une température stable entre 11 °C et 13 °C assure une maturation lente et régulière ; une hygrométrie de 70 à 75 % évite le dessèchement des bouchons en liège ; l'obscurité totale protège contre les goûts de lumière ; enfin, l'absence de vibrations et d'odeurs fortes préserve la pureté aromatique.",
          nl: "Een constante temperatuur tussen 11 °C en 13 °C vertraagt de rijping gelijkmatig; 70–75% luchtvochtigheid voorkomt uitdroging van natuurkurk; volledige duisternis en het vermijden van trillingen en vreemde geuren beschermen het bouquet.",
          en: "A steady 11–13 °C temperature keeps maturation gradual; 70–75% relative humidity prevents natural corks from drying; total darkness blocks UV light-strike; and zero vibration or strong odours safeguard aromatic purity.",
          de: "Konstante 11–13 °C ermöglichen eine langsame Reifung; 70–75 % Luftfeuchtigkeit halten Naturkorken elastisch; Dunkelheit verhindert Lichtgeschmack; Ruhe und Geruchsfreiheit bewahren die Aromatik.",
        },
      },
      {
        heading: {
          fr: "Carafer un vin jeune vs décanter un millésime mature",
          nl: "Een jonge wijn karafferen versus een rijp jaar decanteren",
          en: "Aerating young wines vs decanting mature bottles",
          de: "Junge Weine karaffieren vs. reife Jahrgänge dekantieren",
        },
        body: {
          fr: "Sur un rouge jeune et structuré, un passage vigoureux en carafe large pendant 1 à 2 heures oxygène le vin et assouplit la trame tannique. À l'inverse, sur un millésime âgé (antérieur à 2018) ou un Pinot Noir délicat, il convient de décanter lentement à la lumière d'une bougie ou d'une lampe juste avant le service pour retenir le dépôt sans oxyder les arômes tertiaires.",
          nl: "Bij een jonge, krachtige rode wijn verzacht 1 à 2 uur ruim karafferen de tannines. Bij rijpere jaargangen (2018 en ouder) of delicate Pinot Noir volstaat voorzichtig decanteren kort vóór het serveren om het depot in de fles te laten.",
          en: "Vigorous decanting for 1–2 hours opens up young, tannic reds. For mature vintages (2018 and earlier) or delicate Pinot Noir, pour slowly against a light source right before serving solely to separate sediment while preserving fragile tertiary nuances.",
          de: "Kräftige junge Rotweine öffnen sich durch 1–2 Stunden in einer breiten Karaffe. Bei gereiften Jahrgängen (2018 und älter) oder feinem Pinot Noir dekantiert man erst kurz vor dem Servieren langsam gegen eine Lichtquelle, um das Depot zurückzuhalten.",
        },
      },
      {
        heading: {
          fr: "Maîtriser la température dans le verre",
          nl: "De juiste temperatuur in het glas",
          en: "Managing temperature in the glass",
          de: "Die richtige Temperatur im Glas",
        },
        body: {
          fr: "La température ambiante d'une salle à manger (21–23 °C) est trop élevée pour les vins rouges, accentuant l'alcool au détriment du fruit. Visez 15–16 °C pour les rouges fins (Pinot Noir, Loire) et 16–18 °C pour les grands assemblages structurés (Bordeaux, Rhône, Barolo, Brunello), sachant que le vin gagne rapidement 1 à 2 °C une fois servi.",
          nl: "Kamertemperatuur (21–23 °C) is te warm voor rode wijn en benadrukt de alcohol. Schenk fijne rode wijnen op 15–16 °C en gestructureerde bewaarwijnen op 16–18 °C, aangezien de wijn in het glas snel opwarmt.",
          en: "Modern room temperature (21–23 °C) makes reds taste hot and alcohol-forward. Aim for 15–16 °C for lighter reds (Pinot Noir, Loire) and 16–18 °C for structured cellar reds, knowing the wine warms 1–2 °C quickly in the glass.",
          de: "Moderne Raumtemperatur (21–23 °C) lässt Rotwein schnell alkoholbetont wirken. Ideal sind 15–16 °C für feine Rotweine (Pinot Noir, Loire) und 16–18 °C für strukturierte Gewächse, da sich der Wein im Glas rasch erwärmt.",
        },
      },
    ],
    checklistTitle: {
      fr: "Mémo pratique cave & service",
      nl: "Praktische kelder- & servicegids",
      en: "Cellar & service quick reference",
      de: "Kurzcheck Keller & Service",
    },
    checklist: [
      {
        fr: "Stockage longue durée : 11–13 °C, 70–75 % d'humidité, bouteilles couchées dans l'obscurité.",
        nl: "Langdurige bewaring: 11–13 °C, 70–75% vochtigheid, flessen liggend en donker.",
        en: "Long-term storage: 11–13 °C, 70–75% humidity, bottles horizontal in the dark.",
        de: "Langzeitlagerung: 11–13 °C, 70–75 % Luftfeuchtigkeit, Flaschen liegend im Dunkeln.",
      },
      {
        fr: "Champagne & blancs vifs : 8–11 °C · Grands blancs structurés : 11–13 °C.",
        nl: "Champagne & frisse witte wijnen: 8–11 °C · Rijke witte wijnen: 11–13 °C.",
        en: "Champagne & crisp whites: 8–11 °C · Textured whites: 11–13 °C.",
        de: "Champagne & frische Weißweine: 8–11 °C · Kräftige Weißweine: 11–13 °C.",
      },
      {
        fr: "Rouges souples / Pinot Noir : 15–16 °C · Rouges de garde : 16–18 °C.",
        nl: "Elegante rode wijnen / Pinot Noir: 15–16 °C · Krachtige bewaarwijnen: 16–18 °C.",
        en: "Supple reds / Pinot Noir: 15–16 °C · Structured cellar reds: 16–18 °C.",
        de: "Feine Rotweine / Pinot Noir: 15–16 °C · Kräftige Lagerweine: 16–18 °C.",
      },
      {
        fr: "Après réception d'un colis DPD, laisser reposer les bouteilles 48 h avant ouverture.",
        nl: "Laat flessen na een DPD-levering bij voorkeur 48 uur rusten alvorens ze te openen.",
        en: "Allow bottles delivered by courier to rest for 48 hours before uncorking.",
        de: "Flaschen nach dem Paketversand idealerweise 48 Stunden vor dem Öffnen ruhen lassen.",
      },
    ],
    shopHref: "/shop",
    filterWines: (wines) =>
      wines.filter(
        (w) => (typeof w.vintage === "number" && w.vintage <= 2018) || Boolean(w.isRare)
      ),
  },
  {
    slug: "piemont-toscane",
    category: {
      fr: "Guide Terroir",
      nl: "Terroirgids",
      en: "Terroir Guide",
      de: "Terroir-Leitfaden",
    },
    readingMinutes: 5,
    updatedAt: "2026-12-01",
    title: {
      fr: "Italie : Piémont, Toscane, Vénétie & Sicile",
      nl: "Italië: Piemonte, Toscane, Veneto & Sicilië",
      en: "Italy: Piedmont, Tuscany, Veneto & Sicily",
      de: "Italien: Piemont, Toskana, Venetien & Sizilien",
    },
    subtitle: {
      fr: "Nebbiolo de Barolo, Sangiovese de Brunello & Chianti Classico, plus Amarone et cuvées méditerranéennes.",
      nl: "Nebbiolo uit Barolo, Sangiovese uit Brunello & Chianti Classico, Amarone en Zuid-Italiaanse terroirs.",
      en: "Piedmont Nebbiolo, Tuscan Sangiovese across Brunello and Chianti Classico, plus Veneto Amarone.",
      de: "Nebbiolo aus Barolo, Sangiovese aus Brunello & Chianti Classico sowie Amarone aus Venetien.",
    },
    metaDescription: {
      fr: "Guide des grands vins italiens : Barolo, Brunello di Montalcino, Chianti Classico Gran Selezione, Valpolicella Ripasso, Amarone et Toscane blanche.",
      nl: "Gids voor Italiaanse topwijnen: Barolo, Brunello di Montalcino, Chianti Classico Gran Selezione, Valpolicella Ripasso en Amarone.",
      en: "Guide to classic Italian wines: Barolo, Brunello di Montalcino, Chianti Classico Gran Selezione, Amarone and Tuscan whites.",
      de: "Leitfaden zu italienischen Klassikern: Barolo, Brunello di Montalcino, Chianti Classico Gran Selezione, Valpolicella Ripasso und Amarone.",
    },
    intro: {
      fr: "La force de la viticulture italienne tient à la richesse de ses cépages autochtones enracinés dans des terroirs contrastés. Du brouillard automnal des Langhe aux collines de galestro toscanes et aux séchages traditionnels de Vénétie, chaque appellation offre une signature inimitable à table.",
      nl: "De kracht van Italië ligt in zijn inheemse druivenrassen en sterk uiteenlopende terroirs. Van de herfstnevel in de Langhe tot de Toscaanse galestro-heuvels en de appassimento-traditie in Veneto biedt elke herkomst een eigen gastronomisch profiel.",
      en: "Italy's wine heritage rests on indigenous grape varieties shaped by dramatic topography—from Piedmont's misty Langhe hills to Tuscany's galestro slopes and Veneto's traditional grape-drying lofts.",
      de: "Die Stärke des italienischen Weinbaus liegt in seinen autochthonen Rebsorten und kontrastreichen Terroirs – vom Herbstnebel der Langhe über toskanische Galestro-Hügel bis zur Appassimento-Tradition in Venetien.",
    },
    sections: [
      {
        heading: {
          fr: "Le Piémont : Barolo et l'exigence du Nebbiolo",
          nl: "Piemonte: Barolo en de adel van Nebbiolo",
          en: "Piedmont: Barolo and the precision of Nebbiolo",
          de: "Piemont: Barolo und die Präzision des Nebbiolo",
        },
        body: {
          fr: "À Barolo, le Nebbiolo donne des vins à la robe grenat translucide mais à l'architecture remarquable : acidité vive, tanins nobles et bouquet complexe de rose séchée, cerise griotte, goudron et épices. Le passage de quelques années en bouteille révèle toute sa finesse.",
          nl: "In Barolo levert Nebbiolo wijnen met een doorschijnende granaatrode kleur maar indrukwekkende structuur: levendige zuren, fijne tannines en aroma's van gedroogde roos, kers en specerijen.",
          en: "In Barolo, Nebbiolo produces translucent garnet wines of remarkable inner architecture: brisk acidity, firm fine-grained tannins and complex aromas of dried rose, sour cherry and savoury spice.",
          de: "In Barolo ergibt Nebbiolo Weine von hell leuchtendem Granatrot und großer Struktur: lebendige Säure, feinkörnige Tannine und ein komplexes Bouquet aus getrockneter Rose, Sauerkirsche und Gewürzen.",
        },
      },
      {
        heading: {
          fr: "La Toscane : Chianti Classico, Brunello di Montalcino et blancs de caractère",
          nl: "Toscane: Chianti Classico, Brunello di Montalcino en Toscaans wit",
          en: "Tuscany: Chianti Classico, Brunello di Montalcino and white Toscana",
          de: "Toskana: Chianti Classico, Brunello di Montalcino und charaktervoller Weißwein",
        },
        body: {
          fr: "En Toscane centrale, le Sangiovese s'exprime avec tension et notes de cerise rouge, thym et tabac blond en Chianti Classico (Riserva et Gran Selezione), puis gagne en ampleur et profondeur à Montalcino (Brunello di Montalcino). Des cuvées comme Boggina Bianco de Petrolo illustrent également le potentiel de garde du Trebbiano Toscano vinifié avec soin.",
          nl: "In Centraal-Toscane toont Sangiovese zich verfijnd en kruidig in Chianti Classico (Riserva en Gran Selezione) en krachtiger en dieper als Brunello di Montalcino. Cuvées zoals Petrolo Boggina Bianco bewijzen bovendien het potentieel van Trebbiano Toscano.",
          en: "Across central Tuscany, Sangiovese delivers vibrant cherry, wild herb and savoury tension in Chianti Classico (Riserva and Gran Selezione), gaining deeper concentration in Brunello di Montalcino. Wines like Petrolo Boggina Bianco also highlight age-worthy Tuscan whites.",
          de: "In der Zentraltoskana zeigt Sangiovese im Chianti Classico (Riserva und Gran Selezione) frische Kirsche, Kräuter und Spannung, bevor er in Montalcino als Brunello größere Tiefe erreicht. Cuvées wie Petrolos Boggina Bianco zeigen zudem das Potenzial toskanischer Weißweine.",
        },
      },
      {
        heading: {
          fr: "Vénétie & Sicile : Valpolicella, Amarone et terroirs insulaires",
          nl: "Veneto & Sicilië: Valpolicella, Amarone en mediterrane diepte",
          en: "Veneto & Sicily: Valpolicella, Amarone and Mediterranean character",
          de: "Venetien & Sizilien: Valpolicella, Amarone und mediterrane Tiefe",
        },
        body: {
          fr: "En Vénétie, la méthode du passerillage (appassimento) sur Corvina, Rondinella et Molinara donne des Amarone veloutés et intenses ainsi que des Valpolicella Ripasso structurés. Plus au sud, la Sicile apporte une expression solaire et épicée des cépages méditerranéens.",
          nl: "In Veneto levert het indrogen van Corvina, Rondinella en Molinara (appassimento) geconcentreerde Amarone en gestructureerde Valpolicella Ripasso. Sicilië voegt daar kruidige, mediterrane intensiteit aan toe.",
          en: "In Veneto, air-drying Corvina, Rondinella and Molinara grapes (appassimento) produces velvety Amarone and richly textured Valpolicella Ripasso, while Sicily brings sunlit spice and Mediterranean depth.",
          de: "In Venetien entstehen durch das Trocknen von Corvina, Rondinella und Molinara (Appassimento) samtige Amarone und strukturierte Valpolicella Ripasso, während Sizilien würzige, mediterrane Ausdruckskraft beisteuert.",
        },
      },
    ],
    checklistTitle: {
      fr: "Repères de dégustation des vins italiens",
      nl: "Serveertips voor Italiaanse klassiekers",
      en: "Italian cellar & pairing checklist",
      de: "Checkliste für italienische Klassiker",
    },
    checklist: [
      {
        fr: "Prévoir 1 à 2 heures d'aération pour Barolo et Brunello di Montalcino ; servir autour de 16–18 °C.",
        nl: "Geef Barolo en Brunello di Montalcino 1 tot 2 uur lucht; serveer rond 16–18 °C.",
        en: "Give Barolo and Brunello di Montalcino 1–2 hours of air and serve at 16–18 °C.",
        de: "Barolo und Brunello di Montalcino 1–2 Stunden belüften und bei 16–18 °C servieren.",
      },
      {
        fr: "L'acidité naturelle du Sangiovese et du Nebbiolo s'accorde idéalement avec les plats à base de tomate, d'huile d'olive, de truffe ou de viande braisée.",
        nl: "De natuurlijke zuren van Sangiovese en Nebbiolo passen perfect bij tomaat, olijfolie, truffel en stoofgerechten.",
        en: "Sangiovese and Nebbiolo acidity shines alongside tomato sauces, olive oil, truffle and braised meats.",
        de: "Die lebendige Säure von Sangiovese und Nebbiolo harmoniert ideal mit Tomate, Olivenöl, Trüffel und Schmorgerichten.",
      },
      {
        fr: "Réserver l'Amarone aux plats riches d'automne et d'hiver ou aux fromages affinés (Parmigiano Reggiano).",
        nl: "Schenk Amarone bij rijke wintergerechten, wild of gerijpte Parmigiano Reggiano.",
        en: "Pair Amarone with hearty winter dishes, braised game or aged Parmigiano Reggiano.",
        de: "Amarone zu kräftigen Wintergerichten, Wild oder gereiftem Parmigiano Reggiano servieren.",
      },
      {
        fr: "Servir les grands blancs italiens structurés autour de 11–12 °C pour préserver leur relief.",
        nl: "Serveer gestructureerd Italiaans wit op 11–12 °C zodat textuur en aroma's tot hun recht komen.",
        en: "Pour structured Italian white wines at 11–12 °C to highlight texture and aromatics.",
        de: "Strukturierte italienische Weißweine bei 11–12 °C servieren.",
      },
    ],
    shopHref: "/shop?region=Italie",
    filterWines: (wines) => wines.filter((w) => w.region === "Italie"),
  },
  {
    slug: "rhone-loire",
    category: {
      fr: "Guide Terroir",
      nl: "Terroirgids",
      en: "Terroir Guide",
      de: "Terroir-Leitfaden",
    },
    readingMinutes: 5,
    updatedAt: "2026-12-01",
    title: {
      fr: "Vallée de la Loire & Vallée du Rhône : deux grands fleuves viticoles",
      nl: "Loirevallei & Rhônevallei: twee grote wijnbouwrivieren",
      en: "Loire Valley & Rhône Valley: two iconic French river corridors",
      de: "Loiretal & Rhônetal: zwei große französische Weinbauflüsse",
    },
    subtitle: {
      fr: "Des silex de Sancerre et Pouilly-Fumé jusqu'au granit du Rhône Nord et aux galets de Châteauneuf-du-Pape.",
      nl: "Van de vuursteen in Sancerre en Pouilly-Fumé tot noordelijk Rhône-graniet en de keien van Châteauneuf-du-Pape.",
      en: "From flint-driven Sancerre and Pouilly-Fumé to northern Rhône granite and Châteauneuf-du-Pape cobbles.",
      de: "Vom Feuerstein in Sancerre und Pouilly-Fumé bis zum Granit der Nordrhône und den Kieseln von Châteauneuf-du-Pape.",
    },
    metaDescription: {
      fr: "Comparer la Loire (Sancerre, Pouilly-Fumé, Saumur) et le Rhône (Saint-Joseph, Saint-Péray, Châteauneuf-du-Pape) : cépages, sols et cuvées disponibles.",
      nl: "Vergelijk de Loire (Sancerre, Pouilly-Fumé, Saumur) en de Rhône (Saint-Joseph, Saint-Péray, Châteauneuf-du-Pape): druiven, bodems en actuele voorraad.",
      en: "Explore Loire (Sancerre, Pouilly-Fumé, Saumur) and Rhône (Saint-Joseph, Saint-Péray, Châteauneuf-du-Pape) terroirs and cellar stock.",
      de: "Loire (Sancerre, Pouilly-Fumé, Saumur) und Rhône (Saint-Joseph, Saint-Péray, Châteauneuf-du-Pape) im Vergleich mit verfügbaren Weinen.",
    },
    intro: {
      fr: "Loire et Rhône illustrent chacun l'influence décisive d'un grand fleuve sur la viticulture française : la Loire, ligérienne et tempérée, privilégie la tension minérale du Sauvignon Blanc et la fraîcheur du Cabernet Franc ; le Rhône, méridional et venteux, met en lumière la Syrah granitique au nord et les assemblages chaleureux de Grenache au sud.",
      nl: "Zowel de Loire als de Rhône toont hoe sterk een riviercorridor de wijnstijl bepaalt: de gematigde Loire blinkt uit in minerale Sauvignon Blanc en frisse Cabernet Franc, terwijl de Rhône noordelijke graniet-Syrah en zuidelijke Grenache-assemblages verenigt.",
      en: "Both the Loire and Rhône showcase how river valleys shape French wine: the temperate Loire prizes crisp Sauvignon Blanc and aromatic Cabernet Franc, while the Rhône pairs northern granite Syrah and Viognier with southern Grenache blends.",
      de: "Sowohl die Loire als auch die Rhône zeigen den Einfluss großer Flussläufe auf den Stil der Weine: die gemäßigte Loire mit mineralischem Sauvignon Blanc und Cabernet Franc, die Rhône mit Granit-Syrah im Norden und Grenache-Cuvées im Süden.",
    },
    sections: [
      {
        heading: {
          fr: "Centre-Loire : silex, caillottes et terres blanches",
          nl: "Midden-Loire: vuursteen, caillottes en terres blanches",
          en: "Central Loire: flint, caillottes and Kimmeridgian marl",
          de: "Zentralloire: Feuerstein, Caillottes und Kalkmergel",
        },
        body: {
          fr: "À Sancerre et Pouilly-Fumé, le Sauvignon Blanc réagit avec une sensibilité extrême à la roche-mère : les terres blanches (marnes kimméridgiennes) apportent ampleur et chair, les caillottes calcaires donnent des vins floraux et déliés, tandis que le silex signe des cuvées droites à l'empreinte fumée et saline.",
          nl: "In Sancerre en Pouilly-Fumé reageert Sauvignon Blanc scherp op de ondergrond: terres blanches geven vulling, kalkrijke caillottes leveren florale verfijning en vuursteen (silex) zorgt voor strakke, rokerige mineraliteit.",
          en: "In Sancerre and Pouilly-Fumé, Sauvignon Blanc translates soil nuances directly: Kimmeridgian marl (terres blanches) brings weight, chalky caillottes offer floral elegance, and flint (silex) produces linear, smoky salinity.",
          de: "In Sancerre und Pouilly-Fumé übersetzt Sauvignon Blanc jeden Boden direkt: Kimmeridge-Mergel (Terres blanches) bringt Fülle, kalkige Caillottes liefern florale Präzision und Feuerstein (Silex) sorgt für straffe, rauchige Mineralität.",
        },
      },
      {
        heading: {
          fr: "Saumur & Saumur-Champigny : le Cabernet Franc sur tuffeau",
          nl: "Saumur & Saumur-Champigny: Cabernet Franc op tuffeau",
          en: "Saumur & Saumur-Champigny: Cabernet Franc on tuffeau",
          de: "Saumur & Saumur-Champigny: Cabernet Franc auf Tuffeau",
        },
        body: {
          fr: "Creusé de caves dans la craie tuffeau, le Saumurois produit des rouges de Cabernet Franc alliant framboise fraîche, violette, poivre blanc et tanins crayeux. Avec quelques années de bouteille (comme les millésimes 2015), ils gagnent en soyeux sans perdre leur élan.",
          nl: "Op de poreuze tuffeaukalk van Saumur levert Cabernet Franc rode wijnen vol framboos, viooltjes, witte peper en krijtachtige tannines die na enkele jaren kelderrijping zijdezacht worden.",
          en: "Rooted in porous tuffeau limestone around Saumur, Cabernet Franc yields expressive reds with raspberry, violet, white pepper and chalky tannins that turn remarkably silky with bottle age.",
          de: "Auf porösem Tuffeau-Kalkstein rund um Saumur entstehen aus Cabernet Franc frische Rotweine mit Himbeere, Veilchen, weißem Pfeffer und feinkörnigen Tanninen, die mit Reife bemerkenswert seidig werden.",
        },
      },
      {
        heading: {
          fr: "Rhône Nord vs Rhône Sud : granit contre galets roulés",
          nl: "Noordelijke vs. Zuidelijke Rhône: graniet versus keien",
          en: "Northern vs Southern Rhône: granite slopes vs rolled cobbles",
          de: "Nordrhône vs. Südrhône: Granitsteilhänge gegen Kiesel",
        },
        body: {
          fr: "Dans le Rhône septentrional (Saint-Joseph, Saint-Péray), les coteaux granitiques balayés par le vent livrent des Syrah poivrées et violettes ainsi que des blancs ciselés de Marsanne, Roussanne et Viognier. Plus au sud, à Châteauneuf-du-Pape et en Côtes du Rhône, les galets roulés accumulent la chaleur solaire pour nourrir des assemblages généreux de Grenache, Syrah et Mourvèdre.",
          nl: "In de noordelijke Rhône (Saint-Joseph, Saint-Péray) leveren graniethellingen peperige, florale Syrah en verfijnd wit van Marsanne, Roussanne en Viognier. Zuidelijker in Châteauneuf-du-Pape en Côtes du Rhône warmen de ronde keien (galets roulés) krachtige Grenache-blends.",
          en: "In the northern Rhône (Saint-Joseph, Saint-Péray), granite hillsides produce peppery, violet-scented Syrah alongside mineral Marsanne, Roussanne and Viognier whites. Further south in Châteauneuf-du-Pape and Côtes du Rhône, sun-warmed river cobbles nourish generous blends of Grenache, Syrah and Mourvèdre.",
          de: "An der Nordrhône (Saint-Joseph, Saint-Péray) bringen Granithänge pfeffrige Syrah mit Veilchennoten sowie präzise Weißweine aus Marsanne, Roussanne und Viognier hervor. Weiter südlich in Châteauneuf-du-Pape und den Côtes du Rhône speichern runde Flusskiesel die Sonnenwärme für kraftvolle Grenache-Cuvées.",
        },
      },
    ],
    checklistTitle: {
      fr: "Accords & service Loire et Rhône",
      nl: "Gastronomie & serveertips voor Loire en Rhône",
      en: "Loire & Rhône pairing and serving checklist",
      de: "Speiseempfehlung & Service für Loire und Rhône",
    },
    checklist: [
      {
        fr: "Sancerre & Pouilly-Fumé : servir à 9–11 °C avec fromages de chèvre de Loire, huîtres ou poissons grillés.",
        nl: "Sancerre & Pouilly-Fumé: schenk op 9–11 °C bij geitenkaas, oesters of gegrilde vis.",
        en: "Sancerre & Pouilly-Fumé: pour at 9–11 °C with Loire goat cheese, oysters or grilled fish.",
        de: "Sancerre & Pouilly-Fumé: bei 9–11 °C zu Ziegenkäse, Austern oder gegrilltem Fisch servieren.",
      },
      {
        fr: "Saumur Cabernet Franc : servir légèrement rafraîchi (14–16 °C) sur charcuterie artisanale ou volaille rôtie.",
        nl: "Saumur Cabernet Franc: licht gekoeld (14–16 °C) bij fijne charcuterie of geroosterd gevogelte.",
        en: "Saumur Cabernet Franc: serve slightly cool (14–16 °C) with charcuterie or roast poultry.",
        de: "Saumur Cabernet Franc: leicht gekühlt (14–16 °C) zu feiner Charcuterie oder Geflügel reichen.",
      },
      {
        fr: "Saint-Péray & Viognier : 10–12 °C sur poissons en sauce crémée, quenelles ou cuisine épicée douce.",
        nl: "Saint-Péray & Viognier: 10–12 °C bij vis in roomsaus, gevogelte of mild gekruide gerechten.",
        en: "Saint-Péray & Viognier: 10–12 °C alongside creamy fish dishes, poultry or gently spiced cuisine.",
        de: "Saint-Péray & Viognier: 10–12 °C zu Fisch in heller Sauce, Geflügel oder milden Gewürzen.",
      },
      {
        fr: "Saint-Joseph & Châteauneuf-du-Pape : carafer 1 heure et servir à 16–17 °C sur agneau, daube ou gibier.",
        nl: "Saint-Joseph & Châteauneuf-du-Pape: 1 uur karafferen en serveren op 16–17 °C bij lamsvlees of stoofpot.",
        en: "Saint-Joseph & Châteauneuf-du-Pape: decant 1 hour and serve at 16–17 °C with lamb, stews or game.",
        de: "Saint-Joseph & Châteauneuf-du-Pape: 1 Stunde karaffieren und bei 16–17 °C zu Lamm oder Wild servieren.",
      },
    ],
    shopHref: "/shop",
    filterWines: (wines) =>
      wines.filter((w) => w.region === "Rhône" || w.region === "Loire"),
  },
  {
    slug: "magnum-vieillissement",
    category: {
      fr: "Grands Formats",
      nl: "Grote Formaten",
      en: "Large Formats",
      de: "Großformate",
    },
    readingMinutes: 4,
    updatedAt: "2026-12-01",
    title: {
      fr: "Pourquoi le Magnum (1,5 L) sublime le vieillissement du vin",
      nl: "Waarom een Magnum (1,5 L) wijn harmonieuzer laat rijpen",
      en: "Why the Magnum (1.5 L) elevates wine aging and hospitality",
      de: "Warum die Magnumflasche (1,5 L) die Reifung des Weins veredelt",
    },
    subtitle: {
      fr: "Physique des échanges gazeux, inertie thermique et présence à table du double format.",
      nl: "De fysica achter zuurstofuitwisseling, thermische stabiliteit en tafelpresentatie.",
      en: "The physics of oxygen ratio, thermal inertia and generous table presence.",
      de: "Die Physik des Sauerstoffverhältnisses, thermische Trägheit und Präsenz bei Tisch.",
    },
    metaDescription: {
      fr: "Découvrez pourquoi le format Magnum (1,5 L) vieillit plus lentement et harmonieusement que la bouteille de 75 cl, et explorez nos magnums en cave.",
      nl: "Ontdek waarom een Magnum (1,5 L) trager en evenwichtiger rijpt dan een standaardfles van 75 cl en bekijk onze beschikbare magnums.",
      en: "Learn why a 1.5 L Magnum ages more slowly and gracefully than a standard 75 cl bottle, with live Magnums in our cellar.",
      de: "Erfahren Sie, warum eine 1,5-L-Magnum langsamer und harmonischer reift als eine 75-cl-Flasche, inklusive verfügbarer Magnums.",
    },
    intro: {
      fr: "Équivalant à deux bouteilles standard (1,5 L contre 75 cl), le Magnum n'est pas qu'un geste spectaculaire à table : il modifie concrètement la cinétique de maturation du vin en cave grâce au rapport géométrique entre son goulot et son volume de liquide.",
      nl: "Met de inhoud van twee standaardflessen (1,5 L tegenover 75 cl) is de Magnum niet louter feestelijk: hij vertraagt en verfijnt de kelderrijping aantoonbaar door de verhouding tussen flessenhals en wijnvolume.",
      en: "Holding the volume of two standard bottles (1.5 L vs 75 cl), a Magnum is far more than a visual statement: its geometry physically slows and harmonizes cellar evolution.",
      de: "Mit dem Inhalt von zwei Normalflaschen (1,5 L gegenüber 75 cl) ist die Magnum weit mehr als ein festlicher Blickfang: Ihre Flaschengeometrie verlangsamt und verfeinert die Reifung messbar.",
    },
    sections: [
      {
        heading: {
          fr: "Deux fois plus de vin pour un goulot quasi identique",
          nl: "Dubbel volume wijn door een vrijwel gelijke halsopening",
          en: "Twice the wine volume beneath a comparable bottleneck",
          de: "Doppeltes Volumen bei nahezu gleichem Flaschenhals",
        },
        body: {
          fr: "L'échange d'oxygène à travers le bouchon en liège se produit au niveau du col, dont le diamètre varie peu entre une bouteille de 75 cl et un Magnum de 1,5 L. Rapporté au volume total de vin, chaque litre reçoit donc environ deux fois moins d'oxygène micro-diffusé au fil des années.",
          nl: "De micro-oxygenatie doorheen de kurk gebeurt via de flessenhals, waarvan de diameter nauwelijks verschilt tussen 75 cl en 1,5 L. Per liter wijn komt er dus ongeveer half zoveel zuurstof binnen over de jaren heen.",
          en: "Micro-oxygenation through the cork depends largely on neck diameter, which changes little between 75 cl and 1.5 L bottles. Per unit of wine, a Magnum therefore absorbs roughly half as much oxygen over time.",
          de: "Die Mikrooxidation durch den Korken findet am Flaschenhals statt, dessen Durchmesser bei 75 cl und 1,5 L kaum abweicht. Pro Liter Wein dringt über die Jahre hinweg also rund halb so viel Sauerstoff ein.",
        },
      },
      {
        heading: {
          fr: "Inertie thermique et conservation en cave",
          nl: "Thermische inertie en stabiliteit in de kelder",
          en: "Greater thermal inertia in storage",
          de: "Höhere thermische Trägheit im Keller",
        },
        body: {
          fr: "Un volume liquide doublé accompagné d'un verre plus épais réagit plus lentement aux légères variations de température ambiante. En cave comme lors du service à table, le vin conserve plus longtemps sa fraîcheur aromatique et sa cohérence.",
          nl: "Het dubbele volume in dikker glas reageert veel trager op kleine temperatuurschommelingen. Zowel in de kelder als op tafel behoudt de wijn daardoor langer zijn spanning.",
          en: "Double liquid mass inside thicker glass buffers brief temperature shifts more effectively, preserving aromatic freshness both during aging and once poured at the table.",
          de: "Das doppelte Flüssigkeitsvolumen in dickwandigerem Glas reagiert deutlich träger auf kleine Temperaturschwankungen – sowohl im Keller als auch während des Essens.",
        },
      },
      {
        heading: {
          fr: "Une générosité naturelle pour les grandes tablées",
          nl: "Natuurlijke gastvrijheid aan een feestelijke tafel",
          en: "Natural generosity for shared tables",
          de: "Natürliche Großzügigkeit für große Runden",
        },
        body: {
          fr: "Un Magnum sert aisément 10 à 12 verres (soit 5 à 6 convives à raison de deux verres chacun), garantissant à tous les invités la même bouteille au même stade d'évolution plutôt que deux bouteilles de 75 cl pouvant présenter de subtiles différences.",
          nl: "Eén Magnum schenkt moeiteloos 10 tot 12 glazen, zodat alle gasten exact dezelfde wijn op hetzelfde rijpingsniveau proeven in plaats van twee aparte 75 cl-flessen.",
          en: "One Magnum pours 10 to 12 glasses effortlessly, ensuring every guest enjoys the exact same bottle at the exact same moment of evolution rather than opening two separate 75 cl bottles.",
          de: "Eine Magnum ergibt mühelos 10 bis 12 Gläser – so genießen alle Gäste denselben Wein im identischen Reifestadium statt aus zwei einzelnen 75-cl-Flaschen.",
        },
      },
    ],
    checklistTitle: {
      fr: "Conseils pratiques pour vos Magnums",
      nl: "Praktische aandachtspunten voor Magnums",
      en: "Practical Magnum handling checklist",
      de: "Praxis-Tipps für Magnumflaschen",
    },
    checklist: [
      {
        fr: "Prévoir un délai de rafraîchissement plus long (30–40 % de temps supplémentaire pour atteindre 16 °C).",
        nl: "Reken op langere koeltijd (30–40% meer tijd) om 16 °C te bereiken.",
        en: "Allow 30–40% longer chilling time to bring a 1.5 L bottle down to cellar serving temperature.",
        de: "30–40 % mehr Zeit zum Temperieren auf 16 °C einplanen.",
      },
      {
        fr: "Disposer d'un récipient de carafage de capacité suffisante (au moins 1,5 à 2 L) si le vin nécessite une aération.",
        nl: "Gebruik bij het karafferen een voldoende ruime karaf van minstens 1,5 à 2 liter.",
        en: "Use a generously sized decanter (1.5–2 L capacity) when aerating a Magnum.",
        de: "Zum Karaffieren eine ausreichend große Karaffe (mindestens 1,5–2 L) bereithalten.",
      },
      {
        fr: "Vérifier l'encombrement des casiers de cave (un Magnum mesure environ 36–38 cm de hauteur).",
        nl: "Controleer de diepte van uw wijnrekken (een Magnum is gemiddeld 36–38 cm hoog).",
        en: "Check wine rack depth and spacing before cellaring large-format bottles.",
        de: "Vor der Einlagerung die Fachtiefe im Weinregal prüfen (ca. 36–38 cm Höhe).",
      },
      {
        fr: "Pour les expéditions DPD (≤ 20 kg par colis), un Magnum compte pour environ 2,6 kg emballage compris.",
        nl: "Bij DPD-verzending (≤ 20 kg per pakket) weegt een Magnum circa 2,6 kg inclusief bescherming.",
        en: "For DPD parcel shipping (≤ 20 kg per box), each Magnum counts as roughly 2.6 kg.",
        de: "Beim DPD-Paketversand (≤ 20 kg pro Paket) wiegt eine Magnum ca. 2,6 kg.",
      },
    ],
    shopHref: "/shop?format=Magnum",
    filterWines: (wines) =>
      wines.filter((w) => w.format.toLowerCase().includes("magnum")),
  },
  {
    slug: "cadeaux-affaires-horeca",
    category: {
      fr: "B2B & Horeca",
      nl: "B2B & Horeca",
      en: "Corporate & Horeca",
      de: "B2B & Gastronomie",
    },
    readingMinutes: 4,
    updatedAt: "2026-12-01",
    title: {
      fr: "Cadeaux d'affaires, cartes des vins Horeca & allocations B2B",
      nl: "Relatiegeschenken, Horeca-wijnkaarten & B2B-allocaties",
      en: "Corporate gifting, Horeca wine lists & B2B cellar allocations",
      de: "Firmengeschenke, Gastronomie-Weinkarten & B2B-Allokationen",
    },
    subtitle: {
      fr: "Composer une sélection sur mesure avec tarification claire HTVA / TVAC 21 % et stock réel à Liedekerke.",
      nl: "Een selectie op maat samenstellen met transparante prijzen excl. / incl. 21% btw en reële voorraad in Liedekerke.",
      en: "Curating corporate gifts and restaurant lists with transparent Excl. / Incl. 21% VAT pricing and real Liedekerke stock.",
      de: "Maßgeschneiderte Auswahl mit transparenter Exkl.-/Inkl.-MwSt.-Auszeichnung und echtem Lagerbestand in Liedekerke.",
    },
    metaDescription: {
      fr: "Solutions B2B et Horeca WeVino depuis 2007 : prix HTVA/TVAC, stock réel à Liedekerke, retrait gratuit ou livraison DPD en BE / NL / LU / DE / FR.",
      nl: "WeVino B2B en Horeca sinds 2007: prijzen excl./incl. btw, reële voorraad in Liedekerke, gratis afhaling of DPD-levering in BE / NL / LU / DE / FR.",
      en: "WeVino B2B and Horeca wine sourcing since 2007: excl./incl. 21% VAT pricing, verified stock in Liedekerke and DPD shipping across 5 countries.",
      de: "WeVino B2B & Gastronomie seit 2007: Preise exkl./inkl. MwSt., echter Lagerbestand in Liedekerke und DPD-Versand in 5 Länder.",
    },
    intro: {
      fr: "Depuis 2007, WeVino accompagne les restaurateurs, sommeliers et entreprises depuis sa cave de Liedekerke (Vijfhoekstraat 55). Toutes les quantités affichées sur le site reflètent notre stock physique réel, avec bascule instantanée entre tarifs TVAC 21 % et HTVA.",
      nl: "Sinds 2007 ondersteunt WeVino restaurants, sommeliers en bedrijven vanuit de kelder in Liedekerke (Vijfhoekstraat 55). Alle weergegeven aantallen stemmen overeen met onze reële voorraad, met directe omschakeling tussen prijzen incl. 21% btw en excl. btw.",
      en: "Since 2007, WeVino has supplied restaurants, sommeliers and corporate buyers from its cellar in Liedekerke (Vijfhoekstraat 55). Displayed bottle counts reflect real physical inventory, with instant switching between Incl. 21% VAT and Excl. VAT pricing.",
      de: "Seit 2007 beliefert WeVino Restaurants, Sommeliers und Unternehmen direkt aus dem Weinkeller in Liedekerke (Vijfhoekstraat 55). Alle angezeigten Mengen entsprechen dem tatsächlichen Bestand, mit direkter Umschaltung zwischen Preisen inkl. 21 % MwSt. und exkl. MwSt.",
    },
    sections: [
      {
        heading: {
          fr: "Transparence tarifaire HTVA & TVAC 21 %",
          nl: "Transparante prijzen excl. btw & incl. 21% btw",
          en: "Transparent Excl. VAT & Incl. 21% VAT pricing",
          de: "Transparente Preise exkl. & inkl. 21 % MwSt.",
        },
        body: {
          fr: "En un clic dans l'en-tête du site, les professionnels affichent l'ensemble de la carte en montant HTVA afin d'évaluer immédiatement leurs marges de service au verre, à la bouteille ou leurs budgets cadeaux par palier de prix.",
          nl: "Via één klik in de navigatiebalk schakelt u de volledige wijnkaart naar prijzen excl. btw om marges per glas, per fles of per geschenkbudget meteen te berekenen.",
          en: "With a single toggle in the header, trade buyers view the entire catalog excluding 21% VAT to calculate by-the-glass margins, bottle list pricing or per-recipient gift budgets immediately.",
          de: "Mit einem Klick im Kopfmenü lassen sich sämtliche Preise ohne 21 % MwSt. anzeigen – ideal zur direkten Kalkulation von Glas- und Flaschenmargen oder Geschenkbudgets.",
        },
      },
      {
        heading: {
          fr: "Cadeaux d'affaires : privilégier la lisibilité des appellations",
          nl: "Relatiegeschenken: herkenbare appellaties en jaargangen",
          en: "Corporate gifting: recognizable appellations and ready-to-drink vintages",
          de: "Firmengeschenke: bekannte Appellationen und trinkreife Jahrgänge",
        },
        body: {
          fr: "Pour remercier un client ou un partenaire, les valeurs sûres restent les plus appréciées : Champagne, Bordeaux Classés (Saint-Julien, Margaux, Saint-Émilion), Meursault, Chablis, Brunello di Montalcino ou Barolo. Les formats Magnum et millésimes prêts à boire créent une attention immédiatement mémorable.",
          nl: "Voor relatiegeschenken werken klassieke herkomsten het sterkst: Champagne, geclassificeerde Bordeaux (Saint-Julien, Margaux, Saint-Émilion), Meursault, Chablis, Brunello di Montalcino of Barolo. Magnums en drinkrijpe jaargangen maken meteen indruk.",
          en: "For clients and partners, classic benchmarks leave the clearest impression: Champagne, classified Bordeaux (Saint-Julien, Margaux, Saint-Émilion), Meursault, Chablis, Brunello di Montalcino or Barolo, especially in ready-to-pour vintages or Magnum format.",
          de: "Bei Kunden- und Partnergeschenken überzeugen klassische Herkünfte: Champagne, klassifizierte Bordeaux (Saint-Julien, Margaux, Saint-Émilion), Meursault, Chablis, Brunello di Montalcino oder Barolo – besonders als trinkreifer Jahrgang oder Magnum.",
        },
      },
      {
        heading: {
          fr: "Logistique directe depuis Liedekerke",
          nl: "Directe logistiek vanuit Liedekerke",
          en: "Direct logistics from Liedekerke",
          de: "Direkte Logistik ab Liedekerke",
        },
        body: {
          fr: "Les commandes peuvent être retirées gratuitement sur rendez-vous à Liedekerke ou expédiées via DPD en emballage sécurisé sous ~48 heures ouvrables : €12 TVAC en Belgique, €18 TVAC aux Pays-Bas, au Luxembourg et en Allemagne, et €25 TVAC en France (colis jusqu'à 20 kg).",
          nl: "Bestellingen kunnen gratis op afspraak worden afgehaald in Liedekerke of veilig via DPD verzonden binnen ca. 48 uur: €12 incl. btw in België, €18 voor Nederland, Luxemburg en Duitsland, en €25 voor Frankrijk (pakketten tot 20 kg).",
          en: "Orders can be collected free of charge by appointment in Liedekerke or shipped via DPD in protective packaging (~48h transit): €12 incl. VAT in Belgium, €18 to the Netherlands, Luxembourg and Germany, and €25 to France (parcels up to 20 kg).",
          de: "Bestellungen können kostenlos nach Terminvereinbarung in Liedekerke abgeholt oder per DPD sicher verpackt versendet werden (~48 Std.): €12 inkl. MwSt. in Belgien, €18 nach NL, LU und DE sowie €25 nach Frankreich (Pakete bis 20 kg).",
        },
      },
    ],
    checklistTitle: {
      fr: "Préparer une commande B2B ou Horeca",
      nl: "Checklist voor B2B- of Horeca-bestellingen",
      en: "B2B & Horeca ordering checklist",
      de: "Checkliste für B2B- & Gastronomiebestellungen",
    },
    checklist: [
      {
        fr: "Basculer le sélecteur sur HTVA en haut de page pour consulter les prix hors TVA 21 %.",
        nl: "Zet de schakelaar bovenaan op excl. btw om alle nettoprijzen zonder 21% btw te bekijken.",
        en: "Switch the top-bar VAT selector to Excl. VAT to review net pricing before 21% VAT.",
        de: "Oben in der Leiste auf Exkl. MwSt. umschalten, um alle Nettopreise vor 21 % MwSt. zu prüfen.",
      },
      {
        fr: "Vérifier les quantités disponibles en temps réel sur chaque fiche cuvée avant validation.",
        nl: "Controleer de actuele flesaantallen op elke wijnfiche vóór bevestiging.",
        en: "Verify live bottle stock on each cuvée card before finalizing multi-case allocations.",
        de: "Live-Flaschenbestand auf jeder Produktkarte vor größeren Abrufen prüfen.",
      },
      {
        fr: "Contacter directement Jurgen De Weghe (+32 475 39 87 55 · jdeweghe@wevino.be) pour un assortiment Horeca ou devis multi-adresses.",
        nl: "Contacteer Jurgen De Weghe (+32 475 39 87 55 · jdeweghe@wevino.be) voor Horeca-advies of gespreide leveringen.",
        en: "Contact Jurgen De Weghe (+32 475 39 87 55 · jdeweghe@wevino.be) for tailored list curation or multi-address gifts.",
        de: "Für Gastronomie-Beratung oder Sammelbestellungen direkt Jurgen De Weghe kontaktieren (+32 475 39 87 55 · jdeweghe@wevino.be).",
      },
      {
        fr: "Planifier un retrait gratuit à Vijfhoekstraat 55, 1770 Liedekerke pour les commandes urgentes.",
        nl: "Plan gratis afhaling aan de Vijfhoekstraat 55, 1770 Liedekerke voor dringende gelegenheden.",
        en: "Schedule free cellar pickup at Vijfhoekstraat 55, 1770 Liedekerke for urgent events.",
        de: "Für kurzfristige Anlässe kostenlose Abholung in der Vijfhoekstraat 55, 1770 Liedekerke vereinbaren.",
      },
    ],
    shopHref: "/shop?rare=1",
    filterWines: (wines) => wines.filter((w) => Boolean(w.isRare || w.featured)),
  },
];

export const WINE_GUIDE_SLUGS: GuideSlug[] = WINE_GUIDES.map((g) => g.slug);

export function getGuideBySlug(slug: string): WineGuide | undefined {
  const normalized = slug.toLowerCase().trim();
  return WINE_GUIDES.find((g) => g.slug === normalized);
}

export function getGuideWines(guide: WineGuide): WineEntry[] {
  return [...guide.filterWines(WEVINO_WINES)].sort((a, b) => {
    const scoreA = (a.isRare ? 2 : 0) + (a.featured ? 1 : 0);
    const scoreB = (b.isRare ? 2 : 0) + (b.featured ? 1 : 0);
    if (scoreB !== scoreA) return scoreB - scoreA;
    return b.priceInclVat - a.priceInclVat;
  });
}

export function getGuideStats(guide: WineGuide) {
  const wines = getGuideWines(guide);
  const totalCuvees = wines.length;
  const totalBottles = wines.reduce((sum, w) => sum + w.stock, 0);
  const minPriceIncl =
    totalCuvees > 0 ? Math.min(...wines.map((w) => w.priceInclVat)) : 0;
  const minPriceExcl =
    totalCuvees > 0 ? Math.min(...wines.map((w) => w.priceExclVat)) : 0;

  return {
    wines,
    totalCuvees,
    totalBottles,
    minPriceIncl,
    minPriceExcl,
  };
}
