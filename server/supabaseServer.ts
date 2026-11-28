import fs from 'fs';
import path from 'path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { PersistedCmsDatabase } from './store';
import type { StoredAdminCredential } from './auth';
import type {
  BrandCategoryEntity,
  CmsBrandEntity,
  CmsNewsArticle,
  EnquiryRecord,
  EnquiryStatus,
  FeedbackEntity,
  MediaAssetItem,
  NewsCategoryEntity,
  PageSeoRecord,
  SiteSettings,
} from '../src/types/cms';
import type { ClientEntity } from '../src/data/clients';

export const DEFAULT_SUPABASE_URL = 'https://sxcjzmturppwznspfeti.supabase.co';
export const DEFAULT_SUPABASE_BUCKET = '360';

const PLACEHOLDER_RE = /^(my_|your_|replace_|change_me|todo|placeholder)/i;

export function sanitizeSupabaseBucketName(rawBucket: string | undefined): string {
  const value = (rawBucket || '').trim();
  if (
    !value ||
    PLACEHOLDER_RE.test(value) ||
    /^https?:\/\//i.test(value) ||
    value.includes('/') ||
    value.includes(' ')
  ) {
    return DEFAULT_SUPABASE_BUCKET;
  }
  return value;
}

export function getResolvedSupabaseUrl(): string {
  const envUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  if (envUrl && /^https?:\/\//i.test(envUrl) && !PLACEHOLDER_RE.test(envUrl)) {
    return envUrl;
  }
  return DEFAULT_SUPABASE_URL;
}

export function getResolvedSupabaseBucket(): string {
  const envBucket =
    process.env.SUPABASE_STORAGE_BUCKET || process.env.VITE_SUPABASE_STORAGE_BUCKET || '';
  return sanitizeSupabaseBucketName(envBucket);
}

export interface ServerSupabaseConfig {
  url: string;
  secretKey: string;
  bucket: string;
}

