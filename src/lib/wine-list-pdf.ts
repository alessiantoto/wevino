import path from "node:path";
import { readFile } from "node:fs/promises";
import {
  PDFDocument,
  PageSizes,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from "pdf-lib";
import { WEVINO_WINES, WINE_REGIONS, type WineColor, type WineEntry } from "@/lib/data/wines";
import { isRealWineImage } from "@/lib/data/wine-media";
import { sanitizeAscii, type PdfOrderLang } from "@/lib/invoice-pdf";
import {
  DEFAULT_PUBLIC_BUSINESS_CONFIG,
  type PublicBusinessConfig,
} from "@/lib/wevino-config-types";
import { DEFAULT_DPD_RATES_EUR } from "@/utils/shipping";

export interface WineListShippingMeta {
  freeShippingEnabled: boolean;
  freeShippingThresholdEur: number;
  ratesEur: Record<string, number>;
}

const CORE_SHIPPING_CODES = new Set(["BE", "NL", "LU", "DE", "FR"]);

function formatOuterEuRateRange(rates: Record<string, number>): string {
  const outerRates = Object.entries(rates)
    .filter(([code, val]) => !CORE_SHIPPING_CODES.has(code) && typeof val === "number" && Number.isFinite(val))
    .map(([, val]) => val);
  const min = outerRates.length > 0 ? Math.min(...outerRates) : 29;
  const max = outerRates.length > 0 ? Math.max(...outerRates) : 65;
  return min === max ? `EUR ${min}` : `EUR ${min}-${max}`;
}

function formatNlLuDeRate(rates: Record<string, number>): string {
  const nl = rates.NL ?? DEFAULT_DPD_RATES_EUR.NL;
  const lu = rates.LU ?? DEFAULT_DPD_RATES_EUR.LU;
  const de = rates.DE ?? DEFAULT_DPD_RATES_EUR.DE;
  if (nl === lu && nl === de) return `NL/LU/DE EUR ${nl}`;
  return `NL ${nl} / LU ${lu} / DE ${de}`;
}

interface WineListCopy {
  docTitle: string;
  subtitle: string;
  ordersLabel: string;
  ordersLine: string;
  logisticsLabel: string;
  logisticsRates: (rates: WineListShippingMeta["ratesEur"]) => string;
  logisticsFree: (threshold: number) => string;
  logisticsPickup: string;
  legend: { rouge: string; blanc: string; bulles: string; liquoreux: string; rare: string };
  rareTag: string;
  inStockUnit: string;
  exclShort: string;
  inclShort: string;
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
    ordersLabel: "COMMANDES & HORECA / B2B",
    ordersLine: "Tarifs directs HTVA & TVAC 21%  |  Facture belge  |  Devis sous 24h",
    logisticsLabel: "EXPEDITION DPD ~48H & RETRAIT",
    logisticsRates: (r) =>
      `DPD <= 20 kg : BE EUR ${r.BE ?? 12} | ${formatNlLuDeRate(r)} | FR EUR ${r.FR ?? 25} | UE ${formatOuterEuRateRange(r)} TVAC`,
    logisticsFree: (t) => `Gratuit des EUR ${t} TVAC en Belgique uniquement (autres pays sur demande)`,
    logisticsPickup: "Retrait gratuit a Liedekerke (sur rendez-vous)",
    legend: {
      rouge: "Rouge",
      blanc: "Blanc",
      bulles: "Champagne & Bulles",
      liquoreux: "Liquoreux",
      rare: "Allocation rare",
    },
    rareTag: "RARE",
    inStockUnit: "en cave",
    exclShort: "HTVA",
    inclShort: "TVAC",
    footerLeft:
      "WeVino - Jurgen De Weghe - Liedekerke  |  Offre sous reserve de stock  |  Vente reservee aux 18+",
    pageWord: "Page",
    cuveesWord: "cuvees",
    bottlesWord: "btl en cave",
    magnumShort: "1.5L",
    fileName: "WeVino-Carte-des-Vins.pdf",
  },
  nl: {
    docTitle: "VOLLEDIGE WIJNKAART",
    subtitle: "LIEDEKERKE - EST. 2007",
    ordersLabel: "BESTELLINGEN & HORECA / B2B",
    ordersLine: "Directe kelderprijzen Excl. & Incl. 21% btw  |  Belgische factuur",
    logisticsLabel: "DPD-VERZENDING ~48U & AFHALING",
    logisticsRates: (r) =>
      `DPD <= 20 kg: BE EUR ${r.BE ?? 12} | ${formatNlLuDeRate(r)} | FR EUR ${r.FR ?? 25} | EU ${formatOuterEuRateRange(r)} incl.`,
    logisticsFree: (t) => `Gratis vanaf EUR ${t} incl. enkel in Belgie (andere landen op aanvraag)`,
    logisticsPickup: "Gratis afhaling in Liedekerke (op afspraak)",
    legend: {
      rouge: "Rood",
      blanc: "Wit",
      bulles: "Champagne & Bubbels",
      liquoreux: "Zoet / Edelzoet",
      rare: "Zeldzame allocatie",
    },
    rareTag: "ZELDZAAM",
    inStockUnit: "op stock",
    exclShort: "Excl.",
    inclShort: "Incl.",
    footerLeft:
      "WeVino - Jurgen De Weghe - Liedekerke  |  Zolang de voorraad strekt  |  18+",
    pageWord: "Pagina",
    cuveesWord: "wijnen",
    bottlesWord: "fl. op stock",
    magnumShort: "1.5L",
    fileName: "WeVino-Wijnkaart.pdf",
  },
  en: {
    docTitle: "COMPLETE CELLAR WINE LIST",
    subtitle: "LIEDEKERKE - EST. 2007",
    ordersLabel: "ORDERING & HORECA / TRADE",
    ordersLine: "Direct cellar pricing Excl. & Incl. 21% VAT  |  Belgian VAT invoice",
    logisticsLabel: "DPD SHIPPING ~48H & PICKUP",
    logisticsRates: (r) =>
      `DPD <= 20 kg: BE EUR ${r.BE ?? 12} | ${formatNlLuDeRate(r)} | FR EUR ${r.FR ?? 25} | EU ${formatOuterEuRateRange(r)} incl.`,
    logisticsFree: (t) => `Free from EUR ${t} incl. VAT in Belgium only (other countries on request)`,
    logisticsPickup: "Free pickup in Liedekerke (by appointment)",
    legend: {
      rouge: "Red",
      blanc: "White",
      bulles: "Champagne & Sparkling",
      liquoreux: "Sweet",
      rare: "Rare allocation",
    },
    rareTag: "RARE",
    inStockUnit: "in stock",
    exclShort: "Excl.",
    inclShort: "Incl.",
    footerLeft:
      "WeVino - Jurgen De Weghe - Liedekerke  |  Subject to stock availability  |  18+ only",
    pageWord: "Page",
    cuveesWord: "cuvees",
    bottlesWord: "btls in stock",
    magnumShort: "1.5L",
    fileName: "WeVino-Wine-List.pdf",
  },
  de: {
    docTitle: "VOLLSTANDIGE WEINKARTE",
    subtitle: "LIEDEKERKE - EST. 2007",
    ordersLabel: "BESTELLUNG & GASTRONOMIE / B2B",
    ordersLine: "Direkte Kellerpreise Exkl. & Inkl. 21% MwSt.  |  Belgische Rechnung",
    logisticsLabel: "DPD-VERSAND ~48H & ABHOLUNG",
    logisticsRates: (r) =>
      `DPD <= 20 kg: BE EUR ${r.BE ?? 12} | ${formatNlLuDeRate(r)} | FR EUR ${r.FR ?? 25} | EU ${formatOuterEuRateRange(r)} inkl.`,
    logisticsFree: (t) => `Gratis ab EUR ${t} inkl. MwSt. nur in Belgien (andere Lander auf Anfrage)`,
    logisticsPickup: "Kostenlose Abholung in Liedekerke (nach Termin)",
    legend: {
      rouge: "Rotwein",
      blanc: "Weisswein",
      bulles: "Champagner & Schaumwein",
      liquoreux: "Edelsuss",
      rare: "Seltene Allokation",
    },
    rareTag: "RARITAT",
    inStockUnit: "auf Lager",
    exclShort: "Exkl.",
    inclShort: "Inkl.",
    footerLeft:
      "WeVino - Jurgen De Weghe - Liedekerke  |  Vorbehaltlich Verfugbarkeit  |  18+",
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

function wrapTextLines(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
  maxLines = 2
): string[] {
  const safe = sanitizeAscii(text).trim();
  if (!safe) return [""];

  const words = safe.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i)].filter(Boolean).join(" ");
        lines.push(truncateToWidth(rest, font, size, maxWidth));
        return lines;
      }
      if (current) {
        lines.push(current);
        current = word;
      } else {
        lines.push(truncateToWidth(word, font, size, maxWidth));
        current = "";
      }
    }
  }

  if (current) {
    lines.push(truncateToWidth(current, font, size, maxWidth));
  }
  return lines.slice(0, maxLines);
}

