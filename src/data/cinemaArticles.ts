import { BOLLYWOOD_CASE_STUDY } from './cinemaCaseStudies';

export type CinemaArticleCategory =
  | 'Case Study'
  | 'Analysis'
  | 'Filmmaking'
  | 'Perspective'
  | 'Review';

export type CinemaArticleStatus = 'published' | 'draft';

export interface CinemaArticle {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: CinemaArticleCategory;
  date: string;
  readTime: string;
  status: CinemaArticleStatus;
  excerpt: string;
  bodyParagraphs: string[];
  featured?: boolean;
  caseStudySlug?: string;
}

export const CINEMA_ARTICLE_CATEGORIES: ReadonlyArray<CinemaArticleCategory> = [
  'Case Study',
  'Analysis',
  'Filmmaking',
  'Perspective',
  'Review',
];

const STORAGE_KEY = 'vvd_cinema_articles_v1';

export const SEED_CINEMA_ARTICLES: CinemaArticle[] = [
  {
    id: 'article-bollywood-star-economics',
    slug: BOLLYWOOD_CASE_STUDY.slug,
    title: BOLLYWOOD_CASE_STUDY.title,
    subtitle: BOLLYWOOD_CASE_STUDY.subtitle,
    category: 'Case Study',
    date: BOLLYWOOD_CASE_STUDY.timeframe,
    readTime: BOLLYWOOD_CASE_STUDY.readTime,
    status: 'published',
    excerpt: BOLLYWOOD_CASE_STUDY.introParagraphs[0],
    bodyParagraphs: BOLLYWOOD_CASE_STUDY.introParagraphs,
    featured: true,
    caseStudySlug: BOLLYWOOD_CASE_STUDY.slug,
  },
];

function isValidCategory(value: unknown): value is CinemaArticleCategory {
  return (
    typeof value === 'string' &&
    (CINEMA_ARTICLE_CATEGORIES as ReadonlyArray<string>).includes(value)
  );
}

export function estimateReadTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 200));
  return `${mins} min read`;
}

export function slugifyArticleTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'cinema-note'
  );
}

export function loadCinemaArticles(): CinemaArticle[] {
  if (typeof window === 'undefined') return SEED_CINEMA_ARTICLES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_CINEMA_ARTICLES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SEED_CINEMA_ARTICLES;

    const custom: CinemaArticle[] = [];
    for (const item of parsed.slice(0, 50)) {
      if (!item || typeof item !== 'object') continue;
      if (item.id === 'article-bollywood-star-economics') continue;
      const title = typeof item.title === 'string' ? item.title.trim().slice(0, 140) : '';
      if (!title) continue;
      const bodyParagraphs = Array.isArray(item.bodyParagraphs)
        ? item.bodyParagraphs
            .filter((p: unknown): p is string => typeof p === 'string' && p.trim().length > 0)
            .slice(0, 80)
        : [];
      const rawSlug = typeof item.slug === 'string' && item.slug.trim() ? item.slug : title;
      custom.push({
        id: typeof item.id === 'string' ? item.id.slice(0, 64) : `art-${Date.now()}`,
        slug: slugifyArticleTitle(rawSlug),
        title,
        subtitle: typeof item.subtitle === 'string' ? item.subtitle.trim().slice(0, 200) : '',
        category: isValidCategory(item.category) ? item.category : 'Analysis',
        date: typeof item.date === 'string' ? item.date.slice(0, 32) : '2026',
        readTime:
          typeof item.readTime === 'string' && item.readTime.trim()
            ? item.readTime.slice(0, 24)
            : estimateReadTime(bodyParagraphs.join(' ')),
        status: item.status === 'draft' ? 'draft' : 'published',
        excerpt:
          typeof item.excerpt === 'string' && item.excerpt.trim()
            ? item.excerpt.trim().slice(0, 320)
            : (bodyParagraphs[0] ?? '').slice(0, 220),
        bodyParagraphs,
        featured: false,
      });
    }

    return [...SEED_CINEMA_ARTICLES, ...custom];
  } catch {
    return SEED_CINEMA_ARTICLES;
  }
}

export function saveCinemaArticles(articles: CinemaArticle[]): void {
  if (typeof window === 'undefined') return;
  try {
    const customOnly = articles.filter((a) => !a.caseStudySlug);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customOnly));
  } catch {
    // Ignore storage quota errors
  }
}
