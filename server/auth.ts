import crypto from 'crypto';

export interface StoredAdminCredential {
  email: string;
  passwordHash: string;
  salt: string;
  claimedAtIso: string;
}

const PLACEHOLDER_ENV_PATTERN =
  /^(my_|your_|replace_|change_me|todo|placeholder|enter_|ai_studio_|<|cms_admin_password$)/i;

const FALLBACK_PROCESS_SECRET = crypto.randomBytes(32).toString('hex');

/**
 * Derives a stable HMAC session signing key across serverless invocations (e.g. Netlify Functions)
 * without requiring an extra SESSION_SECRET env var when SUPABASE_SECRET_KEY or CMS_ADMIN_PASSWORD is set.
 */
function getSessionSecret(): string {
  const explicit = (process.env.SESSION_SECRET || '').trim();
  if (explicit && explicit.length >= 16 && !PLACEHOLDER_ENV_PATTERN.test(explicit)) {
    return explicit;
  }

  const seedMaterial = (
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.CMS_ADMIN_PASSWORD ||
    ''
  ).trim();

  if (seedMaterial && !PLACEHOLDER_ENV_PATTERN.test(seedMaterial)) {
    return crypto
      .createHmac('sha256', '360-management-cms-session-v1')
      .update(seedMaterial)
      .digest('hex');
  }

  return FALLBACK_PROCESS_SECRET;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const revokedTokens = new Set<string>();

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  if (!password || !storedHash || !salt) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(storedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function constantTimeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getConfiguredEnvAdminPassword(): string {
  const raw = (process.env.CMS_ADMIN_PASSWORD || '').trim();
  if (!raw || raw.length < 8 || PLACEHOLDER_ENV_PATTERN.test(raw)) {
    return '';
  }
  return raw;
}

export function isEnvAdminPasswordConfigured(): boolean {
  return Boolean(getConfiguredEnvAdminPassword());
}

export function verifyAdminCredentials(
  password: string,
  storedCredential: StoredAdminCredential | null
): boolean {
  const envPassword = getConfiguredEnvAdminPassword();
  if (envPassword) {
    return constantTimeStringEqual(password, envPassword);
  }
  if (!storedCredential) return false;
  return verifyPassword(password, storedCredential.passwordHash, storedCredential.salt);
}

interface SessionPayload {
  sub: string;
  role: 'admin';
  iat: number;
  exp: number;
  jti: string;
}

export function createAdminSessionToken(adminEmail: string): string {
  const now = Date.now();
  const payload: SessionPayload = {
    sub: adminEmail,
    role: 'admin',
    iat: now,
    exp: now + SESSION_TTL_MS,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifyAdminSessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  if (revokedTokens.has(token)) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, receivedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');

  if (!constantTimeStringEqual(receivedSig, expectedSig)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (payload.role !== 'admin' || typeof payload.exp !== 'number' || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function revokeAdminSessionToken(token: string | undefined): void {
  if (token) {
    revokedTokens.add(token);
  }
}
