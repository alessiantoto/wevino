import { PDFDocument, rgb } from 'pdf-lib';

export type AwbPrintFormat = 'original' | 'a4_top' | 'a4_bottom' | 'a4_full' | 'a6';

/**
 * Transforms an incoming PDF buffer (from Packeta, Sameday, FAN, etc.)
 * into the desired print layout format:
 * - 'original': returns the raw label as returned by courier
 * - 'a4_top': renders label on top half of an A4 page (595.28 x 841.89 pt)
 * - 'a4_bottom': renders label on bottom half of an A4 page (great for reused paper!)
 * - 'a4_full': centered on A4 page scaled to fit nicely
 * - 'a6': strict A6 page (297.64 x 419.53 pt) for thermal label printers
 */
export async function formatAwbPdf(
  inputBuffer: Buffer | ArrayBuffer | Uint8Array,
  format: AwbPrintFormat = 'original'
): Promise<Buffer> {
  const bytes = Buffer.isBuffer(inputBuffer)
    ? inputBuffer
    : Buffer.from(inputBuffer as Uint8Array);

  if (format === 'original') {
    return bytes;
  }

  const srcDoc = await PDFDocument.load(bytes);
  const outDoc = await PDFDocument.create();

  // A4 dimensions in points: 210mm x 297mm = 595.28 x 841.89
  const A4_WIDTH = 595.28;
  const A4_HEIGHT = 841.89;

  // A6 dimensions in points: 105mm x 148mm = 297.64 x 419.53
  const A6_WIDTH = 297.64;
  const A6_HEIGHT = 419.53;

  const totalPages = srcDoc.getPageCount();

  for (let i = 0; i < totalPages; i++) {
    const [embeddedPage] = await outDoc.embedPages([srcDoc.getPage(i)]);
    const { width: srcW, height: srcH } = embeddedPage;

    if (format === 'a6') {
      const page = outDoc.addPage([A6_WIDTH, A6_HEIGHT]);
      const scale = Math.min((A6_WIDTH - 20) / srcW, (A6_HEIGHT - 20) / srcH);
      const drawW = srcW * scale;
      const drawH = srcH * scale;
      const x = (A6_WIDTH - drawW) / 2;
      const y = (A6_HEIGHT - drawH) / 2;

      page.drawPage(embeddedPage, {
        x,
        y,
        width: drawW,
        height: drawH,
      });
    } else if (format === 'a4_top') {
      // Top half of A4 page (Y from A4_HEIGHT/2 to A4_HEIGHT)
      const page = outDoc.addPage([A4_WIDTH, A4_HEIGHT]);
      const targetAreaH = A4_HEIGHT / 2 - 30; // ~390pt
      const targetAreaW = A4_WIDTH - 40;     // ~555pt
      const scale = Math.min(targetAreaW / srcW, targetAreaH / srcH, 1.4);
      const drawW = srcW * scale;
      const drawH = srcH * scale;
      const x = (A4_WIDTH - drawW) / 2;
      const y = A4_HEIGHT / 2 + (A4_HEIGHT / 2 - drawH) / 2;

      page.drawPage(embeddedPage, {
        x,
        y,
        width: drawW,
        height: drawH,
      });
    } else if (format === 'a4_bottom') {
      // Bottom half of A4 page (Y from 0 to A4_HEIGHT/2)
      const page = outDoc.addPage([A4_WIDTH, A4_HEIGHT]);
      const targetAreaH = A4_HEIGHT / 2 - 30;
      const targetAreaW = A4_WIDTH - 40;
      const scale = Math.min(targetAreaW / srcW, targetAreaH / srcH, 1.4);
      const drawW = srcW * scale;
      const drawH = srcH * scale;
      const x = (A4_WIDTH - drawW) / 2;
      const y = (A4_HEIGHT / 2 - drawH) / 2;

      page.drawPage(embeddedPage, {
        x,
        y,
        width: drawW,
        height: drawH,
      });
    } else if (format === 'a4_full') {
      // Full A4 centered
      const page = outDoc.addPage([A4_WIDTH, A4_HEIGHT]);
      const scale = Math.min((A4_WIDTH - 40) / srcW, (A4_HEIGHT - 60) / srcH);
      const drawW = srcW * scale;
      const drawH = srcH * scale;
      const x = (A4_WIDTH - drawW) / 2;
      const y = (A4_HEIGHT - drawH) / 2;

      page.drawPage(embeddedPage, {
        x,
        y,
        width: drawW,
        height: drawH,
      });
    }
  }

  const outBytes = await outDoc.save();
  return Buffer.from(outBytes);
}
