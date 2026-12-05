import React from 'react';
import { NextRequest, NextResponse } from 'next/server';
import { renderToStaticMarkup } from 'react-dom/server.edge';
import { resend, DEFAULT_FROM_EMAIL, DEFAULT_REPLY_TO } from '@/lib/resend-service';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { isAdminAuthorized } from '@/app/actions/admin-auth';
import { WelcomeDiscountEmail } from '@/components/email/WelcomeDiscountEmail';
import { EmailTemplate as OrderEmailTemplate } from '@/components/email/EmailTemplate';
import { AwbEmailTemplate } from '@/components/email/AwbEmailTemplate';
import { ReviewEmailTemplate } from '@/components/email/ReviewEmailTemplate';
import { AbandonedCartEmail } from '@/components/email/AbandonedCartEmail';
import { generateInvoicePdf } from '@/lib/invoice';
import { getProductsServer } from '@/app/actions/products';

export async function POST(req: NextRequest) {
  try {
    const isAuthorized = await isAdminAuthorized();
    if (!isAuthorized) {
      return NextResponse.json(
        { success: false, error: 'Neautorizat: Sesiune de administrator invalidă.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      templateId,
      recipientEmail,
      lang = 'ro',
      customTemplate,
      selectedWelcomeCoupon,
      selectedAbandoned72hCoupon
    } = body;

    const targetEmail = (recipientEmail || '').trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!targetEmail || !emailRegex.test(targetEmail)) {
      return NextResponse.json(
        { success: false, error: 'Te rugăm să introduci o adresă de e-mail validă.' },
        { status: 400 }
      );
    }

    if (!templateId) {
      return NextResponse.json(
        { success: false, error: 'Identificatorul șablonului lipsește.' },
        { status: 400 }
      );
    }

    // Fetch template from database to merge with any live unsaved fields
    const { data: dbTemplate } = await supabaseAdmin
      .from('email_templates')
      .select('*')
      .eq('id', templateId)
      .maybeSingle();

    const mergedTemplate = {
      ...(dbTemplate || {}),
      ...(customTemplate || {})
    };

    const isEn = lang === 'en';
    const localOrigin = 'https://primeratop.ro';

    const mockCustomer = {
      name: 'Alexandru Popescu',
      email: targetEmail,
      orderId: 'PT-89421'
    };

    let mockItems: any[] = [];
    let mockUpsell: any[] = [];
    
    try {
      const allProducts = await getProductsServer();
      const SUPABASE_BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://primeratop.ro';
      
      if (allProducts && allProducts.length > 0) {
        // Use the first product for cart/order
        const p1 = allProducts[0];
        mockItems = [{
          id: p1.id,
          name: typeof p1.name === 'object' ? (isEn ? p1.name.en : p1.name.ro) : p1.name,
          quantity: 1,
          price: p1.price,
          image: p1.image?.startsWith('http') ? p1.image : `${SUPABASE_BASE}${p1.image}`,
          slug: p1.slug
        }];
        
        // Use up to 2 other products for upsell
        const upsellPool = allProducts.slice(1, 3);
        if (upsellPool.length > 0) {
          mockUpsell = upsellPool.map(p => ({
            name: typeof p.name === 'object' ? (isEn ? p.name.en : p.name.ro) : p.name,
            price: p.price,
            slug: p.slug,
            image: p.image?.startsWith('http') ? p.image : `${SUPABASE_BASE}${p.image}`
          }));
        }
      }
    } catch (err) {
      console.warn("Failed to fetch products for test email:", err);
    }
    
    // Fallback if no products found
    if (mockItems.length === 0) {
      mockItems = [
        {
          id: 'prod-traditional-500',
          name: isEn
            ? 'Primera Top Extra Virgin Olive Oil 500ml'
            : 'Ulei de Măsline Extravirgin Primera Top 500ml',
          quantity: 2,
          price: '89.00',
          image: 'https://media.primeratop.ro/products/main/ulei_500.jpg',
          slug: 'ulei-extravirgin'
        }
      ];
    }
    if (mockUpsell.length === 0) {
      mockUpsell = []; // Don't show broken hardcoded upsells
    }

    let contentToRender: React.ReactElement | null = null;
    let rawSubject = '';
    let attachmentsList: any[] = [];

    if (templateId === 'welcome-discount') {
      const couponCode = selectedWelcomeCoupon || 'PRIMERA5';
      let couponVal = 5;
      try {
        const { data: cData } = await supabaseAdmin.from('coupons').select('value').eq('code', couponCode).maybeSingle();
        if (cData && cData.value) couponVal = cData.value;
      } catch (e) {}

      rawSubject = isEn
        ? mergedTemplate.subject_en || 'Welcome to Primera Top! Here is your gift 🎁'
        : mergedTemplate.subject_ro || 'Bine ai venit la Primera Top! Iată cadoul tău 🎁';

      contentToRender = React.createElement(WelcomeDiscountEmail, {
        customerName: mockCustomer.name,
        locale: lang,
        templateData: mergedTemplate,
        baseUrl: localOrigin,
        couponCode: couponCode,
        couponValue: couponVal,
        pdfUrl: '/guides/ghid-uleiuri-primera.pdf',
        userEmail: targetEmail
      });
    } else if (templateId === 'order-confirmation') {
      rawSubject = isEn
        ? mergedTemplate.subject_en || 'Order #{{id}} Confirmed - Welcome to Primera Top!'
        : mergedTemplate.subject_ro || 'Comanda ta Primera Top #{{id}} a fost confirmată! 🏆';

      contentToRender = React.createElement(OrderEmailTemplate, {
        orderId: mockCustomer.orderId,
        customerName: mockCustomer.name,
        totalAmount: '192.00',
        subtotal: '178.00',
        shipping: '19.00',
        cardDiscount: '5.00',
        items: mockItems,
        locale: lang,
        currency: 'RON',
        trackingNumber: 'AWB-SAMEDAY-982341',
        templateData: mergedTemplate,
        baseUrl: localOrigin,
        userEmail: targetEmail,
        upsellProducts: mockUpsell
      });

      // 📄 Generate fiscal invoice PDF for test order-confirmation
      try {
        const mockInvoiceData = {
          id: mockCustomer.orderId,
          date: new Date().toLocaleDateString('ro-RO'),
          locale: lang,
          currency: 'RON',
          subtotal: 178.00,
          shipping: 19.00,
          discount: 0,
          cardDiscount: 5.00,
          total: 192.00,
          customer: {
            name: mockCustomer.name,
            email: targetEmail,
            phone: '+40 774 660 885',
            address: 'Str. Oneștilor Nr. 13A, Oradea, Bihor, România'
          },
          items: [
            {
              name: isEn
                ? 'Primera Top Extra Virgin Olive Oil 500ml'
                : 'Ulei de Măsline Extravirgin Primera Top 500ml',
              quantity: 2,
              price: 89.00,
              image: 'https://media.primeratop.ro/products/main/ulei_500.jpg'
            }
          ]
        };
        const pdfBuf = await generateInvoicePdf(mockInvoiceData);
        if (pdfBuf && pdfBuf.length > 0) {
          attachmentsList.push({
            filename: `Factura-${mockCustomer.orderId}-Alexandru_Popescu.pdf`,
            content: pdfBuf
          });
          console.log(`[TEST EMAIL] Attached invoice PDF (${(pdfBuf.length / 1024).toFixed(2)} KB)`);
        }
      } catch (pdfErr) {
        console.error('[TEST EMAIL] Invoice generation failed:', pdfErr);
      }
    } else if (templateId === 'awb-tracking') {
      rawSubject = isEn
        ? mergedTemplate.subject_en || 'Your Primera Top order #{{id}} has been shipped! 🚚'
        : mergedTemplate.subject_ro || 'Comanda ta Primera Top #{{id}} a fost expediată! 🚚';

      contentToRender = React.createElement(AwbEmailTemplate, {
        orderId: mockCustomer.orderId,
        customerName: mockCustomer.name,
        trackingNumber: 'AWB-SAMEDAY-982341',
        courier: 'sameday',
        locale: lang,
        templateData: mergedTemplate,
        baseUrl: localOrigin,
        userEmail: targetEmail
      });
    } else if (templateId === 'review-request') {
      rawSubject = isEn
        ? mergedTemplate.subject_en || 'How do you like your Primera Top products? Leave a review! ⭐'
        : mergedTemplate.subject_ro || 'Cum ți se par produsele Primera Top? Oferă o recenzie! ⭐';

      contentToRender = React.createElement(ReviewEmailTemplate, {
        orderId: mockCustomer.orderId,
        customerName: mockCustomer.name,
        items: mockItems,
        locale: lang,
        templateData: mergedTemplate,
        baseUrl: localOrigin,
        userEmail: targetEmail
      });
    } else if (templateId === 'review-discount') {
      rawSubject = isEn
        ? mergedTemplate.subject_en || 'Thank you for your review! Here is your 10% discount 🎁'
        : mergedTemplate.subject_ro || 'Mulțumim pentru recenzie! Iată reducerea ta de 10% 🎁';

      contentToRender = React.createElement(WelcomeDiscountEmail, {
        customerName: mockCustomer.name,
        locale: lang,
        templateData: mergedTemplate,
        baseUrl: localOrigin,
        couponCode: 'REVIEW10',
        couponValue: 10,
        userEmail: targetEmail,
        isReview: true
      });
    } else if (templateId.startsWith('abandoned')) {
      const couponCode = templateId === 'abandoned_72h' ? (selectedAbandoned72hCoupon || 'PRIMERATOP5') : undefined;
      const couponValue = templateId === 'abandoned_72h' ? 5 : undefined;

      if (templateId === 'abandoned_1h') {
        rawSubject = isEn
          ? mergedTemplate.subject_en || 'You left something in your cart at Primera Top! 🛒'
          : mergedTemplate.subject_ro || 'Ai uitat ceva în coș la Primera Top! 🛒';
      } else if (templateId === 'abandoned_24h') {
        rawSubject = isEn
          ? mergedTemplate.subject_en || 'Your Primera Top products are still reserved!'
          : mergedTemplate.subject_ro || 'Produsele tale Primera Top sunt încă rezervate!';
      } else {
        rawSubject = isEn
          ? mergedTemplate.subject_en || 'Last chance! Special discount for your Primera Top cart 🎉'
          : mergedTemplate.subject_ro || 'Ultima șansă! Ai o reducere specială la coșul tău Primera Top 🎉';
      }

      contentToRender = React.createElement(AbandonedCartEmail, {
        customerName: mockCustomer.name,
        items: mockItems,
        locale: lang,
        cartUrl: `${localOrigin}/${lang}/checkout`,
        templateData: mergedTemplate,
        baseUrl: localOrigin,
        userEmail: targetEmail,
        couponCode: couponCode,
        couponValue: couponValue
      });
    }

    if (!contentToRender) {
      return NextResponse.json(
        { success: false, error: `Șablonul necunoscut: ${templateId}` },
        { status: 400 }
      );
    }

    const cleanSubject = (rawSubject || 'Notificare Primera Top').replace(/\{\{id\}\}/gi, mockCustomer.orderId);
    const finalSubject = `[TEST] ${cleanSubject}`;

    const htmlBody = renderToStaticMarkup(contentToRender);

    const fromEmail = process.env.RESEND_FROM_EMAIL || DEFAULT_FROM_EMAIL || 'Primera Top <noreply@primeratop.ro>';
    const replyTo = process.env.RESEND_REPLY_TO || DEFAULT_REPLY_TO || 'office@primeratop.ro';

    console.log(`[TEST EMAIL] Sending test "${templateId}" (${lang}) to ${targetEmail} from ${fromEmail}...`);

    const emailPayload: any = {
      from: fromEmail,
      reply_to: replyTo,
      to: [targetEmail],
      subject: finalSubject,
      html: htmlBody
    };

    if (attachmentsList && attachmentsList.length > 0) {
      emailPayload.attachments = attachmentsList;
    }

    const result = await resend.emails.send(emailPayload);

    if (result.error) {
      console.error('[TEST EMAIL] Resend rejection:', result.error);
      return NextResponse.json(
        { success: false, error: result.error.message || 'Eroare la livrarea prin Resend.' },
        { status: 500 }
      );
    }

    // Log to Supabase email_logs
    try {
      await supabaseAdmin.from('email_logs').insert([{
        recipient: targetEmail,
        subject: finalSubject,
        type: `test-${templateId}`,
        status: 'sent',
        metadata: {
          templateId,
          lang,
          resendId: result.data?.id,
          sentAt: new Date().toISOString()
        }
      }]);
    } catch (logErr) {
      console.warn('[TEST EMAIL] Failed to log email to DB:', logErr);
    }

    return NextResponse.json({
      success: true,
      message: `E-mail de test trimis cu succes către ${targetEmail}!`,
      resendId: result.data?.id
    });
  } catch (error: any) {
    console.error('[TEST EMAIL] Unhandled exception:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'A apărut o eroare neașteptată la server.' },
      { status: 500 }
    );
  }
}
