import { FALLBACK_RATES } from '@/utils/pricing';

/**
 * Packeta API Utility for creating parcels (packets)
 * Documentation: https://docs.packeta.com
 * NOTE: Packeta REST API uses XML format over HTTP POST.
 */

const PACKETA_XML_URL = "https://www.zasilkovna.cz/api/rest";

export interface CreatePacketParams {
  number: string; // Order ID
  name: string;
  surname: string;
  email: string;
  phone: string;
  addressId: string; // PUDO point ID or Carrier ID
  carrierPickupPoint?: string; // Locker ID
  value: number;
  currency: string;
  cod?: number;
  country: string;
  street?: string;
  houseNumber?: string;
  city?: string;
  province?: string;
  zip?: string;
  weight?: number; // In KG
  width?: number;  // In mm
  height?: number; // In mm
  length?: number; // In mm
  eshop?: string;
}

/**
 * Resolves the appropriate Packeta sender (eshop indication) based on carrier and destination country:
 * - 'Primera Top - FAN Courier' for FAN Courier & FANbox
 * - 'Primera Top - Cargus' for Cargus
 * - 'Primera Top - Sameday' for Sameday HD & Sameday Easybox
 * - 'Primera Top' for International shipments
 */
export function resolvePacketaEshop(carrierOrAddressId?: string | number, countryCode?: string): string {
  const country = String(countryCode || 'RO').trim().toUpperCase();
  const isRo = country === 'RO' || country === 'ROMANIA' || country === 'ROMÂNIA';

  if (!isRo) {
    return (process.env.PACKETA_ESHOP_INTL || 'Primera Top').trim();
  }

  const cId = String(carrierOrAddressId || '').toLowerCase().trim();
  
  // FAN Courier (HD #762, Box #32428)
  if (['762', '32428', 'fan', 'fancourier', 'fan_courier', 'fanbox', 'fan_box', 'fan_locker'].includes(cId)) {
    return (process.env.PACKETA_ESHOP_FAN || 'Primera Top - FAN Courier').trim();
  }

  // Cargus (HD #590)
  if (['590', 'cargus'].includes(cId)) {
    return (process.env.PACKETA_ESHOP_CARGUS || 'Primera Top - Cargus').trim();
  }

  // Default for Romania: Sameday (HD #7397, Easybox #7455)
  return (process.env.PACKETA_ESHOP_SAMEDAY || process.env.PACKETA_ESHOP_NAME || 'Primera Top - Sameday').trim();
}

/**
 * Escapes special XML characters
 */
