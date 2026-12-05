import type { WeVinoLang } from "@/store/useWeVinoStore";

export type BlogCategoryKey = "terroirs" | "service" | "accords" | "horeca";

export interface WeVinoBlogPost {
  slug: string;
  category: BlogCategoryKey;
  date: string;
  rawDate: string;
  regionTag: string;
  featuredSlugs: string[];
  relatedSlugs: string[];
  title: Record<WeVinoLang, string>;
  excerpt: Record<WeVinoLang, string>;
  content: Record<WeVinoLang, string>;
}
