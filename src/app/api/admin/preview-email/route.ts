import { NextRequest, NextResponse } from 'next/server';
import { renderToStaticMarkup } from 'react-dom/server.edge';
import { isAdminAuthorized } from '@/app/actions/admin-auth';
import { getWeVinoFullConfig } from '@/lib/wevino-settings';
import { buildEmailPreview, type EmailPreviewCoupon } from '@/lib/email-preview';

function pickCoupon(list: any, code: unknown): EmailPreviewCoupon | null {
  if (!Array.isArray(list) || typeof code !== 'string' || !code) return null;
  const found = list.find((c: any) => c?.code === code);
  return found ? { code: String(found.code), value: Number(found.value) || 0 } : null;
}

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

    const biz = await getWeVinoFullConfig();

    const { element } = await buildEmailPreview({
      templateId: String(selectedId),
      lang,
      template: editedTemplate,
      baseUrl: '',
      assetOrigin: biz.siteUrl,
      welcomeCoupon: pickCoupon(activeCoupons, selectedWelcomeCoupon),
      abandoned72hCoupon: pickCoupon(activeCoupons, selectedAbandoned72hCoupon),
    });

    if (!element) {
      return new NextResponse('', { status: 200 });
    }

    const htmlContent = renderToStaticMarkup(element);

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
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  } catch (error) {
    console.error(error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
