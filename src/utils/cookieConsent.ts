export interface CookieConsentPreferences {
  necessary: true;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
  decidedAtIso: string;
  version: number;
}

export const COOKIE_CONSENT_VERSION = 1;
export const COOKIE_STORAGE_KEY = '360_cookie_consent_v1';
export const COOKIE_NAME = '360_cookie_consent';
export const OPEN_COOKIE_SETTINGS_EVENT = '360:open-cookie-settings';

export function buildCookiePreferences(
  input: Partial<Pick<CookieConsentPreferences, 'functional' | 'analytics' | 'marketing'>>,
  nowIso = new Date().toISOString()
): CookieConsentPreferences {
  return {
    necessary: true,
    functional: Boolean(input.functional),
    analytics: Boolean(input.analytics),
    marketing: Boolean(input.marketing),
    decidedAtIso: nowIso,
    version: COOKIE_CONSENT_VERSION,
  };
}

export function serializeCookieConsent(prefs: CookieConsentPreferences): string {
  return JSON.stringify({
    v: prefs.version,
    n: true,
    f: Boolean(prefs.functional),
    a: Boolean(prefs.analytics),
    m: Boolean(prefs.marketing),
    t: prefs.decidedAtIso,
  });
}

export function parseCookieConsent(raw: string | null | undefined): CookieConsentPreferences | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;

    // Support both compact cookie format and full object format
    const functional =
      typeof parsed.f === 'boolean'
        ? parsed.f
        : typeof parsed.functional === 'boolean'
        ? parsed.functional
        : false;
    const analytics =
      typeof parsed.a === 'boolean'
        ? parsed.a
        : typeof parsed.analytics === 'boolean'
        ? parsed.analytics
        : false;
    const marketing =
      typeof parsed.m === 'boolean'
        ? parsed.m
        : typeof parsed.marketing === 'boolean'
        ? parsed.marketing
        : false;
    const decidedAtIso =
      typeof parsed.t === 'string' && parsed.t
        ? parsed.t
        : typeof parsed.decidedAtIso === 'string' && parsed.decidedAtIso
        ? parsed.decidedAtIso
        : new Date().toISOString();
    const version =
      typeof parsed.v === 'number'
        ? parsed.v
        : typeof parsed.version === 'number'
        ? parsed.version
        : COOKIE_CONSENT_VERSION;

    return {
      necessary: true,
      functional,
      analytics,
      marketing,
      decidedAtIso,
      version,
    };
  } catch {
    return null;
  }
}

function readBrowserCookieValue(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) return null;
  const prefix = `${name}=`;
  const parts = document.cookie.split(';');
  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (part.startsWith(prefix)) {
      try {
        return decodeURIComponent(part.slice(prefix.length));
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function readStoredCookieConsent(): CookieConsentPreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const fromLocal = window.localStorage.getItem(COOKIE_STORAGE_KEY);
    const parsedLocal = parseCookieConsent(fromLocal);
    if (parsedLocal) return parsedLocal;
  } catch {
    // localStorage may be blocked in restricted iframes
  }

  const fromCookie = readBrowserCookieValue(COOKIE_NAME);
  return parseCookieConsent(fromCookie);
}

export function saveCookieConsent(prefs: CookieConsentPreferences): void {
  const serialized = serializeCookieConsent(prefs);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(COOKIE_STORAGE_KEY, serialized);
    } catch {
      // Non-fatal if storage is blocked
    }
  }

  if (typeof document !== 'undefined') {
    const maxAgeSeconds = 60 * 60 * 24 * 180; // 180 days
    const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(
      serialized
    )}; Max-Age=${maxAgeSeconds}; Path=/; SameSite=Lax${secureFlag}`;
  }
}

export function openCookieSettingsModal(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
}
