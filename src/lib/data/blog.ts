import { wevinoBlogPostsA } from './wevino-blog-a';
import { wevinoBlogPostsB } from './wevino-blog-b';

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  rawDate?: string; // YYYY-MM-DD for deterministic sorting
  updatedAt?: string;
  author: string;
  image: string;
  readTime: string;
  category?: string;
  views?: number;
}

/**
 * Default WeVino editorial journal articles (French & multilingual backed).
 */
export const defaultBlogPosts: BlogPost[] = [...wevinoBlogPostsA, ...wevinoBlogPostsB].map((post, idx) => ({
  id: String(idx + 1),
  slug: post.slug,
  title: post.title.fr,
  excerpt: post.excerpt.fr,
  content: post.content.fr,
  date: post.date,
  rawDate: post.rawDate,
  author: 'Jurgen De Weghe',
  image: '/images/wine/hero-cellar.jpg',
  readTime: '6 min',
  category: post.category,
  views: 0,
}));

export const blogPosts: BlogPost[] = defaultBlogPosts;
