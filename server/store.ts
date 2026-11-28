import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { buildDefaultPublicCmsData } from '../src/data/defaultCmsState';
import type {
  BrandCategoryEntity,
  CmsAdminData,
  CmsBrandEntity,
  CmsNewsArticle,
  CmsPublicData,
  EnquiryRecord,
  EnquiryStatus,
  FeedbackEntity,
  MediaAssetItem,
  NewsCategoryEntity,
  PageSeoRecord,
  SiteSettings,
} from '../src/types/cms';
import type { ClientEntity } from '../src/data/clients';
import type { StoredAdminCredential } from './auth';
import {
  fetchCmsFromSupabase,
  getServerSupabaseConfig,
  listSupabaseUploadedMedia,
  seedAllTablesToSupabase,
} from './supabaseServer';

export interface PersistedCmsDatabase {
  version: number;
  adminCredential: StoredAdminCredential | null;
  settings: SiteSettings;
  brandCategories: BrandCategoryEntity[];
  brands: CmsBrandEntity[];
  newsCategories: NewsCategoryEntity[];
  news: CmsNewsArticle[];
  clients: ClientEntity[];
  feedbacks: FeedbackEntity[];
  pageSeo: PageSeoRecord[];
  enquiries: EnquiryRecord[];
  updatedAtIso: string;
}

const LOCAL_DATA_DIR = path.resolve(process.cwd(), 'data');
const LOCAL_STORE_PATH = path.resolve(LOCAL_DATA_DIR, 'cms-store.json');
const TMP_STORE_PATH = path.resolve(os.tmpdir(), '360-management-cms-store.json');

let memoryStore: PersistedCmsDatabase | null = null;
let lastSupabaseRefreshMs = 0;
let activeHydrationPromise: Promise<PersistedCmsDatabase> | null = null;

const SUPABASE_CACHE_TTL_MS = 15_000;

function createInitialDatabase(): PersistedCmsDatabase {
  const defaults = buildDefaultPublicCmsData();
  return {
    version: 1,
    adminCredential: null,
    settings: defaults.settings,
    brandCategories: defaults.brandCategories,
    brands: defaults.brands,
    newsCategories: defaults.newsCategories,
    news: defaults.news,
    clients: defaults.clients,
    feedbacks: defaults.feedbacks,
    pageSeo: defaults.pageSeo,
    enquiries: [],
    updatedAtIso: defaults.updatedAtIso,
  };
}

function mergeWithDefaults(
  parsed: Partial<PersistedCmsDatabase>,
  base?: PersistedCmsDatabase
): PersistedCmsDatabase {
  const fresh = base ?? createInitialDatabase();
  return {
    version: 1,
    adminCredential: parsed.adminCredential ?? fresh.adminCredential ?? null,
    settings: {
      ...fresh.settings,
      ...(parsed.settings ?? {}),
      company: { ...fresh.settings.company, ...(parsed.settings?.company ?? {}) },
      branding: { ...fresh.settings.branding, ...(parsed.settings?.branding ?? {}) },
      homeHero: { ...fresh.settings.homeHero, ...(parsed.settings?.homeHero ?? {}) },
      watchStory: { ...fresh.settings.watchStory, ...(parsed.settings?.watchStory ?? {}) },
      whoWeAre: { ...fresh.settings.whoWeAre, ...(parsed.settings?.whoWeAre ?? {}) },
      ecosystemSection: {
        ...fresh.settings.ecosystemSection,
        ...(parsed.settings?.ecosystemSection ?? {}),
      },
      whyChooseUs: { ...fresh.settings.whyChooseUs, ...(parsed.settings?.whyChooseUs ?? {}) },
      workflowSection: {
        ...fresh.settings.workflowSection,
        ...(parsed.settings?.workflowSection ?? {}),
      },
      clientsSection: {
        ...fresh.settings.clientsSection,
        ...(parsed.settings?.clientsSection ?? {}),
      },
      feedbacksSection: {
        ...fresh.settings.feedbacksSection,
        ...(parsed.settings?.feedbacksSection ?? {}),
      },
      enquiryForm: { ...fresh.settings.enquiryForm, ...(parsed.settings?.enquiryForm ?? {}) },
      whatsapp: { ...fresh.settings.whatsapp, ...(parsed.settings?.whatsapp ?? {}) },
      socials: Array.isArray(parsed.settings?.socials)
        ? parsed.settings.socials
        : fresh.settings.socials,
      pageHeroes: {
        news: { ...fresh.settings.pageHeroes.news, ...(parsed.settings?.pageHeroes?.news ?? {}) },
        brands: {
          ...fresh.settings.pageHeroes.brands,
          ...(parsed.settings?.pageHeroes?.brands ?? {}),
        },
        about: {
          ...fresh.settings.pageHeroes.about,
          ...(parsed.settings?.pageHeroes?.about ?? {}),
        },
        contact: {
          ...fresh.settings.pageHeroes.contact,
          ...(parsed.settings?.pageHeroes?.contact ?? {}),
        },
        clients: {
          ...fresh.settings.pageHeroes.clients,
          ...(parsed.settings?.pageHeroes?.clients ?? {}),
        },
      },
      aboutPage: { ...fresh.settings.aboutPage, ...(parsed.settings?.aboutPage ?? {}) },
    },
    brandCategories: Array.isArray(parsed.brandCategories)
      ? parsed.brandCategories
      : fresh.brandCategories,
    brands: Array.isArray(parsed.brands) ? parsed.brands : fresh.brands,
    newsCategories: Array.isArray(parsed.newsCategories)
      ? parsed.newsCategories
      : fresh.newsCategories,
    news: Array.isArray(parsed.news) ? parsed.news : fresh.news,
    clients: Array.isArray(parsed.clients) ? parsed.clients : fresh.clients,
    feedbacks: Array.isArray(parsed.feedbacks) ? parsed.feedbacks : fresh.feedbacks,
    pageSeo: Array.isArray(parsed.pageSeo) ? parsed.pageSeo : fresh.pageSeo,
    enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : fresh.enquiries,
    updatedAtIso: parsed.updatedAtIso || fresh.updatedAtIso,
  };
}

