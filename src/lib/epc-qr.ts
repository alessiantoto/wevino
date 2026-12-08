import QRCode from "qrcode";

export interface EpcSepaQrInput {
  iban: string;
  bic?: string;
  beneficiary: string;
  amountEur: number;
  reference?: string;
  remittanceText?: string;
}

/**
 * Generates an official EPC069-12 SEPA Credit Transfer QR code as a PNG data URL.
 * Returns null if IBAN or beneficiary is missing or if amountEur <= 0.
 */
export async function generateEpcSepaQrDataUrl({
  iban,
  bic = "",
  beneficiary,
  amountEur,
  reference = "",
  remittanceText = "",
}: EpcSepaQrInput): Promise<string | null> {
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

  const lines = [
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
  ];

  const payload = lines.join("\n");

  return QRCode.toDataURL(payload, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 280,
    color: {
      dark: "#190D10",
      light: "#FFFFFF",
    },
  });
}