function escapeXml(unsafe: string) {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

export async function createPacketaParcel(params: CreatePacketParams) {
  const apiPassword = process.env.PACKETA_API_PASSWORD;
  
  if (!apiPassword) {
    throw new Error("Missing PACKETA_API_PASSWORD environment variable");
  }

  // Normalize Phone Number (dialing code is REQUIRED by Packeta)
  let normalizedPhone = params.phone.trim().replace(/[^0-9+]/g, "");
  
  // Make sure we have actual digits, not just the dialing code
  if (!normalizedPhone || normalizedPhone === "+" || normalizedPhone === "+40") {
    // Phone is empty or incomplete, skip it for Packeta
    normalizedPhone = "";
  } else {
    if (!normalizedPhone.startsWith("+")) {
      if (params.country === "RO") {
        if (normalizedPhone.startsWith("0")) normalizedPhone = "+40" + normalizedPhone.substring(1);
        else if (normalizedPhone.startsWith("40")) normalizedPhone = "+" + normalizedPhone;
        else normalizedPhone = "+40" + normalizedPhone;
      } else {
        normalizedPhone = "+" + normalizedPhone;
      }
    }
  }

  let finalValue = Math.max(1, Math.round((Number(params.value) || 1) * 100) / 100);
  let finalCod = params.cod && Number(params.cod) > 0 ? Math.round(Number(params.cod) * 100) / 100 : 0;
  let finalCurrency = (params.currency || "RON").toUpperCase();

  // ALWAYS convert to RON for Packeta parcels
  // This avoids "Invalid currency" errors (USD/GBP) and ensures consistency for insurance & COD
  if (finalCurrency !== "RON") {
    const rate = FALLBACK_RATES[finalCurrency] || FALLBACK_RATES['EUR'] || 0.21105;
    const toRonRate = 1 / rate;
    finalValue = Math.max(1, Math.round(finalValue * toRonRate * 100) / 100);
    finalCod = finalCod > 0 ? Math.round(finalCod * toRonRate * 100) / 100 : 0;
    finalCurrency = "RON";
    console.log(`💱 [PACKETA] Auto-converting ${params.currency} to RON: Val ${params.value} -> ${finalValue.toFixed(2)}, COD ${params.cod} -> ${finalCod.toFixed(2)}`);
  }

  // STRICTOR PHONE CHECK: Romanian couriers (Sameday/Fan/Cargus) REQUIRE a phone number.
  // If we don't have one, we MUST provide a fallback or the API will reject the packet.
  let safePhone = normalizedPhone;
  if (!safePhone && params.country === "RO") {
     safePhone = "+40700000000"; // Dummy fallback to avoid total API rejection
  }

  // Determine Sender (eshop) name - in Packeta, this must match the registered Sender Indication
  const finalEshop = (params.eshop || resolvePacketaEshop(params.addressId, params.country)).trim();
  const finalWeight = Math.max(0.1, Number(params.weight) || 0.5);

  // Build the XML manually
  // Packeta API uses MILLIMETERS (mm) for dimensions. 200mm = 20cm.
  // CRITICAL: We include address tags even if carrierPickupPoint is present,
  // as some RO carriers use them as a fallback or verification.
  const xmlBody = `
<createPacket>
  <apiPassword>${escapeXml(apiPassword)}</apiPassword>
  <packetAttributes>
    <number>${escapeXml(params.number)}</number>
    <name>${escapeXml(params.name)}</name>
    <surname>${escapeXml(params.surname)}</surname>
    <email>${escapeXml(params.email)}</email>
    ${safePhone ? `<phone>${escapeXml(safePhone)}</phone>` : ''}
    <addressId>${escapeXml(params.addressId)}</addressId>
    ${(params.carrierPickupPoint && params.carrierPickupPoint.trim() !== "") 
      ? `<carrierPickupPoint>${escapeXml(params.carrierPickupPoint)}</carrierPickupPoint>` 
      : ''}
    <value>${finalValue.toFixed(2)}</value>
    <currency>${escapeXml(finalCurrency)}</currency>
    ${finalCod > 0 ? `<cod>${finalCod.toFixed(2)}</cod>` : ''}
    <eshop>${escapeXml(finalEshop)}</eshop>
    <weight>${finalWeight}</weight>
    <size>
      <width>${params.width || 200}</width>
      <height>${params.height || 100}</height>
      <length>${params.length || 200}</length>
    </size>
    <street>${escapeXml(params.street || "")}</street>
    <houseNumber>${escapeXml(params.houseNumber || "")}</houseNumber>
    <city>${escapeXml(params.city || "")}</city>
    ${params.province ? `<province>${escapeXml(params.province)}</province>` : ''}
    <zip>${escapeXml(params.zip || "")}</zip>
  </packetAttributes>
</createPacket>`.trim();

  try {
    console.log(`📦 [PACKETA] Sending XML request (${new Date().toISOString()})`);
    console.log(`📦 [PACKETA] XML Body:`, xmlBody.substring(0, 500));

    const response = await fetch(PACKETA_XML_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/xml",
      },
      body: xmlBody,
    });

    const responseText = await response.text();
    console.log(`📦 [PACKETA] Response received (${new Date().toISOString()}):`);
    console.log("Packeta XML Response:", responseText);

    // Simple check for error in XML response
    if (responseText.includes('<status>fault</status>')) {
      console.error('❌ [PACKETA API] FAULT RESPONSE:', responseText);
      const faultMatch = responseText.match(/<string>([\s\S]*?)<\/string>/) || responseText.match(/<faultString>([\s\S]*?)<\/faultString>/);
      const detailMatch = responseText.match(/<detail>([\s\S]*?)<\/detail>/);
      const faultString = faultMatch ? faultMatch[1] : "Eroare validare Packeta";
      const detailString = detailMatch ? ` (Detalii: ${detailMatch[1].replace(/<[^>]*>?/gm, ' ')})` : "";
      throw new Error(faultString + detailString);
    }

    if (!response.ok) {
      throw new Error(`Packeta API returned error status ${response.status}`);
    }

    // Extract basic info from XML (packet id & barcode)
    const idMatch = responseText.match(/<id>(\d+)<\/id>/);
    const barcodeMatch = responseText.match(/<barcode>([\s\S]*?)<\/barcode>/);

    return {
      status: 'ok',
      packetId: idMatch ? idMatch[1] : null,
      barcode: barcodeMatch ? barcodeMatch[1] : (idMatch ? `Z${idMatch[1]}` : null),
      raw: responseText
    };
  } catch (error: any) {
    console.error("Packeta XML Communication failed:", error);
    throw error;
  }
}

