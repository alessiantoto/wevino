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
import { getSiteSetting } from '../app/actions/settings';

const cleanEnvHeader = (val?: string) => (val || '').trim().replace(/^["']|["']$/g, '').trim();

export const resend = new Resend(cleanEnvHeader(process.env.RESEND_API_KEY) || 're_dummy_key_to_prevent_crash');
const rawFromEmail = cleanEnvHeader(process.env.RESEND_FROM_EMAIL);
export const DEFAULT_FROM_EMAIL = (rawFromEmail && rawFromEmail.includes('<') && rawFromEmail.includes('>')) 
  ? rawFromEmail 
  : 'Primera Top <noreply@primeratop.ro>';
export const DEFAULT_REPLY_TO = cleanEnvHeader(process.env.RESEND_REPLY_TO) || 'office@primeratop.ro';

async function logEmailToDb(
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
/**
 * SEND BROADCAST EMAIL (CAMPAIGNS)
 * Handles sending a marketing email to a list of recipients.
 * Optimized for marketing broadcasts.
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
    locale: 'ro' | 'en';
  }
) {
  console.log(`📡 [MAIL SERVICE] Broadcasting to ${recipients.length} recipients...`);
  try {
    const result = await resend.emails.send({
      from: DEFAULT_FROM_EMAIL,
      reply_to: DEFAULT_REPLY_TO,
      to: recipients,
      subject: subject,
      react: (
        <BroadcastEmailTemplate
          title={content.title}
          message={content.message}
          ctaText={content.ctaText}
          ctaLink={content.ctaLink}
          imageUrl={content.imageUrl}
          locale={content.locale}
          userEmail={recipients.join(', ')}
        />
      ),
    });

    if (result.error) {
      console.error('❌ [MAIL SERVICE] Broadcast Batch FAILED:', result.error);
      await logEmailToDb(recipients.join(','), subject, 'broadcast', 'failed', result.error.message, { content });
      throw result.error;
    }

    await logEmailToDb(recipients.join(','), subject, 'broadcast', 'sent', null, { content });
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
  locale: 'ro' | 'en'
) {
  try {
    const { data: template } = await supabaseAdmin.from('email_templates').select('*').eq('id', 'welcome-discount').maybeSingle();

    // Fetch dynamic popup configuration (coupon code + PDF url)
    const { data: popupSetting } = await supabaseAdmin
      .from('store_settings')
      .select('value')
      .eq('key', 'popup_config')
      .maybeSingle();

    const couponCode = popupSetting?.value?.coupon_code || 'PRIMERA5';
    const pdfUrl = popupSetting?.value?.pdf_url || '/guides/ghid-uleiuri-primera.pdf';

    const { data: couponData } = await supabaseAdmin
      .from('coupons')
      .select('value')
      .eq('code', couponCode)
      .maybeSingle();
    const couponValue = couponData?.value || 5;

    const defaultSubject = locale === 'en' 
      ? `Your Welcome Gift: ${couponValue}% Discount & Recipe Guide`
      : `Cadoul tău: ${couponValue}% Reducere & Ghid de Rețete Culinare`;
      
    const subject = template ? (locale === 'en' ? template.subject_en : template.subject_ro) || defaultSubject : defaultSubject;

    const result = await resend.emails.send({
      from: DEFAULT_FROM_EMAIL,
      reply_to: DEFAULT_REPLY_TO,
      to: [to],
      subject: subject,
      react: (
        <WelcomeDiscountEmail
          customerName={customerName}
          locale={locale}
          templateData={template}
          userEmail={to}
          couponCode={couponCode}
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
  locale: 'ro' | 'en',
  couponCode: string,
  couponValue: number
) {
  try {
    const { data: template } = await supabaseAdmin.from('email_templates').select('*').eq('id', 'review-discount').single();

    const defaultSubject = locale === 'en' 
      ? `Thank you for your review! Here is your 10% discount`
      : `Mulțumim pentru recenzie! Iată reducerea ta de 10%`;
      
    const subject = template ? (locale === 'en' ? template.subject_en : template.subject_ro) || defaultSubject : defaultSubject;

    const result = await resend.emails.send({
      from: DEFAULT_FROM_EMAIL,
      reply_to: DEFAULT_REPLY_TO,
      to: [to],
      subject: subject,
      react: (
        <WelcomeDiscountEmail
          customerName={customerName}
          locale={locale}
          templateData={template}
          userEmail={to}
          couponCode={couponCode}
          couponValue={couponValue}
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
    const locale = orderData.locale || 'ro';
    const { data: template } = await supabaseAdmin.from('email_templates').select('*').eq('id', 'order-confirmation').single();

    const defaultSubject = locale === 'en' 
      ? `Order #${orderData.id} Confirmed - Welcome to the Primera Top family!`
      : `Comanda ta Primera Top #${orderData.id} a fost confirmată!`;
      
    const subject = template ? (locale === 'en' ? template.subject_en : template.subject_ro)?.replace('{{id}}', orderData.id) || defaultSubject : defaultSubject;

    let upsellProducts: any[] = [];
    try {
      const allProducts = await getProductsServer();
      const orderedIds = new Set((orderData.items || []).map((i: any) => i.id).filter(Boolean));
      const SUPABASE_BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://primeratop.ro';
      upsellProducts = allProducts
        .filter((p: any) => !orderedIds.has(p.id))
        .slice(0, 2)
        .map((p: any) => ({
          ...p,
          image: p.image?.startsWith('http') ? p.image : `${SUPABASE_BASE}${p.image}`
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
      if (orderData.currency === 'RON' || isAlreadyConverted) {
        return rawPrice;
      }
      return getProductPrice(rawPrice, orderData.currency);
    };

    const notificationEmail = await getSiteSetting('notification_email').catch(() => null) || 'office@primeratop.ro';

    const payload: any = {
      from: DEFAULT_FROM_EMAIL,
      reply_to: DEFAULT_REPLY_TO,
      to: [actualRecipient],
      bcc: [notificationEmail],


      replyTo: DEFAULT_REPLY_TO,
      subject: IS_DEV ? `[TEST → ${to}] ${subject}` : subject,
      react: (
        <EmailTemplate
          orderId={orderData.id}
          customerName={orderData.customer.name || `${orderData.customer.firstName || ''} ${orderData.customer.lastName || ''}`.trim() || 'Primera Top'}
          totalAmount={Number(orderData.total).toFixed(2)}
          locale={locale}
          currency={orderData.currency}
          trackingNumber={orderData.trackingNumber}
          templateData={template}
          userEmail={to}
          items={(orderData.items || [])
            .filter((i: any) => !['priority-processing', 'gift-packaging', 'card-discount'].includes(i.id))
            .map((i: any) => {
            let name = typeof i.name === 'object'
              ? (i.name[locale] || i.name['ro'] || i.name['en'] || 'Produs')
              : (i.name || 'Produs');

            const variantRaw = i.selectedVariant?.name || i.variant || null;
            const variantStr = typeof variantRaw === 'object' && variantRaw !== null
              ? (variantRaw[locale] || variantRaw['ro'] || variantRaw['en'] || Object.values(variantRaw as any)[0] || '')
              : (variantRaw || '');

            const hasVariantInName = variantStr && (
              name.includes(`(${variantStr})`) || 
              name.toLowerCase().includes(`(${variantStr.toLowerCase()})`)
            );

            if (variantStr && !hasVariantInName) {
              name = `${name} (${variantStr})`;
            }

            const itemImage = resolveItemImage({ ...i, name, variant: variantStr });
            const finalImage = itemImage.startsWith('/') ? `https://primeratop.ro${itemImage}` : itemImage;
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
          cardDiscount={orderData.cardDiscount || orderData.carrier_metadata?.card_discount || (['netopia', 'online'].includes(orderData.paymentMethod) ? 5 : 0)}
          shipping={orderData.shipping}
          priorityProcessing={orderData.priorityProcessing}
          priorityCost={(orderData as any).priorityCost || (orderData as any).priorityProcessingAmount || 6.90}
          giftPackaging={orderData.giftPackaging}
          giftCost={(orderData as any).giftCost || (orderData as any).giftPackagingAmount || 14.90}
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
          filename: `Factura-${safeOrderId}${safeCustomerName ? `-${safeCustomerName}` : ''}.pdf`,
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
      hasAttachment: !!invoiceBuffer,
      attachmentSize: invoiceBuffer?.length || 0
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
    const { data: template } = await supabaseAdmin.from('email_templates').select('*').eq('id', 'review-request').single();
    
    const defaultSubject = orderData.locale === 'en' 
      ? `How was your experience with Primera Top?`
      : `Cum a fost experiența ta cu produsele Primera Top?`;
      
    const subject = template ? (orderData.locale === 'en' ? template.subject_en : template.subject_ro) || defaultSubject : defaultSubject;

    const payload = {
      from: DEFAULT_FROM_EMAIL,
      reply_to: DEFAULT_REPLY_TO,
      to: [to],
      subject: subject,
      react: (
        <ReviewEmailTemplate
          orderId={orderData.id}
          customerName={orderData.customer.name}
          locale={orderData.locale}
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
  courier: 'sameday' | 'packeta'
) {
  console.log(`📡 [MAIL SERVICE] Sending AWB Tracking Email for: ${to}`);

  try {
    const locale = orderData.locale || 'ro';
    
    // Fetch template from Supabase
    const { data: templateData } = await supabaseAdmin
      .from('email_templates')
      .select('*')
      .eq('id', 'awb-tracking')
      .single();

    const subjectText = locale === 'en' ? templateData?.subject_en : templateData?.subject_ro;
    let subject = subjectText || (locale === 'en' 
      ? `Your Primera Top Order #${orderData.id} has been shipped!`
      : `Comanda ta Primera Top #${orderData.id} a fost expediată!`);
      
    subject = subject.replace('{{id}}', String(orderData.id));

    const notificationEmail = await getSiteSetting('notification_email').catch(() => null) || 'office@primeratop.ro';

    const payload: any = {
      from: DEFAULT_FROM_EMAIL,
      reply_to: DEFAULT_REPLY_TO,
      to: [to],
      bcc: [notificationEmail],
      subject: subject,
      react: (
        <AwbEmailTemplate
          orderId={orderData.id}
          customerName={orderData.customer.name || `${orderData.customer.firstName || ''} ${orderData.customer.lastName || ''}`.trim() || 'Primera Top'}
          trackingNumber={trackingNumber}
          courier={courier}
          locale={locale}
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
  locale: 'ro' | 'en'
) {
  console.log(`📡 [MAIL SERVICE] Sending Return Confirmation Email for: ${to}`);

  try {
    const { data: templateData } = await supabaseAdmin
      .from('email_templates')
      .select('*')
      .eq('id', 'return-confirmation')
      .single();

    const subjectText = locale === 'en' ? templateData?.subject_en : templateData?.subject_ro;
    let subject = subjectText || (locale === 'en' 
      ? `We received your return request for order ${orderId}`
      : `Am primit cererea ta de retur pentru comanda ${orderId}`);
      
    subject = subject.replace('{{id}}', String(orderId));

    const notificationEmail = await getSiteSetting('notification_email').catch(() => null) || 'office@primeratop.ro';

    const payload: any = {
      from: DEFAULT_FROM_EMAIL,
      reply_to: DEFAULT_REPLY_TO,
      to: [to],
      bcc: [notificationEmail],
      subject: subject,
      react: (
        <ReturnConfirmationEmail
          orderId={orderId}
          customerName={customerName}
          locale={locale}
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

/**
 * SEND AFFILIATE APPROVAL EMAIL
 */
export async function sendAffiliateApprovalEmail(
  email: string,
  name: string,
  code: string,
  locale: 'ro' | 'en',
  loginUrl: string,
  commission: number
) {
  const subject = locale === 'ro' 
    ? 'Aplicația ta de afiliat a fost aprobată!' 
    : 'Your affiliate application has been approved!';

  console.log(`📡 [MAIL SERVICE] Sending affiliate approval to ${email}`);
  
  try {
    const result = await resend.emails.send({
      from: DEFAULT_FROM_EMAIL,
      reply_to: DEFAULT_REPLY_TO,
      to: email,
      subject,
      react: (
        <AffiliateApprovalEmail 
          name={name} 
          code={code} 
          locale={locale} 
          loginUrl={loginUrl}
          commission={commission}
        />
      ),
    });

    if (result.error) {
      console.error('❌ [MAIL SERVICE] Affiliate Approval FAILED:', result.error);
      await logEmailToDb(email, subject, 'affiliate-approval', 'failed', result.error.message, { name, code, locale, loginUrl });
      throw result.error;
    }

    console.log(`✅ [MAIL SERVICE] Affiliate Approval sent to ${email}`);
    await logEmailToDb(email, subject, 'affiliate-approval', 'sent', null, { name, code, locale, loginUrl });
    return { success: true, id: result.data?.id };
  } catch (error) {
    console.error('❌ [MAIL SERVICE] Exception:', error);
    await logEmailToDb(email, 'Affiliate Approval', 'affiliate-approval', 'failed', error instanceof Error ? error.message : String(error), { name, code, locale, loginUrl, commission });
    throw error;
  }
}

/**
 * SEND AFFILIATE UPDATE EMAIL
 */
export async function sendAffiliateUpdateEmail(
  email: string,
  name: string,
  code: string,
  locale: 'ro' | 'en',
  loginUrl: string,
  commission: number
) {
  const subject = locale === 'ro' 
    ? 'Actualizare profil afiliat Primera Top' 
    : 'Primera Top Affiliate Profile Update';

  console.log(`📡 [MAIL SERVICE] Sending affiliate update to ${email}`);
  
  try {
    const result = await resend.emails.send({
      from: DEFAULT_FROM_EMAIL,
      reply_to: DEFAULT_REPLY_TO,
      to: email,
      subject,
      react: (
        <AffiliateApprovalEmail 
          name={name} 
          code={code} 
          locale={locale} 
          loginUrl={loginUrl}
          commission={commission}
          isUpdate={true}
        />
      ),
    });

    if (result.error) {
      console.error('❌ [MAIL SERVICE] Affiliate Update FAILED:', result.error);
      await logEmailToDb(email, subject, 'affiliate-update', 'failed', result.error.message, { name, code, locale, loginUrl, commission });
      throw result.error;
    }

    console.log(`✅ [MAIL SERVICE] Affiliate Update sent to ${email}`);
    await logEmailToDb(email, subject, 'affiliate-update', 'sent', null, { name, code, locale, loginUrl, commission });
    return { success: true, id: result.data?.id };
  } catch (error) {
    console.error('❌ [MAIL SERVICE] Exception:', error);
    await logEmailToDb(email, 'Affiliate Update', 'affiliate-update', 'failed', error instanceof Error ? error.message : String(error), { name, code, locale, loginUrl, commission });
    throw error;
  }
}
