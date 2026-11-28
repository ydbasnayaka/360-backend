import { DEFAULT_CLIENTS, type ClientEntity } from '../data/clients';
import {
  SUPABASE_BUCKETS,
  SUPABASE_TABLES,
  isSupabaseConfigured,
  resolveMediaUrl,
  supabaseSelect,
} from './supabaseConfig';

/**
 * Expected Supabase `clients` table row shape (snake_case columns).
 * Allows adding, ordering, and editing clients + logos directly from the backend.
 */
export interface SupabaseClientRow {
  id: string;
  slug: string;
  name: string;
  subtitle?: string | null;
  accent_color?: string | null;
  logo_url?: string | null;
  website_url?: string | null;
  display_order?: number;
  is_active?: boolean;
}

export function mapSupabaseClientRow(
  row: SupabaseClientRow,
  index = 0,
  options?: { supabaseUrl?: string }
): ClientEntity | null {
  if (row.is_active === false) return null;
  if (!row.name) return null;

  const logoUrl = row.logo_url
    ? resolveMediaUrl(row.logo_url, {
        bucket: SUPABASE_BUCKETS.clients,
        supabaseUrl: options?.supabaseUrl,
      })
    : undefined;

  return {
    id: row.id || row.slug || `client-${index + 1}`,
    slug:
      row.slug ||
      row.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
    name: row.name,
    subtitle: row.subtitle || '',
    accentColor: row.accent_color || '#1c4779',
    logoUrl,
    websiteUrl: row.website_url || undefined,
    displayOrder: typeof row.display_order === 'number' ? row.display_order : index + 1,
    isActive: true,
  };
}

let cachedClients: ClientEntity[] | null = null;

export function clearClientsCache(): void {
  cachedClients = null;
}

/**
 * Loads active clients from Supabase (`clients` table + `client-logos` storage bucket)
 * when configured, gracefully falling back to the initial client showcase.
 */
export async function fetchClients(): Promise<ClientEntity[]> {
  if (cachedClients) {
    return cachedClients;
  }

  if (isSupabaseConfigured()) {
    try {
      const rows = await supabaseSelect<SupabaseClientRow>(
        SUPABASE_TABLES.clients,
        'select=*&is_active=eq.true&order=display_order.asc'
      );
      if (Array.isArray(rows) && rows.length > 0) {
        const mapped = rows
          .map((row, idx) => mapSupabaseClientRow(row, idx))
          .filter((item): item is ClientEntity => item !== null);
        if (mapped.length > 0) {
          cachedClients = mapped;
          return mapped;
        }
      }
    } catch {
      // Gracefully fall back if Supabase table is not provisioned yet
    }
  }

  cachedClients = DEFAULT_CLIENTS;
  return DEFAULT_CLIENTS;
}
