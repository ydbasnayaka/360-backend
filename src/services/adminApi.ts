import type {
  BrandCategoryEntity,
  CmsAdminData,
  CmsBrandEntity,
  CmsNewsArticle,
  EnquiryRecord,
  EnquiryStatus,
  FeedbackEntity,
  MediaAssetItem,
  NewsCategoryEntity,
  PageSeoRecord,
  SiteSettings,
} from '../types/cms';
import type { ClientEntity } from '../data/clients';

export interface AdminAuthStatus {
  envConfigured: boolean;
  claimed: boolean;
  needsFirstRunSetup: boolean;
  authenticated: boolean;
  adminEmail: string;
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function authHeaders(token: string | null, extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(extra ?? {}) };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchAdminAuthStatus(token: string | null): Promise<AdminAuthStatus> {
  const res = await fetch('/api/admin/auth/status', {
    headers: authHeaders(token),
    cache: 'no-store',
  });
  return parseJsonOrThrow<AdminAuthStatus>(res);
}

export async function setupInitialAdmin(
  email: string,
  password: string
): Promise<{ token: string; adminEmail: string }> {
  const res = await fetch('/api/admin/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJsonOrThrow<{ token: string; adminEmail: string }>(res);
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ token: string; adminEmail: string }> {
  const res = await fetch('/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJsonOrThrow<{ token: string; adminEmail: string }>(res);
}

export async function logoutAdmin(token: string | null): Promise<void> {
  if (!token) return;
  await fetch('/api/admin/auth/logout', {
    method: 'POST',
    headers: authHeaders(token),
  }).catch(() => {});
}

export async function fetchAdminCmsState(token: string): Promise<CmsAdminData> {
  const res = await fetch('/api/admin/state', {
    headers: authHeaders(token),
    cache: 'no-store',
  });
  return parseJsonOrThrow<CmsAdminData>(res);
}

export async function saveAdminSettings(
  token: string,
  settings: SiteSettings
): Promise<{ ok: boolean; settings: SiteSettings }> {
  const res = await fetch('/api/admin/settings', {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(settings),
  });
  return parseJsonOrThrow<{ ok: boolean; settings: SiteSettings }>(res);
}

export async function saveBrandCategories(
  token: string,
  categories: BrandCategoryEntity[]
): Promise<{ ok: boolean; brandCategories: BrandCategoryEntity[] }> {
  const res = await fetch('/api/admin/brand-categories', {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ categories }),
  });
  return parseJsonOrThrow(res);
}

export async function createBrand(
  token: string,
  payload: Partial<CmsBrandEntity>
): Promise<{ ok: boolean; brand: CmsBrandEntity; brands: CmsBrandEntity[] }> {
  const res = await fetch('/api/admin/brands', {
    method: 'POST',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function updateBrand(
  token: string,
  id: string,
  payload: Partial<CmsBrandEntity>
): Promise<{ ok: boolean; brand: CmsBrandEntity; brands: CmsBrandEntity[] }> {
  const res = await fetch(`/api/admin/brands/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function deleteBrand(
  token: string,
  id: string
): Promise<{ ok: boolean; brands: CmsBrandEntity[] }> {
  const res = await fetch(`/api/admin/brands/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return parseJsonOrThrow(res);
}

export async function saveNewsCategories(
  token: string,
  categories: NewsCategoryEntity[]
): Promise<{ ok: boolean; newsCategories: NewsCategoryEntity[] }> {
  const res = await fetch('/api/admin/news-categories', {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ categories }),
  });
  return parseJsonOrThrow(res);
}

export async function createNewsArticle(
  token: string,
  payload: Partial<CmsNewsArticle>
): Promise<{ ok: boolean; article: CmsNewsArticle; news: CmsNewsArticle[] }> {
  const res = await fetch('/api/admin/news', {
    method: 'POST',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function updateNewsArticle(
  token: string,
  id: string,
  payload: Partial<CmsNewsArticle>
): Promise<{ ok: boolean; article: CmsNewsArticle; news: CmsNewsArticle[] }> {
  const res = await fetch(`/api/admin/news/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function deleteNewsArticle(
  token: string,
  id: string
): Promise<{ ok: boolean; news: CmsNewsArticle[] }> {
  const res = await fetch(`/api/admin/news/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return parseJsonOrThrow(res);
}

export async function createClient(
  token: string,
  payload: Partial<ClientEntity>
): Promise<{ ok: boolean; client: ClientEntity; clients: ClientEntity[] }> {
  const res = await fetch('/api/admin/clients', {
    method: 'POST',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function updateClient(
  token: string,
  id: string,
  payload: Partial<ClientEntity>
): Promise<{ ok: boolean; client: ClientEntity; clients: ClientEntity[] }> {
  const res = await fetch(`/api/admin/clients/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function deleteClient(
  token: string,
  id: string
): Promise<{ ok: boolean; clients: ClientEntity[] }> {
  const res = await fetch(`/api/admin/clients/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return parseJsonOrThrow(res);
}

export async function createFeedback(
  token: string,
  payload: Partial<FeedbackEntity>
): Promise<{ ok: boolean; feedback: FeedbackEntity; feedbacks: FeedbackEntity[] }> {
  const res = await fetch('/api/admin/feedbacks', {
    method: 'POST',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function updateFeedback(
  token: string,
  id: string,
  payload: Partial<FeedbackEntity>
): Promise<{ ok: boolean; feedback: FeedbackEntity; feedbacks: FeedbackEntity[] }> {
  const res = await fetch(`/api/admin/feedbacks/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function deleteFeedback(
  token: string,
  id: string
): Promise<{ ok: boolean; feedbacks: FeedbackEntity[] }> {
  const res = await fetch(`/api/admin/feedbacks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return parseJsonOrThrow(res);
}

export async function savePageSeoRecords(
  token: string,
  pageSeo: PageSeoRecord[]
): Promise<{ ok: boolean; pageSeo: PageSeoRecord[] }> {
  const res = await fetch('/api/admin/seo', {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ pageSeo }),
  });
  return parseJsonOrThrow(res);
}

export async function updateEnquiry(
  token: string,
  id: string,
  patch: { status?: EnquiryStatus; notes?: string }
): Promise<{ ok: boolean; enquiry: EnquiryRecord }> {
  const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(patch),
  });
  return parseJsonOrThrow(res);
}

export async function deleteEnquiry(token: string, id: string): Promise<{ ok: boolean }> {
  const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return parseJsonOrThrow(res);
}

export async function downloadEnquiriesExcel(
  token: string,
  filters?: { status?: string; service?: string }
): Promise<Blob> {
  const params = new URLSearchParams();
  if (filters?.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters?.service && filters.service !== 'all') params.set('service', filters.service);
  const qs = params.toString() ? `?${params.toString()}` : '';

  const res = await fetch(`/api/admin/enquiries/export.xlsx${qs}`, {
    headers: authHeaders(token),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || `Excel export failed (${res.status})`);
  }
  return await res.blob();
}

export async function uploadMediaImage(
  token: string,
  file: File,
  folder: 'site' | 'brands' | 'news' | 'clients' | 'feedbacks' | 'team' | 'seo' = 'site'
): Promise<{ ok: boolean; url: string; supabaseUrl?: string | null; name: string }> {
  const formData = new FormData();
  formData.append('folder', folder);
  formData.append('file', file);

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: authHeaders(token),
    body: formData,
  });
  return parseJsonOrThrow(res);
}

export async function fetchMediaLibrary(token: string): Promise<MediaAssetItem[]> {
  const res = await fetch('/api/admin/media', {
    headers: authHeaders(token),
    cache: 'no-store',
  });
  const data = await parseJsonOrThrow<{ items: MediaAssetItem[] }>(res);
  return data.items;
}
