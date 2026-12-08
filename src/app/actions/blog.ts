'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { BlogPost, defaultBlogPosts } from '@/lib/data/blog';
import { isAdminAuthorized } from './admin-auth';
import { slugify, extractExcerpt, calcReadTime } from '@/lib/blog-utils';
import { revalidatePath, unstable_cache, updateTag } from 'next/cache';
import { uploadBufferToR2 } from '@/lib/r2';
import { extractMediaUrlsFromText, safeDeleteMediaUrls } from '@/lib/media-cleanup';

const SETTINGS_KEY = 'blog_articles';

/**
 * Helper to map DB row to BlogPost interface
 */
function mapRowToBlogPost(row: any): BlogPost {
  return {
    id: row.id?.toString() || '',
    slug: row.slug || '',
    title: row.title || '',
    excerpt: row.excerpt || '',
    content: row.content || '',
    date: row.created_at ? new Date(row.created_at).toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' }) : (row.date || ''),
    rawDate: row.rawDate || (row.created_at ? new Date(row.created_at).toISOString().split('T')[0] : '2026-09-01'),
    author: row.author || 'Jurgen De Weghe',
    image: row.image || '/images/wine/hero-cellar.jpg',
    readTime: row.read_time || row.readTime || '5 min',
    category: row.category || 'General',
    views: Number(row.views) || 2100
  };
}

/**
 * Fetch all blog articles:
 * 1. Checks dedicated 'articles' table first (clean SQL relational architecture)
 * 2. Falls back to 'store_settings' JSON if 'articles' table is not yet migrated
 * 3. Falls back to defaultBlogPosts if both are empty
 */
export async function getBlogArticlesServer(): Promise<BlogPost[]> {
  return getCachedBlogArticles();
}

/**
 * Uncached direct DB read — used ONLY in admin and during save/delete
 * so stale cache never overwrites recent store_settings changes.
 */
export async function getBlogArticlesFreshServer(): Promise<BlogPost[]> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');
  return fetchBlogArticlesFromDb();
}

/**
 * Articles list is cached in Data Cache (24h) and invalidated on admin edits via updateTag('blog').
 */
const getCachedBlogArticles = unstable_cache(
  async (): Promise<BlogPost[]> => fetchBlogArticlesFromDb(),
  ['public-blog-articles-v1'],
  { revalidate: 86400, tags: ['blog'] }
);

async function fetchBlogArticlesFromDb(): Promise<BlogPost[]> {
  try {
    // 1. Try dedicated 'articles' table
    const { data: dbArticles, error: dbError } = await supabaseAdmin
      .from('articles')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (!dbError && Array.isArray(dbArticles) && dbArticles.length > 0) {
      return dbArticles.map(mapRowToBlogPost);
    }

    // 2. Fallback to store_settings table
    const { data: settingsData } = await supabaseAdmin
      .from('store_settings')
      .select('value')
      .eq('key', SETTINGS_KEY)
      .single();

    if (settingsData && settingsData.value) {
      const parsed = JSON.parse(settingsData.value);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }

    // 3. Fallback to default curated articles
    return defaultBlogPosts;
  } catch (err) {
    console.warn('[BLOG ACTION] Falling back to default blog posts:', err);
    return defaultBlogPosts;
  }
}

/**
 * Fetch a single blog article by slug
 */
export async function getBlogArticleBySlugServer(slug: string): Promise<BlogPost | null> {
  try {
    // 1. Try 'articles' table first
    const { data: dbArticle, error: dbError } = await supabaseAdmin
      .from('articles')
      .select('*')
      .eq('slug', slug)
      .single();

    if (!dbError && dbArticle) {
      return mapRowToBlogPost(dbArticle);
    }
  } catch (err) {
    // continue to fallback
  }

  // 2. Fallback to in-memory / store_settings search
  const articles = await getBlogArticlesServer();
  return articles.find(a => a.slug === slug) || null;
}

/**
 * Save or update a blog article.
 * Automated SEO: transliterated slug, extracted meta description,
 * read time calculation, and updated timestamp. Writes to 'articles' table if available
 * and always updates 'store_settings'.
 */