export function getServerSupabaseConfig(): ServerSupabaseConfig | null {
  const url = getResolvedSupabaseUrl();
  const secretKey = (
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();

  if (!url || !/^https?:\/\//i.test(url) || !secretKey || PLACEHOLDER_RE.test(secretKey)) {
    return null;
  }

  return {
    url,
    secretKey,
    bucket: getResolvedSupabaseBucket(),
  };
}

let cachedClient: SupabaseClient | null = null;
let cachedClientKey = '';

/**
 * Creates a server-only `@supabase/supabase-js` client that natively supports
 * both modern `sb_secret_...` keys and legacy JWT `service_role` keys across
 * PostgreSQL PostgREST and Supabase Storage.
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  const cfg = getServerSupabaseConfig();
  if (!cfg) return null;

  const cacheSignature = `${cfg.url}|${cfg.secretKey.slice(0, 12)}|${cfg.secretKey.length}`;
  if (cachedClient && cachedClientKey === cacheSignature) {
    return cachedClient;
  }

  cachedClient = createClient(cfg.url, cfg.secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        'X-Client-Info': '360-management-cms-server/1.0',
      },
    },
  });
  cachedClientKey = cacheSignature;
  return cachedClient;
}

function inferMimeType(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.ico')) return 'image/x-icon';
  return 'image/jpeg';
}

/* -------------------------------------------------------------------------- */
/* ROW MAPPERS (CMS <-> SUPABASE POSTGRESQL)                                  */
/* -------------------------------------------------------------------------- */

function toBrandRow(b: CmsBrandEntity, updatedAtIso: string) {
  return {
    id: b.id,
    slug: b.slug,
    name: b.name,
    card_title: b.cardTitle,
    card_subtitle: b.cardSubtitle,
    short_category: b.shortCategory,
    brand_group: b.brandGroup,
    category_id: b.categoryId,
    tagline: b.tagline,
    summary: b.summary,
    overview: b.overview,
    capabilities: b.capabilities,
    key_outcomes: b.keyOutcomes,
    ideal_for: b.idealFor,
    accent_tint: b.accentTint,
    logo_light_url: b.logoLightUrl ?? null,
    logo_dark_url: b.logoDarkUrl ?? null,
    banner_image_url: b.bannerImage.src,
    banner_image_alt: b.bannerImage.alt,
    banner_focal_point: b.bannerImage.focalPointClass,
    gallery: b.gallery ?? [],
    seo: b.seo ?? {},
    display_order: b.displayOrder,
    is_active: b.isActive,
    updated_at: updatedAtIso,
  };
}

function fromBrandRow(r: Record<string, unknown>, idx: number): CmsBrandEntity {
  const group = r.brand_group === 'creative' ? 'creative' : r.brand_group === 'corporate' ? 'corporate' : 'other';
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    cardTitle: String(r.card_title || String(r.name).toUpperCase()),
    cardSubtitle: String(r.card_subtitle || r.short_category || 'Business Solutions'),
    shortCategory: String(r.short_category || r.card_subtitle || 'Specialized Solutions'),
    brandGroup: group,
    categoryId: String(r.category_id || group || 'corporate'),
    tagline: String(r.tagline || ''),
    summary: String(r.summary || ''),
    overview: String(r.overview || ''),
    capabilities: Array.isArray(r.capabilities) ? (r.capabilities as CmsBrandEntity['capabilities']) : [],
    keyOutcomes: Array.isArray(r.key_outcomes) ? (r.key_outcomes as string[]) : [],
    idealFor: Array.isArray(r.ideal_for) ? (r.ideal_for as string[]) : [],
    accentTint: String(r.accent_tint || '#E51B2A'),
    logoLightUrl: r.logo_light_url ? String(r.logo_light_url) : undefined,
    logoDarkUrl: r.logo_dark_url ? String(r.logo_dark_url) : undefined,
    bannerImage: {
      src: String(r.banner_image_url || '/assets/images/journal-corporate-overview.jpg'),
      alt: String(r.banner_image_alt || `${String(r.name)} banner`),
      focalPointClass: String(r.banner_focal_point || 'object-center'),
    },
    gallery: Array.isArray(r.gallery) ? (r.gallery as CmsBrandEntity['gallery']) : [],
    seo: r.seo && typeof r.seo === 'object' ? (r.seo as CmsBrandEntity['seo']) : {},
    displayOrder: typeof r.display_order === 'number' ? r.display_order : idx + 1,
    isActive: r.is_active !== false,
  };
}

function toNewsRow(n: CmsNewsArticle, updatedAtIso: string) {
  const seoPayload: Record<string, unknown> = { ...(n.seo ?? {}) };
  if (n.logoUrl) {
    seoPayload._logoUrl = n.logoUrl;
  } else {
    delete seoPayload._logoUrl;
  }
  return {
    id: n.id,
    slug: n.slug,
    title: n.title,
    category: n.category,
    division_name: n.divisionName,
    brand_id: n.brandId,
    published_at: n.publishedAt,
    published_label: n.publishedLabel,
    read_time: n.readTime,
    is_sample_entry: n.isSampleEntry,
    is_published: n.isPublished,
    cover_image_url: n.coverImage.src,
    cover_image_alt: n.coverImage.alt,
    cover_focal_point: n.coverImage.focalPointClass || 'object-center',
    short_intro: n.shortIntro,
    content: n.content,
    key_highlights: n.keyHighlights ?? [],
    gallery: n.gallery,
    related_slugs: n.relatedSlugs ?? [],
    seo: seoPayload,
    updated_at: updatedAtIso,
  };
}

