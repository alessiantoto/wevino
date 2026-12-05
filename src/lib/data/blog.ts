import { batchQuality } from './blog-batch-quality';
import { batchHoreca } from './blog-batch-horeca';
import { batchCookingA } from './blog-batch-cooking-a';
import { batchCookingB } from './blog-batch-cooking-b';
import { batchTerroir } from './blog-batch-terroir';
import { batchHealth } from './blog-batch-health';
import { batchLifestyle } from './blog-batch-lifestyle';
import { batchCulinaryTraditions } from './blog-batch-culinary-traditions';
import { batchGastronomySecrets } from './blog-batch-gastronomy-secrets';

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  rawDate?: string; // for reliable sorting (YYYY-MM-DD)
  updatedAt?: string; // ISO string, folosit pentru dateModified în JSON-LD
  author: string;
  image: string;
  readTime: string;
  category?: string;
  views?: number;
}

/**
 * Biblioteca completă de 55 de articole scrise 100% uman, fără clișee AI,
 * cu date chimice reale (Traiguera, FAO SIPAM, aciditate < 0.2%, oleocanthal TRPA1,
 * 10 infuzii naturale, sticle de sticlă întunecată 1000ml / 500ml / 250ml) și
 * acoperire exhaustivă a întregii concurențe din România (Olivinity, Maslinescu, D'olive).
 */
export const defaultBlogPosts: BlogPost[] = [
  ...batchQuality,
  ...batchHoreca,
  ...batchCookingA,
  ...batchCookingB,
  ...batchTerroir,
  ...batchHealth,
  ...batchLifestyle,
  ...batchCulinaryTraditions,
  ...batchGastronomySecrets
];

export const blogPosts: BlogPost[] = defaultBlogPosts;

export {
  batchQuality,
  batchHoreca,
  batchCookingA,
  batchCookingB,
  batchTerroir,
  batchHealth,
  batchLifestyle,
  batchCulinaryTraditions,
  batchGastronomySecrets
};