function readDiskFallback(): PersistedCmsDatabase | null {
  for (const filePath of [LOCAL_STORE_PATH, TMP_STORE_PATH]) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf8');
        const parsed = JSON.parse(raw) as Partial<PersistedCmsDatabase>;
        return mergeWithDefaults(parsed);
      }
    } catch {
      // Try next fallback path
    }
  }
  return null;
}

export function loadCmsDatabase(): PersistedCmsDatabase {
  if (memoryStore) return memoryStore;
  const fromDisk = readDiskFallback();
  if (fromDisk) {
    memoryStore = fromDisk;
    return memoryStore;
  }
  memoryStore = createInitialDatabase();
  saveCmsDatabase(memoryStore);
  return memoryStore;
}

export function saveCmsDatabase(db: PersistedCmsDatabase): void {
  db.updatedAtIso = new Date().toISOString();
  memoryStore = db;

  const payload = JSON.stringify(db, null, 2);
  // Try project data/ directory first (local Node/AI Studio), gracefully fall back to /tmp on read-only serverless (Netlify)
  for (const targetPath of [LOCAL_STORE_PATH, TMP_STORE_PATH]) {
    try {
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      const tempPath = `${targetPath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
      fs.writeFileSync(tempPath, payload, 'utf8');
      fs.renameSync(tempPath, targetPath);
      return;
    } catch {
      // Try next writable location
    }
  }
}

/**
 * Ensures the CMS state is hydrated from Supabase (the primary persistent database)
 * and automatically seeds empty Supabase tables on first run.
 */
export async function ensureCmsDatabaseLoaded(forceRefresh = false): Promise<PersistedCmsDatabase> {
  const localDb = loadCmsDatabase();

  if (!getServerSupabaseConfig()) {
    return localDb;
  }

  const now = Date.now();
  if (!forceRefresh && lastSupabaseRefreshMs > 0 && now - lastSupabaseRefreshMs < SUPABASE_CACHE_TTL_MS) {
    return localDb;
  }

  if (activeHydrationPromise) {
    return activeHydrationPromise;
  }

  activeHydrationPromise = (async () => {
    try {
      const result = await fetchCmsFromSupabase();
      if (!result.reachable) {
        return localDb;
      }

      if (result.isEmpty) {
        // First-time connection to freshly created Supabase tables -> automatically seed all 9 tables!
        const seededDb = result.data?.adminCredential
          ? { ...localDb, adminCredential: result.data.adminCredential }
          : localDb;
        await seedAllTablesToSupabase(seededDb, { uploadLocalMedia: false });
        memoryStore = seededDb;
        saveCmsDatabase(seededDb);
        lastSupabaseRefreshMs = Date.now();
        return seededDb;
      }

      if (result.data) {
        const merged = mergeWithDefaults(result.data, localDb);
        memoryStore = merged;
        saveCmsDatabase(merged);
        lastSupabaseRefreshMs = Date.now();
        return merged;
      }

      lastSupabaseRefreshMs = Date.now();
      return localDb;
    } catch {
      return localDb;
    } finally {
      activeHydrationPromise = null;
    }
  })();

  return activeHydrationPromise;
}

export function markSupabaseSyncedNow(): void {
  lastSupabaseRefreshMs = Date.now();
}

export function getPublicCmsPayload(): CmsPublicData {
  const db = loadCmsDatabase();
  return {
    settings: db.settings,
    brandCategories: [...db.brandCategories].sort((a, b) => a.displayOrder - b.displayOrder),
    brands: [...db.brands]
      .filter((b) => b.isActive !== false)
      .sort((a, b) => a.displayOrder - b.displayOrder),
    newsCategories: [...db.newsCategories].sort((a, b) => a.displayOrder - b.displayOrder),
    news: [...db.news]
      .filter((n) => n.isPublished !== false)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    clients: [...db.clients]
      .filter((c) => c.isActive !== false)
      .sort((a, b) => a.displayOrder - b.displayOrder),
    feedbacks: [...db.feedbacks]
      .filter((f) => f.isActive !== false)
      .sort((a, b) => a.displayOrder - b.displayOrder),
    pageSeo: db.pageSeo,
    updatedAtIso: db.updatedAtIso,
  };
}

export function getAdminCmsPayload(): CmsAdminData {
  const db = loadCmsDatabase();
  return {
    settings: db.settings,
    brandCategories: [...db.brandCategories].sort((a, b) => a.displayOrder - b.displayOrder),
    brands: [...db.brands].sort((a, b) => a.displayOrder - b.displayOrder),
    newsCategories: [...db.newsCategories].sort((a, b) => a.displayOrder - b.displayOrder),
    news: [...db.news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
    clients: [...db.clients].sort((a, b) => a.displayOrder - b.displayOrder),
    feedbacks: [...db.feedbacks].sort((a, b) => a.displayOrder - b.displayOrder),
    pageSeo: db.pageSeo,
    enquiries: [...db.enquiries].sort((a, b) => b.submittedAtIso.localeCompare(a.submittedAtIso)),
    updatedAtIso: db.updatedAtIso,
  };
}

export function appendEnquiryRecord(input: {
  fullName: string;
  companyName: string;
  corporateEmail: string;
  phoneNumber: string;
  interestedService: string;
  message: string;
  source?: string;
}): EnquiryRecord {
  const db = loadCmsDatabase();
  const nowIso = new Date().toISOString();
  const randomSuffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  const referenceId = `ENQ-${Date.now().toString(36).toUpperCase()}-${randomSuffix}`;
  const record: EnquiryRecord = {
    id: crypto.randomUUID(),
    referenceId,
    fullName: input.fullName,
    companyName: input.companyName,
    corporateEmail: input.corporateEmail,
    phoneNumber: input.phoneNumber,
    interestedService: input.interestedService,
    message: input.message,
    status: 'new',
    notes: '',
    source: input.source || '360-management-web',
    submittedAtIso: nowIso,
    updatedAtIso: nowIso,
  };
  db.enquiries = [record, ...db.enquiries];
  saveCmsDatabase(db);
  return record;
}

export function updateEnquiryRecord(
  id: string,
  patch: { status?: EnquiryStatus; notes?: string }
): EnquiryRecord | null {
  const db = loadCmsDatabase();
  const idx = db.enquiries.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const existing = db.enquiries[idx];
  const validStatuses: EnquiryStatus[] = ['new', 'in_progress', 'resolved', 'archived'];
  const nextStatus =
    patch.status && validStatuses.includes(patch.status) ? patch.status : existing.status;

  const updated: EnquiryRecord = {
    ...existing,
    status: nextStatus,
    notes: typeof patch.notes === 'string' ? patch.notes.slice(0, 2000) : existing.notes,
    updatedAtIso: new Date().toISOString(),
  };

  db.enquiries[idx] = updated;
  saveCmsDatabase(db);
  return updated;
}

export function deleteEnquiryRecord(id: string): boolean {
  const db = loadCmsDatabase();
  const before = db.enquiries.length;
  db.enquiries = db.enquiries.filter((item) => item.id !== id);
  if (db.enquiries.length === before) return false;
  saveCmsDatabase(db);
  return true;
}

export async function listAllMediaAssets(): Promise<MediaAssetItem[]> {
  const publicRoot = path.resolve(process.cwd(), 'public');
  const roots = [
    { dir: path.resolve(publicRoot, 'uploads'), urlPrefix: '/uploads', folder: 'uploads' },
    { dir: path.resolve(publicRoot, 'assets', 'logo'), urlPrefix: '/assets/logo', folder: 'logos' },
    {
      dir: path.resolve(publicRoot, 'assets', 'images'),
      urlPrefix: '/assets/images',
      folder: 'images',
    },
  ];

  const items: MediaAssetItem[] = [];
  const seen = new Set<string>();
  const imageExts = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico']);

  // Include Supabase Storage uploaded assets first
  const cloudItems = await listSupabaseUploadedMedia();
  for (const item of cloudItems) {
    if (!seen.has(item.url)) {
      seen.add(item.url);
      items.push(item);
    }
  }

  const walk = (dirPath: string, urlBase: string, folderLabel: string) => {
    if (!fs.existsSync(dirPath)) return;
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.resolve(dirPath, entry.name);
      if (!fullPath.startsWith(publicRoot + path.sep)) continue;
      if (entry.isDirectory()) {
        walk(fullPath, `${urlBase}/${entry.name}`, `${folderLabel}/${entry.name}`);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (imageExts.has(ext)) {
          const url = `${urlBase}/${entry.name}`;
          if (!seen.has(url)) {
            seen.add(url);
            items.push({ url, name: entry.name, folder: folderLabel });
          }
        }
      }
    }
  };

  for (const root of roots) {
    walk(root.dir, root.urlPrefix, root.folder);
  }

  return items;
}