function fromNewsRow(r: Record<string, unknown>): CmsNewsArticle {
  const rawSeo =
    r.seo && typeof r.seo === 'object'
      ? { ...(r.seo as Record<string, unknown>) }
      : {};
  const embeddedLogo =
    typeof rawSeo._logoUrl === 'string' && rawSeo._logoUrl.trim()
      ? rawSeo._logoUrl.trim()
      : undefined;
  delete rawSeo._logoUrl;

  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    category: String(r.category || 'Corporate Structure'),
    divisionName: String(r.division_name || '360 Management'),
    brandId: String(r.brand_id || '360'),
    logoUrl: embeddedLogo,
    publishedAt: String(r.published_at || '2026-01-01'),
    publishedLabel: String(r.published_label || 'Official Group Briefing'),
    readTime: String(r.read_time || '3 min read'),
    isSampleEntry: Boolean(r.is_sample_entry),
    isPublished: r.is_published !== false,
    coverImage: {
      src: String(r.cover_image_url || '/assets/images/journal-corporate-overview.jpg'),
      alt: String(r.cover_image_alt || String(r.title)),
      focalPointClass: String(r.cover_focal_point || 'object-center'),
    },
    shortIntro: String(r.short_intro || ''),
    content: Array.isArray(r.content) ? (r.content as string[]) : [],
    keyHighlights: Array.isArray(r.key_highlights) ? (r.key_highlights as string[]) : [],
    gallery: Array.isArray(r.gallery) ? (r.gallery as CmsNewsArticle['gallery']) : [],
    relatedSlugs: Array.isArray(r.related_slugs) ? (r.related_slugs as string[]) : [],
    seo: rawSeo as CmsNewsArticle['seo'],
  };
}

function toClientRow(c: ClientEntity, updatedAtIso: string) {
  return {
    id: c.id,
    slug: c.slug,
    name: c.name,
    subtitle: c.subtitle ?? null,
    accent_color: c.accentColor,
    logo_url: c.logoUrl ?? null,
    website_url: c.websiteUrl ?? null,
    display_order: c.displayOrder,
    is_active: c.isActive,
    updated_at: updatedAtIso,
  };
}

function fromClientRow(r: Record<string, unknown>, idx: number): ClientEntity {
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    subtitle: r.subtitle ? String(r.subtitle) : '',
    accentColor: String(r.accent_color || '#1c4779'),
    logoUrl: r.logo_url ? String(r.logo_url) : undefined,
    websiteUrl: r.website_url ? String(r.website_url) : undefined,
    displayOrder: typeof r.display_order === 'number' ? r.display_order : idx + 1,
    isActive: r.is_active !== false,
  };
}

function toFeedbackRow(f: FeedbackEntity, updatedAtIso: string) {
  return {
    id: f.id,
    company: f.company,
    quote: f.quote,
    author: f.author,
    role: f.role,
    initials: f.initials,
    avatar_url: f.avatarUrl ?? null,
    display_order: f.displayOrder,
    is_active: f.isActive,
    updated_at: updatedAtIso,
  };
}

function fromFeedbackRow(r: Record<string, unknown>, idx: number): FeedbackEntity {
  return {
    id: String(r.id),
    company: String(r.company),
    quote: String(r.quote),
    author: String(r.author),
    role: String(r.role || 'Client Partner'),
    initials: String(r.initials || 'CM'),
    avatarUrl: r.avatar_url ? String(r.avatar_url) : undefined,
    displayOrder: typeof r.display_order === 'number' ? r.display_order : idx + 1,
    isActive: r.is_active !== false,
  };
}

function toSeoRow(s: PageSeoRecord, updatedAtIso: string) {
  return {
    id: s.id,
    route_path: s.routePath,
    page_label: s.pageLabel,
    meta_title: s.metaTitle ?? null,
    meta_description: s.metaDescription ?? null,
    og_title: s.ogTitle ?? null,
    og_description: s.ogDescription ?? null,
    og_image_url: s.ogImageUrl ?? null,
    keywords: s.keywords ?? null,
    canonical_path: s.canonicalPath ?? null,
    robots: s.robots ?? 'index, follow',
    updated_at: updatedAtIso,
  };
}

