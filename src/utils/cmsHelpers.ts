import type {
  CmsBrandEntity,
  CmsNewsArticle,
  PageSeoRecord,
  SeoFields,
  StatBarItem,
} from '../types/cms';

/**
 * Normalizes a custom URL slug into a clean, lowercase, SEO-safe segment.
 */
export function sanitizeSlug(input: string, fallback = 'item'): string {
  const cleaned = String(input || '')
    .toLowerCase()
    .trim()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
  return cleaned || fallback;
}

/**
 * Normalizes a route path for canonical URLs (always starts with `/`, no query/hash injection).
 */
export function normalizeRoutePath(routePath: string): string {
  const raw = String(routePath || '/').trim().split('?')[0].split('#')[0];
  const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
  const collapsed = withLeading.replace(/\/{2,}/g, '/');
  if (collapsed.length > 1 && collapsed.endsWith('/')) {
    return collapsed.slice(0, -1);
  }
  return collapsed || '/';
}

/**
 * Strips the internal `/site` mount prefix so active-nav states and SEO canonicals
 * always resolve cleanly (e.g. `/site/news/post` -> `/news/post`, `/site` -> `/`).
 */
export function stripSitePrefix(pathname: string): string {
  const normalized = normalizeRoutePath(pathname);
  if (normalized === '/site') return '/';
  if (normalized.startsWith('/site/')) {
    return normalized.slice('/site'.length) || '/';
  }
  return normalized;
}

/**
 * Prefixes public website internal links with `/site` so navigating inside the embedded
 * Web Preview iframe or standalone `/site` routes never collides with the root CMS backend (`/`).
 */
export function resolvePublicSitePath(to: string): string {
  const trimmed = String(to || '').trim();
  if (!trimmed) return '/site';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('#')
  ) {
    return trimmed;
  }
  if (
    trimmed === '/site' ||
    trimmed.startsWith('/site/') ||
    trimmed.startsWith('/site?') ||
    trimmed.startsWith('/site#') ||
    trimmed === '/admin' ||
    trimmed.startsWith('/admin/') ||
    trimmed.startsWith('/api/')
  ) {
    return trimmed;
  }
  if (trimmed === '/') return '/site';
  if (trimmed.startsWith('/#')) return `/site${trimmed.slice(1)}`;
  if (trimmed.startsWith('/')) return `/site${trimmed}`;
  return `/site/${trimmed}`;
}

/**
 * Validates external or local URLs to block `javascript:`, `vbscript:`, and unsafe `data:` schemes.
 */
export function sanitizeSafeUrl(
  url: string | undefined,
  options?: { allowMailtoTel?: boolean; allowDataImage?: boolean }
): string {
  const trimmed = String(url || '').trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  if (options?.allowDataImage && /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,/i.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    if (protocol === 'https:' || protocol === 'http:') {
      return trimmed;
    }
    if (options?.allowMailtoTel && (protocol === 'mailto:' || protocol === 'tel:')) {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Escapes spreadsheet cell values to neutralize Excel/CSV formula injection (`=`, `+`, `-`, `@`).
 */
export function escapeExcelCell(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value);
  const trimmedStart = text.trimStart();
  if (
    trimmedStart.startsWith('=') ||
    trimmedStart.startsWith('+') ||
    trimmedStart.startsWith('-') ||
    trimmedStart.startsWith('@') ||
    text.startsWith('\t') ||
    text.startsWith('\r')
  ) {
    return `'${text}`;
  }
  return text;
}

/**
 * Computes displayed Red Stats Bar values, auto-syncing any stat with `autoBrandCount: true`
 * to the live count of active brands.
 */
export function computeEffectiveStats(
  stats: StatBarItem[],
  activeBrandCount: number
): StatBarItem[] {
  return [...stats]
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((item) => ({
      ...item,
      value: item.autoBrandCount ? String(activeBrandCount) : item.value,
    }));
}

export interface ResolvedSeoMeta {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage?: string;
  keywords?: string;
  canonicalPath: string;
  robots: string;
}

/**
 * Merges page defaults, item-level SEO overrides, and global Page SEO table entries.
 */
export function resolveSeoMeta(
  routePath: string,
  defaults: {
    title: string;
    description: string;
    ogImage?: string;
    canonicalPath?: string;
  },
  pageSeoRecords: PageSeoRecord[],
  itemSeo?: SeoFields
): ResolvedSeoMeta {
  const normalizedTarget = normalizeRoutePath(routePath);
  const routeOverride = pageSeoRecords.find(
    (entry) => normalizeRoutePath(entry.routePath) === normalizedTarget
  );

  const merged: SeoFields = {
    ...(routeOverride ?? {}),
    ...(itemSeo ?? {}),
  };

  // Prefer explicit non-empty values from routeOverride if itemSeo fields are empty
  const pick = (primary?: string, secondary?: string, fallback = ''): string => {
    const a = (primary || '').trim();
    if (a) return a;
    const b = (secondary || '').trim();
    if (b) return b;
    return fallback;
  };

  const title = pick(itemSeo?.metaTitle, routeOverride?.metaTitle, defaults.title);
  const description = pick(
    itemSeo?.metaDescription,
    routeOverride?.metaDescription,
    defaults.description
  );
  const ogTitle = pick(itemSeo?.ogTitle, routeOverride?.ogTitle, title);
  const ogDescription = pick(itemSeo?.ogDescription, routeOverride?.ogDescription, description);
  const ogImage = pick(itemSeo?.ogImageUrl, routeOverride?.ogImageUrl, defaults.ogImage || '');
  const keywords = pick(itemSeo?.keywords, routeOverride?.keywords, '');
  const canonicalPath = normalizeRoutePath(
    pick(itemSeo?.canonicalPath, routeOverride?.canonicalPath, defaults.canonicalPath || routePath)
  );
  const robots = pick(merged.robots, routeOverride?.robots, 'index, follow');

  return {
    title,
    description,
    ogTitle,
    ogDescription,
    ogImage: ogImage || undefined,
    keywords: keywords || undefined,
    canonicalPath,
    robots,
  };
}

export function filterBrandsByCategory(
  brands: CmsBrandEntity[],
  categoryId: string
): CmsBrandEntity[] {
  const active = brands
    .filter((b) => b.isActive !== false)
    .sort((a, b) => a.displayOrder - b.displayOrder);
  if (!categoryId || categoryId === 'all') return active;
  return active.filter((b) => b.categoryId === categoryId || b.brandGroup === categoryId);
}

export function filterNewsByCategory(
  articles: CmsNewsArticle[],
  categoryLabel: string
): CmsNewsArticle[] {
  const published = articles.filter((a) => a.isPublished !== false);
  if (!categoryLabel || categoryLabel === 'All') return published;
  return published.filter((a) => a.category.toLowerCase() === categoryLabel.toLowerCase());
}