export async function saveBlogArticleServer(article: Partial<BlogPost> & { title: string }): Promise<{ success: boolean; data?: BlogPost; error?: string }> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const rawContent = article.content || '';
    const slug = article.slug?.trim() ? slugify(article.slug) : slugify(article.title);
    const autoExcerpt = article.excerpt?.trim() ? article.excerpt.trim() : extractExcerpt(rawContent);
    const now = new Date();

    let articleId = article.id || Date.now().toString();

    const rawDate = article.rawDate || now.toISOString().split('T')[0];
    const cleanId = article.id || slug;

    const completeArticle: BlogPost = {
      id: articleId,
      slug,
      title: article.title.trim(),
      excerpt: autoExcerpt,
      content: rawContent,
      date: article.date || now.toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' }),
      rawDate,
      updatedAt: now.toISOString(),
      author: article.author || 'Jurgen De Weghe',
      image: article.image || '/images/wine/hero-cellar.jpg',
      readTime: calcReadTime(rawContent),
      category: article.category || 'terroirs',
      views: article.views || Math.floor(Math.random() * 800) + 1600
    };

    // Snapshot previous media URLs before upsert so replaced cover/inline images can be cleaned up
    const currentArticles = await fetchBlogArticlesFromDb();
    const existingSettingsMatch = currentArticles.find(a => a.id === articleId || a.slug === slug);
    const { data: existingArticleMedia } = await supabaseAdmin
      .from('articles')
      .select('image, content, translations')
      .eq('slug', slug)
      .maybeSingle();

    const oldMediaUrls = new Set<string>();
    if (existingSettingsMatch?.image) oldMediaUrls.add(existingSettingsMatch.image);
    extractMediaUrlsFromText(existingSettingsMatch?.content).forEach(u => oldMediaUrls.add(u));
    if (existingArticleMedia?.image) oldMediaUrls.add(existingArticleMedia.image);
    extractMediaUrlsFromText(existingArticleMedia?.content).forEach(u => oldMediaUrls.add(u));

    // 1. Attempt upsert into dedicated 'articles' table
    try {
      const dbPayload: any = {
        slug: completeArticle.slug,
        title: completeArticle.title,
        excerpt: completeArticle.excerpt,
        content: completeArticle.content,
        category: completeArticle.category,
        author: completeArticle.author,
        image: completeArticle.image,
        read_time: completeArticle.readTime,
        published_at: rawDate,
        is_published: true,
        updated_at: new Date().toISOString()
      };

      // Preserve or merge multilingual translations JSONB when edited from admin
      const { data: existingRow } = await supabaseAdmin
        .from('articles')
        .select('translations')
        .eq('slug', completeArticle.slug)
        .maybeSingle();

      const existingTrans =
        existingRow?.translations && typeof existingRow.translations === 'object'
          ? (existingRow.translations as Record<string, any>)
          : {};
      const editLocale = ((article as any).locale || 'fr') as 'fr' | 'nl' | 'en' | 'de';
      dbPayload.translations = {
        ...existingTrans,
        [editLocale]: {
          title: completeArticle.title,
          excerpt: completeArticle.excerpt,
          metaDescription: completeArticle.excerpt,
          content: completeArticle.content,
        },
      };

      // If id is valid uuid, include it
      if (cleanId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanId)) {
        dbPayload.id = cleanId;
      }

      await supabaseAdmin
        .from('articles')
        .upsert(dbPayload, { onConflict: 'slug' });
    } catch (dbErr) {
      console.warn('[BLOG SAVE] Note: articles table not yet migrated, saving to store_settings:', dbErr);
    }

    // 2. Also save to store_settings as backup & compatibility
    const isExisting = Boolean(existingSettingsMatch);
    let updatedArticles: BlogPost[];
    if (isExisting) {
      updatedArticles = currentArticles.map(a => (a.id === articleId || a.slug === slug) ? completeArticle : a);
    } else {
      updatedArticles = [completeArticle, ...currentArticles];
    }

    await supabaseAdmin
      .from('store_settings')
      .upsert({
        key: SETTINGS_KEY,
        value: JSON.stringify(updatedArticles),
        description: 'WeVino blog articles managed from admin panel',
        updated_at: new Date().toISOString()
      }, { onConflict: 'key' });

    const activeNewUrls = new Set<string>([
      completeArticle.image,
      ...extractMediaUrlsFromText(completeArticle.content),
    ]);
    const removedUrls = Array.from(oldMediaUrls).filter(u => !activeNewUrls.has(u));
    if (removedUrls.length > 0) {
      await safeDeleteMediaUrls(removedUrls);
    }

    updateTag('blog'); // Server Action: immediate invalidation (read-your-own-writes)
    revalidatePath('/fr');
    revalidatePath('/nl');
    revalidatePath('/en');
    revalidatePath('/de');
    revalidatePath('/fr/blog');
    revalidatePath('/nl/blog');
    revalidatePath('/en/blog');
    revalidatePath('/de/blog');
    revalidatePath(`/fr/blog/${slug}`);
    revalidatePath(`/nl/blog/${slug}`);
    revalidatePath(`/en/blog/${slug}`);
    revalidatePath(`/de/blog/${slug}`);
    revalidatePath('/admin/blog');

    return { success: true, data: completeArticle };
  } catch (err: any) {
    console.error('[BLOG SAVE ERROR]:', err);
    return { success: false, error: err.message || 'Error saving article' };
  }
}