function fromSeoRow(r: Record<string, unknown>): PageSeoRecord {
  return {
    id: String(r.id),
    routePath: String(r.route_path),
    pageLabel: String(r.page_label || r.route_path),
    metaTitle: r.meta_title ? String(r.meta_title) : '',
    metaDescription: r.meta_description ? String(r.meta_description) : '',
    ogTitle: r.og_title ? String(r.og_title) : '',
    ogDescription: r.og_description ? String(r.og_description) : '',
    ogImageUrl: r.og_image_url ? String(r.og_image_url) : undefined,
    keywords: r.keywords ? String(r.keywords) : '',
    canonicalPath: r.canonical_path ? String(r.canonical_path) : String(r.route_path),
    robots: r.robots ? String(r.robots) : 'index, follow',
  };
}

function toEnquiryRow(e: EnquiryRecord) {
  return {
    id: e.id,
    reference_id: e.referenceId,
    full_name: e.fullName,
    company_name: e.companyName,
    corporate_email: e.corporateEmail,
    phone_number: e.phoneNumber,
    interested_service: e.interestedService,
    message: e.message,
    status: e.status,
    notes: e.notes,
    source: e.source,
    submitted_at: e.submittedAtIso,
    updated_at: e.updatedAtIso,
  };
}

function fromEnquiryRow(r: Record<string, unknown>): EnquiryRecord {
  const validStatuses: EnquiryStatus[] = ['new', 'in_progress', 'resolved', 'archived'];
  const statusStr = String(r.status || 'new') as EnquiryStatus;
  return {
    id: String(r.id),
    referenceId: String(r.reference_id || r.id),
    fullName: String(r.full_name || ''),
    companyName: String(r.company_name || ''),
    corporateEmail: String(r.corporate_email || ''),
    phoneNumber: String(r.phone_number || ''),
    interestedService: String(r.interested_service || ''),
    message: String(r.message || ''),
    status: validStatuses.includes(statusStr) ? statusStr : 'new',
    notes: String(r.notes || ''),
    source: String(r.source || '360-management-web'),
    submittedAtIso: String(r.submitted_at || new Date().toISOString()),
    updatedAtIso: String(r.updated_at || r.submitted_at || new Date().toISOString()),
  };
}

/* -------------------------------------------------------------------------- */
/* SUPABASE READ, AUTO-SEED & GRANULAR PERSISTENCE                            */
/* -------------------------------------------------------------------------- */

export interface SupabaseHydrationResult {
  reachable: boolean;
  isEmpty: boolean;
  data?: Partial<PersistedCmsDatabase>;
}

