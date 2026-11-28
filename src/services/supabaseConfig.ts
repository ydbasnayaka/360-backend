/**
 * Supabase Database & Storage integration layer.
 * Prepared so connecting a Supabase project only requires setting
 * VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.
 */

export const SUPABASE_TABLES = {
  news: 'news_articles',
  brands: 'brands',
  clients: 'clients',
  media: 'media_assets',
  enquiries: 'corporate_enquiries',
} as const;

export const SUPABASE_BUCKETS = {
  media: '360',
  news: '360',
  brands: '360',
  clients: '360',
} as const;

export interface SupabaseRuntimeConfig {
  url: string;
  anonKey: string;
  defaultBucket: string;
  liveEnabled: boolean;
  autoSyncEnabled: boolean;
}

function readEnvString(key: string): string {
  try {
    const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
    return (metaEnv?.[key] ?? '').trim();
  } catch {
    return '';
  }
}

export function isJwtToken(token: string): boolean {
  const parts = token.trim().split('.');
  return parts.length === 3 && parts.every((segment) => segment.length > 0);
}

/**
 * Builds Supabase REST/Storage headers compatible with BOTH legacy JWT `anon` keys
 * and modern `sb_publishable_...` keys (which must be sent in `apikey`, not as Bearer JWT).
 */
export function buildSupabaseHeaders(
  anonKey: string,
  extraHeaders?: Record<string, string>,
  authToken?: string
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: anonKey,
    ...extraHeaders,
  };
  const bearerCandidate = authToken || anonKey;
  if (isJwtToken(bearerCandidate)) {
    headers.Authorization = `Bearer ${bearerCandidate}`;
  }
  return headers;
}

export function getSupabaseConfig(): SupabaseRuntimeConfig | null {
  const url = readEnvString('VITE_SUPABASE_URL').replace(/\/+$/, '');
  const anonKey = readEnvString('VITE_SUPABASE_ANON_KEY');
  if (!url || !anonKey) {
    return null;
  }

  const defaultBucket = readEnvString('VITE_SUPABASE_STORAGE_BUCKET') || SUPABASE_BUCKETS.media;
  const liveEnabled = readEnvString('VITE_SUPABASE_ENABLED').toLowerCase() === 'true';
  const autoSyncEnabled = readEnvString('VITE_SUPABASE_AUTOSYNC').toLowerCase() === 'true';
  return { url, anonKey, defaultBucket, liveEnabled, autoSyncEnabled };
}

export function isSupabaseConfigured(): boolean {
  const config = getSupabaseConfig();
  return Boolean(config && config.liveEnabled);
}

/**
 * Resolves either a local asset path (`/assets/...`), full URL (`https://...`),
 * or a Supabase Storage object path (`news/banner.jpg` or `supabase://bucket/path`)
 * into a browser-ready URL.
 */
export function resolveMediaUrl(
  pathOrUrl: string,
  options?: {
    bucket?: string;
    supabaseUrl?: string;
  }
): string {
  const trimmed = (pathOrUrl || '').trim();
  if (!trimmed) return '';

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  const baseUrl = (options?.supabaseUrl ?? getSupabaseConfig()?.url ?? '').replace(/\/+$/, '');
  if (!baseUrl) {
    return `/${trimmed.replace(/^\/+/, '')}`;
  }

  if (trimmed.startsWith('supabase://')) {
    const withoutScheme = trimmed.slice('supabase://'.length).replace(/^\/+/, '');
    const slashIndex = withoutScheme.indexOf('/');
    if (slashIndex > 0) {
      const parsedBucket = withoutScheme.slice(0, slashIndex);
      const objectPath = withoutScheme.slice(slashIndex + 1);
      return `${baseUrl}/storage/v1/object/public/${parsedBucket}/${objectPath}`;
    }
  }

  const bucket = options?.bucket || getSupabaseConfig()?.defaultBucket || SUPABASE_BUCKETS.media;
  const cleanObjectPath = trimmed.replace(/^\/+/, '');
  return `${baseUrl}/storage/v1/object/public/${bucket}/${cleanObjectPath}`;
}

