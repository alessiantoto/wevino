import { NextRequest, NextResponse } from 'next/server';
import { renderToStaticMarkup } from 'react-dom/server.edge';
import { resend } from '@/lib/resend-service';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { isAdminAuthorized } from '@/app/actions/admin-auth';
import { generateInvoicePdf } from '@/lib/invoice';
import { formatSenderAddress, getWeVinoFullConfig } from '@/lib/wevino-settings';
import { buildEmailPreview, PREVIEW_ORDER_ID, type EmailPreviewCoupon } from '@/lib/email-preview';
import { INVOICE_FILE_WORD, type EmailLocale } from '@/lib/email-i18n';

const SUCCESS_MESSAGE: Record<EmailLocale, (email: string) => string> = {
  fr: (e) => `E-mail de test envoyé avec succès à ${e} !`,
  nl: (e) => `Test-e-mail succesvol verzonden naar ${e}!`,
  en: (e) => `Test email sent successfully to ${e}!`,
  de: (e) => `Test-E-Mail erfolgreich an ${e} gesendet!`,
};

async function lookupCoupon(code: unknown): Promise<EmailPreviewCoupon | null> {
  if (typeof code !== 'string' || !code) return null;
  const { data } = await supabaseAdmin.from('coupons').select('code, value').eq('code', code).maybeSingle();
  return data ? { code: String(data.code), value: Number(data.value) || 0 } : null;
}

export async function POST(req: NextRequest) {
  try {
    const isAuthorized = await isAdminAuthorized();
    if (!isAuthorized) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: invalid administrator session.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      templateId,
      recipientEmail,
      lang = 'fr',
      customTemplate,
      selectedWelcomeCoupon,
      selectedAbandoned72hCoupon
    } = body;

    const targetEmail = (recipientEmail || '').trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!targetEmail || !emailRegex.test(targetEmail)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (!templateId) {
      return NextResponse.json(
        { success: false, error: 'Missing template identifier.' },
        { status: 400 }
      );
    }

    // Fetch template from database and merge with any live unsaved edits
    const { data: dbTemplate } = await supabaseAdmin
      .from('email_templates')
      .select('*')
      .eq('id', templateId)
      .maybeSingle();

    const mergedTemplate = {
      ...(dbTemplate || {}),
      ...(customTemplate || {})
    };

    const biz = await getWeVinoFullConfig();

    const { element, subject, locale, customerName } = await buildEmailPreview({
      templateId: String(templateId),
      lang,
      template: mergedTemplate,
      baseUrl: biz.siteUrl,
      assetOrigin: biz.siteUrl,
      userEmail: targetEmail,
      welcomeCoupon: await lookupCoupon(selectedWelcomeCoupon),
      abandoned72hCoupon: await lookupCoupon(selectedAbandoned72hCoupon),
    });

    if (!element) {
      return NextResponse.json(
        { success: false, error: `Unknown template: ${templateId}` },
        { status: 400 }
      );
    }

    const attachmentsList: any[] = [];

    // Attach a sample invoice to the order confirmation test
    if (templateId === 'order-confirmation') {
      try {
        const pdfBuf = await generateInvoicePdf({
          id: PREVIEW_ORDER_ID,
          date: new Date().toISOString(),
          locale,
          currency: 'EUR',
          subtotal: 125.0,
          shipping: 12.0,
          discount: 0,
          cardDiscount: 6.0,
          total: 131.0,
          customer: {
            name: customerName,
            email: targetEmail,
            phone: biz.phone,
            address: [biz.street, `${biz.postalCode} ${biz.city}`.trim(), biz.country].filter(Boolean).join(', '),
          },
          items: [{ name: 'WeVino', quantity: 1, price: 125.0 }],
        });
        if (pdfBuf && pdfBuf.length > 0) {
          attachmentsList.push({
            filename: `${INVOICE_FILE_WORD[locale]}-${PREVIEW_ORDER_ID}.pdf`,
            content: pdfBuf,
          });
        }
      } catch (pdfErr) {
        console.error('[TEST EMAIL] Invoice generation failed:', pdfErr);
      }
    }

    const finalSubject = `[TEST] ${subject || biz.brandName}`;
    const htmlBody = renderToStaticMarkup(element);
    const fromEmail = formatSenderAddress(biz);

    console.log(`[TEST EMAIL] Sending test "${templateId}" (${locale}) to ${targetEmail} from ${fromEmail}...`);

    const emailPayload: any = {
      from: fromEmail,
      reply_to: biz.replyToEmail,
      to: [targetEmail],
      subject: finalSubject,
      html: htmlBody
    };

    if (attachmentsList.length > 0) {
      emailPayload.attachments = attachmentsList;
    }

    const result = await resend.emails.send(emailPayload);

    if (result.error) {
      console.error('[TEST EMAIL] Resend rejection:', result.error);
      return NextResponse.json(
        { success: false, error: result.error.message || 'Email delivery failed via Resend.' },
        { status: 500 }
      );
    }

    try {
      await supabaseAdmin.from('email_logs').insert([{
        recipient: targetEmail,
        subject: finalSubject,
        type: `test-${templateId}`,
        status: 'sent',
        metadata: {
          templateId,
          lang: locale,
          resendId: result.data?.id,
          sentAt: new Date().toISOString()
        }
      }]);
    } catch (logErr) {
      console.warn('[TEST EMAIL] Failed to log email to DB:', logErr);
    }

    return NextResponse.json({
      success: true,
      message: SUCCESS_MESSAGE[locale](targetEmail),
      resendId: result.data?.id
    });
  } catch (error: any) {
    console.error('[TEST EMAIL] Unhandled exception:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'An unexpected server error occurred.' },
      { status: 500 }
    );
  }
}