export async function fetchCmsFromSupabase(): Promise<SupabaseHydrationResult> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return { reachable: false, isEmpty: true };

  try {
    const [
      settingsRes,
      brandCatsRes,
      brandsRes,
      newsCatsRes,
      newsRes,
      clientsRes,
      feedbacksRes,
      seoRes,
      enquiriesRes,
      adminAuthRes,
    ] = await Promise.all([
      supabase.from('cms_settings').select('id, settings, updated_at').eq('id', 'global').maybeSingle(),
      supabase.from('brand_categories').select('*').order('display_order', { ascending: true }),
      supabase.from('brands').select('*').order('display_order', { ascending: true }),
      supabase.from('news_categories').select('*').order('display_order', { ascending: true }),
      supabase.from('news_articles').select('*').order('published_at', { ascending: false }),
      supabase.from('clients').select('*').order('display_order', { ascending: true }),
      supabase.from('feedbacks').select('*').order('display_order', { ascending: true }),
      supabase.from('page_seo').select('*'),
      supabase.from('corporate_enquiries').select('*').order('submitted_at', { ascending: false }),
      supabase.from('cms_admin_auth').select('email, password_hash, salt, claimed_at').eq('id', 'primary').maybeSingle(),
    ]);

    if (settingsRes.error) {
      return { reachable: false, isEmpty: true };
    }

    const hasSettings = Boolean(settingsRes.data && settingsRes.data.settings);
    const hasBrands = Array.isArray(brandsRes.data) && brandsRes.data.length > 0;
    const isEmpty = !hasSettings && !hasBrands;

    const adminCredential: StoredAdminCredential | null =
      !adminAuthRes.error && adminAuthRes.data
        ? {
            email: String(adminAuthRes.data.email),
            passwordHash: String(adminAuthRes.data.password_hash),
            salt: String(adminAuthRes.data.salt),
            claimedAtIso: String(adminAuthRes.data.claimed_at || new Date().toISOString()),
          }
        : null;

    if (isEmpty) {
      return {
        reachable: true,
        isEmpty: true,
        data: adminCredential ? { adminCredential } : undefined,
      };
    }

    const partial: Partial<PersistedCmsDatabase> = {
      updatedAtIso: settingsRes.data?.updated_at
        ? String(settingsRes.data.updated_at)
        : new Date().toISOString(),
    };

    if (adminCredential) partial.adminCredential = adminCredential;
    if (hasSettings) partial.settings = settingsRes.data!.settings as SiteSettings;
    if (!brandCatsRes.error && Array.isArray(brandCatsRes.data) && brandCatsRes.data.length > 0) {
      partial.brandCategories = brandCatsRes.data.map((r, idx) => ({
        id: String(r.id),
        slug: String(r.slug),
        label: String(r.label),
        displayOrder: typeof r.display_order === 'number' ? r.display_order : idx + 1,
      }));
    }
    if (!brandsRes.error && Array.isArray(brandsRes.data) && brandsRes.data.length > 0) {
      partial.brands = brandsRes.data.map((r, idx) => fromBrandRow(r as Record<string, unknown>, idx));
    }
    if (!newsCatsRes.error && Array.isArray(newsCatsRes.data) && newsCatsRes.data.length > 0) {
      partial.newsCategories = newsCatsRes.data.map((r, idx) => ({
        id: String(r.id),
        slug: String(r.slug),
        label: String(r.label),
        displayOrder: typeof r.display_order === 'number' ? r.display_order : idx + 1,
      }));
    }
    if (!newsRes.error && Array.isArray(newsRes.data) && newsRes.data.length > 0) {
      partial.news = newsRes.data.map((r) => fromNewsRow(r as Record<string, unknown>));
    }
    if (!clientsRes.error && Array.isArray(clientsRes.data) && clientsRes.data.length > 0) {
      partial.clients = clientsRes.data.map((r, idx) => fromClientRow(r as Record<string, unknown>, idx));
    }
    if (!feedbacksRes.error && Array.isArray(feedbacksRes.data) && feedbacksRes.data.length > 0) {
      partial.feedbacks = feedbacksRes.data.map((r, idx) =>
        fromFeedbackRow(r as Record<string, unknown>, idx)
      );
    }
    if (!seoRes.error && Array.isArray(seoRes.data) && seoRes.data.length > 0) {
      partial.pageSeo = seoRes.data.map((r) => fromSeoRow(r as Record<string, unknown>));
    }
    if (!enquiriesRes.error && Array.isArray(enquiriesRes.data)) {
      partial.enquiries = enquiriesRes.data.map((r) => fromEnquiryRow(r as Record<string, unknown>));
    }

    return { reachable: true, isEmpty: false, data: partial };
  } catch {
    return { reachable: false, isEmpty: true };
  }
}

