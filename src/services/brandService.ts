import {
  ECOSYSTEM_BRANDS,
  type BrandEntity,
  type BrandGalleryImage,
} from '../data/brands';
import {
  SUPABASE_BUCKETS,
  SUPABASE_TABLES,
  isSupabaseConfigured,
  resolveMediaUrl,
  supabaseSelect,
} from './supabaseConfig';

/**
 * Expected Supabase `brands` table row shape (snake_case columns).
 * Allows adding or editing full brands (logos, banners, capabilities, galleries) from the backend.
 */
export interface SupabaseBrandRow {
  id: string;
  slug: string;
  name: string;
  card_title?: string;
  card_subtitle?: string;
  short_category?: string;
  brand_group?: string;
  tagline?: string;
  summary?: string;
  overview?: string;
  capabilities?: Array<{ title?: string; description?: string }>;
  key_outcomes?: string[];
  ideal_for?: string[];
  accent_tint?: string;
  logo_light_url?: string;
  logo_dark_url?: string;
  banner_image_url?: string;
  banner_image_alt?: string;
  banner_focal_point?: string;
  gallery?: Array<{ src?: string; url?: string; alt?: string; caption?: string }>;
  display_order?: number;
  is_active?: boolean;
}

export function mapSupabaseBrandRow(
  row: SupabaseBrandRow,
  index = 0,
  options?: { supabaseUrl?: string }
): BrandEntity | null {
  if (row.is_active === false) return null;
  if (!row.slug || !row.name) return null;

  const bannerSrc = resolveMediaUrl(
    row.banner_image_url || '/assets/images/journal-corporate-overview.jpg',
    { bucket: SUPABASE_BUCKETS.brands, supabaseUrl: options?.supabaseUrl }
  );

  const logoLightUrl = row.logo_light_url
    ? resolveMediaUrl(row.logo_light_url, {
        bucket: SUPABASE_BUCKETS.brands,
        supabaseUrl: options?.supabaseUrl,
      })
    : undefined;

  const logoDarkUrl = row.logo_dark_url
    ? resolveMediaUrl(row.logo_dark_url, {
        bucket: SUPABASE_BUCKETS.brands,
        supabaseUrl: options?.supabaseUrl,
      })
    : undefined;

  const gallery: BrandGalleryImage[] = Array.isArray(row.gallery)
    ? row.gallery
        .map((item): BrandGalleryImage | null => {
          const src = resolveMediaUrl(item.src || item.url || '', {
            bucket: SUPABASE_BUCKETS.brands,
            supabaseUrl: options?.supabaseUrl,
          });
          if (!src) return null;
          return {
            src,
            alt: item.alt || row.name,
            caption: item.caption,
          };
        })
        .filter((item): item is BrandGalleryImage => item !== null)
    : [];

  const capabilities = Array.isArray(row.capabilities)
    ? row.capabilities
        .filter((c) => Boolean(c?.title))
        .map((c) => ({
          title: String(c.title),
          description: String(c.description || ''),
        }))
    : [];

  const groupValue =
    row.brand_group === 'corporate' || row.brand_group === 'creative'
      ? row.brand_group
      : 'other';

  return {
    id: row.id || row.slug,
    slug: row.slug,
    name: row.name,
    cardTitle: row.card_title || row.name.toUpperCase(),
    cardSubtitle: row.card_subtitle || row.short_category || 'Business Solutions',
    shortCategory: row.short_category || row.card_subtitle || 'Specialized Solutions',
    brandGroup: groupValue,
    tagline: row.tagline || '',
    summary: row.summary || row.overview || '',
    overview: row.overview || row.summary || '',
    capabilities,
    keyOutcomes: Array.isArray(row.key_outcomes) ? row.key_outcomes : [],
    idealFor: Array.isArray(row.ideal_for) ? row.ideal_for : [],
    accentTint: row.accent_tint || '#E51B2A',
    logoLightUrl,
    logoDarkUrl,
    bannerImage: {
      src: bannerSrc,
      alt: row.banner_image_alt || `${row.name} banner`,
      focalPointClass: row.banner_focal_point || 'object-center',
    },
    gallery: gallery.length > 0 ? gallery : undefined,
    displayOrder: typeof row.display_order === 'number' ? row.display_order : index + 1,
    isActive: true,
  };
}

let cachedBrands: BrandEntity[] | null = null;

export function clearBrandsCache(): void {
  cachedBrands = null;
}

/**
 * Loads active ecosystem brands from Supabase (`brands` table + `brand-media` bucket)
 * when configured, gracefully falling back to the 4 initial bundled brands.
 */
export async function fetchEcosystemBrands(): Promise<BrandEntity[]> {
  if (cachedBrands) {
    return cachedBrands;
  }

  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect<SupabaseBrandRow>(
        SUPABASE_TABLES.brands,
        'select=*&is_active=eq.true&order=display_order.asc'
      );
      if (Array.isArray(rows) && rows.length > 0) {
        const mapped = rows
          .map((row, idx) => mapSupabaseBrandRow(row, idx))
          .filter((item): item is BrandEntity => item !== null);
        if (mapped.length > 0) {
          cachedBrands = mapped;
          return mapped;
        }
      }
    } catch {
      // Gracefully fall back if Supabase table is not provisioned yet
    }
  }

  cachedBrands = ECOSYSTEM_BRANDS;
  return ECOSYSTEM_BRANDS;
}

export async function fetchBrandBySlug(slug: string): Promise<BrandEntity | null> {
  const brands = await fetchEcosystemBrands();
  return brands.find((item) => item.slug === slug) ?? null;
}

export function getBrandSlidePageCount(totalItems: number, visiblePerPage = 2): number {
  if (totalItems <= 0 || visiblePerPage <= 0) return 1;
  return Math.max(1, Math.ceil(totalItems / visiblePerPage));
}

export function getNextBrandSlidePage(
  currentPage: number,
  direction: 'prev' | 'next',
  totalItems: number,
  visiblePerPage = 2
): number {
  const totalPages = getBrandSlidePageCount(totalItems, visiblePerPage);
  if (totalPages <= 1) return 0;
  return direction === 'next'
    ? (currentPage + 1) % totalPages
    : (currentPage - 1 + totalPages) % totalPages;
}

