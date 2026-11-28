import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEffectiveStats,
  escapeExcelCell,
  filterBrandsByCategory,
  filterNewsByCategory,
  normalizeRoutePath,
  resolvePublicSitePath,
  resolveSeoMeta,
  sanitizeSafeUrl,
  sanitizeSlug,
  stripSitePrefix,
} from '../utils/cmsHelpers';
import {
  createAdminSessionToken,
  hashPassword,
  revokeAdminSessionToken,
  verifyAdminSessionToken,
  verifyPassword,
} from '../../server/auth';
import { sanitizeSupabaseBucketName } from '../../server/supabaseServer';
import { normalizeNetlifyFunctionUrl } from '../../netlify/functions/api';
import { buildDefaultPublicCmsData } from '../data/defaultCmsState';
import { computeOpaqueBounds, shouldTrimBounds } from '../utils/logoTrim';
import {
  buildCookiePreferences,
  parseCookieConsent,
  serializeCookieConsent,
} from '../utils/cookieConsent';

const DEFAULT_CMS_DATA = buildDefaultPublicCmsData();

test('sanitizeSlug normalizes custom URL paths into SEO-safe slugs', () => {
  assert.equal(
    sanitizeSlug('  /Aligning Technology & Financial Governance/  '),
    'aligning-technology-financial-governance'
  );
  assert.equal(sanitizeSlug('!!!', 'fallback-slug'), 'fallback-slug');
});

test('normalizeRoutePath cleans slashes and strips query/hash fragments', () => {
  assert.equal(normalizeRoutePath('news/my-post/?utm=1#top'), '/news/my-post');
  assert.equal(normalizeRoutePath('/'), '/');
  assert.equal(normalizeRoutePath('//brands//rewave-studio/'), '/brands/rewave-studio');
});

test('sanitizeSafeUrl blocks javascript:, vbscript:, and non-image data URLs', () => {
  assert.equal(sanitizeSafeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeSafeUrl('vbscript:msgbox(1)'), '');
  assert.equal(sanitizeSafeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeSafeUrl('//evil.example/payload.js'), '');
  assert.equal(sanitizeSafeUrl('https://360management.lk/about'), 'https://360management.lk/about');
  assert.equal(sanitizeSafeUrl('/uploads/site/logo.png'), '/uploads/site/logo.png');
  assert.equal(
    sanitizeSafeUrl('mailto:contact@360management.lk', { allowMailtoTel: true }),
    'mailto:contact@360management.lk'
  );
});

test('escapeExcelCell neutralizes spreadsheet formula injection prefixes', () => {
  assert.equal(escapeExcelCell('=CMD("calc")'), '\'=CMD("calc")');
  assert.equal(escapeExcelCell('+1+2'), '\'+1+2');
  assert.equal(escapeExcelCell('-100'), '\'-100');
  assert.equal(escapeExcelCell('@SUM(A1:A5)'), '\'@SUM(A1:A5)');
  assert.equal(escapeExcelCell('  =HYPERLINK("http://evil")'), '\'  =HYPERLINK("http://evil")');
  assert.equal(escapeExcelCell('Normal Corporate Note'), 'Normal Corporate Note');
});

test('computeEffectiveStats dynamically updates autoBrandCount metrics', () => {
  const effective = computeEffectiveStats(DEFAULT_CMS_DATA.settings.whyChooseUs.stats, 7);
  const first = effective.find((s) => s.autoBrandCount);
  assert.ok(first);
  assert.equal(first.value, '7');
});

test('resolveSeoMeta prioritizes item SEO, then route page SEO, then defaults', () => {
  const resolved = resolveSeoMeta(
    '/news/custom-article',
    {
      title: 'Fallback Title',
      description: 'Fallback Desc',
      ogImage: '/default.jpg',
    },
    DEFAULT_CMS_DATA.pageSeo,
    {
      metaTitle: 'Custom SEO Title',
      canonicalPath: '/news/custom-article/',
    }
  );
  assert.equal(resolved.title, 'Custom SEO Title');
  assert.equal(resolved.description, 'Fallback Desc');
  assert.equal(resolved.canonicalPath, '/news/custom-article');

  const homeResolved = resolveSeoMeta(
    '/',
    { title: 'Default Home', description: 'Default Home Desc' },
    DEFAULT_CMS_DATA.pageSeo
  );
  assert.equal(homeResolved.title, DEFAULT_CMS_DATA.pageSeo[0].metaTitle);
});

test('brand and news category filters respect active/published flags', () => {
  const allBrands = filterBrandsByCategory(DEFAULT_CMS_DATA.brands, 'all');
  assert.equal(allBrands.length, 4);

  const corporateBrands = filterBrandsByCategory(DEFAULT_CMS_DATA.brands, 'corporate');
  assert.equal(corporateBrands.length, 3);

  const creativeBrands = filterBrandsByCategory(DEFAULT_CMS_DATA.brands, 'creative');
  assert.equal(creativeBrands.length, 1);

  const techNews = filterNewsByCategory(DEFAULT_CMS_DATA.news, 'Technology & Transformation');
  assert.ok(techNews.length >= 1);
  assert.ok(techNews.every((a) => a.category === 'Technology & Transformation'));
});

