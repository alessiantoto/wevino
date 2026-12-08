import React from 'react';
import { WelcomeDiscountEmail } from '@/components/email/WelcomeDiscountEmail';
import { EmailTemplate } from '@/components/email/EmailTemplate';
import { AwbEmailTemplate } from '@/components/email/AwbEmailTemplate';
import { ReviewEmailTemplate } from '@/components/email/ReviewEmailTemplate';
import { AbandonedCartEmail } from '@/components/email/AbandonedCartEmail';
import { ReturnConfirmationEmail } from '@/components/email/ReturnConfirmationEmail';
import { getProductsServer } from '@/app/actions/products';
import { getProductPrice } from '@/utils/pricing';
import {
  type EmailLocale,
  ABANDONED_SUBJECTS,
  EMAIL_SUBJECTS,
  SAMPLE_CUSTOMER_NAME,
  localizedName,
  resolveEmailLocale,
  templateText,
  type AbandonedTemplateId,
} from '@/lib/email-i18n';

export const PREVIEW_ORDER_ID = 'WV-000123';

export interface EmailPreviewCoupon {
  code: string;
  value: number;
}

export interface EmailPreviewInput {
  templateId: string;
  lang: unknown;
  template: Record<string, any> | null | undefined;
  /** Origin used to build absolute links/images ('' for in-admin iframe previews). */
  baseUrl: string;
  /** Absolute origin used for product images that are stored as relative paths. */
  assetOrigin: string;
  userEmail?: string;
  welcomeCoupon?: EmailPreviewCoupon | null;
  abandoned72hCoupon?: EmailPreviewCoupon | null;
}

export interface EmailPreviewResult {
  element: React.ReactElement | null;
  /** Subject with {{id}} resolved (admin template value, else built-in native default). */
  subject: string;
  locale: EmailLocale;
  customerName: string;
}

/** Real catalog products are used so previews show the actual shop data. */
async function loadSampleProducts(locale: EmailLocale, assetOrigin: string) {
  let items: any[] = [];
  let upsell: any[] = [];
  try {
    const all = await getProductsServer();
    const abs = (img?: string) => (img && img.startsWith('http') ? img : img ? `${assetOrigin}${img}` : '');
    if (all && all.length > 0) {
      const p1: any = all[0];
      items = [{
        id: p1.id,
        name: localizedName(p1.name, locale, 'WeVino'),
        quantity: 2,
        price: getProductPrice(p1.price, 'EUR').toFixed(2),
        image: abs(p1.image),
        slug: p1.slug,
      }];
      upsell = all.slice(1, 3).map((p: any) => ({
        name: localizedName(p.name, locale, 'WeVino'),
        price: getProductPrice(p.price, 'EUR'),
        slug: p.slug,
        image: abs(p.image),
      }));
    }
  } catch (err) {
    console.warn('Failed to fetch products for email preview:', err);
  }
  return { items, upsell };
}

/**
 * Builds the React element + subject for an admin email preview / test send,
 * natively in the requested language (fr / nl / en / de).
 */
export async function buildEmailPreview(input: EmailPreviewInput): Promise<EmailPreviewResult> {
  const locale = resolveEmailLocale(input.lang);
  const { templateId, template, baseUrl, assetOrigin, userEmail } = input;
  const customerName = SAMPLE_CUSTOMER_NAME[locale];
  const { items, upsell } = await loadSampleProducts(locale, assetOrigin);
  const fromTemplate = templateText(template, 'subject', locale);

  let element: React.ReactElement | null = null;
  let subject = '';

  if (templateId === 'welcome-discount') {
    const coupon = input.welcomeCoupon || null;
    subject = fromTemplate || (coupon ? EMAIL_SUBJECTS.welcome[locale](coupon.value) : EMAIL_SUBJECTS.welcomePlain[locale]());
    element = React.createElement(WelcomeDiscountEmail, {
      customerName,
      locale,
      templateData: template || undefined,
      baseUrl,
      couponCode: coupon?.code || '',
      couponValue: coupon?.value || 0,
      pdfUrl: '/api/wine-list',
      userEmail,
    });
  } else if (templateId === 'order-confirmation') {
    subject = fromTemplate || EMAIL_SUBJECTS.orderConfirmation[locale]('{{id}}');
    element = React.createElement(EmailTemplate, {
      orderId: PREVIEW_ORDER_ID,
      customerName,
      totalAmount: '131.00',
      subtotal: '125.00',
      shipping: '12.00',
      cardDiscount: '6.00',
      items,
      locale,
      currency: 'EUR',
      trackingNumber: '05123456789012',
      templateData: template || undefined,
      baseUrl,
      userEmail,
      upsellProducts: upsell,
    });
  } else if (templateId === 'awb-tracking') {
    subject = fromTemplate || EMAIL_SUBJECTS.shipped[locale]('{{id}}');
    element = React.createElement(AwbEmailTemplate, {
      orderId: PREVIEW_ORDER_ID,
      customerName,
      trackingNumber: '05123456789012',
      courier: 'dpd',
      locale,
      templateData: template || undefined,
      baseUrl,
      userEmail,
    });
  } else if (templateId === 'review-request') {
    subject = fromTemplate || EMAIL_SUBJECTS.reviewRequest[locale]();
    element = React.createElement(ReviewEmailTemplate, {
      orderId: PREVIEW_ORDER_ID,
      customerName,
      items,
      locale,
      templateData: template || undefined,
      baseUrl,
      userEmail,
    });
  } else if (templateId === 'review-discount') {
    const value = 10;
    subject = fromTemplate || EMAIL_SUBJECTS.reviewDiscount[locale](value);
    element = React.createElement(WelcomeDiscountEmail, {
      customerName,
      locale,
      templateData: template || undefined,
      baseUrl,
      couponCode: 'MERCI10',
      couponValue: value,
      pdfUrl: '',
      userEmail,
      isReview: true,
    });
  } else if (templateId === 'return-confirmation') {
    subject = fromTemplate || EMAIL_SUBJECTS.returnReceived[locale]('{{id}}');
    element = React.createElement(ReturnConfirmationEmail, {
      orderId: PREVIEW_ORDER_ID,
      customerName,
      locale,
      templateData: template || undefined,
      baseUrl,
      userEmail,
    });
  } else if (templateId in ABANDONED_SUBJECTS) {
    const id = templateId as AbandonedTemplateId;
    const coupon = id === 'abandoned_72h' ? input.abandoned72hCoupon || null : null;
    subject = fromTemplate || ABANDONED_SUBJECTS[id][locale];
    element = React.createElement(AbandonedCartEmail, {
      customerName,
      items,
      locale,
      cartUrl: `${baseUrl || assetOrigin}/${locale}/checkout`,
      templateData: template || undefined,
      baseUrl,
      userEmail,
      couponCode: coupon?.code,
      couponValue: coupon?.value,
    });
  }

  return {
    element,
    subject: subject.replace(/\{\{id\}\}/gi, PREVIEW_ORDER_ID),
    locale,
    customerName,
  };
}