/**
 * Retrieves the latest state of a packet from Packeta
 */
export async function getPacketStatus(packetId: string) {
  const apiPassword = process.env.PACKETA_API_PASSWORD;
  
  if (!apiPassword) {
    throw new Error("Missing PACKETA_API_PASSWORD environment variable");
  }

  const cleanId = String(packetId).trim();
  const xmlBody = `
<packetStatus>
    <apiPassword>${escapeXml(apiPassword)}</apiPassword>
    <packetId>${escapeXml(cleanId)}</packetId>
</packetStatus>`.trim();

  try {
    const response = await fetch(PACKETA_XML_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/xml",
      },
      body: xmlBody,
    });

    const responseText = await response.text();

    if (responseText.includes('<status>fault</status>')) {
      const faultMatch = responseText.match(/<string>([\s\S]*?)<\/string>/) || responseText.match(/<faultString>([\s\S]*?)<\/faultString>/);
      throw new Error(faultMatch ? faultMatch[1] : "Eroare status Packeta");
    }

    // Extract status info
    const statusCodeMatch = responseText.match(/<statusCode>(\d+)<\/statusCode>/);
    const codeTextMatch = responseText.match(/<codeText>([\s\S]*?)<\/codeText>/);
    const statusTextMatch = responseText.match(/<statusText>([\s\S]*?)<\/statusText>/);

    const code = statusCodeMatch ? parseInt(statusCodeMatch[1]) : null;
    const isDelivered = code === 7;
    // Packeta failed/returned statuses:
    // 6 = canceled, 9 = returned to sender, 11 = cancelled, 21 = returning to sender, 22 = returned
    const statusTextLower = statusTextMatch ? statusTextMatch[1].toLowerCase() : '';
    const isFailedCode = code === 6 || code === 9 || code === 11 || code === 21 || code === 22;
    const isFailedText = statusTextLower.includes('return') || statusTextLower.includes('storno') || statusTextLower.includes('cancel') || statusTextLower.includes('refuz') || statusTextLower.includes('anulat');
    const isFailed = isFailedCode || isFailedText;

    // Clean up raw HTML tags and entities from statusText
    let cleanText = statusTextMatch ? statusTextMatch[1] : null;
    let externalTrackingUrl: string | null = null;

    if (cleanText) {
      const urlMatch = cleanText.match(/href=["'](https?:\/\/[^"']+)["']/i) || cleanText.match(/href=&quot;(https?:\/\/[^&]+)&quot;/i);
      if (urlMatch) {
        externalTrackingUrl = urlMatch[1];
      }
      cleanText = cleanText
        .replace(/&lt;[\s\S]*?&gt;/gi, ' ')
        .replace(/<[\s\S]*?>/gi, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&raquo;/g, '»')
        .replace(/\s+/g, ' ')
        .trim();
    }

    return {
      status: 'ok',
      statusCode: code,
      codeText: codeTextMatch ? codeTextMatch[1] : null,
      statusText: cleanText,
      trackingUrl: externalTrackingUrl,
      delivered: isDelivered,
      failed: isFailed,
      error: isFailed, // Ensure frontend renders red badge for cancelled/failed
      raw: responseText
    };
  } catch (error: any) {
    if (cleanId !== "0") {
      console.error("Packeta Status Check failed:", error);
    }
    throw error;
  }
}

