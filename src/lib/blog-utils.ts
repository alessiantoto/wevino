/**
 * Utilitare pure pentru blog (fără 'use server'), folosite atât de server actions,
 * pagina de articol cât și de editorul din Admin. Totul pentru SEO automat.
 */

/** Slug curat, cu transliterare completă a diacriticelor românești. */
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

/** Marker-ele de produs/ghid/CTA permise în conținut: [[produs:slug]], [[produse:a,b,c]], [[ghid:slug]], [[ghiduri:a,b,c]], [[shop]] */
export const MARKER_REGEX = /\[\[(produs|produse|shop|ghid|ghiduri)(?::([^\]]*))?\]\]/g;

/** Text curat (fără HTML, fără markere) dintr-un conținut de articol. */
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
 * Meta description inteligentă: primul paragraf real al articolului,
 * tăiat la sfârșit de propoziție sau cuvânt, între ~120 și 160 de caractere.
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

/** Timp de citire real, calculat din numărul de cuvinte. */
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

/** Adaugă id-uri la H2 și întoarce cuprinsul generat automat. */
export function addHeadingIds(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const used = new Set<string>();
  const out = (html || '').replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/gi, (_m, attrs: string, inner: string) => {
    const text = htmlToPlainText(inner);
    let id = slugify(text) || `sectiune-${toc.length + 1}`;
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

/** Extrage întrebările din blocurile <details class="faq"> sau <dt>/<dd> pentru schema FAQPage. */
export function extractFaqs(content: string): FaqItem[] {
  const faqs: FaqItem[] = [];
  const detailsRe = /<details[^>]*class="[^"]*faq[^"]*"[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;
  let m: RegExpExecArray | null;
  while ((m = detailsRe.exec(content || '')) !== null) {
    const question = htmlToPlainText(m[1]);
    const answer = htmlToPlainText(m[2]);
    if (question && answer) faqs.push({ question, answer });
  }

  // Extrage și din perechile semantice de definiții <dt> (întrebare) / <dd> (răspuns)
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

/** Toate sluga-urile de produs referite în articol (markere + linkuri /product/...). */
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

/** Împarte conținutul în bucăți HTML și markere de produs/ghid, în ordinea apariției. */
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

/** Denumire scurtă de produs pentru carduri (fără brand și mărime repetate). */
export function shortProductName(name: string): string {
  return (name || '')
    .replace(/Aceites Peset/gi, '')
    .replace(/,?\s*\d+\s?ml\.?\s*$/i, '')
    .replace(/\s+\d+\s?ml\.?\s*$/i, '')
    .replace(/\s+/g, ' ')
    .replace(/[,\s.]+$/, '')
    .trim();
}

/**
 * Pentru fiecare tabel: pune clasa "tbl" și atributul data-label pe fiecare celulă,
 * pe baza capului de tabel. Pe telefon, CSS-ul transformă rândurile în carduri.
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

/** Normalizează orice variație de categorie la cele 6 categorii canonice ale blogului. */
export function normalizeCategory(cat?: string): string {
  if (!cat) return 'Ghid de Calitate';
  const c = cat.toLowerCase();
  if (c.includes('horeca') || c.includes('business') || c.includes('retail')) return 'HoReCa & B2B';
  if (c.includes('cadou') || c.includes('lifestyle') || c.includes('pairing') || c.includes('aperitiv')) return 'Cadouri & Lifestyle';
  if (c.includes('nutri') || c.includes('sănătate') || c.includes('sanatate') || c.includes('familie') || c.includes('îngrijire') || c.includes('ingrijire') || c.includes('slăbire')) return 'Nutriție & Sănătate';
  if (c.includes('moștenire') || c.includes('mostenire') || c.includes('tradi') || c.includes('terroir') || c.includes('soi')) return 'Moștenire & Tradiție';
  if (c.includes('gătit') || c.includes('gatit') || c.includes('rețet') || c.includes('retet') || c.includes('brutărie') || c.includes('sos')) return 'Gătit & Rețete';
  return 'Ghid de Calitate';
}

/**
 * Motor de internal linking inteligent:
 * Găsește cele mai relevante 2-3 articole conexe pe baza categoriei și a cuvintelor cheie semantice.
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

