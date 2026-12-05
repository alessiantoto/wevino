/**
 * NETOPIA PAYMENTS (REST API v2) Integration
 * Official Documentation: https://netopia-system.stoplight.io/docs/payments-api/d85c6f3d36ce1-create-a-payment-card-start
 */

export interface NetopiaCustomer {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  city?: string;
  state?: string;
  address?: string;
  postalCode?: string;
  country?: string;
}

export interface StartNetopiaPaymentParams {
  orderId: string;
  amount: number;
  currency: string;
  description: string;
  customer: NetopiaCustomer;
  billingAddress?: {
    email: string;
    phone: string;
    firstName: string;
    lastName: string;
    city: string;
    county: string;
    address: string;
    country: string;
    postalCode?: string;
  };
  shippingAddress?: {
    email: string;
    phone: string;
    firstName: string;
    lastName: string;
    city: string;
    county: string;
    address: string;
    country: string;
    postalCode?: string;
  };
  locale?: string;
  baseUrl?: string;
}

export interface NetopiaStartResponse {
  success: boolean;
  paymentUrl?: string;
  ntpId?: string;
  error?: string;
  raw?: any;
}

/**
 * Sandbox este implicit; producția se activează doar cu NETOPIA_SANDBOX=false.
 * Toleră valori introduse în dashboard cu ghilimele/spații/majuscule ("false", " False ") — altfel
 * magazinul ar rămâne în sandbox cu chei live, iar plata cu cardul ar eșua.
 */