export async function seedAllTablesToSupabase(
  db: PersistedCmsDatabase,
  options?: { uploadLocalMedia?: boolean }
): Promise<boolean> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return false;

  try {
    const nowIso = db.updatedAtIso || new Date().toISOString();

    await supabase.from('cms_settings').upsert(
      { id: 'global', settings: db.settings, updated_at: nowIso },
      { onConflict: 'id' }
    );

    if (db.brandCategories.length > 0) {
      await supabase.from('brand_categories').upsert(
        db.brandCategories.map((c) => ({
          id: c.id,
          slug: c.slug,
          label: c.label,
          display_order: c.displayOrder,
        })),
        { onConflict: 'id' }
      );
    }

    if (db.brands.length > 0) {
      await supabase.from('brands').upsert(
        db.brands.map((b) => toBrandRow(b, nowIso)),
        { onConflict: 'id' }
      );
    }

    if (db.newsCategories.length > 0) {
      await supabase.from('news_categories').upsert(
        db.newsCategories.map((c) => ({
          id: c.id,
          slug: c.slug,
          label: c.label,
          display_order: c.displayOrder,
        })),
        { onConflict: 'id' }
      );
    }

    if (db.news.length > 0) {
      await supabase.from('news_articles').upsert(
        db.news.map((n) => toNewsRow(n, nowIso)),
        { onConflict: 'id' }
      );
    }

    if (db.clients.length > 0) {
      await supabase.from('clients').upsert(
        db.clients.map((c) => toClientRow(c, nowIso)),
        { onConflict: 'id' }
      );
    }

    if (db.feedbacks.length > 0) {
      await supabase.from('feedbacks').upsert(
        db.feedbacks.map((f) => toFeedbackRow(f, nowIso)),
        { onConflict: 'id' }
      );
    }

    if (db.pageSeo.length > 0) {
      await supabase.from('page_seo').upsert(
        db.pageSeo.map((s) => toSeoRow(s, nowIso)),
        { onConflict: 'id' }
      );
    }

    if (db.enquiries.length > 0) {
      await supabase.from('corporate_enquiries').upsert(
        db.enquiries.map((e) => toEnquiryRow(e)),
        { onConflict: 'id' }
      );
    }

    if (options?.uploadLocalMedia) {
      await mirrorBundledAssetsToSupabaseStorage();
    }

    return true;
  } catch {
    return false;
  }
}

export async function upsertSupabaseSettings(settings: SiteSettings, updatedAtIso: string): Promise<void> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return;
  await supabase
    .from('cms_settings')
    .upsert({ id: 'global', settings, updated_at: updatedAtIso }, { onConflict: 'id' });
}

export async function upsertSupabaseAdminCredential(cred: StoredAdminCredential): Promise<void> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return;
  try {
    await supabase.from('cms_admin_auth').upsert(
      {
        id: 'primary',
        email: cred.email,
        password_hash: cred.passwordHash,
        salt: cred.salt,
        claimed_at: cred.claimedAtIso,
      },
      { onConflict: 'id' }
    );
  } catch {
    // Non-fatal if cms_admin_auth table has not been created yet
  }
}

export async function syncSupabaseBrandCategories(categories: BrandCategoryEntity[]): Promise<void> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return;
  const keepIds = categories.map((c) => c.id);
  if (categories.length > 0) {
    await supabase.from('brand_categories').upsert(
      categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        label: c.label,
        display_order: c.displayOrder,
      })),
      { onConflict: 'id' }
    );
  }
  const existing = await supabase.from('brand_categories').select('id');
  if (Array.isArray(existing.data)) {
    const stale = existing.data.map((r) => String(r.id)).filter((id) => !keepIds.includes(id));
    if (stale.length > 0) {
      await supabase.from('brand_categories').delete().in('id', stale);
    }
  }
}

export async function upsertSupabaseBrand(brand: CmsBrandEntity, updatedAtIso: string): Promise<void> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return;
  await supabase.from('brands').upsert(toBrandRow(brand, updatedAtIso), { onConflict: 'id' });
}

export async function syncSupabaseNewsCategories(categories: NewsCategoryEntity[]): Promise<void> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return;
  const keepIds = categories.map((c) => c.id);
  if (categories.length > 0) {
    await supabase.from('news_categories').upsert(
      categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        label: c.label,
        display_order: c.displayOrder,
      })),
      { onConflict: 'id' }
    );
  }
  const existing = await supabase.from('news_categories').select('id');
  if (Array.isArray(existing.data)) {
    const stale = existing.data.map((r) => String(r.id)).filter((id) => !keepIds.includes(id));
    if (stale.length > 0) {
      await supabase.from('news_categories').delete().in('id', stale);
    }
  }
}

export async function upsertSupabaseNews(article: CmsNewsArticle, updatedAtIso: string): Promise<void> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return;
  await supabase.from('news_articles').upsert(toNewsRow(article, updatedAtIso), { onConflict: 'id' });
}

