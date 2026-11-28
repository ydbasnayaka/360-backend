import {
  DEFAULT_JOURNAL_ARTICLES,
  type JournalArticle,
  type JournalCategory,
  type JournalMediaAsset,
} from '../data/newsJournal';
import {
  SUPABASE_BUCKETS,
  SUPABASE_TABLES,
  isSupabaseConfigured,
  resolveMediaUrl,
  supabaseSelect,
} from './supabaseConfig';

const VALID_CATEGORIES = new Set<string>([
  'Corporate Structure',
  'Technology & Transformation',
  'Operational Methodology',
  'Creative Media & Branding',
  'Recruitment & HR',
]);

/**
 * Expected Supabase `news_articles` table row shape (snake_case columns).
 * Ready for backend admin publishing + Supabase Storage media URLs.
 */
export interface SupabaseNewsRow {
  id: string;
  slug: string;
  title: string;
  category?: string;
  division_name?: string;
  brand_id?: string;
  published_at?: string;
  published_label?: string;
  read_time?: string;
  is_sample_entry?: boolean;
  is_published?: boolean;
  cover_image_url?: string;
  cover_image_alt?: string;
  cover_image_caption?: string;
  cover_focal_point?: string;
  short_intro?: string;
  content?: string[] | string;
  key_highlights?: string[];
  gallery?: Array<{
    src?: string;
    url?: string;
    alt?: string;
    caption?: string;
    focalPointClass?: string;
  }>;
  related_slugs?: string[];
}

export function mapSupabaseNewsRow(
  row: SupabaseNewsRow,
  index = 0,
  options?: { supabaseUrl?: string }
): JournalArticle | null {
  if (row.is_published === false) return null;
  if (!row.title || !row.slug) return null;

  const coverSrc = resolveMediaUrl(
    row.cover_image_url || '/assets/images/journal-corporate-overview.jpg',
    { bucket: SUPABASE_BUCKETS.news, supabaseUrl: options?.supabaseUrl }
  );

  const paragraphs = Array.isArray(row.content)
    ? row.content.filter((p) => typeof p === 'string' && p.trim().length > 0)
    : typeof row.content === 'string' && row.content.trim().length > 0
    ? row.content
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  const gallery: JournalMediaAsset[] = Array.isArray(row.gallery)
    ? row.gallery
        .map((item): JournalMediaAsset | null => {
          const src = resolveMediaUrl(item.src || item.url || '', {
            bucket: SUPABASE_BUCKETS.news,
            supabaseUrl: options?.supabaseUrl,
          });
          if (!src) return null;
          return {
            src,
            alt: item.alt || row.title,
            caption: item.caption,
            focalPointClass: item.focalPointClass,
          };
        })
        .filter((item): item is JournalMediaAsset => item !== null)
    : [];

  return normalizeArticle(
    {
      id: row.id,
      slug: row.slug,
      title: row.title,
      category: row.category as JournalCategory | undefined,
      divisionName: row.division_name,
      brandId: row.brand_id,
      publishedAt: row.published_at,
      publishedLabel: row.published_label,
      readTime: row.read_time,
      isSampleEntry: row.is_sample_entry,
      coverImage: {
        src: coverSrc,
        alt: row.cover_image_alt || row.title,
        caption: row.cover_image_caption,
        focalPointClass: row.cover_focal_point,
      },
      shortIntro: row.short_intro,
      content: paragraphs,
      keyHighlights: row.key_highlights,
      gallery,
      relatedSlugs: row.related_slugs,
    },
    index
  );
}