test('password hashing and HMAC admin session tokens verify and revoke cleanly', () => {
  const { hash, salt } = hashPassword('SuperSecure360!');
  assert.equal(verifyPassword('SuperSecure360!', hash, salt), true);
  assert.equal(verifyPassword('WrongPassword!', hash, salt), false);

  const token = createAdminSessionToken('admin@360management.lk');
  const verified = verifyAdminSessionToken(token);
  assert.ok(verified);
  assert.equal(verified.sub, 'admin@360management.lk');

  revokeAdminSessionToken(token);
  assert.equal(verifyAdminSessionToken(token), null);
});

test('normalizeNetlifyFunctionUrl maps Netlify Function redirect paths cleanly to Express routes', () => {
  assert.equal(normalizeNetlifyFunctionUrl('/api/admin/auth/login'), '/api/admin/auth/login');
  assert.equal(
    normalizeNetlifyFunctionUrl('/.netlify/functions/api/api/admin/auth/login'),
    '/api/admin/auth/login'
  );
  assert.equal(
    normalizeNetlifyFunctionUrl('/.netlify/functions/api/admin/auth/login'),
    '/api/admin/auth/login'
  );
  assert.equal(normalizeNetlifyFunctionUrl('/.netlify/functions/api/sitemap.xml'), '/sitemap.xml');
  assert.equal(normalizeNetlifyFunctionUrl('/sitemap.xml'), '/sitemap.xml');
});

test('resolvePublicSitePath and stripSitePrefix keep embedded website routes cleanly under /site', () => {
  assert.equal(resolvePublicSitePath('/'), '/site');
  assert.equal(resolvePublicSitePath('/news'), '/site/news');
  assert.equal(resolvePublicSitePath('/brands/rewave-studio'), '/site/brands/rewave-studio');
  assert.equal(resolvePublicSitePath('/site/about'), '/site/about');
  assert.equal(resolvePublicSitePath('#contact'), '#contact');
  assert.equal(resolvePublicSitePath('https://360management.lk'), 'https://360management.lk');

  assert.equal(stripSitePrefix('/site'), '/');
  assert.equal(stripSitePrefix('/site/news/article-1/'), '/news/article-1');
  assert.equal(stripSitePrefix('/brands'), '/brands');
});

test('sanitizeSupabaseBucketName ignores S3 URLs and falls back safely to bucket 360', () => {
  assert.equal(
    sanitizeSupabaseBucketName('https://sxcjzmturppwznspfeti.storage.supabase.co/storage/v1/s3'),
    '360'
  );
  assert.equal(sanitizeSupabaseBucketName(''), '360');
  assert.equal(sanitizeSupabaseBucketName('360'), '360');
  assert.equal(sanitizeSupabaseBucketName('custom-bucket'), 'custom-bucket');
});

test('computeOpaqueBounds crops uneven transparent padding around logo artwork accurately', () => {
  const width = 100;
  const height = 80;
  const rgba = new Uint8ClampedArray(width * height * 4);

  // Place an opaque 20x10 rectangle starting at (30, 25)
  for (let y = 25; y < 35; y++) {
    for (let x = 30; x < 50; x++) {
      const idx = (y * width + x) * 4;
      rgba[idx] = 229;
      rgba[idx + 1] = 27;
      rgba[idx + 2] = 42;
      rgba[idx + 3] = 255;
    }
  }

  const bounds = computeOpaqueBounds(rgba, width, height, 12, 2);
  assert.deepEqual(bounds, { x: 28, y: 23, width: 24, height: 14 });
  assert.equal(shouldTrimBounds(bounds!, width, height), true);

  // Fully transparent image returns null
  const emptyRgba = new Uint8ClampedArray(40 * 40 * 4);
  assert.equal(computeOpaqueBounds(emptyRgba, 40, 40), null);
});

test('cookie consent preferences serialize, parse, and always enforce strictly necessary cookies', () => {
  const prefs = buildCookiePreferences(
    { functional: true, analytics: false, marketing: true },
    '2026-11-28T10:00:00.000Z'
  );
  assert.equal(prefs.necessary, true);

  const raw = serializeCookieConsent(prefs);
  const parsed = parseCookieConsent(raw);
  assert.ok(parsed);
  assert.equal(parsed.necessary, true);
  assert.equal(parsed.functional, true);
  assert.equal(parsed.analytics, false);
  assert.equal(parsed.marketing, true);
  assert.equal(parsed.decidedAtIso, '2026-11-28T10:00:00.000Z');

  // Malformed payload returns null safely
  assert.equal(parseCookieConsent('{bad-json'), null);
  assert.equal(parseCookieConsent(null), null);
});