/**
 * Cancels a packet in Packeta (uses <cancelPacket> XML tag)
 */
export async function cancelPacketaParcel(packetId: string) {
  const apiPassword = process.env.PACKETA_API_PASSWORD;
  
  if (!apiPassword) {
    throw new Error("Missing PACKETA_API_PASSWORD environment variable");
  }

  const cleanId = String(packetId).trim();
  const xmlBody = `
<cancelPacket>
    <apiPassword>${escapeXml(apiPassword)}</apiPassword>
    <packetId>${escapeXml(cleanId)}</packetId>
</cancelPacket>`.trim();

  try {
    const response = await fetch(PACKETA_XML_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/xml",
      },
      body: xmlBody,
    });

    const responseText = await response.text();

    if (responseText.includes('<status>fault</status>')) {
      const faultMatch = responseText.match(/<string>([\s\S]*?)<\/string>/) || responseText.match(/<faultString>([\s\S]*?)<\/faultString>/);
      console.warn("Packeta Cancel warning:", faultMatch ? faultMatch[1] : "Eroare anulare Packeta");
      return false; // Don't block local reset
    }

    return true;
  } catch (error: any) {
    console.error("Packeta Cancel failed:", error);
    return false; // Don't block local reset
  }
}

/**
 * Retrieves the external courier tracking number (e.g. Sameday, FAN Courier, Cargus AWB)
 * from Packeta for a given packetId.
 */
export async function getPacketCourierNumber(packetId: string): Promise<string | null> {
  const apiPassword = process.env.PACKETA_API_PASSWORD;
  if (!apiPassword) {
    throw new Error("Missing PACKETA_API_PASSWORD environment variable");
  }

  const cleanId = String(packetId).replace(/^Z/i, '').trim();
  const xmlBody = `
<packetCourierNumber>
    <apiPassword>${escapeXml(apiPassword)}</apiPassword>
    <packetId>${escapeXml(cleanId)}</packetId>
</packetCourierNumber>`.trim();

  try {
    const response = await fetch(PACKETA_XML_URL, {
      method: "POST",
      headers: { "Content-Type": "application/xml" },
      body: xmlBody,
    });

    const responseText = await response.text();
    if (responseText.includes('<status>fault</status>')) {
      console.warn(`[PACKETA] packetCourierNumber returned fault for packet ${cleanId}:`, responseText.substring(0, 300));
      return null;
    }

    const resultMatch = responseText.match(/<result>([\s\S]*?)<\/result>/);
    const courierNumber = resultMatch ? resultMatch[1].trim() : null;
    return courierNumber || null;
  } catch (err) {
    console.warn(`[PACKETA] getPacketCourierNumber network failed for ${cleanId}:`, err);
    return null;
  }
}

/**
 * Fetches the courier number with retries in case the courier gateway takes a moment to assign the AWB.
 */
export async function fetchPacketCourierNumberWithRetry(
  packetId: string, 
  maxRetries = 3, 
  delayMs = 600
): Promise<string | null> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const courierNum = await getPacketCourierNumber(packetId);
    if (courierNum) return courierNum;
    if (attempt < maxRetries) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  return null;
}

/**
 * Retrieves the official carrier label PDF (Sameday / FAN Courier / Cargus) via Packeta
 */
