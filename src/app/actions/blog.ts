'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { BlogPost, defaultBlogPosts } from '@/lib/data/blog';
import { isAdminAuthorized } from './admin-auth';
import { slugify, extractExcerpt, calcReadTime } from '@/lib/blog-utils';
import { revalidatePath, unstable_cache, updateTag } from 'next/cache';
import { uploadBufferToR2 } from '@/lib/r2';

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
    date: row.created_at ? new Date(row.created_at).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' }) : (row.date || ''),
    rawDate: row.rawDate || (row.created_at ? new Date(row.created_at).toISOString().split('T')[0] : '2026-09-01'),
    author: row.author || 'Primera Top',
    image: row.image || '/images/recenzii/recenzie_ulei_masline.webp',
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
 * Citire necache-uită (direct din DB) — folosită DOAR de admin și de salvare/ștergere,
 * unde o listă veche ar putea suprascrie modificări recente în store_settings.
 */
export async function getBlogArticlesFreshServer(): Promise<BlogPost[]> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');
  return fetchBlogArticlesFromDb();
}

/**
 * Lista articolelor se citește din Data Cache (24h), invalidată la orice salvare/ștergere din admin
 * prin updateTag('blog'). Fără cache, fiecare randare (index blog dinamic, regenerări ISR ale
 * celor 50+ articole) făcea SELECT * cu conținutul integral al tuturor articolelor.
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
 * SEO complet automat: slug transliterat, meta description extrasă din text,
 * timp de citire real, dată de modificare. Writes to 'articles' table if available
 * and always updates 'store_settings'.
 */
export async function saveBlogArticleServer(article: Partial<BlogPost> & { title: string }): Promise<{ success: boolean; data?: BlogPost; error?: string }> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

  try {
    const rawContent = article.content || '';
    const slug = article.slug?.trim() ? slugify(article.slug) : slugify(article.title);
    const autoExcerpt = article.excerpt?.trim() ? article.excerpt.trim() : extractExcerpt(rawContent);
    const now = new Date();

    let articleId = article.id || Date.now().toString();

    const completeArticle: BlogPost = {
      id: articleId,
      slug,
      title: article.title.trim(),
      excerpt: autoExcerpt,
      content: rawContent,
      date: article.date || now.toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' }),
      rawDate: article.rawDate || now.toISOString().split('T')[0],
      updatedAt: now.toISOString(),
      author: article.author || 'Primera Top',
      image: article.image || '/images/recenzii/recenzie_ulei_masline.webp',
      readTime: calcReadTime(rawContent),
      category: article.category || 'Ghid de Calitate',
      views: article.views || Math.floor(Math.random() * 800) + 1600
    };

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
        is_published: true,
        updated_at: new Date().toISOString()
      };

      // If id is valid uuid, include it
      if (article.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(article.id)) {
        dbPayload.id = article.id;
      }

      await supabaseAdmin
        .from('articles')
        .upsert(dbPayload, { onConflict: 'slug' });
    } catch (dbErr) {
      console.warn('[BLOG SAVE] Note: articles table not yet migrated, saving to store_settings:', dbErr);
    }

    // 2. Also save to store_settings as backup & compatibility
    const currentArticles = await fetchBlogArticlesFromDb();
    const isExisting = currentArticles.some(a => a.id === articleId || a.slug === slug);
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
        description: 'Articole de blog Primera Top gestionate din panoul admin',
        updated_at: new Date().toISOString()
      }, { onConflict: 'key' });

    updateTag('blog'); // Server Action: invalidare imediată (read-your-own-writes)
    revalidatePath('/ro/blog');
    revalidatePath('/en/blog');
    revalidatePath(`/ro/blog/${slug}`);
    revalidatePath(`/en/blog/${slug}`);
    revalidatePath('/admin/blog');

    return { success: true, data: completeArticle };
  } catch (err: any) {
    console.error('[BLOG SAVE ERROR]:', err);
    return { success: false, error: err.message || 'Eroare la salvarea articolului' };
  }
}

/**
 * Delete a blog article
 */
export async function deleteBlogArticleServer(articleId: string): Promise<{ success: boolean; error?: string }> {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Neautorizat');

  try {
    // 1. Try deleting from 'articles' table
    try {
      await supabaseAdmin
        .from('articles')
        .delete()
        .or(`id.eq.${articleId},slug.eq.${articleId}`);
    } catch (e) {
      // ignore if table not yet migrated
    }

    // 2. Also delete from store_settings
    const currentArticles = await fetchBlogArticlesFromDb();
    const filtered = currentArticles.filter(a => a.id !== articleId && a.slug !== articleId);

    await supabaseAdmin
      .from('store_settings')
      .upsert({
        key: SETTINGS_KEY,
        value: JSON.stringify(filtered),
        description: 'Articole de blog Primera Top gestionate din panoul admin',
        updated_at: new Date().toISOString()
      }, { onConflict: 'key' });

    updateTag('blog'); // Server Action: invalidare imediată (read-your-own-writes)
    revalidatePath('/ro/blog');
    revalidatePath('/en/blog');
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
  if (!isAuthorized) throw new Error('Neautorizat');

  try {
    const file = formData.get('file') as File;
    if (!file) throw new Error('Nu a fost selectat niciun fișier.');

    const ext = file.name.split('.').pop() || 'jpg';
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${ext}`;

    const buffer = Buffer.from(await file.arrayBuffer());
    const r2Key = `blog/${fileName}`;
    const { publicUrl } = await uploadBufferToR2(r2Key, buffer, file.type || 'image/jpeg');

    return { success: true, url: publicUrl };
  } catch (err: any) {
    return { success: false, error: err.message || 'Eroare la încărcarea imaginii' };
  }
}
