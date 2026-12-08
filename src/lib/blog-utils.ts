/**
 * Pure blog utilities (shared by server actions, journal post pages, and Admin editor).
 */

/** Clean ASCII slug with transliteration for accents and special characters. */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .replace(/[ăâ]/g, 'a')
    .replace(/î/g, 'i')
    .replace(/[șş]/g, 's')
    .replace(/[țţ]/g, 't')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Content markers supported inside articles: [[produs:slug]], [[produse:a,b,c]], [[ghid:slug]], [[ghiduri:a,b,c]], [[shop]] */
export const MARKER_REGEX = /\[\[(produs|produse|shop|ghid|ghiduri)(?::([^\]]*))?\]\]/g;

/** Plain text (HTML & markers stripped) from article content. */
export function htmlToPlainText(content: string): string {
  return (content || '')
    .replace(MARKER_REGEX, ' ')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<table[\s\S]*?<\/table>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Meta description helper: extracts first real paragraph trimmed cleanly between ~120 and 160 chars.
 */
export function extractExcerpt(content: string, maxLength: number = 158): string {
  const firstParagraph = (content || '').match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  let text = htmlToPlainText(firstParagraph ? firstParagraph[1] : content);
  if (text.length < 90) text = htmlToPlainText(content);
  if (text.length <= maxLength) return text;

  const cut = text.substring(0, maxLength);
  const lastSentence = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  if (lastSentence > 100) return cut.substring(0, lastSentence + 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.substring(0, lastSpace > 100 ? lastSpace : maxLength - 1).replace(/[,;:\-–]$/, '')}...`;
}

/** Estimated reading time calculated from word count. */
export function calcReadTime(content: string): string {
  const words = htmlToPlainText(content).split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min`;
}

export function countWords(content: string): number {
  return htmlToPlainText(content).split(/\s+/).filter(Boolean).length;
}

export interface TocItem {
  id: string;
  text: string;
}

/** Adds id attributes to H2 headings and returns the auto-generated TOC. */
export function addHeadingIds(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const used = new Set<string>();
  const out = (html || '').replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_m, attrs: string, inner: string) => {
    const text = htmlToPlainText(inner);
    let id = slugify(text) || `section-${toc.length + 1}`;
    while (used.has(id)) id = `${id}-${toc.length + 1}`;
    used.add(id);
    toc.push({ id, text });
    const cleanAttrs = attrs.replace(/\sid="[^"]*"/i, '');
    return `<h2${cleanAttrs} id="${id}">${inner}</h2>`;
  });
  return { html: out, toc };
}

export interface FaqItem {
  question: string;
  answer: string;
}

/** Extracts FAQ items from <details class="faq"> or <dt>/<dd> blocks for JSON-LD FAQPage schema. */
export function extractFaqs(content: string): FaqItem[] {
  const faqs: FaqItem[] = [];
  const detailsRe = /<details[^>]*class="[^"]*faq[^"]*"[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;
  let m: RegExpExecArray | null;
  while ((m = detailsRe.exec(content || '')) !== null) {
    const question = htmlToPlainText(m[1]);
    const answer = htmlToPlainText(m[2]);
    if (question && answer) faqs.push({ question, answer });
  }

  // Extract from semantic definition pairs <dt> / <dd>
  const dlRe = /<dt[^>]*>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/gi;
  while ((m = dlRe.exec(content || '')) !== null) {
    const question = htmlToPlainText(m[1]);
    const answer = htmlToPlainText(m[2]);
    if (question && answer && !faqs.some(f => f.question === question)) {
      faqs.push({ question, answer });
    }
  }

  return faqs;
}

/** Extracts all product slugs referenced in the article (markers + /product/... links). */
export function extractProductSlugs(content: string): string[] {
  const slugs = new Set<string>();
  const re = new RegExp(MARKER_REGEX.source, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(content || '')) !== null) {
    if ((m[1] === 'produs' || m[1] === 'produse') && m[2]) {
      m[2].split(',').map(s => s.trim()).filter(Boolean).forEach(s => slugs.add(s));
    }
  }
  const linkRe = /href="\/product\/([a-z0-9-]+)"/gi;
  while ((m = linkRe.exec(content || '')) !== null) slugs.add(m[1]);
  return Array.from(slugs);
}

/** Splits content into alternating HTML and product/guide marker blocks. */
export type ContentBlock =
  | { type: 'html'; html: string }
  | { type: 'produs'; slugs: string[] }
  | { type: 'produse'; slugs: string[] }
  | { type: 'ghid'; slugs: string[] }
  | { type: 'ghiduri'; slugs: string[] }
  | { type: 'shop'; label?: string };