/**
 * Lightweight PostgREST GET helper for reading public tables from Supabase
 * without requiring the full client SDK bundle until backend admin features are added.
 */
export async function supabaseSelect<T>(
  table: string,
  queryString = 'select=*',
  signal?: AbortSignal
): Promise<T[] | null> {
  const config = getSupabaseConfig();
  if (!config || !config.liveEnabled) return null;

  const endpoint = `${config.url}/rest/v1/${encodeURIComponent(table)}?${queryString}`;
  const response = await fetch(endpoint, {
    method: 'GET',
    headers: buildSupabaseHeaders(config.anonKey, { Accept: 'application/json' }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Supabase query on ${table} failed (${response.status})`);
  }

  return (await response.json()) as T[];
}

/**
 * Lightweight PostgREST INSERT helper for writing records (e.g. enquiries) to Supabase.
 */
export async function supabaseInsert<TResponse = Record<string, unknown>>(
  table: string,
  payload: Record<string, unknown>
): Promise<TResponse | null> {
  const config = getSupabaseConfig();
  if (!config || !config.liveEnabled) return null;

  const endpoint = `${config.url}/rest/v1/${encodeURIComponent(table)}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: buildSupabaseHeaders(config.anonKey, {
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    }),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Supabase insert on ${table} failed (${response.status})`);
  }

  const rows = (await response.json()) as TResponse[];
  return Array.isArray(rows) ? (rows[0] ?? null) : null;
}

/**
 * Idempotent PostgREST UPSERT helper used by the post-deploy auto-sync utility.
 * Uses `ignore-duplicates` by default so backend edits made in Supabase are never overwritten.
 */
export async function supabaseUpsert<TResponse = Record<string, unknown>>(
  table: string,
  rows: Record<string, unknown>[],
  options?: {
    onConflict?: string;
    resolution?: 'ignore-duplicates' | 'merge-duplicates';
    authToken?: string;
  }
): Promise<TResponse[] | null> {
  const config = getSupabaseConfig();
  if (!config || rows.length === 0) return null;

  const onConflict = options?.onConflict ?? 'slug';
  const resolution = options?.resolution ?? 'ignore-duplicates';
  const endpoint = `${config.url}/rest/v1/${encodeURIComponent(table)}?on_conflict=${encodeURIComponent(onConflict)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: buildSupabaseHeaders(
      config.anonKey,
      {
        'Content-Type': 'application/json',
        Prefer: `resolution=${resolution},return=representation`,
      },
      options?.authToken
    ),
    body: JSON.stringify(rows),
  });

  if (!response.ok) {
    throw new Error(`Supabase upsert on ${table} failed (${response.status})`);
  }

  return (await response.json()) as TResponse[];
}

/**
 * Uploads a Blob/ArrayBuffer to a Supabase Storage bucket path (`x-upsert: false` by default
 * so existing backend-replaced photos are preserved).
 */
export async function supabaseUploadStorageAsset(
  bucket: string,
  objectPath: string,
  body: Blob | ArrayBuffer,
  contentType: string,
  options?: { upsert?: boolean; authToken?: string }
): Promise<string | null> {
  const config = getSupabaseConfig();
  if (!config) return null;

  const cleanPath = objectPath.replace(/^\/+/, '');
  const endpoint = `${config.url}/storage/v1/object/${encodeURIComponent(bucket)}/${cleanPath}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: buildSupabaseHeaders(
      config.anonKey,
      {
        'Content-Type': contentType,
        'x-upsert': options?.upsert ? 'true' : 'false',
      },
      options?.authToken
    ),
    body,
  });

  // 409 Conflict means the asset already exists in Storage — keep existing backend file safely
  if (response.status === 409) {
    return `${config.url}/storage/v1/object/public/${bucket}/${cleanPath}`;
  }

  if (!response.ok) {
    throw new Error(`Supabase storage upload to ${bucket}/${cleanPath} failed (${response.status})`);
  }

  return `${config.url}/storage/v1/object/public/${bucket}/${cleanPath}`;
}
