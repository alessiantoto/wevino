import crypto from "crypto";
import QRCode from "qrcode";

export interface EpcSepaQrInput {
  iban: string;
  bic?: string;
  beneficiary: string;
  amountEur: number;
  reference?: string;
  remittanceText?: string;
}

const SEPA_QR_OPTIONS = {
  errorCorrectionLevel: "M" as const,
  margin: 2,
  width: 280,
  color: {
    dark: "#190D10",
    light: "#FFFFFF",
  },
};

function getSepaQrHmacSecret(): string {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.CSRF_SECRET ||
    "wevino-epc-qr-hmac-v1"
  );
}

/**
 * Deterministic HMAC signature for orderRef so public /api/sepa-qr requests
 * cannot enumerate arbitrary orders.
 */
export function signSepaQrOrderRef(orderRef: string): string {
  const clean = String(orderRef || "").trim();
  return crypto
    .createHmac("sha256", getSepaQrHmacSecret())
    .update(`sepa-qr:${clean}`)
    .digest("hex")
    .slice(0, 24);
}

export function verifySepaQrToken(orderRef: string, token: string): boolean {
  const cleanRef = String(orderRef || "").trim();
  const cleanToken = String(token || "").trim();
  if (!cleanRef || !cleanToken || cleanToken.length !== 24) return false;
  const expected = signSepaQrOrderRef(cleanRef);
  try {
    return crypto.timingSafeEqual(Buffer.from(cleanToken), Buffer.from(expected));
  } catch {
    return false;
  }
}

export function buildEpcSepaPayload({
  iban,
  bic = "",
  beneficiary,
  amountEur,
  reference = "",
  remittanceText = "",
}: EpcSepaQrInput): string | null {
  const cleanIban = (iban || "").replace(/\s+/g, "").toUpperCase();
  const cleanBeneficiary = (beneficiary || "").trim();

  if (
    !cleanIban ||
    !cleanBeneficiary ||
    typeof amountEur !== "number" ||
    !Number.isFinite(amountEur) ||
    amountEur <= 0
  ) {
    return null;
  }

  const cleanReference = (reference || "").trim();
  const isStrictIso11649 = /^RF\d{2}[A-Z0-9]{1,21}$/i.test(cleanReference);

  // EPC069-12 Section 4: Field 10 (Structured Reference) and Field 11 (Unstructured Text)
  // are mutually exclusive; Field 10 only accepts ISO 11649 RF... references.
  // Belgian banking apps (KBC, Belfius, BNP Paribas Fortis, ING) reject QR codes if both are set
  // or if an unstructured string like "WV-2026-0001" is placed in Field 10.
  const structuredRef = isStrictIso11649 ? cleanReference.toUpperCase().slice(0, 35) : "";
  const unstructuredText = isStrictIso11649
    ? ""
    : ((remittanceText || cleanReference).trim()).slice(0, 140);

  return [
    "BCD",
    "002",
    "1",
    "SCT",
    (bic || "").trim().toUpperCase(),
    cleanBeneficiary.slice(0, 70),
    cleanIban,
    `EUR${amountEur.toFixed(2)}`,
    "",
    structuredRef,
    unstructuredText,
  ].join("\n");
}

/**
 * Generates an official EPC069-12 SEPA Credit Transfer QR code as a PNG data URL.
 * Returns null if IBAN or beneficiary is missing or if amountEur <= 0.
 */
export async function generateEpcSepaQrDataUrl(
  input: EpcSepaQrInput
): Promise<string | null> {
  const payload = buildEpcSepaPayload(input);
  if (!payload) return null;
  return QRCode.toDataURL(payload, SEPA_QR_OPTIONS);
}

/**
 * Generates an official EPC069-12 SEPA Credit Transfer QR code as a PNG Buffer.
 */
export async function generateEpcSepaQrBuffer(
  input: EpcSepaQrInput
): Promise<Buffer | null> {
  const payload = buildEpcSepaPayload(input);
  if (!payload) return null;
  return QRCode.toBuffer(payload, SEPA_QR_OPTIONS);
}