export async function getPacketCourierLabelPdf(packetId: string, courierNumber: string): Promise<Buffer> {
  const apiPassword = process.env.PACKETA_API_PASSWORD;
  if (!apiPassword) {
    throw new Error("Missing PACKETA_API_PASSWORD environment variable");
  }

  const cleanId = String(packetId).replace(/^Z/i, '').trim();
  const cleanCourierNumber = String(courierNumber).trim();

  const xmlBody = `
<packetCourierLabelPdf>
    <apiPassword>${escapeXml(apiPassword)}</apiPassword>
    <packetId>${escapeXml(cleanId)}</packetId>
    <courierNumber>${escapeXml(cleanCourierNumber)}</courierNumber>
</packetCourierLabelPdf>`.trim();

  const response = await fetch(PACKETA_XML_URL, {
    method: "POST",
    headers: { "Content-Type": "application/xml" },
    body: xmlBody,
  });

  const responseText = await response.text();

  if (responseText.includes('<status>fault</status>')) {
    const faultMatch = responseText.match(/<string>([\s\S]*?)<\/string>/) || responseText.match(/<faultString>([\s\S]*?)<\/faultString>/);
    throw new Error(faultMatch ? faultMatch[1] : "Eroare la obținerea etichetei de curier");
  }

  const resultMatch = responseText.match(/<result>([\s\S]*?)<\/result>/) || responseText.match(/<pdf>([\s\S]*?)<\/pdf>/);
  if (!resultMatch) {
    throw new Error("Răspunsul Packeta nu conține PDF-ul");
  }

  const base64Pdf = resultMatch[1].trim();
  return Buffer.from(base64Pdf, 'base64');
}

/**
 * Retrieves the AWB PDF from Packeta.
 * Prioritizes the official direct courier label (Sameday, FAN Courier, Cargus) if available,
 * and falls back to standard Packeta packet label if needed.
 */
export async function getPacketaAwbPdf(packetIdOrBarcode: string, courierNumber?: string | null): Promise<Buffer> {
  const apiPassword = process.env.PACKETA_API_PASSWORD;
  if (!apiPassword) {
    throw new Error("Missing PACKETA_API_PASSWORD environment variable");
  }

  const cleanId = String(packetIdOrBarcode).replace(/^Z/i, '').trim();

  // 1. If we have or can obtain the direct courier number, try to fetch the official courier shipping label
  let effectiveCourierNumber = courierNumber ? courierNumber.trim() : null;
  if (!effectiveCourierNumber && /^\d+$/.test(cleanId)) {
    try {
      effectiveCourierNumber = await getPacketCourierNumber(cleanId);
    } catch {
      // Continue to fallback
    }
  }

  if (effectiveCourierNumber && /^\d+$/.test(cleanId)) {
    try {
      const courierPdf = await getPacketCourierLabelPdf(cleanId, effectiveCourierNumber);
      if (courierPdf && courierPdf.length > 500) {
        return courierPdf;
      }
    } catch (courierPdfErr) {
      console.warn(`[PACKETA] Courier label PDF retrieval failed, falling back to standard label:`, courierPdfErr);
    }
  }

  // 2. Standard Packeta packetLabelPdf fallback
  const xmlBody = `
<packetLabelPdf>
    <apiPassword>${escapeXml(apiPassword)}</apiPassword>
    <packetId>${escapeXml(cleanId)}</packetId>
    <format>A6 on A6</format>
    <offset>0</offset>
</packetLabelPdf>`.trim();

  try {
    const response = await fetch(PACKETA_XML_URL, {
      method: "POST",
      headers: { "Content-Type": "application/xml" },
      body: xmlBody,
    });
    
    const responseText = await response.text();

    if (responseText.includes('<status>fault</status>')) {
      const faultMatch = responseText.match(/<string>([\s\S]*?)<\/string>/) || responseText.match(/<faultString>([\s\S]*?)<\/faultString>/);
      throw new Error(faultMatch ? faultMatch[1] : "Eroare la obținerea PDF-ului Packeta");
    }

    const resultMatch = responseText.match(/<result>([\s\S]*?)<\/result>/) || responseText.match(/<pdf>([\s\S]*?)<\/pdf>/);
    if (!resultMatch) {
      throw new Error("Răspunsul Packeta nu conține PDF-ul");
    }

    const base64Pdf = resultMatch[1].trim();
    return Buffer.from(base64Pdf, 'base64');
  } catch (error: any) {
    console.error("Packeta PDF generation failed:", error);
    throw error;
  }
}