export function normalizeArticle(
  raw: Partial<JournalArticle>,
  index: number
): JournalArticle | null {
  if (!raw.title || !raw.slug) return null;

  const category: JournalCategory =
    raw.category && VALID_CATEGORIES.has(raw.category)
      ? (raw.category as JournalCategory)
      : 'Corporate Structure';

  const coverSrc = resolveMediaUrl(
    raw.coverImage?.src || '/assets/images/journal-corporate-overview.jpg',
    { bucket: SUPABASE_BUCKETS.news }
  );

  return {
    id: raw.id || `article-${index}-${raw.slug}`,
    slug: raw.slug,
    title: raw.title,
    category,
    divisionName: raw.divisionName || '360 Management',
    brandId: raw.brandId || '360',
    publishedAt: raw.publishedAt || '2026-01-01',
    publishedLabel: raw.publishedLabel || raw.publishedAt || 'Corporate Journal',
    readTime: raw.readTime || '3 min read',
    isSampleEntry: Boolean(raw.isSampleEntry),
    coverImage: {
      src: coverSrc,
      alt: raw.coverImage?.alt || raw.title,
      caption: raw.coverImage?.caption,
      focalPointClass: raw.coverImage?.focalPointClass,
    },
    shortIntro: raw.shortIntro || '',
    content:
      Array.isArray(raw.content) && raw.content.length > 0 ? raw.content : [raw.shortIntro || ''],
    keyHighlights: Array.isArray(raw.keyHighlights) ? raw.keyHighlights : undefined,
    gallery:
      Array.isArray(raw.gallery) && raw.gallery.length > 0
        ? raw.gallery.map((g) => ({
            ...g,
            src: resolveMediaUrl(g.src, { bucket: SUPABASE_BUCKETS.news }),
          }))
        : [
            {
              src: coverSrc,
              alt: raw.coverImage?.alt || raw.title,
            },
          ],
    relatedSlugs: Array.isArray(raw.relatedSlugs) ? raw.relatedSlugs : undefined,
  };
}

let cachedArticles: JournalArticle[] | null = null;

export function clearNewsCache(): void {
  cachedArticles = null;
}

/**
 * Scalable journal loader supporting:
 * 1. Supabase `news_articles` table + Supabase Storage media URLs (primary backend path)
 * 2. Editable static JSON feed at `/news-journal.json`
 * 3. Bundled editorial entries (`DEFAULT_JOURNAL_ARTICLES`)
 */
export async function fetchJournalArticles(): Promise<JournalArticle[]> {
  if (cachedArticles) {
    return cachedArticles;
  }

  // 1. Try Supabase `news_articles` table if VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are configured
  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect<SupabaseNewsRow>(
        SUPABASE_TABLES.news,
        'select=*&is_published=eq.true&order=published_at.desc'
      );
      if (Array.isArray(rows) && rows.length > 0) {
        const supabaseItems = rows
          .map((row, idx) => mapSupabaseNewsRow(row, idx))
          .filter((item): item is JournalArticle => item !== null);
        if (supabaseItems.length > 0) {
          cachedArticles = supabaseItems;
          return supabaseItems;
        }
      }
    } catch {
      // Gracefully fall back if Supabase table is not created yet
    }
  }

  // 2. Try editable `/news-journal.json` feed in public/
  try {
    const response = await fetch('/news-journal.json', { cache: 'no-cache' });
    if (response.ok) {
      const payload = (await response.json()) as { articles?: Partial<JournalArticle>[] };
      if (Array.isArray(payload.articles) && payload.articles.length > 0) {
        const jsonItems = payload.articles
          .map((item, idx) => normalizeArticle(item, idx))
          .filter((item): item is JournalArticle => item !== null);
        if (jsonItems.length > 0) {
          cachedArticles = jsonItems;
          return jsonItems;
        }
      }
    }
  } catch {
    // Fall back gracefully to bundled entries
  }

  cachedArticles = DEFAULT_JOURNAL_ARTICLES;
  return DEFAULT_JOURNAL_ARTICLES;
}

export async function fetchJournalArticleBySlug(slug: string): Promise<JournalArticle | null> {
  const articles = await fetchJournalArticles();
  return articles.find((item) => item.slug === slug) ?? null;
}

export function getRelatedJournalArticles(
  article: JournalArticle,
  allArticles: JournalArticle[],
  limit = 3
): JournalArticle[] {
  const others = allArticles.filter((item) => item.slug !== article.slug);
  if (article.relatedSlugs && article.relatedSlugs.length > 0) {
    const explicit = article.relatedSlugs
      .map((slug) => others.find((item) => item.slug === slug))
      .filter((item): item is JournalArticle => Boolean(item));
    if (explicit.length >= limit) return explicit.slice(0, limit);
    const remaining = others.filter((item) => !explicit.some((e) => e.slug === item.slug));
    return [...explicit, ...remaining].slice(0, limit);
  }

  const sameCategory = others.filter((item) => item.category === article.category);
  const differentCategory = others.filter((item) => item.category !== article.category);
  return [...sameCategory, ...differentCategory].slice(0, limit);
}