export function splitContentBlocks(content: string): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  const re = new RegExp(MARKER_REGEX.source, 'g');
  let last = 0;
  let m: RegExpExecArray | null;
  const src = content || '';
  while ((m = re.exec(src)) !== null) {
    if (m.index > last) blocks.push({ type: 'html', html: src.slice(last, m.index) });
    const kind = m[1] as 'produs' | 'produse' | 'shop' | 'ghid' | 'ghiduri';
    const arg = (m[2] || '').trim();
    if (kind === 'shop') blocks.push({ type: 'shop', label: arg || undefined });
    else blocks.push({ type: kind, slugs: arg.split(',').map(s => s.trim()).filter(Boolean) });
    last = m.index + m[0].length;
  }
  if (last < src.length) blocks.push({ type: 'html', html: src.slice(last) });
  return blocks;
}

/** Short product label for cards. */
export function shortProductName(name: string): string {
  return (name || '')
    .replace(/WeVino/gi, '')
    .replace(/,?\s*\d+\s?ml\.?\s*$/i, '')
    .replace(/\s+\d+\s?ml\.?\s*$/i, '')
    .replace(/\s+/g, ' ')
    .replace(/[,\s.]+$/, '')
    .trim();
}

/**
 * Adds class "tbl" and data-label attributes on table cells for responsive mobile card rendering.
 */
export function enhanceTables(html: string): string {
  return (html || '').replace(/<table([^>]*)>([\s\S]*?)<\/table>/gi, (_m, attrs: string, inner: string) => {
    const headMatch = inner.match(/<thead[^>]*>([\s\S]*?)<\/thead>/i);
    const headRow = headMatch ? headMatch[1] : (inner.match(/<tr[^>]*>([\s\S]*?)<\/tr>/i) || [])[1] || '';
    const labels = [...headRow.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(x => htmlToPlainText(x[1]));

    const bodyHtml = inner.replace(/<tr([^>]*)>([\s\S]*?)<\/tr>/gi, (rowM, rowAttrs: string, rowInner: string) => {
      if (/<th[\s>]/i.test(rowInner) && !/<td[\s>]/i.test(rowInner)) return rowM;
      let i = 0;
      const cells = rowInner.replace(/<td([^>]*)>/gi, (_c, tdAttrs: string) => {
        const label = (labels[i++] || '').replace(/"/g, '&quot;');
        const clean = tdAttrs.replace(/\sdata-label="[^"]*"/i, '');
        return `<td${clean} data-label="${label}">`;
      });
      return `<tr${rowAttrs}>${cells}</tr>`;
    });

    const cls = /class="/i.test(attrs)
      ? attrs.replace(/class="([^"]*)"/i, (_c, c: string) => `class="${c.includes('tbl') ? c : c + ' tbl'}"`)
      : `${attrs} class="tbl"`;
    return `<div class="tbl-wrap"><table${cls}>${bodyHtml}</table></div>`;
  });
}

/** Normalizes any category variation into canonical journal categories. */
export function normalizeCategory(cat?: string): string {
  if (!cat) return 'Quality Guide';
  const c = cat.toLowerCase();
  if (c.includes('horeca') || c.includes('business') || c.includes('retail') || c.includes('b2b')) return 'HoReCa & B2B';
  if (c.includes('cadou') || c.includes('lifestyle') || c.includes('pairing') || c.includes('aperitiv') || c.includes('accord') || c.includes('gift')) return 'Accords & Lifestyle';
  if (c.includes('garde') || c.includes('cellar') || c.includes('kelder') || c.includes('conservation') || c.includes('cave')) return 'Cellar & Conservation';
  if (c.includes('terroir') || c.includes('tradition') || c.includes('domain') || c.includes('moștenire') || c.includes('histoire')) return 'Terroir & Estates';
  if (c.includes('gastro') || c.includes('cuisine') || c.includes('accord') || c.includes('service')) return 'Gastronomy & Service';
  return 'Quality Guide';
}

/**
 * Semantic internal linking helper: finds top related articles by category and keyword overlap.
 */
export function getRelatedArticles(currentSlug: string, allArticles: any[], limit: number = 3): any[] {
  const current = allArticles.find(a => a.slug === currentSlug);
  if (!current) return allArticles.filter(a => a.slug !== currentSlug).slice(0, limit);

  const currentCat = normalizeCategory(current.category);
  const others = allArticles.filter(a => a.slug !== currentSlug);

  const currentWords = (current.title || '').toLowerCase().split(/\s+/).filter((w: string) => w.length > 3);

  const scored = others.map(art => {
    let score = 0;
    if (normalizeCategory(art.category) === currentCat) score += 5;
    const artWords = (art.title || '').toLowerCase();
    for (const w of currentWords) {
      if (artWords.includes(w)) score += 2;
    }
    return { article: art, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(s => s.article);
}