/**
 * Delete a blog article
 */
export async function deleteBlogArticleServer(articleId: string): Promise<{ success: boolean; error?: string }> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const mediaToDelete = new Set<string>();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(articleId);
    const safeSlug = String(articleId || '').replace(/[^a-zA-Z0-9_-]/g, '');

    const currentArticles = await fetchBlogArticlesFromDb();
    const targetFromSettings = currentArticles.find(a => a.id === articleId || a.slug === articleId);
    if (targetFromSettings?.image) mediaToDelete.add(targetFromSettings.image);
    extractMediaUrlsFromText(targetFromSettings?.content).forEach(u => mediaToDelete.add(u));

    // 1. Safe delete from 'articles' table without PostgREST filter injection
    try {
      if (isUuid) {
        const { data: row } = await supabaseAdmin.from('articles').select('image, content, translations').eq('id', articleId).maybeSingle();
        if (row?.image) mediaToDelete.add(row.image);
        extractMediaUrlsFromText(row?.content).forEach(u => mediaToDelete.add(u));
        await supabaseAdmin.from('articles').delete().eq('id', articleId);
      } else if (safeSlug) {
        const { data: row } = await supabaseAdmin.from('articles').select('image, content, translations').eq('slug', safeSlug).maybeSingle();
        if (row?.image) mediaToDelete.add(row.image);
        extractMediaUrlsFromText(row?.content).forEach(u => mediaToDelete.add(u));
        await supabaseAdmin.from('articles').delete().eq('slug', safeSlug);
      }
    } catch (e) {
      // ignore
    }

    // 2. Also delete from store_settings
    const filtered = currentArticles.filter(a => a.id !== articleId && a.slug !== articleId);

    await supabaseAdmin
      .from('store_settings')
      .upsert({
        key: SETTINGS_KEY,
        value: JSON.stringify(filtered),
        description: 'WeVino blog articles managed from admin panel',
        updated_at: new Date().toISOString()
      }, { onConflict: 'key' });

    if (mediaToDelete.size > 0) {
      await safeDeleteMediaUrls(Array.from(mediaToDelete));
    }

    updateTag('blog'); // Server Action: immediate invalidation (read-your-own-writes)
    revalidatePath('/fr');
    revalidatePath('/nl');
    revalidatePath('/en');
    revalidatePath('/de');
    revalidatePath('/fr/blog');
    revalidatePath('/nl/blog');
    revalidatePath('/en/blog');
    revalidatePath('/de/blog');
    revalidatePath('/admin/blog');

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Upload an article cover image to the public Supabase 'blog' bucket
 */
export async function uploadBlogImageServer(formData: FormData): Promise<{ success: boolean; url?: string; error?: string }> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  try {
    const file = formData.get('file') as File;
    if (!file) throw new Error('No file selected.');

    const { validateImageUpload } = await import('@/lib/security');
    const crypto = await import('crypto');
    const { ext, contentType } = validateImageUpload(file);
    const fileName = `${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;

    const buffer = Buffer.from(await file.arrayBuffer());
    const r2Key = `blog/${fileName}`;
    const { publicUrl } = await uploadBufferToR2(r2Key, buffer, contentType);

    return { success: true, url: publicUrl };
  } catch (err: any) {
    return { success: false, error: err.message || 'Error uploading image' };
  }
}
