import { ECOSYSTEM_BRANDS } from '../data/brands';
import { DEFAULT_CLIENTS } from '../data/clients';
import { DEFAULT_JOURNAL_ARTICLES } from '../data/newsJournal';
import {
  SUPABASE_BUCKETS,
  SUPABASE_TABLES,
  getSupabaseConfig,
  supabaseUpsert,
  supabaseUploadStorageAsset,
} from './supabaseConfig';

export interface StorageAssetManifestItem {
  localPath: string;
  bucket: string;
  objectPath: string;
}

export interface SupabaseSeedBundle {
  brands: Record<string, unknown>[];
  newsArticles: Record<string, unknown>[];
  clients: Record<string, unknown>[];
  storageAssets: StorageAssetManifestItem[];
}

function toStorageObjectPath(localPath: string, folderPrefix: string): string {
  const filename = localPath.split('/').filter(Boolean).pop() || 'asset.png';
  return `${folderPrefix}/${filename}`;
}

function inferMimeType(path: string): string {
  const lower = path.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  return 'image/jpeg';
}

/**
 * Builds the complete initial seed bundle (4 core brands, initial news articles,
 * initial clients, and all local photos/logos to mirror into Supabase Storage)
 * so post-deploy auto-sync populates Supabase cleanly without duplicating records.
 */
export function buildSupabaseSeedBundle(): SupabaseSeedBundle {
  const assetMap = new Map<string, StorageAssetManifestItem>();

  const registerAsset = (localPath: string | undefined, bucket: string, folderPrefix: string): string | undefined => {
    if (!localPath || !localPath.startsWith('/assets/')) {
      return localPath;
    }
    const objectPath = toStorageObjectPath(localPath, folderPrefix);
    const key = `${bucket}:${objectPath}`;
    if (!assetMap.has(key)) {
      assetMap.set(key, { localPath, bucket, objectPath });
    }
    return objectPath;
  };

  const brands = ECOSYSTEM_BRANDS.map((brand) => ({
    slug: brand.slug,
    name: brand.name,
    card_title: brand.cardTitle,
    card_subtitle: brand.cardSubtitle,
    short_category: brand.shortCategory,
    brand_group: brand.brandGroup,
    tagline: brand.tagline,
    summary: brand.summary,
    overview: brand.overview,
    capabilities: brand.capabilities,
    key_outcomes: brand.keyOutcomes,
    ideal_for: brand.idealFor,
    accent_tint: brand.accentTint,
    logo_light_url: registerAsset(brand.logoLightUrl, SUPABASE_BUCKETS.brands, `logos/${brand.slug}`) ?? null,
    logo_dark_url: registerAsset(brand.logoDarkUrl, SUPABASE_BUCKETS.brands, `logos/${brand.slug}`) ?? null,
    banner_image_url: registerAsset(brand.bannerImage.src, SUPABASE_BUCKETS.brands, `banners/${brand.slug}`) ?? null,
    banner_image_alt: brand.bannerImage.alt,
    banner_focal_point: brand.bannerImage.focalPointClass,
    gallery: (brand.gallery ?? []).map((img) => ({
      src: registerAsset(img.src, SUPABASE_BUCKETS.brands, `gallery/${brand.slug}`),
      alt: img.alt,
      caption: img.caption,
    })),
    display_order: brand.displayOrder,
    is_active: brand.isActive,
  }));

  const newsArticles = DEFAULT_JOURNAL_ARTICLES.map((article) => ({
    slug: article.slug,
    title: article.title,
    category: article.category,
    division_name: article.divisionName,
    brand_id: article.brandId,
    published_at: article.publishedAt,
    published_label: article.publishedLabel,
    read_time: article.readTime,
    is_sample_entry: article.isSampleEntry,
    is_published: true,
    cover_image_url: registerAsset(article.coverImage.src, SUPABASE_BUCKETS.news, `covers/${article.slug}`),
    cover_image_alt: article.coverImage.alt,
    cover_focal_point: article.coverImage.focalPointClass || 'object-center',
    short_intro: article.shortIntro,
    content: article.content,
    key_highlights: article.keyHighlights ?? [],
    gallery: article.gallery.map((media) => ({
      src: registerAsset(media.src, SUPABASE_BUCKETS.news, `gallery/${article.slug}`),
      alt: media.alt,
      caption: media.caption,
      focalPointClass: media.focalPointClass,
    })),
    related_slugs: article.relatedSlugs ?? [],
  }));

  const clients = DEFAULT_CLIENTS.map((client) => ({
    slug: client.slug,
    name: client.name,
    subtitle: client.subtitle || null,
    accent_color: client.accentColor,
    logo_url: registerAsset(client.logoUrl, SUPABASE_BUCKETS.clients, 'logos') ?? null,
    website_url: client.websiteUrl || null,
    display_order: client.displayOrder,
    is_active: client.isActive,
  }));

  return {
    brands,
    newsArticles,
    clients,
    storageAssets: Array.from(assetMap.values()),
  };
}

export interface AutoSyncReport {
  synced: boolean;
  uploadedAssets: number;
  brandsCount: number;
  newsCount: number;
  clientsCount: number;
  skippedReason?: string;
}

/**
 * Idempotent post-deploy sync utility.
 * Uploads initial bundled images/logos into Supabase Storage (preserving any existing backend files)
 * and inserts initial brands, news articles, and clients using `ignore-duplicates` so subsequent
 * edits made via the backend admin are never overwritten.
 */
export async function autoSyncInitialDataToSupabase(options?: {
  authToken?: string;
  force?: boolean;
}): Promise<AutoSyncReport> {
  const config = getSupabaseConfig();
  if (!config) {
    return {
      synced: false,
      uploadedAssets: 0,
      brandsCount: 0,
      newsCount: 0,
      clientsCount: 0,
      skippedReason: 'Supabase environment variables are not configured yet.',
    };
  }

  if (!options?.force && !config.autoSyncEnabled) {
    return {
      synced: false,
      uploadedAssets: 0,
      brandsCount: 0,
      newsCount: 0,
      clientsCount: 0,
      skippedReason: 'VITE_SUPABASE_AUTOSYNC is disabled.',
    };
  }

  const bundle = buildSupabaseSeedBundle();
  let uploadedAssets = 0;

  for (const asset of bundle.storageAssets) {
    try {
      const res = await fetch(asset.localPath);
      if (!res.ok) continue;
      const blob = await res.blob();
      await supabaseUploadStorageAsset(
        asset.bucket,
        asset.objectPath,
        blob,
        blob.type || inferMimeType(asset.localPath),
        { upsert: false, authToken: options?.authToken }
      );
      uploadedAssets += 1;
    } catch {
      // Continue syncing remaining assets even if one upload is rejected by RLS
    }
  }

  await Promise.allSettled([
    supabaseUpsert(SUPABASE_TABLES.brands, bundle.brands, {
      onConflict: 'slug',
      resolution: 'ignore-duplicates',
      authToken: options?.authToken,
    }),
    supabaseUpsert(SUPABASE_TABLES.news, bundle.newsArticles, {
      onConflict: 'slug',
      resolution: 'ignore-duplicates',
      authToken: options?.authToken,
    }),
    supabaseUpsert(SUPABASE_TABLES.clients, bundle.clients, {
      onConflict: 'slug',
      resolution: 'ignore-duplicates',
      authToken: options?.authToken,
    }),
  ]);

  return {
    synced: true,
    uploadedAssets,
    brandsCount: bundle.brands.length,
    newsCount: bundle.newsArticles.length,
    clientsCount: bundle.clients.length,
  };
}