function isNetopiaSandbox(): boolean {
  const raw = String(process.env.NETOPIA_SANDBOX ?? "").trim().replace(/^["']|["']$/g, "").toLowerCase();
  return raw !== "false";
}

/**
 * Returns whether Netopia environment is configured
 */
export function isNetopiaConfigured(): boolean {
  return !!(process.env.NETOPIA_API_KEY && (process.env.NETOPIA_POS_SIGNATURE || process.env.NETOPIA_POS_SIGNATURE_RON));
}

/**
 * Initiates a card payment via Netopia REST API v2.
 * To obtain the paymentURL, only `type: "card"` is sent in the `instrument` field.
 */
export async function startNetopiaCardPayment(
  params: StartNetopiaPaymentParams
): Promise<NetopiaStartResponse> {
  const apiKey = process.env.NETOPIA_API_KEY;
  const currency = (params.currency || "RON").toUpperCase();
  
  // Alege POS Signature corect în funcție de monedă
  let posSignature = process.env.NETOPIA_POS_SIGNATURE;
  if (currency === "EUR" && process.env.NETOPIA_POS_SIGNATURE_EUR) {
    posSignature = process.env.NETOPIA_POS_SIGNATURE_EUR;
  } else if (currency === "RON" && process.env.NETOPIA_POS_SIGNATURE_RON) {
    posSignature = process.env.NETOPIA_POS_SIGNATURE_RON;
  }
  
  const isSandbox = isNetopiaSandbox(); // Default to sandbox unless explicitly set to false

  if (!apiKey || !posSignature) {
    console.error(`❌ [NETOPIA] Missing POS_SIGNATURE for currency ${currency} or API_KEY.`);
    return {
      success: false,
      error: `Configurarea Netopia Payments este incompletă pentru moneda ${currency}. Vă rugăm să configurați NETOPIA_API_KEY și semnătura POS (NETOPIA_POS_SIGNATURE_RON / NETOPIA_POS_SIGNATURE_EUR).`
    };
  }

  // Official Netopia REST API v2 endpoints
  const endpoint = isSandbox
    ? "https://secure.sandbox.netopia-payments.com/payment/card/start"
    : "https://secure.mobilpay.ro/pay/payment/card/start";

  // Determine site base URL for return/IPN endpoints
  const rawSiteUrl = (
    params.baseUrl ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://primeratop.ro"
  ).replace(/\/+$/, "");

  // In live production, Netopia server-to-server webhook can never reach localhost or 127.0.0.1
  const ipnBaseUrl = (!isSandbox && (rawSiteUrl.includes("localhost") || rawSiteUrl.includes("127.0.0.1")))
    ? "https://primeratop.ro"
    : rawSiteUrl;

  const locale = params.locale || "ro";
  const notifyUrl = `${ipnBaseUrl}/api/checkout/netopia/ipn`;
  const redirectUrl = `${rawSiteUrl}/${locale}/checkout/success?type=netopia&order_id=${encodeURIComponent(params.orderId)}`;
  const cancelUrl = `${rawSiteUrl}/${locale}/checkout?cancelled=1&order_id=${encodeURIComponent(params.orderId)}`;

  const billingInput = params.billingAddress || {
    email: params.customer.email,
    phone: params.customer.phone,
    firstName: params.customer.firstName,
    lastName: params.customer.lastName,
    city: params.customer.city || "Bucuresti",
    county: params.customer.state || params.customer.city || "Bucuresti",
    address: params.customer.address || "Adresa comanda",
    country: params.customer.country || "RO",
    postalCode: params.customer.postalCode || "010001"
  };

  const shippingInput = params.shippingAddress || billingInput;

  // Helper for ISO 3166-1 numeric country code
  const getNumericCountry = (code?: string): { code: number; name: string } => {
    const norm = (code || "RO").toUpperCase().trim();
    if (norm === "RO" || norm === "ROU" || norm === "ROMANIA" || norm === "ROMÂNIA") return { code: 642, name: "Romania" };
    if (norm === "MD" || norm === "MDA" || norm === "MOLDOVA") return { code: 498, name: "Moldova" };
    if (norm === "IT" || norm === "ITA" || norm === "ITALIA" || norm === "ITALY") return { code: 380, name: "Italy" };
    if (norm === "ES" || norm === "ESP" || norm === "SPAIN" || norm === "SPANIA") return { code: 724, name: "Spain" };
    if (norm === "DE" || norm === "DEU" || norm === "GERMANY" || norm === "GERMANIA") return { code: 276, name: "Germany" };
    if (norm === "FR" || norm === "FRA" || norm === "FRANCE" || norm === "FRANTA") return { code: 250, name: "France" };
    if (norm === "GB" || norm === "UK" || norm === "GBR") return { code: 826, name: "United Kingdom" };
    return { code: 642, name: "Romania" };
  };

  const billingCountry = getNumericCountry(billingInput.country);
  const shippingCountry = getNumericCountry(shippingInput.country);

  // Exact JSON payload according to official Netopia REST API v2 OpenAPI Specification
  const payload = {
    config: {
      notifyUrl,
      redirectUrl,
      language: locale === "ro" ? "ro" : "en"
    },
    payment: {
      options: {
        installments: 0,
        bonus: 0
      },
      instrument: {
        type: "card"
      }
    },
    order: {
      posSignature: posSignature,
      dateTime: new Date().toISOString(),
      description: params.description || `Comanda #${params.orderId} Primera Top`,
      orderID: params.orderId,
      amount: Number(params.amount.toFixed(2)),
      currency: currency,
      billing: {
        email: billingInput.email,
        phone: billingInput.phone,
        firstName: billingInput.firstName,
        lastName: billingInput.lastName,
        city: billingInput.city,
        state: billingInput.county,
        address: billingInput.address,
        country: billingCountry.code,
        countryName: billingCountry.name,
        postalCode: billingInput.postalCode || "010001"
      },
      shipping: {
        email: shippingInput.email,
        phone: shippingInput.phone,
        firstName: shippingInput.firstName,
        lastName: shippingInput.lastName,
        city: shippingInput.city,
        state: shippingInput.county,
        address: shippingInput.address,
        country: shippingCountry.code,
        countryName: shippingCountry.name,
        postalCode: shippingInput.postalCode || "010001"
      }
    }
  };

  console.log(`💳 [NETOPIA] Initiating card payment for order #${params.orderId} (${payload.order.amount} ${payload.order.currency})...`);
  console.log(`🌐 [NETOPIA] Endpoint: ${endpoint} (Sandbox: ${isSandbox})`);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": apiKey,
        "Accept": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const responseText = await response.text();
    let data: any = null;

    try {
      data = JSON.parse(responseText);
    } catch {
      console.error("❌ [NETOPIA] Non-JSON response received:", responseText);
      return {
        success: false,
        error: `Răspuns invalid primit de la serverul Netopia (Status ${response.status}).`,
        raw: responseText
      };
    }

    console.log(`📥 [NETOPIA] Response status: ${response.status}, Code: ${data?.code || data?.status}, Message: ${data?.message || 'N/A'}`);

    if (!response.ok) {
      console.error("❌ [NETOPIA API Error]:", data);
      
      const rawMsg = data?.message || data?.error || "";
      let userFriendlyMsg = rawMsg || `Eroare comunicare Netopia (${response.status})`;

      if (rawMsg.toLowerCase().includes("pos is not approved") || data?.code === "99") {
        userFriendlyMsg = "Contul Netopia (POS-ul asociat) este în curs de aprobare la Netopia Payments. Până la aprobarea finală a contractului/POS-ului în panoul Netopia, plățile reale cu cardul sunt blocate de către procesator.";
      } else if (response.status === 401 || rawMsg.toLowerCase().includes("unauthorized")) {
        userFriendlyMsg = "Autentificare eșuată la Netopia Payments. Verificați dacă API Key și POS Signature corespund mediului setat (Sandbox vs Producție).";
      }

      return {
        success: false,
        error: userFriendlyMsg,
        raw: data
      };
    }

    // Check paymentURL in response
    const paymentUrl = data?.payment?.paymentURL || data?.customerAction?.url || data?.paymentURL;
    const ntpId = data?.payment?.ntpID || data?.ntpID || data?.order?.ntpID;

    if (!paymentUrl) {
      console.error("❌ [NETOPIA] Response did not contain paymentURL:", data);
      return {
        success: false,
        error: data?.message || "Nu s-a putut obține linkul securizat de plată de la Netopia.",
        raw: data
      };
    }

    console.log(`✅ [NETOPIA] Payment URL generated successfully for order #${params.orderId}: ${paymentUrl}`);
    return {
      success: true,
      paymentUrl,
      ntpId,
      raw: data
    };
  } catch (err: any) {
    console.error("❌ [NETOPIA Network Exception]:", err);
    return {
      success: false,
      error: `Eroare de conexiune la serverul de plată Netopia: ${err.message || "fetch failed"}`
    };
  }
}

export interface NetopiaOperationStatusResult {
  success: boolean;
  ntpId: string;
  orderId?: string;
  status?: number;
  isPaid?: boolean;
  isFailed?: boolean;
  error?: string;
  raw?: any;
}

/**
 * Queries the real-time transaction status from Netopia REST API v2
 * using the ntpID assigned to the transaction.
 */
export async function getNetopiaOperationStatus(
  ntpId: string,
  currency: string = "RON"
): Promise<NetopiaOperationStatusResult> {
  const apiKey = process.env.NETOPIA_API_KEY;
  let posSignature = process.env.NETOPIA_POS_SIGNATURE;
  if (currency === "EUR" && process.env.NETOPIA_POS_SIGNATURE_EUR) {
    posSignature = process.env.NETOPIA_POS_SIGNATURE_EUR;
  } else if (currency === "RON" && process.env.NETOPIA_POS_SIGNATURE_RON) {
    posSignature = process.env.NETOPIA_POS_SIGNATURE_RON;
  }

  const isSandbox = isNetopiaSandbox();

  if (!apiKey || !posSignature || !ntpId) {
    return {
      success: false,
      ntpId,
      error: "Credențiale Netopia incomplete sau ntpID lipsă"
    };
  }

  const endpoint = isSandbox
    ? "https://secure.sandbox.netopia-payments.com/operation/status"
    : "https://secure.mobilpay.ro/pay/operation/status";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": apiKey,
        "Accept": "application/json"
      },
      body: JSON.stringify({
        posSignature,
        ntpID: ntpId
      })
    });

    if (!response.ok) {
      return {
        success: false,
        ntpId,
        error: `Netopia API status HTTP ${response.status}`
      };
    }

    const data = await response.json();
    const statusVal = data?.payment?.status;
    const errorCode = data?.error?.code;
    const orderId = data?.order?.orderID || data?.order?.orderId;

    const isPaid = (
      statusVal === 3 ||
      statusVal === 5 ||
      errorCode === "00" ||
      errorCode === "0"
    );

    const isFailed = (
      statusVal === 4 ||
      statusVal === 11 ||
      statusVal === 12 ||
      errorCode === "16" ||
      errorCode === "19" ||
      errorCode === "20" ||
      errorCode === "21"
    );

    return {
      success: true,
      ntpId,
      orderId,
      status: statusVal,
      isPaid,
      isFailed,
      raw: data
    };
  } catch (err: any) {
    return {
      success: false,
      ntpId,
      error: err.message || "Eroare interogare status Netopia"
    };
  }
}
