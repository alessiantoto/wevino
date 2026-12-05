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
    (reference || "").trim().slice(0, 35),
    (remittanceText || "").trim().slice(0, 140),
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
