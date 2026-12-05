import { PDFDocument, PageSizes, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import { WEVINO_WINES, WINE_REGIONS, type WineColor, type WineEntry } from "@/lib/data/wines";
import { sanitizeAscii, type PdfOrderLang } from "@/lib/invoice-pdf";

export interface WineListShippingMeta {
  freeShippingEnabled: boolean;
  freeShippingThresholdEur: number;
  ratesEur: { BE: number; NL: number; LU: number; DE: number; FR: number };
}

interface WineListCopy {
  docTitle: string;
  subtitle: string;
  contactLine: string;
  ordersLabel: string;
  ordersLine: string;
  logisticsLabel: string;
  logisticsRates: (rates: WineListShippingMeta["ratesEur"]) => string;
  logisticsFree: (threshold: number) => string;
  logisticsPickup: string;
  legend: { rouge: string; blanc: string; bulles: string; liquoreux: string; rare: string };
  cuveeCol: string;
  appellationCol: string;
  vintageCol: string;
  stockCol: string;
  exclCol: string;
  inclCol: string;
  footerLeft: string;
  pageWord: string;
  cuveesWord: string;
  bottlesWord: string;
  magnumShort: string;
  fileName: string;
}

const COPY_BY_LANG: Record<PdfOrderLang, WineListCopy> = {
  fr: {
    docTitle: "CARTE COMPLETE DES VINS",
    subtitle: "LIEDEKERKE - EST. 2007",
    contactLine: "www.wevino.be  |  Tel / WhatsApp : +32 475 39 87 55  |  jdeweghe@wevino.be",
    ordersLabel: "COMMANDES & HORECA / B2B",
    ordersLine: "Tarifs directs HTVA & TVAC 21%  |  Facture belge TVA deductible  |  Devis sous 24h",
    logisticsLabel: "EXPEDITION DPD ~48H & RETRAIT",
    logisticsRates: (r) => `DPD <= 20 kg : BE EUR ${r.BE}  |  NL / LU / DE EUR ${r.NL}  |  FR EUR ${r.FR} TVAC`,
    logisticsFree: (t) => `Livraison DPD offerte des EUR ${t} TVAC`,
    logisticsPickup: "Retrait gratuit a Liedekerke (sur rendez-vous)",
    legend: {
      rouge: "Rouge",
      blanc: "Blanc",
      bulles: "Champagne & Bulles",
      liquoreux: "Liquoreux",
      rare: "* Allocation rare",
    },
    cuveeCol: "Cuvee",
    appellationCol: "Appellation",
    vintageCol: "Mill. / Fmt",
    stockCol: "Stock",
    exclCol: "HTVA",
    inclCol: "TVAC 21%",
    footerLeft:
      "WeVino - Jurgen De Weghe - Liedekerke  |  Offre sous reserve de stock  |  Vente reservee aux 18+  |  L'abus d'alcool est dangereux pour la sante",
    pageWord: "Page",
    cuveesWord: "cuvees",
    bottlesWord: "btl en cave",
    magnumShort: "1.5L",
    fileName: "WeVino-Carte-des-Vins.pdf",
  },
  nl: {
    docTitle: "VOLLEDIGE WIJNKAART",
    subtitle: "LIEDEKERKE - EST. 2007",
    contactLine: "www.wevino.be  |  Tel / WhatsApp : +32 475 39 87 55  |  jdeweghe@wevino.be",
    ordersLabel: "BESTELLINGEN & HORECA / B2B",
    ordersLine: "Directe kelderprijzen Excl. & Incl. 21% btw  |  Belgische btw-factuur  |  Offerte op maat",
    logisticsLabel: "DPD-VERZENDING ~48U & AFHALING",
    logisticsRates: (r) => `DPD <= 20 kg: BE EUR ${r.BE}  |  NL / LU / DE EUR ${r.NL}  |  FR EUR ${r.FR} incl. btw`,
    logisticsFree: (t) => `Gratis DPD-levering vanaf EUR ${t} incl. btw`,
    logisticsPickup: "Gratis afhaling in Liedekerke (op afspraak)",
    legend: {
      rouge: "Rood",
      blanc: "Wit",
      bulles: "Champagne & Bubbels",
      liquoreux: "Zoet / Edelzoet",
      rare: "* Zeldzame allocatie",
    },
    cuveeCol: "Wijn",
    appellationCol: "Appellatie",
    vintageCol: "Jaar / Fmt",
    stockCol: "Stock",
    exclCol: "Excl. btw",
    inclCol: "Incl. 21%",
    footerLeft:
      "WeVino - Jurgen De Weghe - Liedekerke  |  Zolang de voorraad strekt  |  18+  |  Alcoholmisbruik schaadt de gezondheid",
    pageWord: "Pagina",
    cuveesWord: "wijnen",
    bottlesWord: "fl. op stock",
    magnumShort: "1.5L",
    fileName: "WeVino-Wijnkaart.pdf",
  },
  en: {
    docTitle: "COMPLETE CELLAR WINE LIST",
    subtitle: "LIEDEKERKE - EST. 2007",
    contactLine: "www.wevino.be  |  Phone / WhatsApp: +32 475 39 87 55  |  jdeweghe@wevino.be",
    ordersLabel: "ORDERING & HORECA / TRADE",
    ordersLine: "Direct cellar pricing Excl. & Incl. 21% VAT  |  Belgian VAT invoicing  |  24h bespoke quotes",
    logisticsLabel: "DPD SHIPPING ~48H & PICKUP",
    logisticsRates: (r) => `DPD <= 20 kg: BE EUR ${r.BE}  |  NL / LU / DE EUR ${r.NL}  |  FR EUR ${r.FR} incl. VAT`,
    logisticsFree: (t) => `Free DPD delivery on orders over EUR ${t} incl. VAT`,
    logisticsPickup: "Free pickup in Liedekerke (by appointment)",
    legend: {
      rouge: "Red",
      blanc: "White",
      bulles: "Champagne & Sparkling",
      liquoreux: "Sweet",
      rare: "* Rare allocation",
    },
    cuveeCol: "Wine / Cuvee",
    appellationCol: "Appellation",
    vintageCol: "Vintage",
    stockCol: "Stock",
    exclCol: "Excl. VAT",
    inclCol: "Incl. 21%",
    footerLeft:
      "WeVino - Jurgen De Weghe - Liedekerke  |  Subject to stock availability  |  18+ only  |  Drink responsibly",
    pageWord: "Page",
    cuveesWord: "cuvees",
    bottlesWord: "btls in stock",
    magnumShort: "1.5L",
    fileName: "WeVino-Wine-List.pdf",
  },
  de: {
    docTitle: "VOLLSTANDIGE WEINKARTE",
    subtitle: "LIEDEKERKE - EST. 2007",
    contactLine: "www.wevino.be  |  Tel / WhatsApp: +32 475 39 87 55  |  jdeweghe@wevino.be",
    ordersLabel: "BESTELLUNG & GASTRONOMIE / B2B",
    ordersLine: "Direkte Kellerpreise Exkl. & Inkl. 21% MwSt.  |  Belgische MwSt.-Rechnung  |  24h Angebot",
    logisticsLabel: "DPD-VERSAND ~48H & ABHOLUNG",
    logisticsRates: (r) => `DPD <= 20 kg: BE EUR ${r.BE}  |  NL / LU / DE EUR ${r.NL}  |  FR EUR ${r.FR} inkl. MwSt`,
    logisticsFree: (t) => `Gratis DPD-Versand ab EUR ${t} inkl. MwSt.`,
    logisticsPickup: "Kostenlose Abholung in Liedekerke (nach Termin)",
    legend: {
      rouge: "Rotwein",
      blanc: "Weisswein",
      bulles: "Champagner & Schaumwein",
      liquoreux: "Edelsuss",
      rare: "* Seltene Allokation",
    },
    cuveeCol: "Wein / Cuvee",
    appellationCol: "Appellation",
    vintageCol: "Jahrg.",
    stockCol: "Best.",
    exclCol: "Exkl. MwSt",
    inclCol: "Inkl. 21%",
    footerLeft:
      "WeVino - Jurgen De Weghe - Liedekerke  |  Vorbehaltlich Verfugbarkeit  |  Verkauf ab 18+  |  Verantwortungsvoll geniessen",
    pageWord: "Seite",
    cuveesWord: "Weine",
    bottlesWord: "Fl. auf Lager",
    magnumShort: "1.5L",
    fileName: "WeVino-Weinkarte.pdf",
  },
};

function truncateToWidth(text: string, font: PDFFont, size: number, maxWidth: number): string {
  const safe = sanitizeAscii(text);
  if (!safe) return "";
  if (font.widthOfTextAtSize(safe, size) <= maxWidth) return safe;
  let out = safe;
  while (out.length > 3 && font.widthOfTextAtSize(`${out}...`, size) > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}...`;
}

function formatEurCompact(amount: number): string {
  return amount.toFixed(2).replace(".", ",");
}

export async function generateWineListPdf(
  lang: PdfOrderLang = "fr",
  vatHighlight: "incl" | "excl" = "incl",
  shippingMeta?: WineListShippingMeta
): Promise<{ bytes: Uint8Array; fileName: string }> {
  const c = COPY_BY_LANG[lang] || COPY_BY_LANG.fr;
  const meta: WineListShippingMeta = shippingMeta || {
    freeShippingEnabled: true,
    freeShippingThresholdEur: 250,
    ratesEur: { BE: 12, NL: 18, LU: 18, DE: 18, FR: 25 },
  };

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`WeVino - ${c.docTitle}`);
  pdfDoc.setAuthor("WeVino (Liedekerke, Belgium)");
  pdfDoc.setSubject("Official WeVino Cellar Wine List");

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontSerifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  const burgundy = rgb(0.369, 0.09, 0.141); // #5E1724
  const wineDeep = rgb(0.239, 0.055, 0.09); // #3D0E17
  const gold = rgb(0.784, 0.635, 0.325); // #C8A253
  const goldDark = rgb(0.471, 0.341, 0.098); // #785719
  const cream = rgb(0.98, 0.965, 0.941); // #FAF6F0
  const regionBg = rgb(0.961, 0.937, 0.894); // #F5EFE4
  const ink = rgb(0.098, 0.051, 0.063); // #190D10
  const muted = rgb(0.38, 0.32, 0.33);
  const border = rgb(0.88, 0.84, 0.80);
  const zebra = rgb(0.988, 0.982, 0.974);
  const white = rgb(1, 1, 1);

  const colorDotMap: Record<WineColor, ReturnType<typeof rgb>> = {
    rouge: rgb(0.369, 0.09, 0.141),
    blanc: rgb(0.83, 0.67, 0.28),
    bulles: rgb(0.89, 0.76, 0.42),
    liquoreux: rgb(0.72, 0.42, 0.11),
  };

  const [pageW, pageH] = PageSizes.A4;
  const marginX = 36;
  const contentW = pageW - marginX * 2; // 523pt

  // Column x offsets (total = 523pt)
  const colDotX = marginX + 7;
  const colCuveeX = marginX + 14;
  const colCuveeW = 202;
  const colAppX = colCuveeX + colCuveeW + 6;
  const colAppW = 104;
  const colVintageX = colAppX + colAppW + 6;
  const colVintageW = 62;
  const colStockRight = colVintageX + colVintageW + 30;
  const colExclRight = colStockRight + 50;
  const colInclRight = marginX + contentW - 5;

  const inStockWines = WEVINO_WINES.filter((w) => w.stock > 0);
  const totalBottles = inStockWines.reduce((sum, w) => sum + w.stock, 0);
  const dateStr = new Intl.DateTimeFormat("fr-BE").format(new Date());

  // Group in-stock wines by WineRegion order
  const grouped: { region: string; wines: WineEntry[] }[] = [];
  for (const reg of WINE_REGIONS) {
    const list = inStockWines
      .filter((w) => w.region === reg)
      .sort(
        (a, b) =>
          a.name.localeCompare(b.name) ||
          String(a.vintage).localeCompare(String(b.vintage))
      );
    if (list.length > 0) {
      grouped.push({ region: reg, wines: list });
    }
  }

  let page = pdfDoc.addPage([pageW, pageH]);

  const drawRight = (
    targetPage: typeof page,
    text: string,
    rightX: number,
    posY: number,
    font: PDFFont,
    size: number,
    color = ink
  ) => {
    const safe = sanitizeAscii(text);
    const w = font.widthOfTextAtSize(safe, size);
    targetPage.drawText(safe, { x: rightX - w, y: posY, font, size, color });
  };

  /** Draws the WeVino circular wine-glass crest in crisp PDF vectors. */
  const drawWeVinoCrest = (targetPage: typeof page, centerX: number, centerY: number, scale = 0.72) => {
    targetPage.drawCircle({
      x: centerX,
      y: centerY,
      size: 22 * scale,
      color: cream,
      borderColor: gold,
      borderWidth: 1.2 * scale,
    });
    targetPage.drawCircle({
      x: centerX,
      y: centerY,
      size: 18.8 * scale,
      borderColor: gold,
      borderWidth: 0.6 * scale,
      borderOpacity: 0.45,
    });
    const svgOriginX = centerX - 24 * scale;
    const svgOriginY = centerY + 24 * scale;
    // Ruby wine inside chalice
    targetPage.drawSvgPath(
      "M17.8 19.2C20.2 18.1 23.2 18.1 24 18.9C24.8 19.7 27.8 19.7 30.2 18.9C29.7 23.1 27.4 25.8 24 26.8C20.6 25.8 18.3 23.1 17.8 19.2Z",
      { x: svgOriginX, y: svgOriginY, scale, color: burgundy }
    );
    // Chalice outline
    targetPage.drawSvgPath(
      "M17.4 11.2H30.6C31.1 18.4 29.2 24.7 24 27C18.8 24.7 16.9 18.4 17.4 11.2Z",
      { x: svgOriginX, y: svgOriginY, scale, borderColor: ink, borderWidth: 1.4 * scale }
    );
    // Stem + Foot + Gold collar
    targetPage.drawSvgPath("M24 27V36.2 M17.8 36.4H30.2", {
      x: svgOriginX,
      y: svgOriginY,
      scale,
      borderColor: ink,
      borderWidth: 1.4 * scale,
    });
    targetPage.drawCircle({
      x: centerX,
      y: centerY - 3 * scale,
      size: 1.2 * scale,
      color: gold,
    });
  };

  /** Draws WEV[WineGlass]NO editorial logo lockup with LIEDEKERKE · EST. 2007 subtitle. */
  const drawWeVinoWordmark = (targetPage: typeof page, x: number, baselineY: number) => {
    const wordSize = 21;
    targetPage.drawText("WEV", {
      x,
      y: baselineY,
      font: fontSerifBold,
      size: wordSize,
      color: ink,
    });
    const wWev = fontSerifBold.widthOfTextAtSize("WEV", wordSize);
    const glassScale = 0.52;
    const glassX = x + wWev + 1.5;
    const glassTopY = baselineY + 17.5;
    targetPage.drawSvgPath(
      "M4.2 10.6C6.8 9.6 9.3 9.8 11 10.5C12.7 11.2 15.2 11.2 17.8 10.4C17.3 15.3 14.8 18.8 11 19.9C7.2 18.8 4.7 15.3 4.2 10.6Z",
      { x: glassX, y: glassTopY, scale: glassScale, color: burgundy }
    );
    targetPage.drawSvgPath(
      "M3.6 1.8H18.4C19 10.4 16.8 17.8 11 20.2C5.2 17.8 3 10.4 3.6 1.8Z",
      { x: glassX, y: glassTopY, scale: glassScale, borderColor: ink, borderWidth: 1.5 * glassScale }
    );
    targetPage.drawSvgPath("M11 20.2V33.5 M3.8 34H18.2", {
      x: glassX,
      y: glassTopY,
      scale: glassScale,
      borderColor: ink,
      borderWidth: 1.6 * glassScale,
    });
    targetPage.drawCircle({
      x: glassX + 11 * glassScale,
      y: glassTopY - 20.2 * glassScale,
      size: 1.3 * glassScale,
      color: gold,
    });

    const noX = glassX + 22 * glassScale + 1.5;
    targetPage.drawText("NO", {
      x: noX,
      y: baselineY,
      font: fontSerifBold,
      size: wordSize,
      color: ink,
    });

    // Gold dash + subtitle
    targetPage.drawLine({
      start: { x, y: baselineY - 7 },
      end: { x: x + 12, y: baselineY - 7 },
      thickness: 0.9,
      color: gold,
    });
    targetPage.drawText(sanitizeAscii(c.subtitle), {
      x: x + 16,
      y: baselineY - 9.5,
      font: fontBold,
      size: 6.5,
      color: goldDark,
    });
  };

  const drawColumnHeader = (posY: number) => {
    page.drawRectangle({
      x: marginX,
      y: posY - 4,
      width: contentW,
      height: 18,
      color: burgundy,
    });
    const textY = posY + 1.5;
    const goldHeader = rgb(0.95, 0.85, 0.58);
    page.drawText(sanitizeAscii(c.cuveeCol), { x: colCuveeX, y: textY, font: fontBold, size: 8, color: white });
    page.drawText(sanitizeAscii(c.appellationCol), { x: colAppX, y: textY, font: fontBold, size: 8, color: white });
    page.drawText(sanitizeAscii(c.vintageCol), { x: colVintageX, y: textY, font: fontBold, size: 8, color: white });
    drawRight(page, c.stockCol, colStockRight, textY, fontBold, 8, white);
    drawRight(
      page,
      `${c.exclCol} (EUR)`,
      colExclRight,
      textY,
      fontBold,
      8,
      vatHighlight === "excl" ? goldHeader : white
    );
    drawRight(
      page,
      `${c.inclCol} (EUR)`,
      colInclRight,
      textY,
      fontBold,
      8,
      vatHighlight === "incl" ? goldHeader : white
    );
    return posY - 18;
  };

  // --- Page 1 Luxury Masthead ---
  page.drawRectangle({ x: 0, y: pageH - 92, width: pageW, height: 92, color: cream });
  page.drawRectangle({ x: 0, y: pageH - 8, width: pageW, height: 8, color: burgundy });
  page.drawRectangle({ x: 0, y: pageH - 10, width: pageW, height: 2, color: gold });
  page.drawLine({ start: { x: 0, y: pageH - 92 }, end: { x: pageW, y: pageH - 92 }, thickness: 0.75, color: border });

  drawWeVinoCrest(page, marginX + 18, pageH - 44, 0.74);
  drawWeVinoWordmark(page, marginX + 44, pageH - 46);

  // Right masthead metadata
  drawRight(page, c.docTitle, pageW - marginX, pageH - 34, fontSerifBold, 13.5, burgundy);
  drawRight(
    page,
    `${inStockWines.length} ${c.cuveesWord}  -  ${totalBottles} ${c.bottlesWord}  -  ${dateStr}`,
    pageW - marginX,
    pageH - 49,
    fontBold,
    8,
    ink
  );
  drawRight(page, c.contactLine, pageW - marginX, pageH - 63, fontRegular, 7.5, muted);

  const bceNum = process.env.NEXT_PUBLIC_WEVINO_BCE?.trim();
  if (bceNum) {
    const bcePrefix =
      lang === "nl"
        ? "KBO"
        : lang === "en"
          ? "BCE / KBO"
          : lang === "de"
            ? "ZDU / KBO"
            : "BCE / KBO";
    drawRight(page, `${bcePrefix} : ${bceNum}`, pageW - marginX, pageH - 75, fontBold, 7.5, burgundy);
  }

  // --- Executive Conditions & Shipping Strip (2 structured boxes) ---
  let y = pageH - 104;
  const boxGap = 10;
  const boxW = (contentW - boxGap) / 2;
  const boxH = 44;

  // Box 1: Ordering & B2B
  page.drawRectangle({
    x: marginX,
    y: y - boxH,
    width: boxW,
    height: boxH,
    color: white,
    borderColor: border,
    borderWidth: 0.6,
  });
  page.drawRectangle({ x: marginX, y: y - boxH, width: 3, height: boxH, color: burgundy });
  page.drawText(sanitizeAscii(c.ordersLabel), {
    x: marginX + 10,
    y: y - 13,
    font: fontBold,
    size: 7,
    color: goldDark,
  });
  page.drawText(truncateToWidth(c.ordersLine, fontRegular, 7.2, boxW - 16), {
    x: marginX + 10,
    y: y - 25,
    font: fontRegular,
    size: 7.2,
    color: ink,
  });
  page.drawText(sanitizeAscii(c.logisticsPickup), {
    x: marginX + 10,
    y: y - 36,
    font: fontBold,
    size: 7.2,
    color: burgundy,
  });

  // Box 2: Live DPD Logistics & Free Shipping Threshold
  const box2X = marginX + boxW + boxGap;
  page.drawRectangle({
    x: box2X,
    y: y - boxH,
    width: boxW,
    height: boxH,
    color: white,
    borderColor: border,
    borderWidth: 0.6,
  });
  page.drawRectangle({ x: box2X, y: y - boxH, width: 3, height: boxH, color: gold });
  page.drawText(sanitizeAscii(c.logisticsLabel), {
    x: box2X + 10,
    y: y - 13,
    font: fontBold,
    size: 7,
    color: goldDark,
  });
  page.drawText(truncateToWidth(c.logisticsRates(meta.ratesEur), fontRegular, 7.2, boxW - 16), {
    x: box2X + 10,
    y: y - 25,
    font: fontRegular,
    size: 7.2,
    color: ink,
  });
  const freeText =
    meta.freeShippingEnabled && meta.freeShippingThresholdEur > 0
      ? c.logisticsFree(meta.freeShippingThresholdEur)
      : c.logisticsPickup;
  page.drawText(truncateToWidth(freeText, fontBold, 7.2, boxW - 16), {
    x: box2X + 10,
    y: y - 36,
    font: fontBold,
    size: 7.2,
    color: rgb(0.09, 0.42, 0.29),
  });

  // --- Compact Color Legend above Table ---
  y -= boxH + 14;
  let legX = marginX;
  const legendItems: { color?: ReturnType<typeof rgb>; label: string }[] = [
    { color: colorDotMap.rouge, label: c.legend.rouge },
    { color: colorDotMap.blanc, label: c.legend.blanc },
    { color: colorDotMap.bulles, label: c.legend.bulles },
    { color: colorDotMap.liquoreux, label: c.legend.liquoreux },
    { label: c.legend.rare },
  ];
  for (const item of legendItems) {
    if (item.color) {
      page.drawCircle({ x: legX + 3, y: y + 2.5, size: 2.8, color: item.color });
      legX += 9;
    }
    const labelSafe = sanitizeAscii(item.label);
    page.drawText(labelSafe, {
      x: legX,
      y,
      font: item.color ? fontRegular : fontBold,
      size: 7,
      color: item.color ? muted : goldDark,
    });
    legX += fontRegular.widthOfTextAtSize(labelSafe, 7) + 14;
  }

  y -= 16;
  y = drawColumnHeader(y);

  const ensureSpace = (needed: number) => {
    if (y - needed >= 42) return;
    page = pdfDoc.addPage([pageW, pageH]);
    // Compact continuation header bar on subsequent pages
    page.drawRectangle({ x: 0, y: pageH - 6, width: pageW, height: 6, color: burgundy });
    page.drawRectangle({ x: 0, y: pageH - 8, width: pageW, height: 2, color: gold });
    page.drawText("WEVINO", { x: marginX, y: pageH - 25, font: fontSerifBold, size: 11, color: burgundy });
    drawRight(page, `${c.docTitle} - www.wevino.be`, pageW - marginX, pageH - 24, fontRegular, 7.5, muted);
    y = pageH - 42;
    y = drawColumnHeader(y);
  };

  for (const group of grouped) {
    ensureSpace(34);

    // Region Banner Row
    y -= 6;
    page.drawRectangle({
      x: marginX,
      y: y - 3,
      width: contentW,
      height: 16,
      color: regionBg,
    });
    page.drawLine({
      start: { x: marginX, y: y - 3 },
      end: { x: marginX + contentW, y: y - 3 },
      thickness: 0.9,
      color: gold,
    });
    page.drawText(sanitizeAscii(group.region.toUpperCase()), {
      x: marginX + 5,
      y: y + 1.5,
      font: fontBold,
      size: 8.5,
      color: burgundy,
    });
    drawRight(page, `${group.wines.length}`, colInclRight, y + 1.5, fontBold, 7.5, goldDark);
    y -= 16;

    group.wines.forEach((wine, idx) => {
      ensureSpace(15);

      if (idx % 2 === 1) {
        page.drawRectangle({
          x: marginX,
          y: y - 3,
          width: contentW,
          height: 14,
          color: zebra,
        });
      }

      const rowY = y + 1;
      const fmtShort = wine.format === "1.5 L" ? c.magnumShort : "75cl";
      const vintageFmt = `${String(wine.vintage)} - ${fmtShort}`;
      const displayName = wine.isRare ? `${wine.name} *` : wine.name;

      // Subtle color indicator dot
      page.drawCircle({
        x: colDotX,
        y: rowY + 2.5,
        size: 2.3,
        color: colorDotMap[wine.color] || burgundy,
      });

      page.drawText(truncateToWidth(displayName, fontBold, 8, colCuveeW), {
        x: colCuveeX,
        y: rowY,
        font: fontBold,
        size: 8,
        color: wine.isRare ? wineDeep : ink,
      });
      page.drawText(truncateToWidth(wine.appellation, fontRegular, 7.5, colAppW), {
        x: colAppX,
        y: rowY,
        font: fontRegular,
        size: 7.5,
        color: muted,
      });
      page.drawText(truncateToWidth(vintageFmt, fontRegular, 7.5, colVintageW), {
        x: colVintageX,
        y: rowY,
        font: fontRegular,
        size: 7.5,
        color: muted,
      });

      drawRight(page, String(wine.stock), colStockRight, rowY, fontRegular, 7.5, muted);
      drawRight(
        page,
        formatEurCompact(wine.priceExclVat),
        colExclRight,
        rowY,
        vatHighlight === "excl" ? fontBold : fontRegular,
        8,
        vatHighlight === "excl" ? burgundy : muted
      );
      drawRight(
        page,
        formatEurCompact(wine.priceInclVat),
        colInclRight,
        rowY,
        vatHighlight === "incl" ? fontBold : fontRegular,
        8,
        vatHighlight === "incl" ? burgundy : muted
      );

      page.drawLine({
        start: { x: marginX, y: y - 3 },
        end: { x: marginX + contentW, y: y - 3 },
        thickness: 0.28,
        color: border,
      });

      y -= 14;
    });
  }

  // Legal + Page Numbers Footer on Every Page
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  pages.forEach((p, idx) => {
    p.drawLine({
      start: { x: marginX, y: 28 },
      end: { x: marginX + contentW, y: 28 },
      thickness: 0.6,
      color: border,
    });
    p.drawText(truncateToWidth(c.footerLeft, fontRegular, 6.8, contentW - 60), {
      x: marginX,
      y: 17,
      font: fontRegular,
      size: 6.8,
      color: muted,
    });
    const pageLabel = sanitizeAscii(`${c.pageWord} ${idx + 1} / ${totalPages}`);
    const pw = fontBold.widthOfTextAtSize(pageLabel, 7);
    p.drawText(pageLabel, {
      x: marginX + contentW - pw,
      y: 17,
      font: fontBold,
      size: 7,
      color: burgundy,
    });
  });

  const bytes = await pdfDoc.save();
  return { bytes, fileName: c.fileName };
}
