import type { WeVinoBlogPost } from "./wevino-blog-types";

export const wevinoBlogPostsA: WeVinoBlogPost[] = [
  {
    slug: "bordeaux-rive-gauche-vs-rive-droite",
    category: "terroirs",
    date: "25/11/2026",
    rawDate: "2026-11-25",
    regionTag: "Bordeaux",
    featuredSlugs: [
      "chateau-gruaud-larose-2020-saint-julien",
      "chateau-phelan-segur-2020-saint-estephe",
      "chateau-la-gaffeliere-2019-saint-emilion",
      "domaine-allary-haut-brion-2010-pessac-leognan",
    ],
    relatedSlugs: [
      "pourquoi-choisir-un-magnum",
      "carafage-et-temperature-service-vin",
    ],
    title: {
      fr: "Bordeaux : Rive Gauche contre Rive Droite, comment choisir sans se tromper",
      nl: "Bordeaux: Linkeroever tegenover Rechteroever, zo kiest u de juiste fles",
      en: "Bordeaux Left Bank vs. Right Bank: How to Choose the Right Bottle",
      de: "Bordeaux: Linkes Ufer vs. Rechtes Ufer, wie Sie die passende Flasche wählen",
    },
    excerpt: {
      fr: "Cabernet Sauvignon sur graves ou Merlot sur argile calcaire : ce qui change vraiment dans le verre, avec des repères concrets sur les millésimes 2019, 2020 et 2010.",
      nl: "Cabernet Sauvignon op kiezelgrond of Merlot op kalkklei: wat het verschil in het glas echt betekent, met concrete voorbeelden uit 2019, 2020 en 2010.",
      en: "Cabernet Sauvignon on gravel or Merlot on clay-limestone: what actually changes in your glass, with concrete examples from 2019, 2020 and 2010.",
      de: "Cabernet Sauvignon auf Kies oder Merlot auf Kalkton: was sich im Glas wirklich verändert, anhand konkreter Jahrgänge wie 2019, 2020 und 2010.",
    },
    content: {
      fr: `
<p>À Liedekerke, c'est une des questions qui revient le plus souvent au comptoir : « Je cherche un beau Bordeaux pour samedi, plutôt Saint-Julien ou Saint-Émilion ? » La différence ne tient pas à une mode ni à un classement de 1855, mais à la géologie de la Gironde et au cépage qui mûrit le mieux sur chaque sol.</p>

<h2>Deux rives, deux sols, deux tempéraments</h2>

<p>Sur la <strong>Rive Gauche</strong> (Médoc, Saint-Estèphe, Pauillac, Saint-Julien, Margaux et Pessac-Léognan), la vigne pousse sur des croupes de graves : des galets roulés qui drainent l'eau et restituent la chaleur du soleil la nuit. Le <strong>Cabernet Sauvignon</strong> y atteint une maturité complète. Il apporte une ossature droite, des tanins fermes, du cassis, du cèdre et une capacité de garde de 15 à 30 ans.</p>

<p>Sur la <strong>Rive Droite</strong> (Saint-Émilion, Pomerol), les sols deviennent argilo-calcaires ou argilo-graveleux plus frais. Le <strong>Merlot</strong> domine largement l'assemblage, épaulé par le Cabernet Franc. Le vin s'ouvre plus tôt, avec une bouche plus ronde, du fruit noir mûr, de la prune et une texture veloutée dès les premières années.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Critère</th>
        <th>Rive Gauche (Médoc &amp; Graves)</th>
        <th>Rive Droite (Libournais)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Cépage dominant</td>
        <td>Cabernet Sauvignon (50 à 75 %)</td>
        <td>Merlot (65 à 85 %) + Cabernet Franc</td>
      </tr>
      <tr>
        <td>Nature du sol</td>
        <td>Graves profondes, sous-sol argileux à Saint-Estèphe</td>
        <td>Plateau calcaire, argile bleue à Pomerol</td>
      </tr>
      <tr>
        <td>Structure en bouche</td>
        <td>Droite, tanins présents, finale tendue</td>
        <td>Ample, fruit généreux, tanins plus souples</td>
      </tr>
      <tr>
        <td>Fenêtre idéale (2019-2020)</td>
        <td>À carafer jeune, apogée vers 2027-2040</td>
        <td>Déjà accessible dès 2025-2026 après aération</td>
      </tr>
      <tr>
        <td>Repères en cave WeVino</td>
        <td>Gruaud Larose 2020, Branaire-Ducru 2020, Phélan Ségur 2020</td>
        <td>Château La Gaffelière 2019, Château Latour à Pomerol 2017</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Comment trancher selon votre table et votre patience</h2>

<ul>
  <li><strong>Vous servez le vin ce week-end sur une pièce de bœuf :</strong> privilégiez un millésime déjà assoupli ou une Rive Droite comme le Château La Gaffelière 2019 (Saint-Émilion, 70 € TVAC), plus charnu dès aujourd'hui.</li>
  <li><strong>Vous aimez la droiture et le classicisme médocain :</strong> un Saint-Julien comme Château Branaire-Ducru 2020 (55 € TVAC) ou Château Gruaud Larose 2020 (75 € TVAC) demande une heure de carafe si vous l'ouvrez maintenant, mais tiendra sans broncher jusqu'en 2040.</li>
  <li><strong>Vous cherchez un rapport qualité-prix sérieux sous 45 € :</strong> Château Phélan Ségur 2020 à Saint-Estèphe (43 € TVAC) ou Château Prieuré-Lichine 2020 à Margaux (42 € TVAC) offrent une vraie précision de terroir sans tarif spéculatif.</li>
</ul>

[[produse:chateau-gruaud-larose-2020-saint-julien,chateau-phelan-segur-2020-saint-estephe,chateau-la-gaffeliere-2019-saint-emilion]]

<div class="callout fact">
  <strong>Conseil de cave : le cas particulier des vieux millésimes</strong>
  <p>Quand un grand Bordeaux dépasse 12 à 15 ans, la différence entre les deux rives s'atténue au profit de la complexité tertiaire (tabac blond, truffe, cuir fin). En ce moment en cave, il ne reste qu'une seule bouteille de Château Cos d'Estournel 2008 (Saint-Estèphe, 140 € TVAC) et une de Domaine Allary - Haut-Brion 2010 (Pessac-Léognan, 550 € TVAC) : deux vins prêts à boire avec un décantage doux.</p>
</div>

[[produs:domaine-allary-haut-brion-2010-pessac-leognan]]

<p>Avant d'ouvrir un 2020 ou un 2008, la préparation fait la moitié du plaisir. J'explique les temps d'aération exacts dans le guide dédié : [[ghid:carafage-et-temperature-service-vin]].</p>

<h2>Questions fréquentes au comptoir</h2>

<details class="faq">
  <summary>Faut-il obligatoirement garder un Bordeaux 2020 dix ans en cave ?</summary>
  <p>Non, mais un 2020 de Rive Gauche reste encore jeune. Si vous ouvrez Château Branaire-Ducru 2020 ou Château Gruaud Larose 2020 dès cette année, ouvrez la bouteille 2 heures à l'avance et passez-la en carafe 60 minutes avant de servir à 16-17 °C.</p>
</details>

<details class="faq">
  <summary>Saint-Estèphe est-il toujours plus austère que Margaux ?</summary>
  <p>Historiquement oui, car Saint-Estèphe repose sur davantage d'argile fraîche sous les graves. Toutefois, sur des millésimes mûrs comme 2020, Château Phélan Ségur montre des tanins polis et accessibles, tandis que Château Prieuré-Lichine à Margaux mise sur une trame plus florale et souple.</p>
</details>

<details class="faq">
  <summary>Pourquoi choisir un 2019 ou 2020 plutôt qu'un 2021 ?</summary>
  <p>2019 et 2020 sont deux millésimes solaires et équilibrés, avec une belle maturité phénolique. 2021 est plus classique et frais, très digeste, mais un peu moins concentré. En cave, nous gardons les deux pour adapter le choix à votre repas.</p>
</details>

<div class="verdict">
  <strong>L'avis de Jurgen De Weghe (WeVino Liedekerke)</strong>
  <p>Pour un dîner sans prise de risque ce mois-ci, partez sur Château La Gaffelière 2019 ou Château Prieuré-Lichine 2020. Pour garnir votre cave à prix direct sans intermédiaire, mettez 6 bouteilles de Château Gruaud Larose 2020 ou Château Branaire-Ducru 2020 au frais.</p>
</div>

[[shop]]
`,
      nl: `
<p>In onze kelder in Liedekerke krijg ik bijna wekelijks dezelfde vraag: "Ik zoek een mooie Bordeaux voor zaterdagavond, neem ik beter Saint-Julien of Saint-Émilion?" Het antwoord hangt niet af van een etiket of een klassement uit 1855, maar van de ondergrond langs de Gironde en de druif die daar het best op rijpt.</p>

<h2>Twee oevers, twee bodems, twee stijlen</h2>

<p>Op de <strong>Linkeroever</strong> (Médoc, Saint-Estèphe, Pauillac, Saint-Julien, Margaux en Pessac-Léognan) staan de wijnstokken op diepe kiezelruggen. Die stenen voeren overtollig regenwater snel af en stralen 's nachts opgeslagen zonnewarmte uit. Dat is het terrein van <strong>Cabernet Sauvignon</strong>: een strakke structuur, stevige tannines, zwarte bes, cederhout en een bewaarpotentieel van 15 tot 30 jaar.</p>

<p>Op de <strong>Rechteroever</strong> (Saint-Émilion, Pomerol) overheerst kalksteen en koelere klei. Hier speelt <strong>Merlot</strong> de hoofdrol, aangevuld met Cabernet Franc. Die wijnen geven hun fruit sneller vrij: ronder in de aanzet, met rijpe pruimen, donkere kersen en zachtere tannines in de eerste jaren.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Kenmerk</th>
        <th>Linkeroever (Médoc &amp; Graves)</th>
        <th>Rechteroever (Libournais)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Hoofddruif</td>
        <td>Cabernet Sauvignon (50 tot 75%)</td>
        <td>Merlot (65 tot 85%) + Cabernet Franc</td>
      </tr>
      <tr>
        <td>Bodemtype</td>
        <td>Diepe kiezelgrond, klei-ondergrond in Saint-Estèphe</td>
        <td>Kalkplateau, blauwe klei in Pomerol</td>
      </tr>
      <tr>
        <td>Mondgevoel</td>
        <td>Rechtlijnig, stevige tannines, lange spanning</td>
        <td>Rond, gul fruit, soepelere tanninestructuur</td>
      </tr>
      <tr>
        <td>Drinkvenster (2019-2020)</td>
        <td>Jong karafferen, top tussen 2027 en 2040</td>
        <td>Nu al toegankelijk mits korte beluchting</td>
      </tr>
      <tr>
        <td>Referenties bij WeVino</td>
        <td>Gruaud Larose 2020, Branaire-Ducru 2020, Phélan Ségur 2020</td>
        <td>Château La Gaffelière 2019, Château Latour à Pomerol 2017</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Hoe kiest u concreet voor uw tafel of kelder?</h2>

<ul>
  <li><strong>U trekt de fles dit weekend open bij rood vlees:</strong> kies een rondere Rechteroever zoals Château La Gaffelière 2019 (Saint-Émilion, €70 incl. btw), die nu al prachtig openstaat.</li>
  <li><strong>U houdt van klassieke Médoc-spanning en wil enkele flessen wegleggen:</strong> Château Branaire-Ducru 2020 (€55 incl. btw) en Château Gruaud Larose 2020 (€75 incl. btw) uit Saint-Julien vragen vandaag een uur in de karaf, maar blijven moeiteloos overeind tot 2040.</li>
  <li><strong>U zoekt veel terroir onder €45:</strong> Château Phélan Ségur 2020 uit Saint-Estèphe (€43 incl. btw) en Château Prieuré-Lichine 2020 uit Margaux (€42 incl. btw) bieden zuivere klasse zonder speculatieve prijsopslag.</li>
</ul>

[[produse:chateau-gruaud-larose-2020-saint-julien,chateau-phelan-segur-2020-saint-estephe,chateau-la-gaffeliere-2019-saint-emilion]]

<div class="callout fact">
  <strong>Keldernotitie: gerijpte topjaren</strong>
  <p>Na 12 tot 15 jaar rijping groeien beide oevers naar elkaar toe door tertiaire aroma's van tabak, truffel en fijn leder. In onze kelder in Liedekerke ligt nog één laatste fles Château Cos d'Estournel 2008 (Saint-Estèphe, €140 incl. btw) en één fles Domaine Allary - Haut-Brion 2010 (Pessac-Léognan, €550 incl. btw): beide volledig op dronk mits voorzichtig decanteren.</p>
</div>

[[produs:domaine-allary-haut-brion-2010-pessac-leognan]]

<p>Het verschil tussen een strakke en een zijdezachte Bordeaux zit vaak in de voorbereiding aan tafel. Lees hoe u jonge en oudere flessen correct behandelt in [[ghid:carafage-et-temperature-service-vin]].</p>

<h2>Veelgestelde vragen</h2>

<details class="faq">
  <summary>Moet een Bordeaux 2020 verplicht tien jaar in de kelder blijven?</summary>
  <p>Niet per se. Een 2020 van de Linkeroever is wel nog jong: zet Château Branaire-Ducru 2020 of Gruaud Larose 2020 ongeveer 60 minuten voor het diner in de karaf en serveer op 16-17 °C.</p>
</details>

<details class="faq">
  <summary>Is Saint-Estèphe altijd stroever dan Margaux?</summary>
  <p>Vroeger wel door het hogere kleigehalte in de ondergrond van Saint-Estèphe. In een rijp jaar als 2020 toont Château Phélan Ségur echter heel gepolijste tannines, terwijl Château Prieuré-Lichine in Margaux net wat bloemiger en lichtvoetiger blijft.</p>
</details>

<details class="faq">
  <summary>Kies ik beter 2019, 2020 of 2021?</summary>
  <p>2019 en 2020 zijn rijk, geconcentreerd en uitgebalanceerd met veel bewaarkracht. 2021 is frisser en iets slanker van bouw, ideaal als u houdt van een lichtere, klassieke stijl.</p>
</details>

<div class="verdict">
  <strong>Advies van Jurgen De Weghe (WeVino Liedekerke)</strong>
  <p>Voor een etentje op korte termijn zit u direct goed met Château La Gaffelière 2019 of Château Prieuré-Lichine 2020. Wilt u uw kelder aanvullen tegen rechtstreekse prijzen, leg dan een kistje Château Branaire-Ducru 2020 of Gruaud Larose 2020 op rust.</p>
</div>

[[shop]]
`,
      en: `
<p>At our cellar in Liedekerke, one question comes up almost every week: "I want a proper Bordeaux for Saturday dinner, should I pick Saint-Julien or Saint-Émilion?" The answer has nothing to do with fashion or the 1855 classification. It comes down to geology along the Gironde estuary and which grape ripens best on each bank.</p>

<h2>Two banks, two soil types, two styles</h2>

<p>On the <strong>Left Bank</strong> (Médoc, Saint-Estèphe, Pauillac, Saint-Julien, Margaux and Pessac-Léognan), vines sit on deep gravel mounds. These stones drain heavy rain and radiate daytime warmth back to the clusters at night, allowing <strong>Cabernet Sauvignon</strong> to ripen fully. Expect a straight, structured spine, firm tannins, blackcurrant, cedar and 15 to 30 years of cellar life.</p>

<p>On the <strong>Right Bank</strong> (Saint-Émilion, Pomerol), soils shift to limestone plateaus and cooler clay. Here <strong>Merlot</strong> leads the blend alongside Cabernet Franc. These wines open earlier in life, offering a rounder mid-palate, ripe plum, dark cherry and softer tannins right out of the gate.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Attribute</th>
        <th>Left Bank (Médoc &amp; Graves)</th>
        <th>Right Bank (Libournais)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Lead grape</td>
        <td>Cabernet Sauvignon (50 to 75%)</td>
        <td>Merlot (65 to 85%) + Cabernet Franc</td>
      </tr>
      <tr>
        <td>Primary soil</td>
        <td>Deep gravel ridges, clay subsoil in Saint-Estèphe</td>
        <td>Limestone plateau, blue clay in Pomerol</td>
      </tr>
      <tr>
        <td>Palate structure</td>
        <td>Linear, firmer grip, focused finish</td>
        <td>Broader, generous fruit, suppler tannins</td>
      </tr>
      <tr>
        <td>Drinking window (2019-2020)</td>
        <td>Decant young, prime window 2027-2040</td>
        <td>Approachable now with brief aeration</td>
      </tr>
      <tr>
        <td>Cellar benchmarks at WeVino</td>
        <td>Gruaud Larose 2020, Branaire-Ducru 2020, Phélan Ségur 2020</td>
        <td>Château La Gaffelière 2019, Château Latour à Pomerol 2017</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>How to choose for your table or cellar</h2>

<ul>
  <li><strong>Opening a bottle this weekend with roast beef or lamb:</strong> reach for a Right Bank wine or a slightly older vintage such as Château La Gaffelière 2019 (Saint-Émilion, €70 incl. VAT), which is already expressive.</li>
  <li><strong>Looking for classic Médoc precision and long-term aging:</strong> Saint-Julien names like Château Branaire-Ducru 2020 (€55 incl. VAT) and Château Gruaud Larose 2020 (€75 incl. VAT) benefit from an hour in a decanter today and will cruise past 2040.</li>
  <li><strong>Strong terroir value under €45:</strong> Château Phélan Ségur 2020 in Saint-Estèphe (€43 incl. VAT) and Château Prieuré-Lichine 2020 in Margaux (€42 incl. VAT) deliver real pedigree without speculative markups.</li>
</ul>

[[produse:chateau-gruaud-larose-2020-saint-julien,chateau-phelan-segur-2020-saint-estephe,chateau-la-gaffeliere-2019-saint-emilion]]

<div class="callout fact">
  <strong>Cellar note: mature single bottles</strong>
  <p>Once a serious Bordeaux passes 12 to 15 years, Left and Right Bank begin to converge on cedar, cigar box, truffle and fine leather. We currently hold a single bottle of Château Cos d'Estournel 2008 (Saint-Estèphe, €140 incl. VAT) and one bottle of Domaine Allary - Haut-Brion 2010 (Pessac-Léognan, €550 incl. VAT), both ready for careful decanting off sediment.</p>
</div>

[[produs:domaine-allary-haut-brion-2010-pessac-leognan]]

<p>Serving temperature and decanting time make a huge difference between a tight wine and an open one. See our practical guide: [[ghid:carafage-et-temperature-service-vin]].</p>

<h2>Common cellar questions</h2>

<details class="faq">
  <summary>Do you really have to age a 2020 Bordeaux for ten years?</summary>
  <p>Not necessarily, though Left Bank 2020s remain youthful. If you open Château Branaire-Ducru 2020 or Gruaud Larose 2020 tonight, pull the cork two hours ahead, decant for 60 minutes, and serve at 16-17 °C.</p>
</details>

<details class="faq">
  <summary>Is Saint-Estèphe always firmer than Margaux?</summary>
  <p>Traditionally yes, because Saint-Estèphe sits on cooler clay under the gravel. In ripe vintages like 2020, Château Phélan Ségur shows polished tannins, while Château Prieuré-Lichine in Margaux leans toward lifted floral aromatics and silkier texture.</p>
</details>

<details class="faq">
  <summary>Should I buy 2019, 2020 or 2021?</summary>
  <p>2019 and 2020 are both ripe, balanced, high-pedigree vintages built to last. 2021 is fresher, slightly lighter on its feet, and very food-friendly early on.</p>
</details>

<div class="verdict">
  <strong>Jurgen De Weghe's Take (WeVino Liedekerke)</strong>
  <p>If you want immediate pleasure this month, go with Château La Gaffelière 2019 or Château Prieuré-Lichine 2020. If you are stocking a cellar at direct allocation pricing, lay down six bottles of Château Branaire-Ducru 2020 or Gruaud Larose 2020.</p>
</div>

[[shop]]
`,
      de: `
<p>In unserem Keller in Liedekerke hören wir diese Frage fast jede Woche: „Ich suche einen guten Bordeaux für Samstagabend, nehme ich eher Saint-Julien oder Saint-Émilion?" Die Antwort hat wenig mit Etiketten oder der Klassifikation von 1855 zu tun, sondern mit der Geologie entlang der Gironde und der Rebsorte, die dort optimal ausreift.</p>

<h2>Zwei Ufer, zwei Böden, zwei Charaktere</h2>

<p>Am <strong>Linken Ufer</strong> (Médoc, Saint-Estèphe, Pauillac, Saint-Julien, Margaux und Pessac-Léognan) stehen die Reben auf tiefen Kieskuppen. Die Steine leiten Regenwasser ab und geben die gespeicherte Tageswärme nachts an die Trauben zurück. So reift der <strong>Cabernet Sauvignon</strong> zuverlässig aus und liefert eine klare Struktur, festes Tannin, Cassis, Zedernholz und 15 bis 30 Jahre Reifepotenzial.</p>

<p>Am <strong>Rechten Ufer</strong> (Saint-Émilion, Pomerol) dominieren Kalkstein und kühlere Tonböden. Hier führt der <strong>Merlot</strong> die Assemblage an, begleitet von Cabernet Franc. Die Weine öffnen sich früher, wirken am Gaumen runder, zeigen reife Pflaume sowie dunkle Kirsche und bringen bereits jung weichere Tannine mit.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Kriterium</th>
        <th>Linkes Ufer (Médoc &amp; Graves)</th>
        <th>Rechtes Ufer (Libournais)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Leitrebsorte</td>
        <td>Cabernet Sauvignon (50 bis 75 %)</td>
        <td>Merlot (65 bis 85 %) + Cabernet Franc</td>
      </tr>
      <tr>
        <td>Bodentyp</td>
        <td>Tiefe Kiesrücken, Ton-Unterboden in Saint-Estèphe</td>
        <td>Kalkplateau, blauer Ton in Pomerol</td>
      </tr>
      <tr>
        <td>Struktur am Gaumen</td>
        <td>Geradlinig, präsentes Tannin, straffes Finale</td>
        <td>Breiter, saftige Frucht, geschmeidigere Tannine</td>
      </tr>
      <tr>
        <td>Trinkfenster (2019-2020)</td>
        <td>Jung dekantieren, Höhepunkt 2027-2040</td>
        <td>Bereits ab 2025-2026 nach kurzer Belüftung zugänglich</td>
      </tr>
      <tr>
        <td>Referenzen bei WeVino</td>
        <td>Gruaud Larose 2020, Branaire-Ducru 2020, Phélan Ségur 2020</td>
        <td>Château La Gaffelière 2019, Château Latour à Pomerol 2017</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Die richtige Wahl für Tisch oder Keller</h2>

<ul>
  <li><strong>Für das Essen an diesem Wochenende:</strong> Greifen Sie zu einem Rechten Ufer wie Château La Gaffelière 2019 (Saint-Émilion, 70 € inkl. MwSt.), das bereits wunderbar offen ist.</li>
  <li><strong>Für klassische Médoc-Präzision und Lagerung:</strong> Château Branaire-Ducru 2020 (55 € inkl. MwSt.) und Château Gruaud Larose 2020 (75 € inkl. MwSt.) aus Saint-Julien brauchen heute eine Stunde in der Karaffe, tragen aber problemlos bis 2040.</li>
  <li><strong>Starkes Terroir unter 45 €:</strong> Château Phélan Ségur 2020 in Saint-Estèphe (43 € inkl. MwSt.) und Château Prieuré-Lichine 2020 in Margaux (42 € inkl. MwSt.) bieten echte Herkunft ohne Spekulationsaufschlag.</li>
</ul>

[[produse:chateau-gruaud-larose-2020-saint-julien,chateau-phelan-segur-2020-saint-estephe,chateau-la-gaffeliere-2019-saint-emilion]]

<div class="callout fact">
  <strong>Keller-Hinweis: gereifte Einzelflaschen</strong>
  <p>Nach 12 bis 15 Jahren nähern sich beide Ufer über Tertiäraromen von Tabak, Trüffel und feinem Leder einander an. Aktuell führen wir noch eine Einzelflasche Château Cos d'Estournel 2008 (Saint-Estèphe, 140 € inkl. MwSt.) sowie eine Flasche Domaine Allary - Haut-Brion 2010 (Pessac-Léognan, 550 € inkl. MwSt.), beide perfekt trinkreif bei behutsamem Dekantieren.</p>
</div>

[[produs:domaine-allary-haut-brion-2010-pessac-leognan]]

<p>Wie lange ein junger 2020er oder ein reifer 2008er atmen sollte, erklären wir Schritt für Schritt in [[ghid:carafage-et-temperature-service-vin]].</p>

<h2>Häufige Fragen aus dem Weinkeller</h2>

<details class="faq">
  <summary>Muss ein Bordeaux 2020 wirklich zehn Jahre lagern?</summary>
  <p>Nicht zwingend, auch wenn 2020 vom Linken Ufer noch jugendlich wirkt. Öffnen Sie Château Branaire-Ducru 2020 oder Gruaud Larose 2020 zwei Stunden vor dem Essen, dekantieren Sie 60 Minuten und servieren Sie bei 16-17 °C.</p>
</details>

<details class="faq">
  <summary>Ist Saint-Estèphe immer strenger als Margaux?</summary>
  <p>Traditionell ja, weil unter dem Kies von Saint-Estèphe mehr kühler Ton liegt. In reifen Jahren wie 2020 zeigt Château Phélan Ségur jedoch sehr feinkörnige Tannine, während Château Prieuré-Lichine in Margaux florale Noten und mehr Geschmeidigkeit betont.</p>
</details>

<details class="faq">
  <summary>Lieber 2019, 2020 oder 2021 kaufen?</summary>
  <p>2019 und 2020 sind konzentrierte, harmonische Jahrgänge mit hoher Reifekraft. 2021 fällt frischer und etwas schlanker aus und macht schon früher am Tisch Freude.</p>
</details>

<div class="verdict">
  <strong>Einschätzung von Jurgen De Weghe (WeVino Liedekerke)</strong>
  <p>Für unmittelbaren Genuss liegen Sie mit Château La Gaffelière 2019 oder Château Prieuré-Lichine 2020 richtig. Zum Einlagern zu fairen Direktpreisen empfehlen wir eine Kiste Château Branaire-Ducru 2020 oder Gruaud Larose 2020.</p>
</div>

[[shop]]
`,
    },
  },

  {
    slug: "meursault-chablis-bourgogne-blanc",
    category: "terroirs",
    date: "22/11/2026",
    rawDate: "2026-11-22",
    regionTag: "Bourgogne",
    featuredSlugs: [
      "remi-jobard-meursault-1er-cru-les-charmes-2023-meursault",
      "jean-collet-chablis-1er-cru-montee-de-tonnerre-2023-chablis",
      "dureuil-janthial-rully-blanc-2022-rully",
    ],
    relatedSlugs: [
      "accords-vins-et-cuisine-belge",
      "carafage-et-temperature-service-vin",
    ],
    title: {
      fr: "Meursault, Chablis et Rully : lire la Bourgogne blanche sans payer trop cher",
      nl: "Meursault, Chablis en Rully: witte Bourgogne kiezen zonder te veel te betalen",
      en: "Meursault, Chablis and Rully: Navigating White Burgundy Without Overpaying",
      de: "Meursault, Chablis und Rully: Weißer Burgunder mit klarem Blick auf Preis und Stil",
    },
    excerpt: {
      fr: "Un même cépage, le Chardonnay, mais trois visages très différents selon le calcaire, le climat et l'élevage. Comparatif concret entre Chablis, Côte de Beaune et Côte Chalonnaise.",
      nl: "Dezelfde Chardonnay-druif, maar drie totaal verschillende wijnen door kalkbodem, klimaat en houtopvoeding. Een heldere vergelijking tussen Chablis, Meursault en Rully.",
      en: "One grape variety, Chardonnay, yet three distinct expressions driven by limestone, climate and barrel aging. A practical comparison of Chablis, Meursault and Rully.",
      de: "Dieselbe Rebsorte Chardonnay, aber drei eigenständige Stile durch Kalkstein, Klima und Ausbau. Ein konkreter Vergleich von Chablis, Meursault und Rully.",
    },
    content: {
      fr: `
<p>En Bourgogne blanche, tout part d'un seul cépage : le Chardonnay. Pourtant, entre un Chablis 1er Cru tendu comme une lame, un Meursault ample et un Rully de la Côte Chalonnaise, l'écart en bouche et sur l'étiquette de prix est considérable. Savoir où mettre son budget évite bien des déceptions.</p>

<h2>Trois terroirs, trois équilibres</h2>

<p><strong>Chablis</strong> se situe au nord, plus proche de la Champagne que de Beaune. Ses meilleurs climats reposent sur le calcaire kimméridgien riche en petits fossiles marins. Chez Jean Collet, le <strong>Chablis 1er Cru Montée de Tonnerre 2023</strong> (42 € TVAC) donne un vin droit, salin, citronné, souvent élevé en cuve ou en vieux fût pour préserver la tension.</p>

<p><strong>Meursault</strong>, en Côte de Beaune, profite d'un climat plus tempéré et de sols argilo-calcaires caillouteux. L'élevage en fût de chêne (avec une proportion mesurée de bois neuf) apporte du volume, de la noisette grillée et une texture crémeuse, tout en gardant une colonne vertébrale minérale chez les vignerons précis comme Rémi Jobard. Son <strong>Meursault 1er Cru Les Charmes 2023</strong> (145 € TVAC) joue dans la cour des grands vins de gastronomie.</p>

<p><strong>Rully</strong>, juste au sud de la Côte de Beaune en Côte Chalonnaise, est le vrai secret des amateurs avisés. Chez Vincent Dureuil-Janthial, référence absolue du village, le <strong>Rully Blanc 2022</strong> (42 € TVAC) offre une densité et une précision dignes d'un village de Côte de Beaune pour moins d'un tiers du prix d'un Meursault 1er Cru.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Appellation</th>
        <th>Sous-sol</th>
        <th>Profil en bouche</th>
        <th>Température de service</th>
        <th>Budget en cave WeVino</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Chablis 1er Cru Montée de Tonnerre (Jean Collet 2023)</td>
        <td>Calcaire kimméridgien</td>
        <td>Vif, salin, agrumes, pierre à fusil</td>
        <td>10-11 °C</td>
        <td>42 € TVAC</td>
      </tr>
      <tr>
        <td>Rully Blanc (Dureuil-Janthial 2022)</td>
        <td>Argilo-calcaire (Côte Chalonnaise)</td>
        <td>Équilibré, poire mûre, noisette fine, belle énergie</td>
        <td>11-12 °C</td>
        <td>42 € TVAC</td>
      </tr>
      <tr>
        <td>Meursault 1er Cru Les Charmes (Rémi Jobard 2023)</td>
        <td>Calcaire et marnes de Côte de Beaune</td>
        <td>Ample, ciselé, beurre frais, grande longueur</td>
        <td>12-13 °C</td>
        <td>145 € TVAC</td>
      </tr>
    </tbody>
  </table>
</div>

[[produse:remi-jobard-meursault-1er-cru-les-charmes-2023-meursault,jean-collet-chablis-1er-cru-montee-de-tonnerre-2023-chablis,dureuil-janthial-rully-blanc-2022-rully]]

<h2>Où placer son budget selon le menu</h2>

<ul>
  <li><strong>Huîtres, coquilles Saint-Jacques snackées ou poisson grillé :</strong> inutile de sortir un Meursault. Le Chablis 1er Cru Montée de Tonnerre de Jean Collet tranchera dans l'iode avec exactitude.</li>
  <li><strong>Volaille à la crème, ris de veau ou turbot au beurre blanc :</strong> la richesse de la sauce appelle le gras maîtrisé d'un Meursault 1er Cru Les Charmes de Rémi Jobard.</li>
  <li><strong>Plaisir sérieux à prix contenu :</strong> le Rully Blanc de Dureuil-Janthial tient tête à de nombreux villages bien plus chers grâce à des rendements bas et des élevages longs.</li>
</ul>

[[produs:dureuil-janthial-rully-blanc-2022-rully]]

<div class="callout warn">
  <strong>Erreur fréquente : servir la Bourgogne blanche trop froide</strong>
  <p>À 6 °C, tout juste sorti du réfrigérateur, un Meursault ou un Rully se ferme complètement et ne laisse passer que l'acidité et le bois. Sortez la bouteille 25 à 30 minutes avant le service pour viser 11 à 13 °C.</p>
</div>

<p>Ces trois blancs brillent particulièrement sur les tables belges, des croquettes aux crevettes au waterzooi : voir [[ghid:accords-vins-et-cuisine-belge]].</p>

<h2>Questions fréquentes</h2>

<details class="faq">
  <summary>Pourquoi les prix de Meursault ont-ils autant augmenté ces dernières années ?</summary>
  <p>Les récoltes 2021 et 2024 ont été historiquement petites en Bourgogne à cause du gel et de la météo, alors que la demande mondiale pour les meilleurs domaines (comme Rémi Jobard) reste élevée. D'où l'intérêt de regarder aussi vers Saint-Aubin, Givry ou Rully.</p>
</details>

<details class="faq">
  <summary>Peut-on garder un Chablis 1er Cru ou un Rully 5 à 8 ans ?</summary>
  <p>Oui. Un 1er Cru comme Montée de Tonnerre (rive droite du Serein, belle exposition) ou un Rully de Dureuil-Janthial gagne en complexité entre 3 et 7 ans, en développant des notes de miel sec et de cire d'abeille tout en restant frais.</p>
</details>

<div class="verdict">
  <strong>Le choix de la cave à Liedekerke</strong>
  <p>À 42 € TVAC, le duo Jean Collet Montée de Tonnerre 2023 (côté salin) et Dureuil-Janthial Rully Blanc 2022 (côté charnu) couvre 90 % des repas gastronomiques. Réservez le Rémi Jobard Meursault 1er Cru Les Charmes 2023 pour les grands plats en sauce ou les grandes occasions.</p>
</div>

[[shop]]
`,
      nl: `
<p>Bij witte Bourgogne begint alles bij één druif: Chardonnay. Toch zit er een wereld van verschil tussen een strakke Chablis 1er Cru, een gulle Meursault en een Rully uit de Côte Chalonnaise. Als u weet waar dat verschil vandaan komt, koopt u gerichter en betaalt u nooit te veel voor de naam op het etiket.</p>

<h2>Drie terroirs, drie profielen</h2>

<p><strong>Chablis</strong> ligt noordelijker, dichter bij de Champagne dan bij Beaune. De beste hellingen bestaan uit Kimmeridge-kalksteen vol kleine oesterfossielen. De <strong>Chablis 1er Cru Montée de Tonnerre 2023 van Jean Collet</strong> (€42 incl. btw) geeft een loepzuivere, zilte wijn met citrustoetsen en veel spanning.</p>

<p><strong>Meursault</strong> in de Côte de Beaune geniet van een milder microklimaat en kalkrijke kleigronden. Rijping op eiken vaten (met een beheerste dosis nieuw hout) brengt volume, geroosterde hazelnoot en een romige textuur, zonder dat de mineraliteit verdwijnt bij precisie-domeinen zoals Rémi Jobard. Zijn <strong>Meursault 1er Cru Les Charmes 2023</strong> (€145 incl. btw) is grote gastronomie in de fles.</p>

<p><strong>Rully</strong>, net ten zuiden van de Côte de Beaune in de Côte Chalonnaise, is de slimste keuze voor wie kwaliteit zoekt zonder top-appellationstoeslag. Bij Vincent Dureuil-Janthial, de absolute referentie van het dorp, levert de <strong>Rully Blanc 2022</strong> (€42 incl. btw) een diepgang die moeiteloos naast veel duurdere dorpen uit de Côte de Beaune staat.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Appellatie</th>
        <th>Ondergrond</th>
        <th>Smaakprofiel</th>
        <th>Serveertemperatuur</th>
        <th>Prijs bij WeVino</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Chablis 1er Cru Montée de Tonnerre (Jean Collet 2023)</td>
        <td>Kimmeridge-kalksteen</td>
        <td>Strak, zilt, citrus, vuursteen</td>
        <td>10-11 °C</td>
        <td>€42 incl. btw</td>
      </tr>
      <tr>
        <td>Rully Blanc (Dureuil-Janthial 2022)</td>
        <td>Kalkklei (Côte Chalonnaise)</td>
        <td>Evenwichtig, rijpe peer, subtiele hazelnoot, veel energie</td>
        <td>11-12 °C</td>
        <td>€42 incl. btw</td>
      </tr>
      <tr>
        <td>Meursault 1er Cru Les Charmes (Rémi Jobard 2023)</td>
        <td>Kalk en mergel uit Côte de Beaune</td>
        <td>Breed, verfijnd, verse boter, zeer lange afdronk</td>
        <td>12-13 °C</td>
        <td>€145 incl. btw</td>
      </tr>
    </tbody>
  </table>
</div>

[[produse:remi-jobard-meursault-1er-cru-les-charmes-2023-meursault,jean-collet-chablis-1er-cru-montee-de-tonnerre-2023-chablis,dureuil-janthial-rully-blanc-2022-rully]]

<h2>De juiste fles bij het juiste gerecht</h2>

<ul>
  <li><strong>Oesters, gebakken coquilles of gegrilde zeebaars:</strong> u hebt geen Meursault nodig. De Chablis 1er Cru Montée de Tonnerre van Jean Collet sluit naadloos aan bij ziltigheid.</li>
  <li><strong>Gevogelte met roomsaus, kalfszwezerik of tarbot met beurre blanc:</strong> een rijke saus vraagt om de textuur van Rémi Jobard Meursault 1er Cru Les Charmes.</li>
  <li><strong>Veel wijnplezier voor uw budget:</strong> de Rully Blanc van Dureuil-Janthial overklast veel duurdere dorpswijnen door lage rendementen en lange vatrijping.</li>
</ul>

[[produs:dureuil-janthial-rully-blanc-2022-rully]]

<div class="callout warn">
  <strong>Veelgemaakte fout: witte Bourgogne te koud schenken</strong>
  <p>Recht uit de koelkast op 6 °C slaat een Meursault of Rully volledig dicht en proeft u alleen zuren en hout. Haal de fles 25 tot 30 minuten voor het uitschenken uit de koelkast en richt op 11 tot 13 °C.</p>
</div>

<p>Hoe deze drie witte Bourgognes scoren bij onze eigen Vlaamse klassiekers leest u in [[ghid:accords-vins-et-cuisine-belge]].</p>

<h2>Veelgestelde vragen</h2>

<details class="faq">
  <summary>Waarom zijn Meursault-prijzen zo sterk gestegen?</summary>
  <p>Kleine oogsten in recente jaren door vorst en wisselvallig weer zorgden voor schaarste, terwijl de internationale vraag naar topdomeinen zoals Rémi Jobard hoog blijft. Daarom zijn Rully, Givry en Saint-Aubin vandaag zo interessant.</p>
</details>

<details class="faq">
  <summary>Kan ik Chablis 1er Cru of Rully 5 tot 8 jaar bewaren?</summary>
  <p>Zeker. Zowel Jean Collet Montée de Tonnerre als Dureuil-Janthial Rully Blanc ontwikkelt tussen jaar 3 en 7 prachtige toetsen van bijenwas en geroosterde amandel, met behoud van frisheid.</p>
</details>

<div class="verdict">
  <strong>Kelderadvies Liedekerke</strong>
  <p>Met Jean Collet Montée de Tonnerre 2023 (strak en zilt) en Dureuil-Janthial Rully Blanc 2022 (rijper en ronder) voor €42 per stuk hebt u voor bijna elk vis- of gevogeltegerecht de geknipte fles. Bewaar de Rémi Jobard Meursault 1er Cru Les Charmes 2023 voor uw mooiste feestmenu.</p>
</div>

[[shop]]
`,
      en: `
<p>In white Burgundy, everything starts with a single grape: Chardonnay. Yet the gap in texture, aromatics and price between a laser-sharp Chablis 1er Cru, a generous Meursault and a Rully from the Côte Chalonnaise is huge. Knowing what you are actually paying for helps you buy smarter.</p>

<h2>Three terroirs, three distinct styles</h2>

<p><strong>Chablis</strong> sits further north, closer to Champagne than to Beaune. Its top slopes rest on Kimmeridgian limestone packed with tiny marine fossils. Jean Collet's <strong>Chablis 1er Cru Montée de Tonnerre 2023</strong> (€42 incl. VAT) delivers crisp lemon zest, wet stone and saline drive, raised mostly without new oak to keep the focus sharp.</p>

<p><strong>Meursault</strong>, in the Côte de Beaune, enjoys a slightly warmer climate and stony clay-limestone soils. Careful barrel aging brings volume, toasted hazelnut and a creamy mid-palate while preserving minerality at detail-driven estates like Rémi Jobard. His <strong>Meursault 1er Cru Les Charmes 2023</strong> (€145 incl. VAT) is built for serious dining.</p>

<p><strong>Rully</strong>, just south of the Côte de Beaune in the Côte Chalonnaise, is where savvy Burgundy drinkers find real value. At Vincent Dureuil-Janthial, widely regarded as the benchmark producer in the village, the <strong>Rully Blanc 2022</strong> (€42 incl. VAT) packs the density and cut of a much pricier Côte de Beaune village wine.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Appellation</th>
        <th>Soil</th>
        <th>Profile in the glass</th>
        <th>Serving temp</th>
        <th>WeVino Cellar Price</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Chablis 1er Cru Montée de Tonnerre (Jean Collet 2023)</td>
        <td>Kimmeridgian limestone</td>
        <td>Crisp, saline, citrus peel, flinty</td>
        <td>10-11 °C</td>
        <td>€42 incl. VAT</td>
      </tr>
      <tr>
        <td>Rully Blanc (Dureuil-Janthial 2022)</td>
        <td>Clay-limestone (Côte Chalonnaise)</td>
        <td>Balanced, ripe orchard fruit, subtle hazelnut, energetic</td>
        <td>11-12 °C</td>
        <td>€42 incl. VAT</td>
      </tr>
      <tr>
        <td>Meursault 1er Cru Les Charmes (Rémi Jobard 2023)</td>
        <td>Côte de Beaune limestone &amp; marl</td>
        <td>Broad yet chiseled, fresh butter, long finish</td>
        <td>12-13 °C</td>
        <td>€145 incl. VAT</td>
      </tr>
    </tbody>
  </table>
</div>

[[produse:remi-jobard-meursault-1er-cru-les-charmes-2023-meursault,jean-collet-chablis-1er-cru-montee-de-tonnerre-2023-chablis,dureuil-janthial-rully-blanc-2022-rully]]

<h2>Matching the bottle to the plate</h2>

<ul>
  <li><strong>Oysters, seared scallops or grilled white fish:</strong> skip the heavy oak and pour Jean Collet's Chablis 1er Cru Montée de Tonnerre, which cuts cleanly through sea salt and citrus.</li>
  <li><strong>Poultry in cream sauce, sweetbreads or turbot with beurre blanc:</strong> rich butter and cream sauces call for the weight and polish of Rémi Jobard's Meursault 1er Cru Les Charmes.</li>
  <li><strong>Everyday precision without the Côte de Beaune price tag:</strong> Dureuil-Janthial's Rully Blanc consistently outperforms its appellation thanks to low yields and patient cellar work.</li>
</ul>

[[produs:dureuil-janthial-rully-blanc-2022-rully]]

<div class="callout warn">
  <strong>Common mistake: serving white Burgundy straight from the fridge</strong>
  <p>At 6 °C, a good Meursault or Rully shuts down completely, leaving only sharp acidity and oak grip. Pull the bottle out 25 to 30 minutes before pouring to hit 11-13 °C.</p>
</div>

<p>See how these three Chardonnays pair with classic Belgian dishes in [[ghid:accords-vins-et-cuisine-belge]].</p>

<h2>Quick questions</h2>

<details class="faq">
  <summary>Why has Meursault become so expensive recently?</summary>
  <p>Frost and small harvests reduced yields across Burgundy while global demand for top growers like Rémi Jobard stayed strong. That scarcity makes neighboring appellations like Rully, Givry and Saint-Aubin essential hunting grounds.</p>
</details>

<details class="faq">
  <summary>Can Chablis 1er Cru and Rully age for 5 to 8 years?</summary>
  <p>Yes. Well-sited 1er Crus like Montée de Tonnerre and serious Rully from Dureuil-Janthial gain beeswax and toasted almond complexity between years 3 and 7 while keeping fresh acidity.</p>
</details>

<div class="verdict">
  <strong>Liedekerke Cellar Verdict</strong>
  <p>At €42 incl. VAT each, Jean Collet's Montée de Tonnerre 2023 (mineral and saline) and Dureuil-Janthial's Rully Blanc 2022 (rounder and fuller) cover nearly every seafood or poultry dinner. Save Rémi Jobard's Meursault 1er Cru Les Charmes 2023 for richer sauces and milestone evenings.</p>
</div>

[[shop]]
`,
      de: `
<p>Beim weißen Burgunder beginnt alles mit einer einzigen Rebsorte: Chardonnay. Dennoch liegen zwischen einem messerscharfen Chablis 1er Cru, einem fülligen Meursault und einem Rully aus der Côte Chalonnaise geschmacklich wie preislich Welten. Wer diese Unterschiede kennt, kauft deutlich gezielter ein.</p>

<h2>Drei Terroirs, drei klare Stile</h2>

<p><strong>Chablis</strong> liegt weit im Norden, näher an der Champagne als an Beaune. Die besten Lagen stehen auf Kimmeridge-Kalk voller winziger Meeresfossilien. Der <strong>Chablis 1er Cru Montée de Tonnerre 2023 von Jean Collet</strong> (42 € inkl. MwSt.) zeigt Zitrusfrische, Feuerstein und salzige Spannung, ganz ohne dominantes Neuholz.</p>

<p><strong>Meursault</strong> an der Côte de Beaune profitiert von einem milderen Klima und steinigen Kalk-Ton-Böden. Der Ausbau im Holzfass verleiht Schmelz, geröstete Haselnuss und Fülle, während präzise Erzeuger wie Rémi Jobard die mineralische Spannung bewahren. Sein <strong>Meursault 1er Cru Les Charmes 2023</strong> (145 € inkl. MwSt.) ist ein großer Speisenbegleiter.</p>

<p><strong>Rully</strong>, direkt südlich der Côte de Beaune in der Côte Chalonnaise gelegen, ist der Geheimtipp für Preisbewusste. Bei Vincent Dureuil-Janthial, der anerkannten Spitzenadresse des Dorfes, liefert der <strong>Rully Blanc 2022</strong> (42 € inkl. MwSt.) eine Dichte und Präzision, die deutlich teurere Dorflagen hinter sich lässt.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Appellation</th>
        <th>Boden</th>
        <th>Profil im Glas</th>
        <th>Serviertemperatur</th>
        <th>Preis bei WeVino</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Chablis 1er Cru Montée de Tonnerre (Jean Collet 2023)</td>
        <td>Kimmeridge-Kalkstein</td>
        <td>Straff, salzig, Zitrus, Feuerstein</td>
        <td>10-11 °C</td>
        <td>42 € inkl. MwSt.</td>
      </tr>
      <tr>
        <td>Rully Blanc (Dureuil-Janthial 2022)</td>
        <td>Kalkton (Côte Chalonnaise)</td>
        <td>Ausgewogen, reife Birne, zarte Haselnuss, lebendig</td>
        <td>11-12 °C</td>
        <td>42 € inkl. MwSt.</td>
      </tr>
      <tr>
        <td>Meursault 1er Cru Les Charmes (Rémi Jobard 2023)</td>
        <td>Kalk &amp; Mergel der Côte de Beaune</td>
        <td>Druckvoll, präzise, frische Butter, langer Nachhall</td>
        <td>12-13 °C</td>
        <td>145 € inkl. MwSt.</td>
      </tr>
    </tbody>
  </table>
</div>

[[produse:remi-jobard-meursault-1er-cru-les-charmes-2023-meursault,jean-collet-chablis-1er-cru-montee-de-tonnerre-2023-chablis,dureuil-janthial-rully-blanc-2022-rully]]

<h2>Welcher Wein zu welchem Gericht passt</h2>

<ul>
  <li><strong>Austern, gebratene Jakobsmuscheln oder gegrillter Fisch:</strong> Ein Meursault wäre oft zu breit. Der Chablis 1er Cru Montée de Tonnerre von Jean Collet greift die Jodigkeit präzise auf.</li>
  <li><strong>Geflügel in Rahmsauce, Kalbsbries oder Steinbutt in Beurre blanc:</strong> Kräftige Saucen verlangen nach der Substanz des Meursault 1er Cru Les Charmes von Rémi Jobard.</li>
  <li><strong>Hoher Anspruch zum vernünftigen Preis:</strong> Der Rully Blanc von Dureuil-Janthial schlägt dank niedriger Erträge und langem Ausbau viele teurere Etiketten.</li>
</ul>

[[produs:dureuil-janthial-rully-blanc-2022-rully]]

<div class="callout warn">
  <strong>Häufiger Fehler: Weißwein aus dem Burgund eiskalt servieren</strong>
  <p>Bei 6 °C direkt aus dem Kühlschrank verschließt sich ein Meursault oder Rully komplett und wirkt hart. Nehmen Sie die Flasche 25 bis 30 Minuten vor dem Einschenken heraus, um 11 bis 13 °C zu erreichen.</p>
</div>

<p>Wie sich diese drei Weißweine zu Klassikern der belgischen Küche schlagen, lesen Sie in [[ghid:accords-vins-et-cuisine-belge]].</p>

<h2>Häufige Fragen</h2>

<details class="faq">
  <summary>Warum sind die Preise in Meursault so stark gestiegen?</summary>
  <p>Frost und kleine Ernten haben das Angebot verknappt, während die weltweite Nachfrage nach Spitzenwinzern wie Rémi Jobard ungebrochen ist. Umso lohnender ist der Blick auf Rully, Givry und Saint-Aubin.</p>
</details>

<details class="faq">
  <summary>Lassen sich Chablis 1er Cru und Rully 5 bis 8 Jahre lagern?</summary>
  <p>Ja. Ein guter 1er Cru wie Montée de Tonnerre und ein Rully von Dureuil-Janthial gewinnen zwischen dem 3. und 7. Jahr Noten von Bienenwachs und gerösteter Mandel, ohne ihre Frische zu verlieren.</p>
</details>

<div class="verdict">
  <strong>Empfehlung aus Liedekerke</strong>
  <p>Für 42 € inkl. MwSt. decken Jean Collet Montée de Tonnerre 2023 (mineralisch-salzig) und Dureuil-Janthial Rully Blanc 2022 (etwas fülliger) fast jedes Fisch- oder Geflügelgericht ab. Den Rémi Jobard Meursault 1er Cru Les Charmes 2023 heben Sie sich für große Saucen und besondere Abende auf.</p>
</div>

[[shop]]
`,
    },
  },

  {
    slug: "carafage-et-temperature-service-vin",
    category: "service",
    date: "18/11/2026",
    rawDate: "2026-11-18",
    regionTag: "Service & Cave",
    featuredSlugs: [
      "chateau-cos-d-estournel-2008-saint-estephe",
      "chateau-branaire-ducru-2020-saint-julien",
      "castello-di-perno-barolo-2016-barolo",
      "remi-jobard-meursault-1er-cru-les-charmes-2023-meursault",
    ],
    relatedSlugs: [
      "bordeaux-rive-gauche-vs-rive-droite",
      "pourquoi-choisir-un-magnum",
    ],
    title: {
      fr: "Carafage et température de service : les règles simples qui changent tout",
      nl: "Karafferen en serveertemperatuur: eenvoudige regels die het verschil maken",
      en: "Decanting and Serving Temperature: Simple Rules That Transform Every Bottle",
      de: "Dekantieren und Serviertemperatur: einfache Regeln mit großer Wirkung",
    },
    excerpt: {
      fr: "Pourquoi un grand blanc servi trop froid perd ses arômes, pourquoi un rouge de 2008 ne se secoue pas comme un 2020, et les températures exactes à viser chez vous.",
      nl: "Waarom een grote witte wijn ijskoud zijn aroma's verliest, waarom een rode uit 2008 anders behandeld wordt dan een 2020, en de juiste temperaturen aan tafel.",
      en: "Why serving white Burgundy too cold mutes its aromatics, why a 2008 Bordeaux should never be splashed like a 2020, and exact temperatures to aim for.",
      de: "Warum ein großer Weißwein zu kalt seine Aromen verliert, warum ein 2008er Rotwein sanft behandelt werden muss und welche Temperaturen am Tisch stimmen.",
    },
    content: {
      fr: `
<p>On investit parfois 45 €, 75 € ou 140 € dans une belle bouteille, puis on la gâche en cinq minutes par un mauvais réflexe de service. Deux facteurs décident de la réussite d'une dégustation : la température dans le verre et la bonne gestion de l'oxygène.</p>

<h2>La règle des 20 minutes : réfrigérateur et chambre tempérée</h2>

<p>Dans nos intérieurs modernes chauffés à 21 °C, le fameux conseil de « servir le vin rouge à température ambiante » est devenu une erreur. À 21 °C ou 22 °C, l'alcool prend le dessus, le fruit paraît lourd et la finale devient brûlante. À l'inverse, un réfrigérateur réglé à 4-5 °C anesthésie totalement les vins blancs structurés et les Champagnes.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Style de vin</th>
        <th>Température cible</th>
        <th>Temps d'aération / carafe</th>
        <th>Exemple en cave WeVino</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Champagne non millésimé</td>
        <td>8-10 °C</td>
        <td>Pas de carafe, verre tulipe large</td>
        <td>Champagne De Castellane NV</td>
      </tr>
      <tr>
        <td>Blanc vif (Chablis, Sancerre)</td>
        <td>9-11 °C</td>
        <td>Ouverture simple (30 min si 2023 fermé)</td>
        <td>Jean Collet Chablis 1er Cru 2023</td>
      </tr>
      <tr>
        <td>Grand blanc boisé (Meursault)</td>
        <td>11-13 °C</td>
        <td>30 min en carafe ou grand verre</td>
        <td>Rémi Jobard Meursault 1er Cru Les Charmes 2023</td>
      </tr>
      <tr>
        <td>Rouge jeune structuré (Bordeaux 2020, Barolo)</td>
        <td>16-17 °C</td>
        <td>1 à 2 heures en carafe large</td>
        <td>Château Branaire-Ducru 2020 / Castello di Perno Barolo 2016</td>
      </tr>
      <tr>
        <td>Vieux rouge (15 ans et plus)</td>
        <td>16-17 °C</td>
        <td>Décantage doux juste avant le service</td>
        <td>Château Cos d'Estournel 2008</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Carafer un vin jeune vs décanter un vin âgé</h2>

<p>Les deux mots sont souvent confondus alors que le geste est opposé :</p>

<ul>
  <li><strong>Carafer (pour oxygéner) :</strong> sur un rouge jeune comme <strong>Château Branaire-Ducru 2020</strong> ou un Nebbiolo musclé comme <strong>Castello di Perno Barolo 2016</strong>, on verse le vin assez largement dans une carafe à fond large. L'oxygène assouplit les tanins et libère les arômes primaires.</li>
  <li><strong>Décanter (pour séparer le dépôt) :</strong> sur une bouteille de 2008 ou 2010 comme <strong>Château Cos d'Estournel 2008</strong> (140 € TVAC), mettez la bouteille debout 24 heures avant le repas. Versez ensuite lentement devant une source de lumière, et arrêtez dès que les lies s'approchent du goulot. Trop d'air pourrait fatiguer ses arômes délicats de cèdre et de truffe.</li>
</ul>

[[produs:chateau-cos-d-estournel-2008-saint-estephe]]

[[produse:chateau-branaire-ducru-2020-saint-julien,castello-di-perno-barolo-2016-barolo,remi-jobard-meursault-1er-cru-les-charmes-2023-meursault]]

<div class="callout warn">
  <strong>Attention aux pièces surchauffées</strong>
  <p>Si vous laissez un rouge en carafe pendant deux heures dans une cuisine à 23 °C, il sera servi tiède. Placez la carafe dans une pièce fraîche (15-16 °C) ou passez la bouteille 20 minutes au frigo avant de la carafer.</p>
</div>

<p>Si vous servez des Bordeaux de différents âges au cours d'un même dîner, consultez aussi notre comparatif : [[ghid:bordeaux-rive-gauche-vs-rive-droite]].</p>

<h2>Questions fréquentes</h2>

<details class="faq">
  <summary>Ouvrir la bouteille deux heures avant suffit-il à remplacer la carafe ?</summary>
  <p>Pas vraiment. Dans une bouteille pleine, la surface de contact avec l'air dans le goulot ne fait que quelques centimètres carrés. Si vous ne voulez pas utiliser de carafe, servez simplement un premier fond de verre 30 minutes avant de passer à table : le niveau baisse dans la bouteille et l'air circule.</p>
</details>

<details class="faq">
  <summary>Faut-il carafer un Champagne ?</summary>
  <p>Pour un brut non millésimé classique comme Champagne De Castellane NV (27 € TVAC), jamais : vous perdriez sa vivacité et une partie de la bulle. Préférez un beau verre à vin blanc plutôt qu'une flûte étroite pour laisser le bouquet s'exprimer.</p>
</details>

<details class="faq">
  <summary>Comment rafraîchir rapidement une bouteille oubliée à température ambiante ?</summary>
  <p>Plongez-la dans un seau rempli d'eau froide, de glaçons et d'une grosse poignée de gros sel : en 12 à 15 minutes, elle perd 8 à 10 °C, bien plus vite qu'au congélateur (et sans risque d'oubli).</p>
</details>

<div class="verdict">
  <strong>La règle d'or de Liedekerke</strong>
  <p>Servez toujours vos rouges un peu plus frais que vous ne le pensez (16 °C) et vos grands blancs un peu moins froids que votre frigo (11-12 °C). Le vin se réchauffe de toute façon de 2 °C dans le verre en dix minutes.</p>
</div>

[[shop]]
`,
      nl: `
<p>Soms koopt u een mooie fles van €45, €75 of €140, om ze vervolgens aan tafel tekort te doen door een klein misverstand bij het schenken. Twee dingen bepalen of een wijn volledig tot zijn recht komt: de juiste temperatuur in het glas en de juiste hoeveelheid zuurstof.</p>

<h2>De regel van kamertemperatuur klopt niet meer</h2>

<p>Het oude advies "rode wijn op kamertemperatuur" stamt uit de tijd dat huizen rond de 16 of 17 °C werden verwarmd. In een moderne woonkamer van 21 of 22 °C verdampt alcohol sneller, wordt het fruit log en brandt de afdronk. Omgekeerd verdooft een koelkast van 4-5 °C elke complexe witte wijn of Champagne.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Wijntype</th>
        <th>Ideale temperatuur</th>
        <th>Beluchting / karaf</th>
        <th>Voorbeeld uit WeVino-kelder</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Brut Champagne NV</td>
        <td>8-10 °C</td>
        <td>Niet karafferen, schenk in tulpglas</td>
        <td>Champagne De Castellane NV</td>
      </tr>
      <tr>
        <td>Strakke witte wijn (Chablis, Sancerre)</td>
        <td>9-11 °C</td>
        <td>Gewoon openen (eventueel 30 min vooraf)</td>
        <td>Jean Collet Chablis 1er Cru 2023</td>
      </tr>
      <tr>
        <td>Rijke witte wijn (Meursault)</td>
        <td>11-13 °C</td>
        <td>30 min in karaf of ruim wijnglas</td>
        <td>Rémi Jobard Meursault 1er Cru Les Charmes 2023</td>
      </tr>
      <tr>
        <td>Jonge, krachtige rode wijn (Bordeaux 2020, Barolo)</td>
        <td>16-17 °C</td>
        <td>1 tot 2 uur in brede karaf</td>
        <td>Château Branaire-Ducru 2020 / Castello di Perno Barolo 2016</td>
      </tr>
      <tr>
        <td>Oudere rode wijn (15+ jaar)</td>
        <td>16-17 °C</td>
        <td>Voorzichtig decanteren net voor het schenken</td>
        <td>Château Cos d'Estournel 2008</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Karafferen vs. decanteren: twee tegengestelde handelingen</h2>

<p>Beide woorden worden vaak door elkaar gehaald, terwijl het doel helemaal anders is:</p>

<ul>
  <li><strong>Karafferen (zuurstof geven):</strong> bij een jonge, stevige wijn zoals <strong>Château Branaire-Ducru 2020</strong> of een gespierde Nebbiolo zoals <strong>Castello di Perno Barolo 2016</strong> giet u de wijn vlot over in een brede karaf. Dat verzacht de tannines en maakt de aroma's los.</li>
  <li><strong>Decanteren (bezinksel scheiden):</strong> bij een gerijpte fles zoals <strong>Château Cos d'Estournel 2008</strong> (€140 incl. btw) zet u de fles 24 uur vooraf rechtop. Giet daarna heel traag over boven een lichtbron en stop zodra het depot de hals bereikt. Te veel zuurstof zou de fijne rijpingsaroma's van truffel en ceder net vervliegen.</li>
</ul>

[[produs:chateau-cos-d-estournel-2008-saint-estephe]]

[[produse:chateau-branaire-ducru-2020-saint-julien,castello-di-perno-barolo-2016-barolo,remi-jobard-meursault-1er-cru-les-charmes-2023-meursault]]

<div class="callout warn">
  <strong>Let op warme keukens</strong>
  <p>Laat u een rode wijn twee uur karafferen in een keuken van 23 °C, dan schenkt u hem lauw. Zet de fles vooraf 20 minuten in de koelkast of plaats de karaf in een koele berging rond 15-16 °C.</p>
</div>

<p>Serveert u meerdere Bordeaux-jaargangen naast elkaar? Bekijk dan ook [[ghid:bordeaux-rive-gauche-vs-rive-droite]].</p>

<h2>Veelgestelde vragen</h2>

<details class="faq">
  <summary>Voldoet het om de fles twee uur vooraf te ontkurken zonder karaf?</summary>
  <p>Nauwelijks. In een volle fles is het luchtcontact in de flessenhals miniem. Hebt u geen karaf bij de hand, schenk dan 30 minuten voor het eten al één klein bodempje uit: zo daalt het niveau in de fles en krijgt de wijn echt lucht.</p>
</details>

<details class="faq">
  <summary>Mag Champagne in een karaf?</summary>
  <p>Voor een frisse Brut NV zoals Champagne De Castellane NV (€27 incl. btw) niet: u verliest spanning en koolzuur. Gebruik liever een mooi witwijnglas dan een smalle flûte zodat het boeket zich kan openen.</p>
</details>

<details class="faq">
  <summary>Hoe koel ik een vergeten fles het snelst terug?</summary>
  <p>Vul een ijsemmer met koud water, ijsblokjes en een eetlepel keukenzout. In 12 tot 15 minuten zakt de temperatuur met 8 tot 10 °C, veel sneller dan in de diepvries en zonder risico dat de fles barst.</p>
</details>

<div class="verdict">
  <strong>De vuistregel van Liedekerke</strong>
  <p>Schenk rood iets koeler dan uw gevoel zegt (16 °C) en grote witte wijnen minder koud dan uw koelkast (11-12 °C). In het glas warmt wijn vanzelf nog een tweetal graden op.</p>
</div>

[[shop]]
`,
      en: `
<p>You can spend €45, €75 or €140 on a fine bottle and dull half of its character in five minutes at the table. Two practical habits decide how well a wine shows: the temperature in the glass and how you manage oxygen.</p>

<h2>Why "room temperature" no longer works</h2>

<p>The old rule about serving red wine at room temperature came from stone dining rooms heated to 16 or 17 °C. In a modern living room at 21 or 22 °C, alcohol lifts off the glass, fruit turns heavy and the finish feels warm. At the other extreme, a 4-5 °C fridge completely mutes serious white wines and Champagne.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Wine style</th>
        <th>Target temp</th>
        <th>Aeration / decanter</th>
        <th>Example in WeVino cellar</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Non-vintage Champagne</td>
        <td>8-10 °C</td>
        <td>No decanter, use a tulip white-wine glass</td>
        <td>Champagne De Castellane NV</td>
      </tr>
      <tr>
        <td>Crisp white (Chablis, Sancerre)</td>
        <td>9-11 °C</td>
        <td>Open and pour (30 min air if young 2023)</td>
        <td>Jean Collet Chablis 1er Cru 2023</td>
      </tr>
      <tr>
        <td>Rich barrel-aged white (Meursault)</td>
        <td>11-13 °C</td>
        <td>30 min in carafe or wide bowl glass</td>
        <td>Rémi Jobard Meursault 1er Cru Les Charmes 2023</td>
      </tr>
      <tr>
        <td>Young structured red (2020 Bordeaux, Barolo)</td>
        <td>16-17 °C</td>
        <td>1 to 2 hours in wide-base decanter</td>
        <td>Château Branaire-Ducru 2020 / Castello di Perno Barolo 2016</td>
      </tr>
      <tr>
        <td>Mature red (15+ years)</td>
        <td>16-17 °C</td>
        <td>Gentle decant off sediment right before serving</td>
        <td>Château Cos d'Estournel 2008</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Aerating a young wine vs. decanting an old bottle</h2>

<p>People often treat these as the same action, even though they achieve opposite goals:</p>

<ul>
  <li><strong>Aerating a young red:</strong> with a youthful 2020 Saint-Julien like <strong>Château Branaire-Ducru 2020</strong> or a firm Nebbiolo like <strong>Castello di Perno Barolo 2016</strong>, pour boldly into a wide decanter. Oxygen softens tight tannins and opens up primary fruit.</li>
  <li><strong>Decanting an older vintage:</strong> with a mature bottle such as <strong>Château Cos d'Estournel 2008</strong> (€140 incl. VAT), stand the bottle upright 24 hours ahead. Pour slowly over a light source and stop as soon as sediment reaches the neck. Too much air can strip away fragile cedar and truffle notes.</li>
</ul>

[[produs:chateau-cos-d-estournel-2008-saint-estephe]]

[[produse:chateau-branaire-ducru-2020-saint-julien,castello-di-perno-barolo-2016-barolo,remi-jobard-meursault-1er-cru-les-charmes-2023-meursault]]

<div class="callout warn">
  <strong>Watch out for warm kitchens</strong>
  <p>Leave a decanter sitting on a 23 °C kitchen counter for two hours and your red wine will taste soupy. Chill the bottle in the fridge for 20 minutes first, or keep the decanter in a cool 15-16 °C hallway.</p>
</div>

<p>If you are planning a Bordeaux comparison dinner, pair this guide with [[ghid:bordeaux-rive-gauche-vs-rive-droite]].</p>

<h2>Quick questions</h2>

<details class="faq">
  <summary>Does pulling the cork two hours early replace decanting?</summary>
  <p>Not really. Inside a full bottle, the surface area touching air in the neck is tiny. If you do not have a decanter, pour out the first small splash into a glass 30 minutes before dinner so the air space widens inside the bottle.</p>
</details>

<details class="faq">
  <summary>Should you ever decant Champagne?</summary>
  <p>Not for a crisp non-vintage Brut like Champagne De Castellane NV (€27 incl. VAT), where you want to keep all its lively mousse. Swap narrow flutes for standard tulip white-wine glasses instead so the aromas can open up.</p>
</details>

<details class="faq">
  <summary>What is the fastest safe way to chill a warm bottle?</summary>
  <p>Submerge it in an ice bucket filled with cold water, ice cubes and a tablespoon of salt. It drops 8-10 °C in 12 to 15 minutes, faster and safer than a freezer.</p>
</details>

<div class="verdict">
  <strong>Jurgen's Golden Rule</strong>
  <p>Serve reds slightly cooler than instinct tells you (16 °C) and serious whites warmer than fridge temperature (11-12 °C). Every wine warms up by two degrees in the glass within ten minutes anyway.</p>
</div>

[[shop]]
`,
      de: `
<p>Man gibt 45 €, 75 € oder 140 € für eine große Flasche aus und verschenkt dann in fünf Minuten die Hälfte des Potenzials beim Einschenken. Zwei einfache Faktoren entscheiden über das Ergebnis im Glas: die richtige Temperatur und der gezielte Umgang mit Sauerstoff.</p>

<h2>Warum „Zimmertemperatur" heute nicht mehr stimmt</h2>

<p>Die alte Regel für Rotwein stammt aus Zeiten, in denen Speisezimmer auf 16 oder 17 °C geheizt waren. In modernen Wohnräumen bei 21 oder 22 °C tritt der Alkohol spitz hervor, die Frucht wirkt schwer und der Abgang brennt. Umgekehrt verschließt ein Kühlschrank mit 4-5 °C jeden komplexen Weißwein und Champagner.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Weintyp</th>
        <th>Zieltemperatur</th>
        <th>Belüftung / Karaffe</th>
        <th>Beispiel im WeVino-Keller</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Champagner Brut NV</td>
        <td>8-10 °C</td>
        <td>Nicht dekantieren, Tulpenglas wählen</td>
        <td>Champagne De Castellane NV</td>
      </tr>
      <tr>
        <td>Straffer Weißwein (Chablis, Sancerre)</td>
        <td>9-11 °C</td>
        <td>Normal öffnen (bei jungem 2023 evtl. 30 Min. vorab)</td>
        <td>Jean Collet Chablis 1er Cru 2023</td>
      </tr>
      <tr>
        <td>Kräftiger Weißwein (Meursault)</td>
        <td>11-13 °C</td>
        <td>30 Min. in der Karaffe oder großes Glas</td>
        <td>Rémi Jobard Meursault 1er Cru Les Charmes 2023</td>
      </tr>
      <tr>
        <td>Junger strukturierter Rotwein (Bordeaux 2020, Barolo)</td>
        <td>16-17 °C</td>
        <td>1 bis 2 Stunden in breiter Karaffe</td>
        <td>Château Branaire-Ducru 2020 / Castello di Perno Barolo 2016</td>
      </tr>
      <tr>
        <td>Reifer Rotwein (15+ Jahre)</td>
        <td>16-17 °C</td>
        <td>Behutsam direkt vor dem Servieren vom Depot trennen</td>
        <td>Château Cos d'Estournel 2008</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Belüften vs. Dekantieren: zwei gegensätzliche Handgriffe</h2>

<p>Im Alltag werden beide Begriffe oft vermischt, obwohl das Ziel unterschiedlich ist:</p>

<ul>
  <li><strong>Belüften (für junge Weine):</strong> Einen jungen Bordeaux wie <strong>Château Branaire-Ducru 2020</strong> oder einen straffen Nebbiolo wie <strong>Castello di Perno Barolo 2016</strong> gießt man zügig in eine breite Karaffe. Der Sauerstoff rundet die Tannine ab und öffnet die Frucht.</li>
  <li><strong>Dekantieren (für reife Weine):</strong> Eine Flasche wie <strong>Château Cos d'Estournel 2008</strong> (140 € inkl. MwSt.) stellen Sie 24 Stunden vorher aufrecht hin. Gießen Sie dann langsam über einer Lichtquelle ein und stoppen Sie, sobald sich Depot im Flaschenhals zeigt. Zu viel Luft würde feine Noten von Trüffel und Zedernholz verfliegen lassen.</li>
</ul>

[[produs:chateau-cos-d-estournel-2008-saint-estephe]]

[[produse:chateau-branaire-ducru-2020-saint-julien,castello-di-perno-barolo-2016-barolo,remi-jobard-meursault-1er-cru-les-charmes-2023-meursault]]

<div class="callout warn">
  <strong>Vorsicht bei warmen Küchen</strong>
  <p>Steht eine Karaffe zwei Stunden bei 23 °C in der Küche, wird der Rotwein zu warm serviert. Kühlen Sie die Flasche vorher 20 Minuten im Kühlschrank oder stellen Sie die Karaffe in einen kühlen Raum mit 15-16 °C.</p>
</div>

<p>Wenn Sie Bordeaux aus verschiedenen Jahrgängen vergleichen möchten, werfen Sie auch einen Blick auf [[ghid:bordeaux-rive-gauche-vs-rive-droite]].</p>

<h2>Häufige Fragen</h2>

<details class="faq">
  <summary>Reicht es, die Flasche zwei Stunden vor dem Essen nur zu entkorken?</summary>
  <p>Kaum. Im engen Flaschenhals berührt nur eine winzige Oberfläche die Luft. Haben Sie keine Karaffe zur Hand, schenken Sie 30 Minuten vorher ein kleines Probeschlückchen ein, damit der Wein in der Flasche Platz zum Atmen bekommt.</p>
</details>

<details class="faq">
  <summary>Sollte man Champagner dekantieren?</summary>
  <p>Bei einem frischen Brut NV wie Champagne De Castellane NV (27 € inkl. MwSt.) nicht, sonst verliert er Spannung und Perlage. Verwenden Sie lieber ein schönes Weißweinglas statt einer schmalen Flöte.</p>
</details>

<details class="faq">
  <summary>Wie kühle ich eine vergessene Flasche schnell und sicher herunter?</summary>
  <p>Stellen Sie die Flasche in einen Kübel mit kaltem Wasser, Eiswürfeln und einem Esslöffel Salz. So sinkt die Temperatur in 12 bis 15 Minuten um 8 bis 10 °C, schneller und sicherer als im Gefrierfach.</p>
</details>

<div class="verdict">
  <strong>Die Faustregel aus Liedekerke</strong>
  <p>Servieren Sie Rotwein lieber etwas kühler (16 °C) und große Weißweine nicht direkt eiskalt (11-12 °C). Im Glas erwärmt sich jeder Wein innerhalb von zehn Minuten ohnehin um rund zwei Grad.</p>
</div>

[[shop]]
`,
    },
  },

  {
    slug: "barolo-vs-brunello-di-montalcino",
    category: "terroirs",
    date: "14/11/2026",
    rawDate: "2026-11-14",
    regionTag: "Italie",
    featuredSlugs: [
      "castello-di-perno-barolo-2016-barolo",
      "podere-del-visciolo-brunello-di-montalcino-2018-brunello-di-montalcino",
      "meroni-amarone-della-valpolicella-il-velluto-2015-veneto",
    ],
    relatedSlugs: [
      "carafage-et-temperature-service-vin",
      "accords-vins-et-cuisine-belge",
    ],
    title: {
      fr: "Barolo contre Brunello di Montalcino : deux sommets italiens face à face",
      nl: "Barolo vs. Brunello di Montalcino: twee Italiaanse topwijnen vergeleken",
      en: "Barolo vs. Brunello di Montalcino: Two Italian Icons Side by Side",
      de: "Barolo gegen Brunello di Montalcino: zwei italienische Größen im direkten Vergleich",
    },
    excerpt: {
      fr: "Nebbiolo du Piémont ou Sangiovese de Toscane : couleur, acidité, tanins, prix en cave et place à table face à un Amarone de Vénétie.",
      nl: "Nebbiolo uit Piëmont of Sangiovese uit Toscane: kleur, zuren, tannines, kelderprijzen en het contrast met een Amarone uit Veneto.",
      en: "Piedmont's Nebbiolo vs. Tuscany's Sangiovese: color, acidity, tannin grip, cellar pricing and how Amarone della Valpolicella fits alongside them.",
      de: "Nebbiolo aus dem Piemont oder Sangiovese aus der Toskana: Farbe, Säure, Tannin, Preis und der Kontrast zu einem Amarone aus Venetien.",
    },
    content: {
      fr: `
<p>Quand nos clients belges veulent sortir des sentiers battus bordelais pour un repas d'automne ou d'hiver, le choix se resserre presque toujours entre deux noms : <strong>Barolo</strong> dans le Piémont et <strong>Brunello di Montalcino</strong> en Toscane (avec parfois l'Amarone en troisième invité). Sur le papier, ce sont deux grands rouges italiens de garde. Dans le verre, ils n'ont pourtant presque rien en commun.</p>

<h2>Nebbiolo vs Sangiovese : l'anatomie de deux cépages</h2>

<p>Le <strong>Barolo</strong> est élaboré à 100 % à partir de <strong>Nebbiolo</strong> autour des collines de Serralunga, La Morra ou Monforte d'Alba. Premier détail qui surprend les néophytes : sa robe est plutôt claire, grenat avec des reflets tuilés dès quelques années. Ne vous fiez pas à cette transparence : la bouche associe une acidité vive, des arômes de rose fanée, de cerise acide, de goudron et des tanins très serrés. Le <strong>Castello di Perno Barolo 2016</strong> (34 € TVAC), issu d'un grand millésime piémontais, entre maintenant dans une belle phase de buvabilité.</p>

<p>Le <strong>Brunello di Montalcino</strong> est 100 % <strong>Sangiovese</strong> (clone local appelé Sangiovese Grosso), cultivé plus au sud sous le soleil toscan. La robe est plus soutenue, le fruit plus chaud (cerise noire, herbes sèches, cuir, écorce d'orange sanguine), avec des tanins souvent plus enveloppants à âge égal. Le <strong>Podere del Visciolo Brunello di Montalcino 2018</strong> (40 € TVAC) offre déjà un bel équilibre entre fraîcheur toscane et chair.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Critère</th>
        <th>Barolo (Piémont)</th>
        <th>Brunello di Montalcino (Toscane)</th>
        <th>Amarone (Vénétie, repère)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Cépage</td>
        <td>100 % Nebbiolo</td>
        <td>100 % Sangiovese</td>
        <td>Corvina, Rondinella, Molinara</td>
      </tr>
      <tr>
        <td>Robe</td>
        <td>Grenat clair, reflets orangés</td>
        <td>Rubis moyen à profond</td>
        <td>Pourpre sombre, dense</td>
      </tr>
      <tr>
        <td>Arômes clés</td>
        <td>Rose séchée, cerise griotte, réglisse, truffe</td>
        <td>Cerise noire, sauge, tabac, terre chaude</td>
        <td>Raisin sec, figue, cacao, épices douces</td>
      </tr>
      <tr>
        <td>Tanins &amp; acidité</td>
        <td>Tanins fermes, acidité haute</td>
        <td>Tanins structurés mais plus charnus</td>
        <td>Rond, puissant, très peu mordant</td>
      </tr>
      <tr>
        <td>En cave WeVino</td>
        <td>Castello di Perno 2016 (34 €)</td>
        <td>Podere del Visciolo 2018 (40 €)</td>
        <td>Meroni "Il Velluto" 2015 (70 €)</td>
      </tr>
    </tbody>
  </table>
</div>

[[produse:castello-di-perno-barolo-2016-barolo,podere-del-visciolo-brunello-di-montalcino-2018-brunello-di-montalcino,meroni-amarone-della-valpolicella-il-velluto-2015-veneto]]

<h2>Quand choisir l'Amarone à la place ?</h2>

<p>Si vous cherchez une texture ample sans dureté tannique, ni le Barolo ni le Brunello ne ressemblent à l'<strong>Amarone della Valpolicella</strong>. Élaboré par passerillage (séchage des grappes sur claies avant pressurage), le <strong>Meroni Amarone 'Il Velluto' 2015</strong> (70 € TVAC, dernière bouteille en stock) mise sur la concentration, le velours et les épices chaudes : idéal face à un plat mijoté longuement ou un vieux parmesan affiné 36 mois.</p>

[[produs:castello-di-perno-barolo-2016-barolo]]

<div class="callout">
  <strong>Repère à table</strong>
  <p>Le Barolo aime le gras et la fraîcheur des champignons (risotto aux cèpes ou à la truffe, osso buco, civet de lièvre). Le Brunello brille sur une côte de bœuf grillée au romarin, un carré d'agneau ou des tagliatelles au ragoût de sanglier.</p>
</div>

<p>Ces deux vins ont une acidité naturelle marquée et gagnent énormément à respirer : consultez nos repères d'aération dans [[ghid:carafage-et-temperature-service-vin]].</p>

<h2>Questions fréquentes</h2>

<details class="faq">
  <summary>Pourquoi le Barolo 2016 est-il déjà si recherché ?</summary>
  <p>2016 est unanimement reconnu au Piémont pour son équilibre rare entre maturité du fruit, fraîcheur acide et précision tannique. À 34 € TVAC, Castello di Perno 2016 reste l'un des meilleurs rapports qualité-prix de la cave.</p>
</details>

<details class="faq">
  <summary>Lequel des deux boire plus jeune sans attendre 10 ans ?</summary>
  <p>Le Brunello di Montalcino 2018 (comme Podere del Visciolo ou Castello Banfi) est généralement plus aimable dès 6-7 ans que la majorité des Barolo du même âge, grâce à des tanins plus souples en milieu de bouche.</p>
</details>

<div class="verdict">
  <strong>Le choix de Jurgen De Weghe</strong>
  <p>Vous aimez la tension, les parfums floraux et la truffe : prenez Castello di Perno Barolo 2016 (34 € TVAC) après 1h30 de carafe. Vous préférez un rouge plus solaire et charnu sur une grillade ou du gibier : partez sur Podere del Visciolo Brunello 2018 (40 € TVAC).</p>
</div>

[[shop]]
`,
      nl: `
<p>Wanneer klanten in Liedekerke tijdens de herfst of winter eens iets anders willen dan Bordeaux, komt de keuze bijna altijd uit bij twee Italiaanse namen: <strong>Barolo</strong> uit Piëmont en <strong>Brunello di Montalcino</strong> uit Toscane (soms aangevuld met Amarone). Op papier zijn het allebei grote bewaarwijnen, maar in het glas verschillen ze dag en nacht.</p>

<h2>Nebbiolo vs. Sangiovese: twee compleet verschillende druiven</h2>

<p><strong>Barolo</strong> wordt voor 100% gemaakt van <strong>Nebbiolo</strong> op de heuvels rond La Morra, Serralunga en Monforte d'Alba. Wat veel wijnliefhebbers verbaast, is de lichte granaatrode kleur. Laat u daar niet door misleiden: in de mond combineert Nebbiolo hoge zuren met aroma's van gedroogde rozen, zure kers, teer en strakke tannines. De <strong>Castello di Perno Barolo 2016</strong> (€34 incl. btw) komt uit een groot Piëmontees jaar en begint nu heel mooi open te komen.</p>

<p><strong>Brunello di Montalcino</strong> is 100% <strong>Sangiovese</strong> (de lokale Sangiovese Grosso), geteeld in het zonnigere Toscane. De kleur is dieper robijnrood, het fruit warmer (zwarte kers, gedroogde kruiden, leder, bloedsinaasappel) en de tannines voelen bij gelijke leeftijd meestal ronder aan. De <strong>Podere del Visciolo Brunello di Montalcino 2018</strong> (€40 incl. btw) biedt nu al een mooi evenwicht tussen Toscaanse frisheid en vlees op het bot.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Kenmerk</th>
        <th>Barolo (Piëmont)</th>
        <th>Brunello di Montalcino (Toscane)</th>
        <th>Amarone (Veneto, ter vergelijking)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Druif</td>
        <td>100% Nebbiolo</td>
        <td>100% Sangiovese</td>
        <td>Corvina, Rondinella, Molinara</td>
      </tr>
      <tr>
        <td>Kleur</td>
        <td>Licht granaatrood met oranje rand</td>
        <td>Middel- tot diep robijnrood</td>
        <td>Donker paarsrood, geconcentreerd</td>
      </tr>
      <tr>
        <td>Typische aroma's</td>
        <td>Gedroogde roos, kriek, zoethout, truffel</td>
        <td>Zwarte kers, salie, tabak, warme aarde</td>
        <td>Gedroogde vijg, rozijn, cacao, zachte kruiden</td>
      </tr>
      <tr>
        <td>Tannines &amp; zuren</td>
        <td>Stevige tannines, hoge zuren</td>
        <td>Gestructureerd maar ronder middenpalet</td>
        <td>Zacht, krachtig, nauwelijks stroef</td>
      </tr>
      <tr>
        <td>Bij WeVino in voorraad</td>
        <td>Castello di Perno 2016 (€34)</td>
        <td>Podere del Visciolo 2018 (€40)</td>
        <td>Meroni "Il Velluto" 2015 (€70)</td>
      </tr>
    </tbody>
  </table>
</div>

[[produse:castello-di-perno-barolo-2016-barolo,podere-del-visciolo-brunello-di-montalcino-2018-brunello-di-montalcino,meroni-amarone-della-valpolicella-il-velluto-2015-veneto]]

<h2>Wanneer kiest u beter voor Amarone?</h2>

<p>Zoekt u maximale volheid zonder stroeve tannines, dan komt <strong>Amarone della Valpolicella</strong> in beeld. De druiven drogen eerst wekenlang op matten voor de persing. Onze laatste fles <strong>Meroni Amarone 'Il Velluto' 2015</strong> (€70 incl. btw) is fluweelzacht, rijk en kruidig: subliem bij langzaam gegaard stoofvlees of een brokkelige 36 maanden gerijpte Parmezaan.</p>

[[produs:castello-di-perno-barolo-2016-barolo]]

<div class="callout">
  <strong>Aan tafel</strong>
  <p>Barolo vraagt om aardse smaken en rijkdom: risotto met boschampignons of truffel, ossobuco of hazenrug. Brunello blinkt uit bij gegrilde entrecote met rozemarijn, lamskroon of pasta met wildragout.</p>
</div>

<p>Beide wijnen hebben een stevige structuur en bloeien open met wat zuurstof. Bekijk hoe lang u ze het best belucht in [[ghid:carafage-et-temperature-service-vin]].</p>

<h2>Veelgestelde vragen</h2>

<details class="faq">
  <summary>Waarom is jaargang 2016 in Barolo zo geprezen?</summary>
  <p>2016 combineerde in Piëmont een bijna ideale rijpheid met frisse zuren en fijne tannines. Voor €34 incl. btw is Castello di Perno 2016 een van de scherpste koopjes in onze kelder.</p>
</details>

<details class="faq">
  <summary>Welke van de twee is jonger het best drinkbaar?</summary>
  <p>Een Brunello uit 2018 zoals Podere del Visciolo is na 6-7 jaar meestal iets toegankelijker dan een Barolo van dezelfde leeftijd, omdat Sangiovese minder scherp tannine geeft dan jonge Nebbiolo.</p>
</details>

<div class="verdict">
  <strong>Kelderadvies van Jurgen De Weghe</strong>
  <p>Houdt u van verfijning, bloemigheid en spanning? Kies Castello di Perno Barolo 2016 (€34 incl. btw) en geef hem anderhalf uur karaf. Wilt u iets warmers en voller voor bij de grill of wild? Ga voor Podere del Visciolo Brunello 2018 (€40 incl. btw).</p>
</div>

[[shop]]
`,
      en: `
<p>When Belgian wine lovers want to step outside Bordeaux for an autumn or winter dinner, the shortlist almost always narrows to two names: <strong>Barolo</strong> from Piedmont and <strong>Brunello di Montalcino</strong> from Tuscany (with Amarone sometimes joining the table). On paper, both are age-worthy Italian classics. In the glass, they could hardly be more different.</p>

<h2>Nebbiolo vs. Sangiovese: two distinct grapes</h2>

<p><strong>Barolo</strong> is 100% <strong>Nebbiolo</strong> grown on the hillsides around La Morra, Serralunga and Monforte d'Alba. The first surprise for newcomers is its pale garnet color with brick-orange edges. Do not let the transparency fool you: Nebbiolo pairs brisk acidity with dried rose petals, sour cherry, tar and firm, gripping tannins. <strong>Castello di Perno Barolo 2016</strong> (€34 incl. VAT), from a standout Piedmontese vintage, is entering a rewarding drinking phase now.</p>

<p><strong>Brunello di Montalcino</strong> is 100% <strong>Sangiovese</strong> (the local thick-skinned clone) grown further south under warmer Tuscan skies. Expect a deeper ruby hue, riper dark cherry, dried sage, leather and blood orange, with rounder tannins at the same age. <strong>Podere del Visciolo Brunello di Montalcino 2018</strong> (€40 incl. VAT) balances Tuscan freshness with generous fruit weight.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Feature</th>
        <th>Barolo (Piedmont)</th>
        <th>Brunello di Montalcino (Tuscany)</th>
        <th>Amarone (Veneto, benchmark)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Grape variety</td>
        <td>100% Nebbiolo</td>
        <td>100% Sangiovese</td>
        <td>Corvina, Rondinella, Molinara</td>
      </tr>
      <tr>
        <td>Color</td>
        <td>Pale garnet, brick rim</td>
        <td>Medium to deep ruby</td>
        <td>Deep, opaque purple-garnet</td>
      </tr>
      <tr>
        <td>Core aromatics</td>
        <td>Dried rose, sour cherry, licorice, truffle</td>
        <td>Black cherry, sage, tobacco, warm earth</td>
        <td>Dried fig, raisin, cocoa, sweet spice</td>
      </tr>
      <tr>
        <td>Tannins &amp; acidity</td>
        <td>Firm, angular tannins, high acidity</td>
        <td>Structured yet fleshier mid-palate</td>
        <td>Velvety, full-bodied, low astringency</td>
      </tr>
      <tr>
        <td>In WeVino cellar</td>
        <td>Castello di Perno 2016 (€34)</td>
        <td>Podere del Visciolo 2018 (€40)</td>
        <td>Meroni "Il Velluto" 2015 (€70)</td>
      </tr>
    </tbody>
  </table>
</div>

[[produse:castello-di-perno-barolo-2016-barolo,podere-del-visciolo-brunello-di-montalcino-2018-brunello-di-montalcino,meroni-amarone-della-valpolicella-il-velluto-2015-veneto]]

<h2>When to reach for Amarone instead</h2>

<p>If you want rich concentration without firm tannic grip, <strong>Amarone della Valpolicella</strong> takes a completely different route. Grapes are dried on racks before fermentation (appassimento). Our last bottle of <strong>Meroni Amarone 'Il Velluto' 2015</strong> (€70 incl. VAT) delivers dark fig, cocoa and velvety warmth: a natural partner for slow-braised beef or 36-month Parmigiano Reggiano.</p>

[[produs:castello-di-perno-barolo-2016-barolo]]

<div class="callout">
  <strong>At the dinner table</strong>
  <p>Barolo shines alongside wild mushroom risotto, truffle dishes, osso buco or hare stew. Brunello thrives with herb-crusted ribeye, rack of lamb or pappardelle with wild boar ragù.</p>
</div>

<p>Both wines carry lively natural acidity and benefit from breathing room. Check our timing tips in [[ghid:carafage-et-temperature-service-vin]].</p>

<h2>Quick questions</h2>

<details class="faq">
  <summary>Why is 2016 considered such a strong Barolo vintage?</summary>
  <p>Piedmont enjoyed a long, even growing season in 2016, giving Nebbiolo full ripeness alongside bright acidity and fine-grained tannins. At €34 incl. VAT, Castello di Perno 2016 is serious value.</p>
</details>

<details class="faq">
  <summary>Which one drinks better earlier without waiting ten years?</summary>
  <p>Brunello di Montalcino (like Podere del Visciolo 2018) is typically more approachable at 6-7 years of age than most Barolos from the same point in their evolution.</p>
</details>

<div class="verdict">
  <strong>Jurgen De Weghe's Recommendation</strong>
  <p>If you love lifted aromatics, tension and savory depth, open Castello di Perno Barolo 2016 (€34 incl. VAT) with 90 minutes in a decanter. If you prefer warmer, fleshier Tuscan fruit for grilled meat, pick Podere del Visciolo Brunello 2018 (€40 incl. VAT).</p>
</div>

[[shop]]
`,
      de: `
<p>Wenn Weinfreunde für ein Herbst- oder Winteressen über Bordeaux hinausschauen, landet die engere Auswahl fast immer bei zwei italienischen Klassikern: <strong>Barolo</strong> aus dem Piemont und <strong>Brunello di Montalcino</strong> aus der Toskana (gelegentlich begleitet vom Amarone). Auf dem Papier sind beide große Lagerweine, im Glas könnten sie kaum unterschiedlicher sein.</p>

<h2>Nebbiolo vs. Sangiovese: zwei eigenständige Rebsorten</h2>

<p><strong>Barolo</strong> besteht zu 100 % aus <strong>Nebbiolo</strong> von den Hügeln um La Morra, Serralunga oder Monforte d'Alba. Einsteiger überrascht oft die helle, granatrote Farbe mit ziegelrotem Rand. Doch der Eindruck täuscht: Am Gaumen treffen lebendige Säure, getrocknete Rose, Sauerkirsche und Teer auf festes Tannin. Der <strong>Castello di Perno Barolo 2016</strong> (34 € inkl. MwSt.) stammt aus einem Spitzenjahrgang des Piemont und kommt jetzt in ein schönes Trinkfenster.</p>

<p><strong>Brunello di Montalcino</strong> entsteht zu 100 % aus <strong>Sangiovese</strong> (Sangiovese Grosso) unter der wärmeren Sonne der Toskana. Die Farbe ist tieferes Rubinrot, die Frucht wärmer (Schwarzkirsche, Salbei, Tabak, Blutorangenschale) und das Tannin wirkt im gleichen Alter meist geschmeidiger. Der <strong>Podere del Visciolo Brunello di Montalcino 2018</strong> (40 € inkl. MwSt.) verbindet toskanische Frische mit saftiger Fülle.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Merkmal</th>
        <th>Barolo (Piemont)</th>
        <th>Brunello di Montalcino (Toskana)</th>
        <th>Amarone (Venetien, Vergleich)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Rebsorte</td>
        <td>100 % Nebbiolo</td>
        <td>100 % Sangiovese</td>
        <td>Corvina, Rondinella, Molinara</td>
      </tr>
      <tr>
        <td>Farbe</td>
        <td>Helles Granatrot, ziegelroter Rand</td>
        <td>Mittleres bis tiefes Rubinrot</td>
        <td>Dunkles Purpur, dicht</td>
      </tr>
      <tr>
        <td>Leitaromen</td>
        <td>Getrocknete Rose, Weichselkirsche, Lakritz, Trüffel</td>
        <td>Schwarzkirsche, Salbei, Tabak, warme Erde</td>
        <td>Getrocknete Feige, Rosine, Kakao, süße Gewürze</td>
      </tr>
      <tr>
        <td>Tannin &amp; Säure</td>
        <td>Straffes Tannin, hohe Säure</td>
        <td>Strukturiert, aber fülliger im Mittelteil</td>
        <td>Samtig, kraftvoll, kaum Adstringenz</td>
      </tr>
      <tr>
        <td>Im WeVino-Keller</td>
        <td>Castello di Perno 2016 (34 €)</td>
        <td>Podere del Visciolo 2018 (40 €)</td>
        <td>Meroni „Il Velluto" 2015 (70 €)</td>
      </tr>
    </tbody>
  </table>
</div>

[[produse:castello-di-perno-barolo-2016-barolo,podere-del-visciolo-brunello-di-montalcino-2018-brunello-di-montalcino,meroni-amarone-della-valpolicella-il-velluto-2015-veneto]]

<h2>Wann der Amarone die bessere Alternative ist</h2>

<p>Wer maximale Dichte ohne kantiges Tannin sucht, greift zum <strong>Amarone della Valpolicella</strong>. Durch das Antrocknen der Trauben vor der Pressung (Appassimento) entsteht eine samtige, wärmende Textur. Unsere letzte Flasche <strong>Meroni Amarone 'Il Velluto' 2015</strong> (70 € inkl. MwSt.) bringt getrocknete Feige, Kakao und milde Würze ins Glas, ideal zu Schmorbraten oder 36 Monate gereiftem Parmigiano.</p>

[[produs:castello-di-perno-barolo-2016-barolo]]

<div class="callout">
  <strong>Am Tisch</strong>
  <p>Barolo liebt Pilzrisotto, Trüffelgerichte, Ossobuco oder Hasenpfeffer. Brunello glänzt zu gegrilltem Entrecôte mit Rosmarin, Lammkarree oder Tagliatelle mit Wildschweinragout.</p>
</div>

<p>Beide Weine besitzen eine markante Säure und profitieren von Sauerstoff. Die passenden Zeiten finden Sie in [[ghid:carafage-et-temperature-service-vin]].</p>

<h2>Häufige Fragen</h2>

<details class="faq">
  <summary>Warum genießt der Jahrgang 2016 beim Barolo einen so guten Ruf?</summary>
  <p>2016 brachte im Piemont eine seltene Balance aus voller Traubenreife, klarer Säure und feinkörnigem Tannin. Für 34 € inkl. MwSt. bietet Castello di Perno 2016 ein herausragendes Preis-Leistungs-Verhältnis.</p>
</details>

<details class="faq">
  <summary>Welcher von beiden lässt sich früher ohne zehn Jahre Wartezeit trinken?</summary>
  <p>Ein Brunello wie Podere del Visciolo 2018 ist mit 6-7 Jahren meist schon zugänglicher als ein gleich alter Barolo, weil Sangiovese runder wirkt als junger Nebbiolo.</p>
</details>

<div class="verdict">
  <strong>Empfehlung von Jurgen De Weghe</strong>
  <p>Wenn Sie florale Tiefe und Spannung schätzen, öffnen Sie Castello di Perno Barolo 2016 (34 € inkl. MwSt.) nach 90 Minuten in der Karaffe. Für mehr toskanische Wärme zu Grillfleisch oder Wild wählen Sie Podere del Visciolo Brunello 2018 (40 € inkl. MwSt.).</p>
</div>

[[shop]]
`,
    },
  },

  {
    slug: "pourquoi-choisir-un-magnum",
    category: "service",
    date: "10/11/2026",
    rawDate: "2026-11-10",
    regionTag: "Formats & Garde",
    featuredSlugs: [
      "weingut-neiss-spatburgunder-bockenheim-magnum-1-5l-2015-pfalz",
      "cave-de-castelmaure-cuvee-n-3-magnum-1-5l-2012-corbieres",
      "chateau-gruaud-larose-2020-saint-julien",
    ],
    relatedSlugs: [
      "bordeaux-rive-gauche-vs-rive-droite",
      "composer-une-cave-de-12-bouteilles",
    ],
    title: {
      fr: "Pourquoi choisir un magnum (1,5 L) : science de la garde et plaisir à table",
      nl: "Waarom kiezen voor een magnum (1,5 L): de fysica achter betere rijping",
      en: "Why Choose a Magnum (1.5 L): Aging Science and Table Presence",
      de: "Warum eine Magnum (1,5 L) wählen: bessere Reifung und starker Auftritt",
    },
    excerpt: {
      fr: "Ce n'est pas qu'une question de format festif. Le rapport volume/oxygène, l'inertie thermique et nos derniers magnums millésimés 2012 et 2015 en cave.",
      nl: "Niet alleen een feestformaat: de verhouding tussen volume en zuurstof, temperatuurstabiliteit en onze gerijpte magnums uit 2012 en 2015.",
      en: "More than a party centerpiece: the oxygen-to-wine ratio, thermal stability, and our mature 2012 and 2015 magnums currently resting in Liedekerke.",
      de: "Mehr als ein festliches Format: das Verhältnis von Wein zu Sauerstoff, Temperaturstabilität und unsere gereiften Magnums aus 2012 und 2015.",
    },
    content: {
      fr: `
<p>On associe souvent le magnum (1,5 litre, soit deux bouteilles standard) aux grandes tablées de fin d'année ou aux cadeaux d'entreprise. Pourtant, les cavistes le savent depuis longtemps : si vous dégustez la même cuvée, du même millésime, en bouteille de 75 cl et en magnum après huit ou dix ans, le magnum paraît presque toujours plus frais, plus harmonieux et plus jeune.</p>

<h2>La physique du bouchon : moitié moins d'oxygène par litre</h2>

<p>Un bouchon de liège naturel laisse passer une quantité infime d'oxygène chaque année. Or, le goulot d'un magnum n'est pas deux fois plus large que celui d'une bouteille de 75 cl : il a quasiment le même diamètre. Le volume de vin, lui, est doublé.</p>

<p>Résultat concret : chaque décilitre de vin dans un magnum reçoit environ <strong>deux fois moins d'oxygène</strong> au fil des ans. Le vin vieillit donc plus lentement, garde son éclat de fruit plus longtemps et développe des arômes tertiaires sans s'oxyder prématurément.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Critère</th>
        <th>Bouteille standard (75 cl)</th>
        <th>Magnum (1,5 L)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Nombre de verres (12,5 cl)</td>
        <td>6 verres</td>
        <td>12 verres (idéal pour 6 à 8 convives)</td>
      </tr>
      <tr>
        <td>Micro-oxygénation par litre</td>
        <td>Référence standard</td>
        <td>Environ 50 % inférieure</td>
      </tr>
      <tr>
        <td>Inertie thermique</td>
        <td>Se réchauffe vite sur la table</td>
        <td>Reste à température plus longtemps</td>
      </tr>
      <tr>
        <td>Verre de conservation</td>
        <td>Épaisseur standard</td>
        <td>Verre épais, protège mieux des chocs et vibrations</td>
      </tr>
      <tr>
        <td>Magnums prêts à boire chez WeVino</td>
        <td>Pour comparaison : Gruaud Larose 2020 (75 cl, 75 €)</td>
        <td>Weingut Neiss Spätburgunder 2015 (35 €) &amp; Castelmaure Cuvée N°3 2012 (40 €)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Deux magnums déjà à maturité en cave (35 € et 40 €)</h2>

<p>On pense souvent qu'un magnum coûte forcément plus de 100 €. Pourtant, nous avons sélectionné deux pépites déjà prêtes à boire à prix très doux :</p>

<ul>
  <li><strong>Weingut Neiss, Spätburgunder Bockenheim 2015 (Pfalz, Magnum 1,5 L, 35 € TVAC) :</strong> un Pinot Noir allemand de dix ans d'âge sur calcaire, tout en finesse de cerise noire, sous-bois et tanins fondus. À 35 € pour 1,5 L, cela revient à 17,50 € la bouteille.</li>
  <li><strong>Cave de Castelmaure, Cuvée N°3 2012 (Corbières, Magnum 1,5 L, 40 € TVAC) :</strong> dernière pièce en cave. Un rouge sudiste charnu mais assagi par 14 ans de garde, sur le thym, l'olive noire et les épices douces.</li>
</ul>

[[produse:weingut-neiss-spatburgunder-bockenheim-magnum-1-5l-2015-pfalz,cave-de-castelmaure-cuvee-n-3-magnum-1-5l-2012-corbieres,chateau-gruaud-larose-2020-saint-julien]]

[[produs:weingut-neiss-spatburgunder-bockenheim-magnum-1-5l-2015-pfalz]]

<div class="callout fact">
  <strong>Service d'un magnum de 10 ans ou plus</strong>
  <p>Un magnum met plus de temps à prendre la température de la pièce et à s'ouvrir. Redressez-le 24 heures avant le dîner si c'est un 2012, puis versez-le à 16-17 °C. Si vous êtes 6 à table, deux verres par personne suffisent à vider le magnum sans rien gâcher.</p>
</div>

<p>Pour bien équilibrer vos achats entre formats standard (comme un Saint-Julien 2020) et grands flacons, lisez aussi [[ghid:bordeaux-rive-gauche-vs-rive-droite]].</p>

<h2>Questions fréquentes</h2>

<details class="faq">
  <summary>Un magnum coûte-t-il toujours plus cher que deux bouteilles de 75 cl ?</summary>
  <p>Souvent un peu plus cher (+5 à 15 %) sur les jeunes millésimes en raison du coût du verre, du bouchon sur mesure et de la mise manuelle. En revanche, sur nos magnums 2012 et 2015 à 35-40 € TVAC, le rapport prix-plaisir est imbattable.</p>
</details>

<details class="faq">
  <summary>Comment stocker un magnum si mes casiers sont prévus pour du 75 cl ?</summary>
  <p>Un magnum mesure environ 34 à 36 cm de haut pour 10 cm de diamètre : il rentre rarement dans les alvéoles standard. Posez-le couché sur l'étagère du bas de votre cave, à l'abri de la lumière, de façon à ce que le liège reste toujours humide.</p>
</details>

<div class="verdict">
  <strong>Le conseil de Jurgen De Weghe</strong>
  <p>Pour un repas à 6 ou 8 convives, un magnum résout tout : tout le monde boit le même vin au même niveau d'évolution, et la bouteille garde son fil rouge tout au long du plat principal. Profitez des deux derniers magnums 2015 de Weingut Neiss à 35 € tant qu'il en reste.</p>
</div>

[[shop]]
`,
      nl: `
<p>Een magnum (1,5 liter, goed voor twee gewone flessen) wordt vaak bewaard voor een feest of als relatiegeschenk. Toch weet elke wijnkoper het uit ervaring: zet na acht of tien jaar dezelfde wijn uit hetzelfde jaar naast elkaar in 75 cl en in magnum, en de magnum smaakt bijna altijd frisser, gaver en harmonieuzer.</p>

<h2>De fysica van de kurk: half zoveel zuurstof per liter</h2>

<p>Een natuurkurk laat elk jaar een heel klein beetje lucht binnen. De hals van een magnum is echter niet dubbel zo breed als die van een standaardfles: de opening is nagenoeg even groot, terwijl er dubbel zoveel wijn in zit.</p>

<p>Het gevolg is concreet: elke deciliter wijn krijgt over de jaren heen ongeveer <strong>de helft minder zuurstof</strong>. De rijping verloopt rustiger, het fruit blijft langer levendig en de wijn bouwt complexiteit op zonder voortijdig te vermoeien.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Kenmerk</th>
        <th>Standaardfles (75 cl)</th>
        <th>Magnum (1,5 L)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Aantal glazen (12,5 cl)</td>
        <td>6 glazen</td>
        <td>12 glazen (ideaal voor 6 tot 8 gasten)</td>
      </tr>
      <tr>
        <td>Zuurstofopname per liter</td>
        <td>Standaardtempo</td>
        <td>Ongeveer 50% trager</td>
      </tr>
      <tr>
        <td>Temperatuurstabiliteit</td>
        <td>Warmt sneller op aan tafel</td>
        <td>Blijft langer op ideale temperatuur</td>
      </tr>
      <tr>
        <td>Glasdikte</td>
        <td>Standaardglas</td>
        <td>Dikker glas, minder gevoelig voor schokken</td>
      </tr>
      <tr>
        <td>Voorbeelden bij WeVino</td>
        <td>Ter vergelijking: Gruaud Larose 2020 (75 cl, €75)</td>
        <td>Weingut Neiss Spätburgunder 2015 (€35) &amp; Castelmaure Cuvée N°3 2012 (€40)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Twee gerijpte magnums klaar voor uw tafel (€35 en €40)</h2>

<p>Veel mensen denken dat een magnum automatisch boven €100 kost. In onze kelder in Liedekerke liggen echter twee drinkklare magnums met een verrassend scherpe prijs:</p>

<ul>
  <li><strong>Weingut Neiss, Spätburgunder Bockenheim 2015 (Pfalz, Magnum 1,5 L, €35 incl. btw):</strong> tien jaar oude Duitse Pinot Noir van kalkbodem, verfijnd met donkere kers, bosgrond en zachte tannines. Omgerekend slechts €17,50 per gewone fles.</li>
  <li><strong>Cave de Castelmaure, Cuvée N°3 2012 (Corbières, Magnum 1,5 L, €40 incl. btw):</strong> onze allerlaatste fles. Een zuidelijke rode wijn die na 14 jaar mooi is versmolten, met tijm, zwarte olijf en zachte kruiden.</li>
</ul>

[[produse:weingut-neiss-spatburgunder-bockenheim-magnum-1-5l-2015-pfalz,cave-de-castelmaure-cuvee-n-3-magnum-1-5l-2012-corbieres,chateau-gruaud-larose-2020-saint-julien]]

[[produs:weingut-neiss-spatburgunder-bockenheim-magnum-1-5l-2015-pfalz]]

<div class="callout fact">
  <strong>Serveren van een gerijpte magnum</strong>
  <p>Een magnum warmt trager op dan een kleine fles. Zet een exemplaar uit 2012 24 uur vooraf rechtop en serveer op 16-17 °C. Met zes personen aan tafel schenkt u twee mooie glazen per persoon en gaat er geen druppel verloren.</p>
</div>

<p>Wilt u uw kelder aanvullen met een mix van grote formaten en klassieke 75 cl-flessen, lees dan ook [[ghid:bordeaux-rive-gauche-vs-rive-droite]].</p>

<h2>Veelgestelde vragen</h2>

<details class="faq">
  <summary>Is een magnum altijd duurder dan twee flessen van 75 cl?</summary>
  <p>Bij jonge jaargangen vaak wel (+5 tot 15%) door de zwaardere fles, speciale kurk en handmatige afvulling. Bij onze gerijpte magnums uit 2012 en 2015 voor €35 tot €40 incl. btw is de prijs-kwaliteitverhouding juist uitzonderlijk sterk.</p>
</details>

<details class="faq">
  <summary>Hoe bewaar ik een magnum als mijn wijnrek op 75 cl is gebouwd?</summary>
  <p>Een magnum is ongeveer 34 tot 36 cm lang en 10 cm breed, waardoor hij meestal niet in smalle vakken past. Leg hem horizontaal op de onderste plank van uw wijnrek of klimaatkast zodat de kurk vochtig blijft.</p>
</details>

<div class="verdict">
  <strong>Tip van Jurgen De Weghe</strong>
  <p>Met zes tot acht mensen aan tafel maakt een magnum het uzelf gemakkelijk: iedereen proeft precies dezelfde wijn in topvorm. De twee laatste magnums Weingut Neiss Spätburgunder 2015 voor €35 zijn een buitenkans.</p>
</div>

[[shop]]
`,
      en: `
<p>People often treat the magnum (1.5 liters, two standard bottles) purely as a celebratory gesture or corporate gift. Yet seasoned cellar owners know a practical truth: taste the same wine from the same vintage side by side in 75 cl and 1.5 L after eight or ten years, and the magnum almost always feels fresher, tighter-knit and more alive.</p>

<h2>The cork physics: half the oxygen per liter</h2>

<p>Natural cork allows a microscopic trickle of oxygen into the bottle every year. Here is the key detail: a magnum's neck is almost the exact same diameter as a 75 cl bottle, yet it holds twice as much wine.</p>

<p>In plain terms, every glass of wine inside a magnum receives roughly <strong>half as much oxygen</strong> over time. Aging slows down gracefully, primary fruit stays brighter for longer, and tertiary complexity develops without premature fatigue.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Factor</th>
        <th>Standard bottle (75 cl)</th>
        <th>Magnum (1.5 L)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Servings (12.5 cl pours)</td>
        <td>6 glasses</td>
        <td>12 glasses (ideal for 6 to 8 guests)</td>
      </tr>
      <tr>
        <td>Oxygen ingress per liter</td>
        <td>Baseline rate</td>
        <td>Roughly 50% slower</td>
      </tr>
      <tr>
        <td>Thermal inertia</td>
        <td>Warms up quickly on the table</td>
        <td>Holds serving temperature much longer</td>
      </tr>
      <tr>
        <td>Glass thickness</td>
        <td>Standard weight</td>
        <td>Thicker glass, stronger protection against light &amp; shock</td>
      </tr>
      <tr>
        <td>Examples in WeVino cellar</td>
        <td>For reference: Gruaud Larose 2020 (75 cl, €75)</td>
        <td>Weingut Neiss Spätburgunder 2015 (€35) &amp; Castelmaure Cuvée N°3 2012 (€40)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Two mature magnums ready to drink at €35 and €40</h2>

<p>A magnum does not have to cost over €100. We currently hold two mature 1.5 L bottles in Liedekerke that punch far above their price:</p>

<ul>
  <li><strong>Weingut Neiss, Spätburgunder Bockenheim 2015 (Pfalz, Magnum 1.5 L, €35 incl. VAT):</strong> ten-year-old limestone Pinot Noir showing dark cherry, forest floor and melted tannins. At €35 for 1.5 L, that works out to €17.50 per standard bottle.</li>
  <li><strong>Cave de Castelmaure, Cuvée N°3 2012 (Corbières, Magnum 1.5 L, €40 incl. VAT):</strong> our single remaining bottle. Fourteen years in the cellar have rounded out its southern garrigue spice, black olive and dark fruit.</li>
</ul>

[[produse:weingut-neiss-spatburgunder-bockenheim-magnum-1-5l-2015-pfalz,cave-de-castelmaure-cuvee-n-3-magnum-1-5l-2012-corbieres,chateau-gruaud-larose-2020-saint-julien]]

[[produs:weingut-neiss-spatburgunder-bockenheim-magnum-1-5l-2015-pfalz]]

<div class="callout fact">
  <strong>Serving a 10+ year-old magnum</strong>
  <p>A 1.5 L bottle takes longer to change temperature and open up. Stand a 2012 magnum upright 24 hours before dinner and pour at 16-17 °C. With six people around the table, two glasses each finishes the bottle cleanly.</p>
</div>

<p>If you are balancing classic 75 cl Bordeaux bottles against larger formats in your rack, see [[ghid:bordeaux-rive-gauche-vs-rive-droite]].</p>

<h2>Quick questions</h2>

<details class="faq">
  <summary>Is a magnum always pricier than two 75 cl bottles?</summary>
  <p>On new releases, usually by 5 to 15% because of heavier glass, custom corks and manual bottling. On mature cellared bottles like our 2012 and 2015 magnums at €35-40 incl. VAT, however, the value is hard to beat.</p>
</details>

<details class="faq">
  <summary>Where do I store a magnum if my wine rack only fits 75 cl bottles?</summary>
  <p>A magnum runs about 34-36 cm tall and 10 cm wide, so it rarely slides into standard slots. Lay it horizontally on the bottom shelf of your wine fridge or cellar rack so the cork stays wet.</p>
</details>

<div class="verdict">
  <strong>Jurgen De Weghe's Cellar Note</strong>
  <p>Whenever you host 6 to 8 guests, a magnum solves the pacing problem: everyone pours from the exact same evolution of the wine. Grab one of the last two 2015 Weingut Neiss magnums at €35 while they are still in stock.</p>
</div>

[[shop]]
`,
      de: `
<p>Eine Magnumflasche (1,5 Liter, also zwei normale Flaschen) gilt vielen als reines Festtagsformat oder Firmengeschenk. Doch erfahrene Kellerbesitzer wissen aus der Praxis: Vergleicht man denselben Wein desselben Jahrgangs nach acht oder zehn Jahren aus der 0,75-l-Flasche und aus der Magnum, wirkt die Magnum fast immer frischer, geschlossener und lebendiger.</p>

<h2>Die Physik des Korkens: halb so viel Sauerstoff pro Liter</h2>

<p>Ein Naturkorken lässt pro Jahr eine winzige Menge Sauerstoff in die Flasche. Entscheidend ist dabei der Flaschenhals: Er ist bei der Magnum nahezu genauso schmal wie bei der 0,75-l-Flasche, während sich das Weinvolumen verdoppelt.</p>

<p>Das bedeutet ganz konkret: Jeder Deziliter Wein bekommt über die Jahre rund <strong>halb so viel Sauerstoff</strong> ab. Der Wein reift langsamer, bewahrt seine Frucht länger und entwickelt Reifearomen ohne vorzeitige Ermüdung.</p>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Kriterium</th>
        <th>Standardflasche (0,75 L)</th>
        <th>Magnum (1,5 L)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Anzahl Gläser (à 12,5 cl)</td>
        <td>6 Gläser</td>
        <td>12 Gläser (ideal für 6 bis 8 Gäste)</td>
      </tr>
      <tr>
        <td>Sauerstoffeintrag pro Liter</td>
        <td>Basiswert</td>
        <td>Etwa 50 % geringer</td>
      </tr>
      <tr>
        <td>Temperaturstabilität</td>
        <td>Erwärmt sich schneller am Tisch</td>
        <td>Hält die Serviertemperatur deutlich länger</td>
      </tr>
      <tr>
        <td>Glasstärke</td>
        <td>Standardglas</td>
        <td>Dickeres Glas, besserer Schutz vor Licht &amp; Stößen</td>
      </tr>
      <tr>
        <td>Beispiele im WeVino-Keller</td>
        <td>Zum Vergleich: Gruaud Larose 2020 (0,75 L, 75 €)</td>
        <td>Weingut Neiss Spätburgunder 2015 (35 €) &amp; Castelmaure Cuvée N°3 2012 (40 €)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>Zwei trinkreife Magnums für 35 € und 40 € im Keller</h2>

<p>Eine gute Magnum muss nicht über 100 € kosten. In Liedekerke haben wir aktuell zwei gereifte 1,5-Liter-Flaschen zu sehr fairen Preisen:</p>

<ul>
  <li><strong>Weingut Neiss, Spätburgunder Bockenheim 2015 (Pfalz, Magnum 1,5 L, 35 € inkl. MwSt.):</strong> zehn Jahre gereifter Spätburgunder vom Kalkstein mit dunkler Kirsche, Unterholz und geschmolzenem Tannin. Umgerechnet sind das nur 17,50 € pro Normalflasche.</li>
  <li><strong>Cave de Castelmaure, Cuvée N°3 2012 (Corbières, Magnum 1,5 L, 40 € inkl. MwSt.):</strong> unsere letzte Flasche im Bestand. Nach 14 Jahren Reife sind Thymian, schwarze Olive und dunkle Würze perfekt miteinander verschmolzen.</li>
</ul>

[[produse:weingut-neiss-spatburgunder-bockenheim-magnum-1-5l-2015-pfalz,cave-de-castelmaure-cuvee-n-3-magnum-1-5l-2012-corbieres,chateau-gruaud-larose-2020-saint-julien]]

[[produs:weingut-neiss-spatburgunder-bockenheim-magnum-1-5l-2015-pfalz]]

<div class="callout fact">
  <strong>Servieren einer gereiften Magnum</strong>
  <p>Eine 1,5-Liter-Flasche reagiert träger auf Temperaturwechsel. Stellen Sie einen 2012er 24 Stunden vor dem Essen aufrecht und schenken Sie bei 16-17 °C ein. Mit sechs Personen am Tisch leert sich die Magnum bei zwei Gläsern pro Gast ganz entspannt.</p>
</div>

<p>Wie Sie Großformate sinnvoll mit klassischen 0,75-l-Bordeaux kombinieren, lesen Sie in [[ghid:bordeaux-rive-gauche-vs-rive-droite]].</p>

<h2>Häufige Fragen</h2>

<details class="faq">
  <summary>Ist eine Magnum immer teurer als zwei 0,75-l-Flaschen?</summary>
  <p>Bei jungen Jahrgängen meist um 5 bis 15 %, bedingt durch schwereres Glas, Sonderkorken und Handabfüllung. Bei unseren gereiften Magnums aus 2012 und 2015 für 35 bis 40 € inkl. MwSt. stimmt das Preis-Genuss-Verhältnis dagegen außergewöhnlich.</p>
</details>

<details class="faq">
  <summary>Wie lagere ich eine Magnum, wenn mein Regal nur für 0,75 L ausgelegt ist?</summary>
  <p>Eine Magnum misst etwa 34-36 cm in der Höhe und 10 cm im Durchmesser und passt selten in normale Fächer. Legen Sie sie waagerecht auf das unterste Fach Ihres Weinkühlschranks oder Kellers, damit der Korken feucht bleibt.</p>
</details>

<div class="verdict">
  <strong>Tipp von Jurgen De Weghe</strong>
  <p>Bei 6 bis 8 Gästen am Tisch löst eine Magnum jedes Timing-Problem: Alle trinken denselben Wein auf exakt demselben Reifegrad. Sichern Sie sich eine der beiden letzten 2015er Magnums von Weingut Neiss für 35 €, solange sie noch da sind.</p>
</div>

[[shop]]
`,
    },
  },

  {
    slug: "accords-vins-et-cuisine-belge",
    category: "accords",
    date: "06/11/2026",
    rawDate: "2026-11-06",
    regionTag: "Accords Belges",
    featuredSlugs: [
      "jean-collet-chablis-1er-cru-montee-de-tonnerre-2023-chablis",
      "francois-cotat-sancerre-la-grande-cote-2023-sancerre",
      "remi-jobard-meursault-1er-cru-les-charmes-2023-meursault",
      "champagne-de-castellane-nv-champagne",
    ],
    relatedSlugs: [
      "meursault-chablis-bourgogne-blanc",
      "champagne-service-et-gastronomie",
    ],
    title: {
      fr: "Accords mets et vins sur la cuisine belge : du stoofvlees aux asperges",
      nl: "Wijn bij Belgische klassiekers: van garnaalkroketten tot stoofvlees",
      en: "Pairing Wine with Classic Belgian Cooking: From Shrimp Croquettes to Stoofvlees",
      de: "Wein zur belgischen Küche: von Garnelenkroketten bis Flämischem Rinderschmortopf",
    },
    excerpt: {
      fr: "Croquettes aux crevettes grises, moules-frites, asperges blanches à la flamande, waterzooi et carbonade : les accords précis qui fonctionnent sans alourdir le plat.",
      nl: "Garnaalkroketten, mosselen met friet, asperges op Vlaamse wijze, waterzooi en stoofvlees: concrete wijnkeuzes uit onze kelder in Liedekerke.",
      en: "Grey shrimp croquettes, moules-frites, white asparagus à la flamande, waterzooi and carbonade: precise cellar pairings that match texture and acidity.",
      de: "Nordseekrabben-Kroketten, Muscheln mit Pommes, weißer Spargel flämischer Art, Waterzooi und Stoofvlees: präzise Kombinationen aus unserem Keller.",
    },
    content: {
      fr: `
<p>En Belgique, on maîtrise la bière d'abbaye et la gueuze, mais notre cuisine nationale offre aussi un terrain formidable pour le vin, à condition de respecter le gras, le sel marin et les sauces liées au beurre ou à la crème. Voici les accords que je conseille chaque semaine à mes clients autour de Liedekerke, Bruxelles et Gand.</p>

<h2>Cinq grands classiques belges et leur vraie bouteille</h2>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Plat belge</th>
        <th>Le piège à éviter</th>
        <th>L'accord juste</th>
        <th>Bouteille en cave WeVino</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Croquettes aux crevettes grises</td>
        <td>Un rouge tannique ou un blanc trop boisé</td>
        <td>Bulles crayeuses ou Chablis tendu pour couper la friture</td>
        <td>Champagne De Castellane NV (27 €) ou Jean Collet Chablis 1er Cru 2023 (42 €)</td>
      </tr>
      <tr>
        <td>Asperges blanches à la flamande (œuf &amp; beurre)</td>
        <td>Un blanc plat sans tension</td>
        <td>Sauvignon de terroir sur calcaire, frais sans amertume</td>
        <td>François Cotat Sancerre La Grande Côte 2023 (58 €)</td>
      </tr>
      <tr>
        <td>Moules-frites (marinières au céleri)</td>
        <td>Un Chardonnay riche et vanillé</td>
        <td>Minéralité saline, agrumes et vivacité</td>
        <td>Jean Collet Chablis 1er Cru Montée de Tonnerre 2023 (42 €)</td>
      </tr>
      <tr>
        <td>Waterzooi de volaille ou vol-au-vent</td>
        <td>Un blanc trop acide qui durcit la crème</td>
        <td>Chardonnay ample et équilibré</td>
        <td>Rémi Jobard Meursault 1er Cru Les Charmes 2023 (145 €)</td>
      </tr>
      <tr>
        <td>Carbonade flamande (stoofvlees) ou gibier</td>
        <td>Un vin léger écrasé par la sauce brune</td>
        <td>Rouge structuré à belle maturité de fruit</td>
        <td>Château Prieuré-Lichine 2020 (42 €) ou Phélan Ségur 2020 (43 €)</td>
      </tr>
    </tbody>
  </table>
</div>

[[produse:jean-collet-chablis-1er-cru-montee-de-tonnerre-2023-chablis,francois-cotat-sancerre-la-grande-cote-2023-sancerre,remi-jobard-meursault-1er-cru-les-charmes-2023-meursault]]

<h2>Pourquoi ces accords fonctionnent vraiment</h2>

<ul>
  <li><strong>Croquettes aux crevettes et Champagne :</strong> le croustillant chaud de la panure et le goût iodé de la crevette grise de la mer du Nord adorent la bulle fine et l'acidité d'un <strong>Champagne De Castellane NV</strong> (27 € TVAC). Le palais reste net après chaque bouchée.</li>
  <li><strong>Asperges du Brabant ou du Limbourg :</strong> l'œuf dur écrasé et le beurre clarifié demandent un blanc précis qui ne heurte pas le soufre végétal de l'asperge. Le <strong>Sancerre La Grande Côte 2023 de François Cotat</strong> (58 € TVAC), issu de marnes kimméridgiennes, offre de la matière sans verdeur agressive.</li>
  <li><strong>Carbonade et plats mijotés :</strong> si votre stoofvlees est cuisiné au pain d'épices et à la cassonade, évitez les vins trop sucrés qui alourdissent l'assiette. Un Saint-Estèphe bien mûr comme <strong>Château Phélan Ségur 2020</strong> (43 € TVAC) ou un Margaux souple comme <strong>Château Prieuré-Lichine 2020</strong> (42 € TVAC) apporte de la fraîcheur et de la structure face à la viande confite.</li>
</ul>

[[produs:champagne-de-castellane-nv-champagne]]

<div class="callout">
  <strong>Astuce sauce : la moutarde et le vinaigre</strong>
  <p>Si vous servez une tranche de pain moutardée dans la carbonade ou un filet de citron généreux sur la croquette, augmentez légèrement la vivacité du vin et servez le rouge autour de 16 °C.</p>
</div>

<p>Pour choisir entre Chablis, Rully et Meursault sur vos poissons et volailles, lisez aussi [[ghid:meursault-chablis-bourgogne-blanc]].</p>

<h2>Questions fréquentes</h2>

<details class="faq">
  <summary>Quel vin servir avec des chicons au gratin (endives au jambon) ?</summary>
  <p>Entre la légère amertume du chicon et la sauce béchamel au fromage, évitez les rouges tanniques qui deviennent métalliques. Prenez un Chardonnay équilibré de Rully (Dureuil-Janthial 2022, 42 €) ou un Chablis 1er Cru.</p>
</details>

<details class="faq">
  <summary>Peut-on servir un vin rouge avec des moules ?</summary>
  <p>Seulement sur des moules préparées à l'ail, au chorizo ou à la tomate, avec un Pinot Noir léger servi frais à 14 °C. Sur une marinière classique au beurre et céleri, restez sur un Chablis ou un Sancerre.</p>
</details>

<div class="verdict">
  <strong>L'assiette belge selon Jurgen De Weghe</strong>
  <p>Trois bouteilles suffisent pour couvrir 90 % de la gastronomie belge à la maison : Champagne De Castellane NV pour les croquettes, Jean Collet Chablis 1er Cru Montée de Tonnerre 2023 pour les poissons et moules, et Château Phélan Ségur 2020 ou Prieuré-Lichine 2020 pour les viandes mijotées.</p>
</div>

[[shop]]
`,
      nl: `
<p>In België kennen we onze bieren door en door, maar onze eigen keuken verdient evengoed doordachte wijnkeuzes. Van Noordzeegarnalen en asperges tot waterzooi en stoofvlees: alles draait om het juiste evenwicht tussen zilt, boter, room en zuren. Dit zijn de combinaties die ik wekelijks aanraad vanuit onze kelder in Liedekerke.</p>

<h2>Vijf Belgische klassiekers met hun ideale fles</h2>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Belgisch gerecht</th>
        <th>Wat u beter vermijdt</th>
        <th>De juiste match</th>
        <th>Fles in WeVino-kelder</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Garnaalkroketten</td>
        <td>Tanninerijke rode wijn of zwaar eiken</td>
        <td>Fijne pareling of strakke Chablis tegen het frituurvet</td>
        <td>Champagne De Castellane NV (€27) of Jean Collet Chablis 1er Cru 2023 (€42)</td>
      </tr>
      <tr>
        <td>Witte asperges op Vlaamse wijze</td>
        <td>Vlakke witte wijn zonder zuren</td>
        <td>Zuivere terroir-Sauvignon van kalkbodem</td>
        <td>François Cotat Sancerre La Grande Côte 2023 (€58)</td>
      </tr>
      <tr>
        <td>Mosselen met friet (natuur / selder)</td>
        <td>Brede, vanillerijke Chardonnay</td>
        <td>Zilte mineraliteit, citrus en frisheid</td>
        <td>Jean Collet Chablis 1er Cru Montée de Tonnerre 2023 (€42)</td>
      </tr>
      <tr>
        <td>Gentse waterzooi of vol-au-vent</td>
        <td>Te scherpe wijn die botst met room</td>
        <td>Rijke maar strak geleide Chardonnay</td>
        <td>Rémi Jobard Meursault 1er Cru Les Charmes 2023 (€145)</td>
      </tr>
      <tr>
        <td>Vlaams stoofvlees of wildragout</td>
        <td>Lichte wijn die verdrinkt in de donkere saus</td>
        <td>Gestructureerde rode wijn met rijp fruit</td>
        <td>Château Prieuré-Lichine 2020 (€42) of Phélan Ségur 2020 (€43)</td>
      </tr>
    </tbody>
  </table>
</div>

[[produse:jean-collet-chablis-1er-cru-montee-de-tonnerre-2023-chablis,francois-cotat-sancerre-la-grande-cote-2023-sancerre,remi-jobard-meursault-1er-cru-les-charmes-2023-meursault]]

<h2>Waarom deze combinaties aan tafel werken</h2>

<ul>
  <li><strong>Garnaalkroketten met Champagne:</strong> de krokante korst en het zilte van grijze Noordzeegarnalen vragen om spanning. De fijne mousse en frisse zuren van <strong>Champagne De Castellane NV</strong> (€27 incl. btw) houden het gehemelte na elke hap zuiver.</li>
  <li><strong>Asperges met geplet eitje en geklaarde boter:</strong> asperges zijn lastig door hun lichte bitterheid, maar <strong>François Cotat Sancerre La Grande Côte 2023</strong> (€58 incl. btw) van Kimmeridge-mergel combineert textuur met zuivere frisheid.</li>
  <li><strong>Stoofvlees:</strong> gebruikt u een boterham met mosterd en wat bruine suiker of peperkoek, vermijd dan logge, zoete rode wijnen. Een rijpe Saint-Estèphe zoals <strong>Château Phélan Ségur 2020</strong> (€43 incl. btw) of een soepele Margaux als <strong>Château Prieuré-Lichine 2020</strong> (€42 incl. btw) snijdt mooi door de rijke saus.</li>
</ul>

[[produs:champagne-de-castellane-nv-champagne]]

<div class="callout">
  <strong>Let op met citroen en mosterd</strong>
  <p>Wie rijkelijk citroen uitperst over zijn garnaalkroket of veel mosterd in zijn stoofvlees gebruikt, kiest het best een wijn met voldoende natuurlijke zuren en schenkt rood rond 16 °C.</p>
</div>

<p>Twijfelt u tussen Chablis, Rully en Meursault voor vis of gevogelte? Lees ook [[ghid:meursault-chablis-bourgogne-blanc]].</p>

<h2>Veelgestelde vragen</h2>

<details class="faq">
  <summary>Welke wijn past bij witloof in de oven met hesp en kaassaus?</summary>
  <p>Door het lichte bittertje van het witloof en de romige béchamel vermijdt u beter rode wijn met veel tannines. Kies een evenwichtige witte Rully (Dureuil-Janthial 2022, €42) of een Chablis 1er Cru.</p>
</details>

<details class="faq">
  <summary>Kan een lichte rode wijn ooit bij mosselen?</summary>
  <p>Alleen bij bereidingen met tomaat, look of chorizo, met een licht gekoelde Pinot Noir op 14 °C. Bij klassieke mosselen natuur blijft witte Bourgogne of Sancerre veruit de beste keuze.</p>
</details>

<div class="verdict">
  <strong>De Belgische wijntip van Jurgen De Weghe</strong>
  <p>Met drie vaste waarden dekt u bijna elke Vlaamse klassieker: Champagne De Castellane NV voor kroketten en aperitief, Jean Collet Chablis 1er Cru Montée de Tonnerre 2023 voor vis en mosselen, en Château Phélan Ségur 2020 of Prieuré-Lichine 2020 voor stoofpotjes.</p>
</div>

[[shop]]
`,
      en: `
<p>Belgium is rightly famous for abbey beer and gueuze, yet traditional Belgian cooking is also a rewarding playground for wine once you account for butter, sea salt, cream sauces and slow braises. Here are the exact pairings I recommend every week to clients visiting our Liedekerke cellar.</p>

<h2>Five Belgian classics and the bottles that fit them</h2>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Belgian dish</th>
        <th>What to avoid</th>
        <th>What works</th>
        <th>Bottle in WeVino cellar</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Grey shrimp croquettes</td>
        <td>Tannic reds or heavily oaked whites</td>
        <td>Chalky bubbles or crisp Chablis to cut the fried crust</td>
        <td>Champagne De Castellane NV (€27) or Jean Collet Chablis 1er Cru 2023 (€42)</td>
      </tr>
      <tr>
        <td>White asparagus à la flamande (egg &amp; butter)</td>
        <td>Flat whites lacking acidity</td>
        <td>Limestone Sauvignon Blanc with dry mineral tension</td>
        <td>François Cotat Sancerre La Grande Côte 2023 (€58)</td>
      </tr>
      <tr>
        <td>Moules-frites (celery &amp; white wine)</td>
        <td>Heavy, vanilla-oaked Chardonnay</td>
        <td>Saline minerality and brisk citrus lift</td>
        <td>Jean Collet Chablis 1er Cru Montée de Tonnerre 2023 (€42)</td>
      </tr>
      <tr>
        <td>Chicken waterzooi or vol-au-vent</td>
        <td>Thin, tart whites that clash with cream</td>
        <td>Generous yet poised white Burgundy</td>
        <td>Rémi Jobard Meursault 1er Cru Les Charmes 2023 (€145)</td>
      </tr>
      <tr>
        <td>Carbonade flamande (stoofvlees) or game</td>
        <td>Light reds drowned by dark gravy</td>
        <td>Structured red with ripe fruit core</td>
        <td>Château Prieuré-Lichine 2020 (€42) or Phélan Ségur 2020 (€43)</td>
      </tr>
    </tbody>
  </table>
</div>

[[produse:jean-collet-chablis-1er-cru-montee-de-tonnerre-2023-chablis,francois-cotat-sancerre-la-grande-cote-2023-sancerre,remi-jobard-meursault-1er-cru-les-charmes-2023-meursault]]

<h2>Why these pairings work on the plate</h2>

<ul>
  <li><strong>Shrimp croquettes and Champagne:</strong> crispy fried breading and sweet North Sea grey shrimp call for precision. The crisp mousse of <strong>Champagne De Castellane NV</strong> (€27 incl. VAT) refreshes the palate after every bite.</li>
  <li><strong>White asparagus with crushed egg and melted butter:</strong> asparagus compounds can make ordinary whites taste metallic. <strong>François Cotat's Sancerre La Grande Côte 2023</strong> (€58 incl. VAT) from Kimmeridgian marl has enough depth and mineral grip to stay clean.</li>
  <li><strong>Carbonade / stoofvlees:</strong> because Belgian beef stew often gets depth from mustard bread or gingerbread, skip sweet, jammy reds. A balanced Saint-Estèphe like <strong>Château Phélan Ségur 2020</strong> (€43 incl. VAT) or a supple Margaux like <strong>Château Prieuré-Lichine 2020</strong> (€42 incl. VAT) keeps the dish lifted.</li>
</ul>

[[produs:champagne-de-castellane-nv-champagne]]

<div class="callout">
  <strong>Seasoning tip: lemon and mustard</strong>
  <p>A generous squeeze of lemon on croquettes or extra mustard in your stew calls for higher natural acidity in the glass, and a cool 16 °C serving temperature for your red.</p>
</div>

<p>To compare Chablis, Rully and Meursault side by side for seafood and poultry, read [[ghid:meursault-chablis-bourgogne-blanc]].</p>

<h2>Quick questions</h2>

<details class="faq">
  <summary>What wine pairs with chicons au gratin (braised endives with ham and cheese sauce)?</summary>
  <p>Between the gentle bitterness of chicory and rich béchamel, avoid tannic reds. Pour a balanced Rully Blanc (Dureuil-Janthial 2022, €42) or a Chablis 1er Cru.</p>
</details>

<details class="faq">
  <summary>Can you ever serve red wine with mussels?</summary>
  <p>Only if the pot includes tomato, garlic or chorizo, in which case a light Pinot Noir chilled to 14 °C works nicely. For classic marinière with celery and butter, stick to Chablis or Sancerre.</p>
</details>

<div class="verdict">
  <strong>Jurgen De Weghe's Belgian Table Trio</strong>
  <p>Three bottles cover most classic Belgian dinners: Champagne De Castellane NV for shrimp croquettes, Jean Collet Chablis 1er Cru Montée de Tonnerre 2023 for mussels and North Sea fish, and Château Phélan Ségur 2020 or Prieuré-Lichine 2020 for slow-braised meats.</p>
</div>

[[shop]]
`,
      de: `
<p>Belgien ist zu Recht für Abteibier und Geuze berühmt, doch die belgische Küche bietet auch großartige Spielräume für Wein, sobald man Butter, Meersalz, Rahmsaucen und Schmorgerichte richtig einschätzt. Diese Kombinationen empfehlen wir unseren Kunden in Liedekerke Woche für Woche.</p>

<h2>Fünf belgische Klassiker und die passenden Flaschen</h2>

<div class="tbl-wrap">
  <table class="tbl">
    <thead>
      <tr>
        <th>Belgisches Gericht</th>
        <th>Was man meiden sollte</th>
        <th>Was funktioniert</th>
        <th>Flasche im WeVino-Keller</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Nordseekrabben-Kroketten</td>
        <td>Tanninreiche Rotweine oder starkes Holz</td>
        <td>Kreidige Perlage oder straffer Chablis gegen die Panade</td>
        <td>Champagne De Castellane NV (27 €) oder Jean Collet Chablis 1er Cru 2023 (42 €)</td>
      </tr>
      <tr>
        <td>Weißer Spargel flämischer Art (Ei &amp; Butter)</td>
        <td>Breite Weißweine ohne Säurezug</td>
        <td>Mineralischer Sauvignon Blanc vom Kalkstein</td>
        <td>François Cotat Sancerre La Grande Côte 2023 (58 €)</td>
      </tr>
      <tr>
        <td>Moules-frites (Muscheln marinière mit Sellerie)</td>
        <td>Üppiger, vanillebetonter Chardonnay</td>
        <td>Salzige Mineralität, Zitrus und Frische</td>
        <td>Jean Collet Chablis 1er Cru Montée de Tonnerre 2023 (42 €)</td>
      </tr>
      <tr>
        <td>Genter Waterzooi oder Vol-au-vent</td>
        <td>Zu spitze Säure bei Rahmsaucen</td>
        <td>Druckvoller, ausbalancierter weißer Burgunder</td>
        <td>Rémi Jobard Meursault 1er Cru Les Charmes 2023 (145 €)</td>
      </tr>
      <tr>
        <td>Flämisches Stoofvlees oder Wildragout</td>
        <td>Leichte Rotweine, die unter der Sauce untergehen</td>
        <td>Strukturierter Rotwein mit reifer Frucht</td>
        <td>Château Prieuré-Lichine 2020 (42 €) oder Phélan Ségur 2020 (43 €)</td>
      </tr>
    </tbody>
  </table>
</div>

[[produse:jean-collet-chablis-1er-cru-montee-de-tonnerre-2023-chablis,francois-cotat-sancerre-la-grande-cote-2023-sancerre,remi-jobard-meursault-1er-cru-les-charmes-2023-meursault]]

<h2>Warum diese Paare am Tisch überzeugen</h2>

<ul>
  <li><strong>Krabbenkroketten und Champagner:</strong> Die heiße, knusprige Kruste und die jodige Süße der Nordseekrabben verlangen nach Präzision. Die feine Säure von <strong>Champagne De Castellane NV</strong> (27 € inkl. MwSt.) hält den Gaumen nach jedem Bissen frisch.</li>
  <li><strong>Spargel mit zerdrücktem Ei und zerlassener Butter:</strong> Spargel bringt viele einfache Weißweine ins Straucheln. <strong>François Cotats Sancerre La Grande Côte 2023</strong> (58 € inkl. MwSt.) vom Kimmeridge-Mergel besitzt genug Substanz und klare Mineralik ohne aggressive Grüne.</li>
  <li><strong>Stoofvlees (flämisches Rindergulasch):</strong> Da die Sauce oft mit Senfbrot oder Lebkuchen abgerundet wird, wären marmeladige Rotweine zu schwer. Ein ausgewogener Saint-Estèphe wie <strong>Château Phélan Ségur 2020</strong> (43 € inkl. MwSt.) oder ein geschmeidiger Margaux wie <strong>Château Prieuré-Lichine 2020</strong> (42 € inkl. MwSt.) hält das Gericht lebendig.</li>
</ul>

[[produs:champagne-de-castellane-nv-champagne]]

<div class="callout">
  <strong>Küchen-Tipp: Zitrone und Senf</strong>
  <p>Ein kräftiger Spritzer Zitrone auf der Krokette oder zusätzlicher Senf im Schmortopf verlangt nach sauberer Säure im Glas und kühlen 16 °C beim Rotwein.</p>
</div>

<p>Wie sich Chablis, Rully und Meursault zu Fisch und Geflügel unterscheiden, lesen Sie in [[ghid:meursault-chablis-bourgogne-blanc]].</p>

<h2>Häufige Fragen</h2>

<details class="faq">
  <summary>Welcher Wein passt zu Chicorée-Gratin mit Schinken und Käsesauce?</summary>
  <p>Zwischen der feinen Bitternote des Chicorées und der Béchamelsauce wirken tanninreiche Rotweine schnell metallisch. Wählen Sie einen ausgewogenen Rully Blanc (Dureuil-Janthial 2022, 42 €) oder einen Chablis 1er Cru.</p>
</details>

<details class="faq">
  <summary>Darf man zu Muscheln auch Rotwein servieren?</summary>
  <p>Nur bei Varianten mit Tomate, Knoblauch oder Chorizo, am besten mit einem leicht gekühlten Pinot Noir bei 14 °C. Zu klassischen Muscheln marinière bleiben Chablis und Sancerre unübertroffen.</p>
</details>

<div class="verdict">
  <strong>Das belgische Trio von Jurgen De Weghe</strong>
  <p>Mit drei Flaschen decken Sie den Großteil der belgischen Küche ab: Champagne De Castellane NV zu Kroketten, Jean Collet Chablis 1er Cru Montée de Tonnerre 2023 zu Muscheln und Nordseefisch sowie Château Phélan Ségur 2020 oder Prieuré-Lichine 2020 zu Schmorgerichten.</p>
</div>

[[shop]]
`,
    },
  },
];
