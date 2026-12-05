import React from 'react';
import { NextRequest, NextResponse } from 'next/server';
import { renderToStaticMarkup } from 'react-dom/server.edge';
import { WelcomeDiscountEmail } from '@/components/email/WelcomeDiscountEmail';
import { ReviewEmailTemplate } from '@/components/email/ReviewEmailTemplate';
import { EmailTemplate } from '@/components/email/EmailTemplate';
import { AwbEmailTemplate } from '@/components/email/AwbEmailTemplate';
import { AbandonedCartEmail } from '@/components/email/AbandonedCartEmail';
import { getProductsServer } from '@/app/actions/products';
import { isAdminAuthorized } from '@/app/actions/admin-auth';

export async function POST(req: NextRequest) {
  try {
    const isAuthorized = await isAdminAuthorized();
    if (!isAuthorized) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const body = await req.json();
    const { selectedId, lang, editedTemplate, activeCoupons, selectedWelcomeCoupon, selectedAbandoned72hCoupon } = body;

    if (!selectedId || !editedTemplate) {
      return new NextResponse('', { status: 400 });
    }

    const localOrigin = "https://primeratop.ro";
    
    let mockOrder = {
      id: 'PRIMERA-89421',
      customerName: 'Alexandru',
      items: [
        { 
          name: 'Ulei Extravirgin de Măsline Primera Top 500ml', 
          image: 'https://media.primeratop.ro/products/main/ulei_500.jpg', 
          slug: 'ulei-extravirgin-farga-500ml',
          quantity: 2,
          price: '89.00'
        }
      ]
    };
    
    let mockUpsell: any[] = [];
    
    try {
      const allProducts = await getProductsServer();
      const SUPABASE_BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://primeratop.ro';
      if (allProducts && allProducts.length > 0) {
        const p1 = allProducts[0];
        mockOrder.items = [{
          name: typeof p1.name === 'object' ? (lang === 'en' ? p1.name.en : p1.name.ro) : p1.name,
          image: p1.image?.startsWith('http') ? p1.image : `${SUPABASE_BASE}${p1.image}`,
          slug: p1.slug,
          quantity: 2,
          price: String(typeof p1.price === 'number' ? p1.price : (p1.price as any)?.[lang] || 0)
        }];
        
        const upsellPool = allProducts.slice(1, 3);
        if (upsellPool.length > 0) {
          mockUpsell = upsellPool.map(p => ({
            name: typeof p.name === 'object' ? (lang === 'en' ? p.name.en : p.name.ro) : p.name,
            price: String(typeof p.price === 'number' ? p.price : (p.price as any)?.[lang] || 0),
            slug: p.slug,
            image: p.image?.startsWith('http') ? p.image : `${SUPABASE_BASE}${p.image}`
          }));
        }
      }
    } catch (e) {
      console.warn("Failed to fetch products for preview:", e);
    }

    const previewBaseUrl = "";
    let contentToRender: React.ReactElement | null = null;

    if (selectedId === 'welcome-discount') {
      const selectedCouponObj = activeCoupons.find((c: any) => c.code === selectedWelcomeCoupon) || { code: 'PRIMERATOP10', value: 10 };
      contentToRender = React.createElement(WelcomeDiscountEmail, {
        customerName: "Alexandru",
        locale: lang,
        templateData: editedTemplate,
        baseUrl: previewBaseUrl,
        couponCode: selectedCouponObj.code,
        couponValue: selectedCouponObj.value
      });
    } else if (selectedId === 'review-request') {
      contentToRender = React.createElement(ReviewEmailTemplate, {
        orderId: mockOrder.id,
        customerName: mockOrder.customerName,
        items: mockOrder.items,
        locale: lang,
        templateData: editedTemplate,
        baseUrl: previewBaseUrl
      });
    } else if (selectedId === 'order-confirmation') {
      contentToRender = React.createElement(EmailTemplate, {
        orderId: mockOrder.id,
        customerName: mockOrder.customerName,
        totalAmount: "192.00",
        subtotal: "178.00",
        shipping: "19.00",
        cardDiscount: "5.00",
        items: mockOrder.items,
        locale: lang,
        currency: "RON",
        trackingNumber: "AWB-SAMEDAY-982341",
        templateData: editedTemplate,
        baseUrl: previewBaseUrl,
        upsellProducts: mockUpsell
      });
    } else if (selectedId === 'awb-tracking') {
      contentToRender = React.createElement(AwbEmailTemplate, {
        orderId: mockOrder.id,
        customerName: mockOrder.customerName,
        trackingNumber: "AWB123456789",
        courier: "sameday",
        locale: lang,
        templateData: editedTemplate,
        baseUrl: previewBaseUrl
      });
    } else if (selectedId.startsWith('abandoned')) {
      const selected72hObj = activeCoupons.find((c: any) => c.code === selectedAbandoned72hCoupon) || { code: 'PRIMERATOP5', value: 5 };
      const cCode = selectedId === 'abandoned_72h' ? selected72hObj.code : undefined;
      const cValue = selectedId === 'abandoned_72h' ? selected72hObj.value : undefined;
      contentToRender = React.createElement(AbandonedCartEmail, {
        customerName: mockOrder.customerName,
        items: mockOrder.items,
        locale: lang,
        cartUrl: `${localOrigin}/${lang}/checkout`,
        templateData: editedTemplate,
        baseUrl: previewBaseUrl,
        userEmail: "test@exemplu.ro",
        couponCode: cCode,
        couponValue: cValue
      });
    } else if (selectedId === 'review-discount') {
      contentToRender = React.createElement(WelcomeDiscountEmail, {
        customerName: mockOrder.customerName,
        locale: lang,
        templateData: editedTemplate,
        baseUrl: previewBaseUrl,
        userEmail: "test@exemplu.ro",
        couponCode: "REVIEW10",
        couponValue: 10,
        isReview: true
      });
    }

    if (!contentToRender) {
      return new NextResponse('', { status: 200 });
    }

    const htmlContent = renderToStaticMarkup(contentToRender);

    const fullHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { margin: 0; padding: 0; background: #fff; }
            .scale-wrapper { width: 600px; margin: 0 auto; }
            @media (max-width: 600px) {
              .scale-wrapper { transform: scale(calc(100vw / 600)); transform-origin: top left; width: 100%; }
            }
          </style>
        </head>
        <body>
          <div class="scale-wrapper">
            ${htmlContent}
          </div>
        </body>
      </html>
    `;

    return new NextResponse(fullHtml, {
      headers: { 'Content-Type': 'text/html' },
    });
  } catch (error) {
    console.error(error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