function formatEurCompact(amount: number): string {
  return amount.toFixed(2).replace(".", ",");
}

async function readImageBytes(imgUrl: string): Promise<Uint8Array | null> {
  try {
    if (imgUrl.startsWith("/")) {
      const publicRoot = path.resolve(process.cwd(), "public");
      const cleanRel = decodeURIComponent(imgUrl.split("?")[0]).replace(/^\/+/, "");
      const resolved = path.resolve(publicRoot, cleanRel);
      if (!resolved.startsWith(publicRoot + path.sep)) return null;
      const buf = await readFile(resolved);
      return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
    }
    if (imgUrl.startsWith("https://") || imgUrl.startsWith("http://")) {
      const res = await fetch(imgUrl, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      return new Uint8Array(arr);
    }
  } catch {
    return null;
  }
  return null;
}

async function loadEmbeddedWineImages(
  pdfDoc: PDFDocument,
  wines: WineEntry[]
): Promise<Map<string, PDFImage | null>> {
  const uniqueUrls = new Set<string>();
  for (const wine of wines) {
    if (wine.image && isRealWineImage(wine.image)) {
      uniqueUrls.add(wine.image);
    }
  }

  const imageMap = new Map<string, PDFImage | null>();
  const urlList = Array.from(uniqueUrls);
  const batchSize = 20;

  for (let i = 0; i < urlList.length; i += batchSize) {
    const chunk = urlList.slice(i, i + batchSize);
    const loaded = await Promise.all(
      chunk.map(async (url) => {
        const bytes = await readImageBytes(url);
        if (!bytes || bytes.length < 8) return { url, img: null as PDFImage | null };
        try {
          const isPng =
            bytes[0] === 0x89 &&
            bytes[1] === 0x50 &&
            bytes[2] === 0x4e &&
            bytes[3] === 0x47;
          const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8;
          if (isJpg) {
            return { url, img: await pdfDoc.embedJpg(bytes) };
          }
          if (isPng) {
            return { url, img: await pdfDoc.embedPng(bytes) };
          }
        } catch {
          return { url, img: null as PDFImage | null };
        }
        return { url, img: null as PDFImage | null };
      })
    );
    for (const item of loaded) {
      imageMap.set(item.url, item.img);
    }
  }

  return imageMap;
}

export async function generateWineListPdf(
  lang: PdfOrderLang = "fr",
  vatHighlight: "incl" | "excl" = "incl",
  shippingMeta?: WineListShippingMeta,
  customWines?: WineEntry[],
  bizConfig?: PublicBusinessConfig
): Promise<{ bytes: Uint8Array; fileName: string }> {
  const c = COPY_BY_LANG[lang] || COPY_BY_LANG.fr;
  const biz = bizConfig || DEFAULT_PUBLIC_BUSINESS_CONFIG;
  const displayDomain = biz.siteUrl.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  const dynamicSubtitle = sanitizeAscii(`${biz.city.toUpperCase()} - EST. ${biz.foundedYear}`);
  const phoneLabel = lang === "de" ? "Tel. / WhatsApp" : "Tel / WhatsApp";
  const dynamicContactLine = sanitizeAscii(
    `${displayDomain}  |  ${phoneLabel} : ${biz.phone}  |  ${biz.contactEmail}`
  );
  const footerBrand = sanitizeAscii(`${biz.brandName} - ${biz.founderName} - ${biz.city}`);
  const dynamicFooterLeft = `${footerBrand}  |  ${c.footerLeft.split("|").slice(1).join("|").trim()}`;

  const meta: WineListShippingMeta = shippingMeta || {
    freeShippingEnabled: true,
    freeShippingThresholdEur: 250,
    ratesEur: { ...DEFAULT_DPD_RATES_EUR },
  };

  const sourceWines = customWines && customWines.length > 0 ? customWines : WEVINO_WINES;
  const inStockWines = sourceWines.filter((w) => w.stock > 0);
  const totalBottles = inStockWines.reduce((sum, w) => sum + w.stock, 0);

  const dateLocale =
    lang === "nl"
      ? "nl-BE"
      : lang === "en"
        ? "en-GB"
        : lang === "de"
          ? "de-DE"
          : "fr-BE";
  const dateStr = new Intl.DateTimeFormat(dateLocale).format(new Date());

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`${biz.brandName} - ${c.docTitle}`);
  pdfDoc.setAuthor(`${biz.brandName} (${biz.city}, ${biz.country})`);
  pdfDoc.setSubject(`Official ${biz.brandName} Cellar Portfolio`);

  const [fontRegular, fontBold, fontSerifBold, embeddedImages] = await Promise.all([
    pdfDoc.embedFont(StandardFonts.Helvetica),
    pdfDoc.embedFont(StandardFonts.HelveticaBold),
    pdfDoc.embedFont(StandardFonts.TimesRomanBold),
    loadEmbeddedWineImages(pdfDoc, inStockWines),
  ]);

  const burgundy = rgb(0.369, 0.09, 0.141); // #5E1724
  const wineDeep = rgb(0.239, 0.055, 0.09); // #3D0E17
  const gold = rgb(0.784, 0.635, 0.325); // #C8A253
  const goldDark = rgb(0.471, 0.341, 0.098); // #785719
  const goldSoftBg = rgb(0.984, 0.961, 0.902); // #FBF5E6
  const cream = rgb(0.98, 0.965, 0.941); // #FAF6F0
  const photoBackdrop = rgb(0.961, 0.941, 0.91); // #F5F0E8
  const ink = rgb(0.098, 0.051, 0.063); // #190D10
  const muted = rgb(0.42, 0.36, 0.37);
  const border = rgb(0.89, 0.855, 0.81);
  const divider = rgb(0.925, 0.90, 0.865);
  const white = rgb(1, 1, 1);

  const colorDotMap: Record<WineColor, ReturnType<typeof rgb>> = {
    rouge: rgb(0.42, 0.10, 0.16),
    blanc: rgb(0.82, 0.66, 0.27),
    bulles: rgb(0.89, 0.76, 0.42),
    liquoreux: rgb(0.72, 0.42, 0.11),
  };

  const [pageW, pageH] = PageSizes.A4;
  const marginX = 34;
  const contentW = pageW - marginX * 2; // 527.28pt
  const bottomLimit = 40;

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
    targetPage: PDFPage,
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

  const drawWeVinoCrest = (
    targetPage: PDFPage,
    centerX: number,
    centerY: number,
    scale = 0.72
  ) => {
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
    targetPage.drawSvgPath(
      "M17.8 19.2C20.2 18.1 23.2 18.1 24 18.9C24.8 19.7 27.8 19.7 30.2 18.9C29.7 23.1 27.4 25.8 24 26.8C20.6 25.8 18.3 23.1 17.8 19.2Z",
      { x: svgOriginX, y: svgOriginY, scale, color: burgundy }
    );
    targetPage.drawSvgPath(
      "M17.4 11.2H30.6C31.1 18.4 29.2 24.7 24 27C18.8 24.7 16.9 18.4 17.4 11.2Z",
      { x: svgOriginX, y: svgOriginY, scale, borderColor: ink, borderWidth: 1.4 * scale }
    );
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

  const drawWeVinoWordmark = (targetPage: PDFPage, x: number, baselineY: number) => {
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

    targetPage.drawLine({
      start: { x, y: baselineY - 7 },
      end: { x: x + 12, y: baselineY - 7 },
      thickness: 0.9,
      color: gold,
    });
    targetPage.drawText(dynamicSubtitle, {
      x: x + 16,
      y: baselineY - 9.5,
      font: fontBold,
      size: 6.5,
      color: goldDark,
    });
  };

  /** Draws a minimal vector wine bottle when a product has no dedicated photo yet. */
  const drawBottleSilhouette = (
    targetPage: PDFPage,
    boxX: number,
    boxY: number,
    boxW: number,
    boxH: number,
    accentColor: ReturnType<typeof rgb>
  ) => {
    const cx = boxX + boxW / 2;
    const bodyW = 17;
    const bodyH = 38;
    const bodyX = cx - bodyW / 2;
    const bodyY = boxY + 12;

    // Subtle bottle body + shoulder + neck
    targetPage.drawRectangle({
      x: bodyX,
      y: bodyY,
      width: bodyW,
      height: bodyH,
      color: wineDeep,
    });
    targetPage.drawEllipse({
      x: cx,
      y: bodyY + bodyH,
      xScale: bodyW / 2,
      yScale: 7,
      color: wineDeep,
    });
    targetPage.drawRectangle({
      x: cx - 3.2,
      y: bodyY + bodyH + 4,
      width: 6.4,
      height: 15,
      color: wineDeep,
    });
    targetPage.drawRectangle({
      x: cx - 3.4,
      y: bodyY + bodyH + 14,
      width: 6.8,
      height: 5.5,
      color: accentColor,
    });
    // Minimal cream label
    targetPage.drawRectangle({
      x: bodyX + 2,
      y: bodyY + 11,
      width: bodyW - 4,
      height: 16,
      color: cream,
      borderColor: gold,
      borderWidth: 0.5,
    });
  };

  // --- Page 1 Luxury Masthead ---
  page.drawRectangle({ x: 0, y: pageH - 86, width: pageW, height: 86, color: cream });
  page.drawRectangle({ x: 0, y: pageH - 6, width: pageW, height: 6, color: burgundy });
  page.drawRectangle({ x: 0, y: pageH - 7.8, width: pageW, height: 1.8, color: gold });
  page.drawLine({
    start: { x: 0, y: pageH - 86 },
    end: { x: pageW, y: pageH - 86 },
    thickness: 0.6,
    color: border,
  });

  drawWeVinoCrest(page, marginX + 18, pageH - 41, 0.72);
  drawWeVinoWordmark(page, marginX + 44, pageH - 43);

  drawRight(page, c.docTitle, pageW - marginX, pageH - 31, fontSerifBold, 14, burgundy);
  drawRight(
    page,
    `${inStockWines.length} ${c.cuveesWord}  ·  ${totalBottles} ${c.bottlesWord}  ·  ${dateStr}`,
    pageW - marginX,
    pageH - 46,
    fontBold,
    8,
    ink
  );
  drawRight(page, dynamicContactLine, pageW - marginX, pageH - 60, fontRegular, 7.3, muted);

  const bceNum = (biz.bceNumber || process.env.NEXT_PUBLIC_WEVINO_BCE || "").trim();
  if (bceNum) {
    const bcePrefix =
      lang === "nl"
        ? "KBO"
        : lang === "en"
          ? "BCE / KBO"
          : lang === "de"
            ? "ZDU / KBO"
            : "BCE / KBO";
    drawRight(page, `${bcePrefix} : ${bceNum}`, pageW - marginX, pageH - 72, fontBold, 7.2, burgundy);
  }

  // --- Compact Executive Strip (2 structured minimal panels) ---
  let y = pageH - 96;
  const boxGap = 12;
  const boxW = (contentW - boxGap) / 2;
  const boxH = 40;

  page.drawRectangle({
    x: marginX,
    y: y - boxH,
    width: boxW,
    height: boxH,
    color: white,
    borderColor: border,
    borderWidth: 0.55,
  });
  page.drawRectangle({ x: marginX, y: y - boxH, width: 2.5, height: boxH, color: burgundy });
  page.drawText(sanitizeAscii(c.ordersLabel), {
    x: marginX + 9,
    y: y - 12,
    font: fontBold,
    size: 6.8,
    color: goldDark,
  });
  page.drawText(truncateToWidth(c.ordersLine, fontRegular, 7, boxW - 15), {
    x: marginX + 9,
    y: y - 23,
    font: fontRegular,
    size: 7,
    color: ink,
  });
  page.drawText(sanitizeAscii(c.logisticsPickup), {
    x: marginX + 9,
    y: y - 34,
    font: fontBold,
    size: 7,
    color: burgundy,
  });

  const box2X = marginX + boxW + boxGap;
  page.drawRectangle({
    x: box2X,
    y: y - boxH,
    width: boxW,
    height: boxH,
    color: white,
    borderColor: border,
    borderWidth: 0.55,
  });
  page.drawRectangle({ x: box2X, y: y - boxH, width: 2.5, height: boxH, color: gold });
  page.drawText(sanitizeAscii(c.logisticsLabel), {
    x: box2X + 9,
    y: y - 12,
    font: fontBold,
    size: 6.8,
    color: goldDark,
  });
  page.drawText(truncateToWidth(c.logisticsRates(meta.ratesEur), fontRegular, 7, boxW - 15), {
    x: box2X + 9,
    y: y - 23,
    font: fontRegular,
    size: 7,
    color: ink,
  });
  const freeText =
    meta.freeShippingEnabled && meta.freeShippingThresholdEur > 0
      ? c.logisticsFree(meta.freeShippingThresholdEur)
      : c.logisticsPickup;
  page.drawText(truncateToWidth(freeText, fontBold, 7, boxW - 15), {
    x: box2X + 9,
    y: y - 34,
    font: fontBold,
    size: 7,
    color: rgb(0.09, 0.42, 0.29),
  });

  // --- Clean Legend Bar ---
  y -= boxH + 14;
  let legX = marginX;
  const legendItems: { color?: ReturnType<typeof rgb>; label: string }[] = [
    { color: colorDotMap.rouge, label: c.legend.rouge },
    { color: colorDotMap.blanc, label: c.legend.blanc },
    { color: colorDotMap.bulles, label: c.legend.bulles },
    { color: colorDotMap.liquoreux, label: c.legend.liquoreux },
    { label: `* ${c.legend.rare}` },
  ];
  for (const item of legendItems) {
    if (item.color) {
      page.drawCircle({ x: legX + 3, y: y + 2.5, size: 2.7, color: item.color });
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

  y -= 10;

  const ensureSpace = (needed: number) => {
    if (y - needed >= bottomLimit) return;
    page = pdfDoc.addPage([pageW, pageH]);
    page.drawRectangle({ x: 0, y: pageH - 4, width: pageW, height: 4, color: burgundy });
    page.drawRectangle({ x: 0, y: pageH - 5.5, width: pageW, height: 1.5, color: gold });
    page.drawText(sanitizeAscii(biz.brandName), {
      x: marginX,
      y: pageH - 23,
      font: fontSerifBold,
      size: 10.5,
      color: burgundy,
    });
    drawRight(
      page,
      sanitizeAscii(`${c.docTitle}  -  ${displayDomain}`),
      pageW - marginX,
      pageH - 22,
      fontRegular,
      7.2,
      muted
    );
    page.drawLine({
      start: { x: marginX, y: pageH - 30 },
      end: { x: pageW - marginX, y: pageH - 30 },
      thickness: 0.45,
      color: border,
    });
    y = pageH - 42;
  };

  // --- Modern 2-Column Editorial Card Grid ---
  const colGap = 13;
  const cardW = (contentW - colGap) / 2; // ~257pt
  const cardH = 88;
  const rowGap = 9;

  const drawWineCard = (wine: WineEntry, cardX: number, cardTopY: number) => {
    const cardBottomY = cardTopY - cardH;

    // Card Surface
    page.drawRectangle({
      x: cardX,
      y: cardBottomY,
      width: cardW,
      height: cardH,
      color: white,
      borderColor: border,
      borderWidth: 0.55,
    });

    // Bottle Photo Frame (Exact 3:4 proportion on left)
    const photoPad = 5;
    const photoW = 58;
    const photoH = 78;
    const photoX = cardX + photoPad;
    const photoY = cardBottomY + photoPad;

    page.drawRectangle({
      x: photoX,
      y: photoY,
      width: photoW,
      height: photoH,
      color: photoBackdrop,
      borderColor: divider,
      borderWidth: 0.4,
    });

    const embeddedImg = wine.image ? embeddedImages.get(wine.image) : null;
    if (embeddedImg) {
      const scaled = embeddedImg.scaleToFit(photoW, photoH);
      const imgX = photoX + (photoW - scaled.width) / 2;
      const imgY = photoY + (photoH - scaled.height) / 2;
      page.drawImage(embeddedImg, {
        x: imgX,
        y: imgY,
        width: scaled.width,
        height: scaled.height,
      });
    } else {
      drawBottleSilhouette(
        page,
        photoX,
        photoY,
        photoW,
        photoH,
        colorDotMap[wine.color] || burgundy
      );
    }

    // Right Column Metadata
    const textX = photoX + photoW + 10;
    const textRight = cardX + cardW - 9;
    const textW = textRight - textX;
    const accentColor = colorDotMap[wine.color] || burgundy;

    // Top Micro Header: Color Dot + Appellation / Vintage / Format + Rare Badge
    const topMetaY = cardTopY - 14;
    page.drawCircle({ x: textX + 2.5, y: topMetaY + 2.2, size: 2.3, color: accentColor });

    let metaRightLimit = textW - 8;
    if (wine.isRare) {
      const badgeText = sanitizeAscii(c.rareTag);
      const badgeW = fontBold.widthOfTextAtSize(badgeText, 5.4) + 8;
      const badgeX = textRight - badgeW;
      page.drawRectangle({
        x: badgeX,
        y: topMetaY - 1.5,
        width: badgeW,
        height: 10,
        color: goldSoftBg,
        borderColor: gold,
        borderWidth: 0.45,
      });
      page.drawText(badgeText, {
        x: badgeX + 4,
        y: topMetaY + 1.5,
        font: fontBold,
        size: 5.4,
        color: goldDark,
      });
      metaRightLimit -= badgeW + 5;
    }

    const isMagnum =
      /1[.,]5|150|magnum/i.test(wine.format || "") || /magnum/i.test(wine.name);
    const fmtShort = isMagnum ? c.magnumShort : "75CL";
    const eyebrowText = `${wine.appellation.toUpperCase()} - ${String(wine.vintage)} - ${fmtShort}`;
    page.drawText(truncateToWidth(eyebrowText, fontBold, 6.2, metaRightLimit), {
      x: textX + 8,
      y: topMetaY,
      font: fontBold,
      size: 6.2,
      color: muted,
    });

    // Wine Name (up to 2 crisp wrapped lines)
    const titleLines = wrapTextLines(wine.name, fontBold, 8.7, textW, 2);
    const titleStartY = cardTopY - 27;
    titleLines.forEach((line, lineIdx) => {
      page.drawText(line, {
        x: textX,
        y: titleStartY - lineIdx * 10.5,
        font: fontBold,
        size: 8.7,
        color: wine.isRare ? wineDeep : ink,
      });
    });

    // Grapes + Stock Subline (keep stock count always visible, never truncated)
    const subY = cardBottomY + 30;
    const stockPart = `  |  ${sanitizeAscii(`${wine.stock} ${c.inStockUnit}`)}`;
    const stockPartW = fontRegular.widthOfTextAtSize(stockPart, 6.6);
    const maxGrapeW = Math.max(40, textW - stockPartW);
    const grapePart = truncateToWidth(wine.grapes, fontRegular, 6.6, maxGrapeW);
    page.drawText(`${grapePart}${stockPart}`, {
      x: textX,
      y: subY,
      font: fontRegular,
      size: 6.6,
      color: muted,
    });

    // Bottom Divider + Clean Dual Pricing Bar
    page.drawLine({
      start: { x: textX, y: cardBottomY + 23 },
      end: { x: textRight, y: cardBottomY + 23 },
      thickness: 0.4,
      color: divider,
    });

    const priceY = cardBottomY + 9;
    const primaryAmount =
      vatHighlight === "excl"
        ? formatEurCompact(wine.priceExclVat)
        : formatEurCompact(wine.priceInclVat);
    const primaryTag = vatHighlight === "excl" ? c.exclShort : c.inclShort;
    const secondaryAmount =
      vatHighlight === "excl"
        ? formatEurCompact(wine.priceInclVat)
        : formatEurCompact(wine.priceExclVat);
    const secondaryTag = vatHighlight === "excl" ? c.inclShort : c.exclShort;

    const primaryStr = sanitizeAscii(`EUR ${primaryAmount}`);
    page.drawText(primaryStr, {
      x: textX,
      y: priceY,
      font: fontBold,
      size: 9.8,
      color: burgundy,
    });
    const pw = fontBold.widthOfTextAtSize(primaryStr, 9.8);
    page.drawText(sanitizeAscii(primaryTag), {
      x: textX + pw + 3.5,
      y: priceY + 0.5,
      font: fontBold,
      size: 6,
      color: goldDark,
    });

    drawRight(
      page,
      `${secondaryTag} EUR ${secondaryAmount}`,
      textRight,
      priceY + 0.5,
      fontRegular,
      6.8,
      muted
    );
  };

  for (const group of grouped) {
    // Make sure region header + at least the first row of cards fit together cleanly
    ensureSpace(26 + cardH);

    // Editorial Region Section Heading
    y -= 6;
    const headerH = 20;
    page.drawRectangle({
      x: marginX,
      y: y - headerH,
      width: contentW,
      height: headerH,
      color: cream,
    });
    page.drawRectangle({
      x: marginX,
      y: y - headerH,
      width: 3,
      height: headerH,
      color: burgundy,
    });
    page.drawLine({
      start: { x: marginX, y: y - headerH },
      end: { x: marginX + contentW, y: y - headerH },
      thickness: 0.7,
      color: gold,
    });
    page.drawText(sanitizeAscii(group.region.toUpperCase()), {
      x: marginX + 10,
      y: y - 13.5,
      font: fontSerifBold,
      size: 10.5,
      color: ink,
    });
    drawRight(
      page,
      `${group.wines.length} ${c.cuveesWord}`,
      marginX + contentW - 8,
      y - 13,
      fontBold,
      7.2,
      goldDark
    );

    y -= headerH + 8;

    // Render wines 2-per-row
    for (let i = 0; i < group.wines.length; i += 2) {
      ensureSpace(cardH + rowGap);

      const leftWine = group.wines[i];
      drawWineCard(leftWine, marginX, y);

      const rightWine = group.wines[i + 1];
      if (rightWine) {
        drawWineCard(rightWine, marginX + cardW + colGap, y);
      }

      y -= cardH + rowGap;
    }

    y -= 4;
  }

  // Legal + Page Numbers Footer on Every Page
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  pages.forEach((p, idx) => {
    p.drawLine({
      start: { x: marginX, y: 28 },
      end: { x: marginX + contentW, y: 28 },
      thickness: 0.55,
      color: border,
    });
    p.drawText(truncateToWidth(dynamicFooterLeft, fontRegular, 6.8, contentW - 60), {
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
