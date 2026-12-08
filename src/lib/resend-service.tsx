import { Resend } from 'resend';
import { EmailTemplate } from '../components/email/EmailTemplate';
import { ReviewEmailTemplate } from '../components/email/ReviewEmailTemplate';
import { BroadcastEmailTemplate } from '../components/email/BroadcastEmailTemplate';
import { WelcomeDiscountEmail } from '../components/email/WelcomeDiscountEmail';
import { AwbEmailTemplate } from '../components/email/AwbEmailTemplate';
import { ReturnConfirmationEmail } from '../components/email/ReturnConfirmationEmail';
import { AffiliateApprovalEmail } from '../components/email/AffiliateApprovalEmail';
import * as React from 'react';
import { supabaseAdmin } from './supabase-admin';
import { getProductsServer } from '../app/actions/products';
import { getProductPrice } from '@/utils/pricing';
import { resolveItemImage } from './product-images';
import { generateInvoicePdf } from './invoice';
import { formatSenderAddress, getWeVinoFullConfig } from './wevino-settings';
import {
  type EmailLocale,
  EMAIL_SUBJECTS,
  INVOICE_FILE_WORD,
  localizedName,
  resolveEmailLocale,
  templateText,
} from './email-i18n';

const cleanEnvHeader = (val?: string) => (val || '').trim().replace(/^["']|["']$/g, '').trim();

export const resend = new Resend(cleanEnvHeader(process.env.RESEND_API_KEY) || 're_dummy_key_to_prevent_crash');
const rawFromEmail = cleanEnvHeader(process.env.RESEND_FROM_EMAIL);
/** Env override for the sender, otherwise the sender configured in Admin → Settings is used. */
export const DEFAULT_FROM_EMAIL = (rawFromEmail && rawFromEmail.includes('<') && rawFromEmail.includes('>'))
  ? rawFromEmail
  : 'WeVino <noreply@wevino.be>';
export const DEFAULT_REPLY_TO = cleanEnvHeader(process.env.RESEND_REPLY_TO) || 'jdeweghe@wevino.be';

/** Name used in greetings when the customer name is missing (per language). */
const FALLBACK_CUSTOMER_NAME: Record<EmailLocale, string> = {
  fr: 'cher client',
  nl: 'beste klant',
  en: 'there',
  de: 'lieber Kunde',
};

export async function logEmailToDb(
  recipient: string,
  subject: string,
  type: string,
  status: 'sent' | 'failed',
  errorMessage: string | null = null,
  metadata: any = {}
) {
  try {
    await supabaseAdmin.from('email_logs').insert([{
      recipient,
      subject,
      type,
      status,
      error_message: errorMessage,
      metadata
    }]);
  } catch (err) {
    console.error('Failed to log email:', err);
  }
}

/** Sender / reply-to / bcc resolved from the live business settings (editable in /admin/settings). */
async function getMailIdentity() {
  const biz = await getWeVinoFullConfig();
  return {
    biz,
    from: formatSenderAddress(biz),
    replyTo: biz.replyToEmail,
    bcc: biz.notificationEmail,
    siteUrl: biz.siteUrl,
  };
}

async function fetchTemplate(id: string) {
  const { data } = await supabaseAdmin.from('email_templates').select('*').eq('id', id).maybeSingle();
  return data;
}

function customerDisplayName(customer: any, locale: EmailLocale): string {
  const full = (customer?.name || `${customer?.firstName || ''} ${customer?.lastName || ''}`).trim();
  return full || FALLBACK_CUSTOMER_NAME[locale];
}

/**
 * SEND BROADCAST EMAIL (CAMPAIGNS)
 * Handles sending a marketing email to a list of recipients.
 */
export async function sendBroadcastBatch(
  recipients: string[],
  subject: string,
  content: {
    title: string;
    message: string;
    ctaText?: string;
    ctaLink?: string;
    imageUrl?: string;
    locale: EmailLocale;
  }
) {
  console.log(`📡 [MAIL SERVICE] Broadcasting individually to ${recipients.length} recipients...`);
  try {
    const { from, replyTo } = await getMailIdentity();
    const resolvedLocale = resolveEmailLocale(content.locale);

    // Send individually via Resend batch API so recipients never see each other's emails (GDPR)
    // and every email carries a personalized HMAC-signed unsubscribe link.
    const payloads = recipients.map((recipientEmail) => ({
      from,
      reply_to: replyTo,
      to: [recipientEmail],
      subject,
      react: (
        <BroadcastEmailTemplate
          title={content.title}
          message={content.message}
          ctaText={content.ctaText}
          ctaLink={content.ctaLink}
          imageUrl={content.imageUrl}
          locale={resolvedLocale}
          userEmail={recipientEmail}
        />
      ),
    }));

    const result =
      payloads.length === 1
        ? await resend.emails.send(payloads[0])
        : await resend.batch.send(payloads);

    if (result.error) {
      console.error('❌ [MAIL SERVICE] Broadcast Batch FAILED:', result.error);
      await logEmailToDb(recipients.join(','), subject, 'broadcast', 'failed', result.error.message, { content });
      throw result.error;
    }

    await logEmailToDb(recipients.join(','), subject, 'broadcast', 'sent', null, { content, recipientCount: recipients.length });
    return result.data;
  } catch (err) {
    console.error('❌ [MAIL SERVICE] Broadcast Error:', err instanceof Error ? err.message : err);
    await logEmailToDb(recipients.join(','), subject, 'broadcast', 'failed', err instanceof Error ? err.message : String(err), { content });
    throw err;
  }
}

export async function sendWelcomeEmail(
  to: string,
  customerName: string,
  localeInput: string
) {
  const locale = resolveEmailLocale(localeInput);
  try {
    const template = await fetchTemplate('welcome-discount');

    // Dynamic coupon configuration: prefer welcome_email_coupon (Admin -> Emails), then popup_config
    const [{ data: welcomeSetting }, { data: popupSetting }] = await Promise.all([
      supabaseAdmin
        .from('store_settings')
        .select('value')
        .eq('key', 'welcome_email_coupon')
        .maybeSingle(),
      supabaseAdmin
        .from('store_settings')
        .select('value')
        .eq('key', 'popup_config')
        .maybeSingle(),
    ]);

    const couponCode: string = String(
      welcomeSetting?.value || popupSetting?.value?.coupon_code || ''
    ).trim();
    const pdfUrl: string = popupSetting?.value?.pdf_url || '/api/wine-list';

    let couponValue = 0;
    let validWelcomeCode = '';
    if (couponCode) {
      const { data: couponData } = await supabaseAdmin
        .from('coupons')
        .select('code, value, is_active, starts_at, expires_at, usage_limit, used_count')
        .ilike('code', couponCode)
        .maybeSingle();
      const nowIso = new Date().toISOString();
      const isValid =
        Boolean(couponData && couponData.is_active) &&
        (!couponData?.starts_at || new Date(couponData.starts_at).toISOString() <= nowIso) &&
        (!couponData?.expires_at || new Date(couponData.expires_at).toISOString() >= nowIso) &&
        (!couponData?.usage_limit || Number(couponData.used_count ?? 0) < Number(couponData.usage_limit));
      if (isValid && couponData) {
        couponValue = Number(couponData.value) || 0;
        validWelcomeCode = couponData.code;
      }
    }

    const defaultSubject = validWelcomeCode && couponValue
      ? EMAIL_SUBJECTS.welcome[locale](couponValue)
      : EMAIL_SUBJECTS.welcomePlain[locale]();

    const subject = templateText(template, 'subject', locale) || defaultSubject;

    const { from, replyTo, siteUrl } = await getMailIdentity();
    const result = await resend.emails.send({
      from,
      reply_to: replyTo,
      to: [to],
      subject: subject,
      react: (
        <WelcomeDiscountEmail
          customerName={customerName}
          locale={locale}
          templateData={template}
          userEmail={to}
          baseUrl={siteUrl}
          couponCode={validWelcomeCode && couponValue ? validWelcomeCode : ''}
          couponValue={couponValue}
          pdfUrl={pdfUrl}
        />
      ),
    });

    if (result.error) {
      await logEmailToDb(to, subject, 'welcome-discount', 'failed', result.error.message, { customerName, locale });
      throw result.error;
    }
    
    await logEmailToDb(to, subject, 'welcome-discount', 'sent', null, { customerName, locale });
    return result.data;
  } catch (err) {
    console.error('❌ [MAIL SERVICE] Welcome Email FAILED:', err instanceof Error ? err.message : err);
    await logEmailToDb(to, 'Welcome Email', 'welcome-discount', 'failed', err instanceof Error ? err.message : String(err), { customerName, locale });
    throw err;
  }
}

export async function sendReviewDiscountEmail(
  to: string,
  customerName: string,
  localeInput: string,
  couponCode: string,
  couponValue: number
) {
  const locale = resolveEmailLocale(localeInput);
  try {
    const template = await fetchTemplate('review-discount');

    const defaultSubject = EMAIL_SUBJECTS.reviewDiscount[locale](couponValue);
    const subject = templateText(template, 'subject', locale) || defaultSubject;

    const { from, replyTo, siteUrl } = await getMailIdentity();
    const result = await resend.emails.send({
      from,
      reply_to: replyTo,
      to: [to],
      subject: subject,
      react: (
        <WelcomeDiscountEmail
          customerName={customerName}
          locale={locale}
          templateData={template}
          userEmail={to}
          baseUrl={siteUrl}
          couponCode={couponCode}
          couponValue={couponValue}
          pdfUrl=""
          isReview={true}
        />
      ),
    });

    if (result.error) {
      await logEmailToDb(to, subject, 'review-discount', 'failed', result.error.message, { customerName, locale });
      throw result.error;
    }
    
    await logEmailToDb(to, subject, 'review-discount', 'sent', null, { customerName, locale });
    return result.data;
  } catch (err) {
    console.error('❌ [MAIL SERVICE] Review Discount Email FAILED:', err instanceof Error ? err.message : err);
    await logEmailToDb(to, 'Review Discount', 'review-discount', 'failed', err instanceof Error ? err.message : String(err), { customerName, locale });
    throw err;
  }
}

export async function sendOrderConfirmationEmail(
  to: string,
  orderData: any,
  invoiceBuffer?: Buffer
) {
  console.log(`📡 [MAIL SERVICE] Preparing confirmation email for: ${to}`);
  console.log(`📦 [MAIL SERVICE] Order ID: ${orderData.id}`);

  try {
    const locale = resolveEmailLocale(orderData.locale);
    const template = await fetchTemplate('order-confirmation');
    const { biz, from, replyTo, bcc, siteUrl } = await getMailIdentity();

    const defaultSubject = EMAIL_SUBJECTS.orderConfirmation[locale](String(orderData.id));
    const subject = (templateText(template, 'subject', locale) || '').replace(/\{\{id\}\}/gi, String(orderData.id)) || defaultSubject;

    let upsellProducts: any[] = [];
    try {
      const allProducts = await getProductsServer();
      const orderedIds = new Set((orderData.items || []).map((i: any) => i.id).filter(Boolean));
      upsellProducts = allProducts
        .filter((p: any) => !orderedIds.has(p.id))
        .slice(0, 2)
        .map((p: any) => ({
          ...p,
          image: p.image?.startsWith('http') ? p.image : `${siteUrl}${p.image}`
        }));
    } catch (e) {
      console.warn("Failed to fetch upsell products for email", e);
    }

    const IS_DEV = process.env.NODE_ENV === 'development';
    const actualRecipient = to;

    const rawItemsSum = (orderData.items || []).reduce(
      (sum: number, it: any) => sum + (Number(it.price) || 0) * (Number(it.quantity) || 1),
      0
    );
    const isAlreadyConverted = Math.abs(rawItemsSum - (Number(orderData.subtotal) || 0)) < 0.5;

    const getItemUnitPrice = (it: any) => {
      const rawPrice = Number(it.price) || 0;
      if (isAlreadyConverted) {
        return rawPrice;
      }
      return getProductPrice(rawPrice, orderData.currency);
    };

    const payload: any = {
      from,
      reply_to: replyTo,
      to: [actualRecipient],
      bcc: [bcc],
      subject: IS_DEV ? `[TEST → ${to}] ${subject}` : subject,
      react: (
        <EmailTemplate
          orderId={orderData.id}
          customerName={customerDisplayName(orderData.customer, locale) || biz.brandName}
          totalAmount={Number(orderData.total).toFixed(2)}
          locale={locale}
          baseUrl={siteUrl}
          currency={orderData.currency || 'EUR'}
          trackingNumber={orderData.trackingNumber}
          templateData={template}
          userEmail={to}
          items={(orderData.items || [])
            .filter((i: any) => !['priority-processing', 'gift-packaging', 'card-discount'].includes(i.id))
            .map((i: any) => {
            let name = localizedName(i.name, locale, 'WeVino');

            const variantRaw = i.selectedVariant?.name || i.variant || null;
            const variantStr = typeof variantRaw === 'object' && variantRaw !== null
              ? localizedName(variantRaw, locale, '')
              : (variantRaw || '');

            const hasVariantInName = variantStr && (
              name.includes(`(${variantStr})`) || 
              name.toLowerCase().includes(`(${variantStr.toLowerCase()})`)
            );

            if (variantStr && !hasVariantInName) {
              name = `${name} (${variantStr})`;
            }

            const itemImage = resolveItemImage({ ...i, name, variant: variantStr });
            const finalImage = itemImage.startsWith('/') ? `${siteUrl}${itemImage}` : itemImage;
            const unitPrice = getItemUnitPrice(i);

            return {
              name,
              slug: i.slug || "",
              quantity: i.quantity || 1,
              price: unitPrice.toFixed(2),
              image: finalImage
            };
          })}
          upsellProducts={upsellProducts}
          subtotal={orderData.subtotal}
          discount={orderData.discount || orderData.discount_total}
          cardDiscount={orderData.cardDiscount || orderData.carrier_metadata?.card_discount || 0}
          shipping={orderData.shipping}
          priorityProcessing={orderData.priorityProcessing}
          priorityCost={(orderData as any).priorityCost || (orderData as any).priorityProcessingAmount}
          giftPackaging={orderData.giftPackaging}
          giftCost={(orderData as any).giftCost || (orderData as any).giftPackagingAmount}
          giftMessage={orderData.giftMessage}
        />
      ),
    };

    if (!process.env.RESEND_API_KEY) {
      console.error('❌ [MAIL SERVICE] CRITICAL: RESEND_API_KEY is missing from environment variables!');
      throw new Error('RESEND_API_KEY not configured');
    }

    let finalInvoiceBuffer = invoiceBuffer;
    if (!finalInvoiceBuffer) {
      try {
        console.log(`📄 [MAIL SERVICE] Auto-generating invoice PDF for order #${orderData.id}...`);
        finalInvoiceBuffer = await generateInvoicePdf(orderData);
        console.log(`✅ [MAIL SERVICE] Auto-generated invoice PDF (${(finalInvoiceBuffer.length / 1024).toFixed(2)} KB)`);
      } catch (pdfErr) {
        console.warn('⚠️ [MAIL SERVICE] Could not auto-generate invoice PDF:', pdfErr);
      }
    }

    if (finalInvoiceBuffer && finalInvoiceBuffer.length > 0) {
      console.log(`📎 [MAIL SERVICE] Attaching invoice PDF (${(finalInvoiceBuffer.length / 1024).toFixed(2)} KB)...`);
      const customerName = (orderData.customer?.name || `${orderData.customer?.firstName || ''} ${orderData.customer?.lastName || ''}`).trim();
      const safeCustomerName = customerName.replace(/\s+/g, '_').normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const safeOrderId = String(orderData.id).replace(/[^a-zA-Z0-9_-]/g, '');
      
      payload.attachments = [
        {
          filename: `${INVOICE_FILE_WORD[locale]}-${safeOrderId}${safeCustomerName ? `-${safeCustomerName}` : ''}.pdf`,
          content: finalInvoiceBuffer,
        },
      ];
    } else {
      console.warn('⚠️ [MAIL SERVICE] No invoice buffer provided or generated, sending without attachment.');
    }

    console.log('📨 [MAIL SERVICE] Resend Payload Brief:', {
      to: payload.to,
      subject: payload.subject,
      itemsCount: orderData.items?.length,
      hasAttachment: !!payload.attachments,
    });

    const result = await resend.emails.send(payload);

    if (result.error) {
      console.error('❌ [MAIL SERVICE] Resend API REJECTION:', {
        error: result.error,
        orderId: orderData.id,
        recipient: to
      });
      await logEmailToDb(actualRecipient, payload.subject, 'order-confirmation', 'failed', result.error.message, { orderData });
      throw result.error;
    }

    console.log('✅ [MAIL SERVICE] Resend ACCEPTED:', {
      id: result.data?.id,
      orderId: orderData.id
    });
    
    await logEmailToDb(actualRecipient, payload.subject, 'order-confirmation', 'sent', null, { orderData });
    return result.data;
  } catch (err) {
    console.error('❌ [MAIL SERVICE] CRITICAL FLOW FAILURE:', {
      message: err instanceof Error ? err.message : err,
      orderId: orderData.id,
      stack: err instanceof Error ? err.stack?.substring(0, 300) : undefined
    });
    await logEmailToDb(to, 'Order Confirmation', 'order-confirmation', 'failed', err instanceof Error ? err.message : String(err), { orderData });
    throw err;
  }
}

export async function sendReviewEmail(
  to: string,
  orderData: any
) {
  console.log(`📡 [MAIL SERVICE] Sending Review Request for: ${to}`);

  try {
    const locale = resolveEmailLocale(orderData.locale);
    const template = await fetchTemplate('review-request');
    
    const subject = templateText(template, 'subject', locale) || EMAIL_SUBJECTS.reviewRequest[locale]();

    const { from, replyTo, siteUrl } = await getMailIdentity();
    const payload = {
      from,
      reply_to: replyTo,
      to: [to],
      subject: subject,
      react: (
        <ReviewEmailTemplate
          orderId={orderData.id}
          customerName={customerDisplayName(orderData.customer, locale)}
          locale={locale}
          baseUrl={siteUrl}
          items={orderData.items}
          templateData={template}
          userEmail={to}
        />
      ),
    };

    const result = await resend.emails.send(payload);

    if (result.error) {
      console.error('❌ [MAIL SERVICE] Review Resend API Error:', result.error);
      await logEmailToDb(to, subject, 'review-request', 'failed', result.error.message, { orderData });
      throw result.error;
    }

    await logEmailToDb(to, subject, 'review-request', 'sent', null, { orderData });
    return result.data;
  } catch (err) {
    console.error('❌ [MAIL SERVICE] Review Email FAILED:', err instanceof Error ? err.message : err);
    await logEmailToDb(to, 'Review Request', 'review-request', 'failed', err instanceof Error ? err.message : String(err), { orderData });
    throw err;
  }
}

export async function sendAwbTrackingEmail(
  to: string,
  orderData: any,
  trackingNumber: string,
  courier: string
) {
  console.log(`📡 [MAIL SERVICE] Sending AWB Tracking Email for: ${to}`);

  try {
    const locale = resolveEmailLocale(orderData.locale);
    const templateData = await fetchTemplate('awb-tracking');

    const subject = (templateText(templateData, 'subject', locale) || '').replace(/\{\{id\}\}/gi, String(orderData.id))
      || EMAIL_SUBJECTS.shipped[locale](String(orderData.id));

    const { from, replyTo, bcc, siteUrl } = await getMailIdentity();

    const payload: any = {
      from,
      reply_to: replyTo,
      to: [to],
      bcc: [bcc],
      subject: subject,
      react: (
        <AwbEmailTemplate
          orderId={orderData.id}
          customerName={customerDisplayName(orderData.customer, locale)}
          trackingNumber={trackingNumber}
          courier={courier}
          locale={locale}
          baseUrl={siteUrl}
          userEmail={to}
          templateData={templateData}
        />
      ),
    };

    const result = await resend.emails.send(payload);

    if (result.error) {
      console.error('❌ [MAIL SERVICE] AWB Tracking Resend API Error:', result.error);
      await logEmailToDb(to, subject, 'awb-tracking', 'failed', result.error.message, { orderData, trackingNumber, courier });
      throw result.error;
    }

    await logEmailToDb(to, subject, 'awb-tracking', 'sent', null, { orderData, trackingNumber, courier });
    return result.data;
  } catch (err) {
    console.error('❌ [MAIL SERVICE] AWB Tracking Email FAILED:', err instanceof Error ? err.message : err);
    await logEmailToDb(to, 'AWB Tracking', 'awb-tracking', 'failed', err instanceof Error ? err.message : String(err), { orderData, trackingNumber, courier });
    throw err;
  }
}

export async function sendReturnConfirmationEmail(
  to: string,
  orderId: string,
  customerName: string,
  localeInput: string
) {
  console.log(`📡 [MAIL SERVICE] Sending Return Confirmation Email for: ${to}`);
  const locale = resolveEmailLocale(localeInput);

  try {
    const templateData = await fetchTemplate('return-confirmation');

    const subject = (templateText(templateData, 'subject', locale) || '').replace(/\{\{id\}\}/gi, String(orderId))
      || EMAIL_SUBJECTS.returnReceived[locale](String(orderId));

    const { from, replyTo, bcc, siteUrl } = await getMailIdentity();

    const payload: any = {
      from,
      reply_to: replyTo,
      to: [to],
      bcc: [bcc],
      subject: subject,
      react: (
        <ReturnConfirmationEmail
          orderId={orderId}
          customerName={customerName || FALLBACK_CUSTOMER_NAME[locale]}
          locale={locale}
          baseUrl={siteUrl}
          userEmail={to}
          templateData={templateData}
        />
      ),
    };

    const result = await resend.emails.send(payload);

    if (result.error) {
      console.error('❌ [MAIL SERVICE] Return Confirmation Resend API Error:', result.error);
      await logEmailToDb(to, subject, 'return-confirmation', 'failed', result.error.message, { orderId, customerName, locale });
      throw result.error;
    }

    await logEmailToDb(to, subject, 'return-confirmation', 'sent', null, { orderId, customerName, locale });
    return result.data;
  } catch (err) {
    console.error('❌ [MAIL SERVICE] Return Confirmation Email FAILED:', err instanceof Error ? err.message : err);
    await logEmailToDb(to, 'Return Confirmation', 'return-confirmation', 'failed', err instanceof Error ? err.message : String(err), { orderId, customerName, locale });
    throw err;
  }
}

async function sendAffiliateMail(
  kind: 'affiliate-approval' | 'affiliate-update',
  email: string,
  name: string,
  code: string,
  localeInput: string,
  loginUrl: string,
  commission: number
) {
  const locale = resolveEmailLocale(localeInput);
  const isUpdate = kind === 'affiliate-update';
  const subject = isUpdate
    ? EMAIL_SUBJECTS.affiliateUpdated[locale]()
    : EMAIL_SUBJECTS.affiliateApproved[locale]();

  console.log(`📡 [MAIL SERVICE] Sending ${kind} to ${email}`);

  try {
    const { from, replyTo } = await getMailIdentity();
    const result = await resend.emails.send({
      from,
      reply_to: replyTo,
      to: email,
      subject,
      react: (
        <AffiliateApprovalEmail
          name={name}
          code={code}
          locale={locale}
          loginUrl={loginUrl}
          commission={commission}
          isUpdate={isUpdate}
        />
      ),
    });

    if (result.error) {
      console.error(`❌ [MAIL SERVICE] ${kind} FAILED:`, result.error);
      await logEmailToDb(email, subject, kind, 'failed', result.error.message, { name, code, locale, loginUrl, commission });
      throw result.error;
    }

    console.log(`✅ [MAIL SERVICE] ${kind} sent to ${email}`);
    await logEmailToDb(email, subject, kind, 'sent', null, { name, code, locale, loginUrl, commission });
    return { success: true, id: result.data?.id };
  } catch (error) {
    console.error('❌ [MAIL SERVICE] Exception:', error);
    await logEmailToDb(email, kind, kind, 'failed', error instanceof Error ? error.message : String(error), { name, code, locale, loginUrl, commission });
    throw error;
  }
}

/** SEND AFFILIATE APPROVAL EMAIL */
export async function sendAffiliateApprovalEmail(
  email: string,
  name: string,
  code: string,
  locale: string,
  loginUrl: string,
  commission: number
) {
  return sendAffiliateMail('affiliate-approval', email, name, code, locale, loginUrl, commission);
}

/** SEND AFFILIATE UPDATE EMAIL */
export async function sendAffiliateUpdateEmail(
  email: string,
  name: string,
  code: string,
  locale: string,
  loginUrl: string,
  commission: number
) {
  return sendAffiliateMail('affiliate-update', email, name, code, locale, loginUrl, commission);
}