export async function upsertSupabaseClient(client: ClientEntity, updatedAtIso: string): Promise<void> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return;
  await supabase.from('clients').upsert(toClientRow(client, updatedAtIso), { onConflict: 'id' });
}

export async function upsertSupabaseFeedback(
  feedback: FeedbackEntity,
  updatedAtIso: string
): Promise<void> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return;
  await supabase.from('feedbacks').upsert(toFeedbackRow(feedback, updatedAtIso), { onConflict: 'id' });
}

export async function syncSupabasePageSeo(
  records: PageSeoRecord[],
  updatedAtIso: string
): Promise<void> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return;
  if (records.length > 0) {
    await supabase
      .from('page_seo')
      .upsert(records.map((r) => toSeoRow(r, updatedAtIso)), { onConflict: 'id' });
  }
}

export async function upsertSupabaseEnquiry(enquiry: EnquiryRecord): Promise<void> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return;
  await supabase.from('corporate_enquiries').upsert(toEnquiryRow(enquiry), { onConflict: 'id' });
}

export async function deleteSupabaseRow(
  table: 'brands' | 'news_articles' | 'clients' | 'feedbacks' | 'corporate_enquiries',
  id: string
): Promise<void> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return;
  await supabase.from(table).delete().eq('id', id);
}

/* -------------------------------------------------------------------------- */
/* SUPABASE STORAGE (BUCKET "360")                                            */
/* -------------------------------------------------------------------------- */

export async function uploadBufferToSupabaseStorage(
  objectPath: string,
  buffer: Buffer,
  contentType: string
): Promise<string | null> {
  const supabase = getSupabaseAdminClient();
  const cfg = getServerSupabaseConfig();
  if (!supabase || !cfg) return null;

  const cleanPath = objectPath.replace(/^\/+/, '');
  const { error } = await supabase.storage.from(cfg.bucket).upload(cleanPath, buffer, {
    contentType,
    upsert: true,
  });

  if (error) {
    throw new Error(`Supabase Storage upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(cfg.bucket).getPublicUrl(cleanPath);
  return data.publicUrl;
}

export async function listSupabaseUploadedMedia(): Promise<MediaAssetItem[]> {
  const supabase = getSupabaseAdminClient();
  const cfg = getServerSupabaseConfig();
  if (!supabase || !cfg) return [];

  const folders = ['site', 'brands', 'news', 'clients', 'feedbacks', 'team', 'seo'];
  const items: MediaAssetItem[] = [];

  await Promise.all(
    folders.map(async (folder) => {
      try {
        const { data, error } = await supabase.storage
          .from(cfg.bucket)
          .list(`uploads/${folder}`, { limit: 100 });
        if (error || !Array.isArray(data)) return;
        for (const entry of data) {
          if (!entry.name || entry.name === '.emptyFolderPlaceholder') continue;
          const { data: pub } = supabase.storage
            .from(cfg.bucket)
            .getPublicUrl(`uploads/${folder}/${entry.name}`);
          items.push({
            url: pub.publicUrl,
            name: entry.name,
            folder: `supabase/${folder}`,
          });
        }
      } catch {
        // Non-fatal
      }
    })
  );

  return items;
}

async function mirrorBundledAssetsToSupabaseStorage(): Promise<void> {
  const publicRoot = path.resolve(process.cwd(), 'public');
  const groups = [
    { dir: path.resolve(publicRoot, 'assets', 'logo'), prefix: 'logo' },
    { dir: path.resolve(publicRoot, 'assets', 'images'), prefix: 'images' },
  ];

  for (const group of groups) {
    if (!fs.existsSync(group.dir)) continue;
    const entries = fs.readdirSync(group.dir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!['.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico'].includes(ext)) continue;
      const fullPath = path.resolve(group.dir, entry.name);
      if (!fullPath.startsWith(publicRoot + path.sep)) continue;
      try {
        const buf = fs.readFileSync(fullPath);
        await uploadBufferToSupabaseStorage(`${group.prefix}/${entry.name}`, buf, inferMimeType(entry.name));
      } catch {
        // Continue syncing remaining assets
      }
    }
  }
}
