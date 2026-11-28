import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import {
  createAdminSessionToken,
  hashPassword,
  isEnvAdminPasswordConfigured,
  revokeAdminSessionToken,
  verifyAdminCredentials,
  verifyAdminSessionToken,
} from './auth';
import {
  appendEnquiryRecord,
  deleteEnquiryRecord,
  ensureCmsDatabaseLoaded,
  getAdminCmsPayload,
  getPublicCmsPayload,
  listAllMediaAssets,
  loadCmsDatabase,
  markSupabaseSyncedNow,
  saveCmsDatabase,
  updateEnquiryRecord,
} from './store';
import { generateEnquiriesExcelBuffer } from './excelExport';
import {
  deleteSupabaseRow,
  syncSupabaseBrandCategories,
  syncSupabaseNewsCategories,
  syncSupabasePageSeo,
  uploadBufferToSupabaseStorage,
  upsertSupabaseAdminCredential,
  upsertSupabaseBrand,
  upsertSupabaseClient,
  upsertSupabaseEnquiry,
  upsertSupabaseFeedback,
  upsertSupabaseNews,
  upsertSupabaseSettings,
} from './supabaseServer';
import {
  normalizeRoutePath,
  sanitizeSafeUrl,
  sanitizeSlug,
} from '../src/utils/cmsHelpers';
import type {
  BrandCategoryEntity,
  CmsBrandEntity,
  CmsNewsArticle,
  EnquiryStatus,
  FeedbackEntity,
  NewsCategoryEntity,
  PageSeoRecord,
  SiteSettings,
} from '../src/types/cms';
import type { ClientEntity } from '../src/data/clients';

const UPLOAD_FOLDERS = new Set(['site', 'brands', 'news', 'clients', 'feedbacks', 'team', 'seo']);
const UPLOADS_ROOT = path.resolve(process.cwd(), 'public', 'uploads');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024, // 8 MB max per image
    files: 1,
  },
});

function detectImageType(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // PNG: 89 50 4E 47
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { ext: '.png', mime: 'image/png' };
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // GIF: 47 49 46 38
  if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x38) {
    return { ext: '.gif', mime: 'image/gif' };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  // ICO: 00 00 01 00
  if (buffer[0] === 0x00 && buffer[1] === 0x00 && buffer[2] === 0x01 && buffer[3] === 0x00) {
    return { ext: '.ico', mime: 'image/x-icon' };
  }
  return null;
}

function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim() || undefined;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const payload = verifyAdminSessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Authentication required. Please sign in to the CMS.' });
    return;
  }
  next();
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Simple in-memory rate limit bucket for public enquiry submissions
const enquiryRateBucket = new Map<string, { count: number; resetAt: number }>();

function checkEnquiryRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = enquiryRateBucket.get(ip);
  if (!entry || entry.resetAt < now) {
    enquiryRateBucket.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 12) return false;
  entry.count += 1;
  return true;
}

async function runSupabaseWrite(task: () => Promise<void>): Promise<void> {
  try {
    await task();
    markSupabaseSyncedNow();
  } catch {
    // Keep local response functional even if cloud database is temporarily unreachable
  }
}

export function createApiApp(): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '5mb' }));

  /* ------------------------------------------------------------------------ */
  /* PUBLIC API ROUTES                                                        */
  /* ------------------------------------------------------------------------ */

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: '360-management-cms' });
  });

  app.get('/api/cms/bootstrap', async (_req, res) => {
    await ensureCmsDatabaseLoaded();
    res.setHeader('Cache-Control', 'no-store');
    res.json(getPublicCmsPayload());
  });

  app.post('/api/enquiries', async (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkEnquiryRateLimit(ip)) {
      res.status(429).json({ error: 'Too many submissions. Please wait a minute and try again.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const fullName = String(body.fullName || '').trim().slice(0, 120);
    const companyName = String(body.companyName || '').trim().slice(0, 140);
    const corporateEmail = String(body.corporateEmail || '').trim().toLowerCase().slice(0, 160);
    const phoneNumber = String(body.phoneNumber || '').trim().slice(0, 30);
    const interestedService = String(body.interestedService || '').trim().slice(0, 120);
    const message = String(body.message || '').trim().slice(0, 2000);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (companyName.length < 2) {
      res.status(400).json({ error: 'Please enter your company or organization name.' });
      return;
    }
    if (!emailRegex.test(corporateEmail)) {
      res.status(400).json({ error: 'Please enter a valid corporate email address.' });
      return;
    }
    if (!interestedService) {
      res.status(400).json({ error: 'Please select a requirement option.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Please describe your requirement (at least 10 characters).' });
      return;
    }

    await ensureCmsDatabaseLoaded();
    const saved = appendEnquiryRecord({
      fullName,
      companyName,
      corporateEmail,
      phoneNumber,
      interestedService,
      message,
      source: '360-management-web',
    });

    await runSupabaseWrite(() => upsertSupabaseEnquiry(saved));

    res.status(201).json({
      success: true,
      id: saved.id,
      referenceId: saved.referenceId,
      submittedAtIso: saved.submittedAtIso,
      storageMode: 'backend',
    });
  });

  // Dynamic XML Sitemap reflecting every customized route, active brand, and published news article
  app.get('/sitemap.xml', async (_req, res) => {
    await ensureCmsDatabaseLoaded();
    const cms = getPublicCmsPayload();
    const origin = (cms.settings.company.siteOrigin || 'https://360management.lk').replace(
      /\/+$/,
      ''
    );

    const urlEntries = new Map<string, { priority: string; changefreq: string }>();
    const baseRoutes = [
      { path: '/', priority: '1.0', changefreq: 'weekly' },
      { path: '/news', priority: '0.9', changefreq: 'weekly' },
      { path: '/brands', priority: '0.9', changefreq: 'weekly' },
      { path: '/about', priority: '0.8', changefreq: 'monthly' },
      { path: '/contact', priority: '0.8', changefreq: 'monthly' },
      { path: '/clients', priority: '0.7', changefreq: 'monthly' },
    ];

    for (const r of baseRoutes) {
      urlEntries.set(r.path, { priority: r.priority, changefreq: r.changefreq });
    }
    for (const brand of cms.brands) {
      const pathStr = normalizeRoutePath(brand.seo?.canonicalPath || `/brands/${brand.slug}`);
      urlEntries.set(pathStr, { priority: '0.85', changefreq: 'monthly' });
    }
    for (const article of cms.news) {
      const pathStr = normalizeRoutePath(article.seo?.canonicalPath || `/news/${article.slug}`);
      urlEntries.set(pathStr, { priority: '0.8', changefreq: 'monthly' });
    }

    const xmlRows = Array.from(urlEntries.entries())
      .map(
        ([routePath, cfg]) => `  <url>
    <loc>${escapeXmlAttr(`${origin}${routePath}`)}</loc>
    <changefreq>${cfg.changefreq}</changefreq>
    <priority>${cfg.priority}</priority>
  </url>`
      )
      .join('\n');

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlRows}
</urlset>`);
  });

  /* ------------------------------------------------------------------------ */
  /* ADMIN AUTHENTICATION ROUTES                                              */
  /* ------------------------------------------------------------------------ */

  app.get('/api/admin/auth/status', async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const envConfigured = isEnvAdminPasswordConfigured();
    const claimed = Boolean(db.adminCredential);
    const token = extractBearerToken(req);
    const session = verifyAdminSessionToken(token);

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      envConfigured,
      claimed,
      needsFirstRunSetup: !envConfigured && !claimed,
      authenticated: Boolean(session),
      adminEmail: session?.sub || db.adminCredential?.email || 'admin@360management.lk',
    });
  });

  app.post('/api/admin/auth/setup', async (req, res) => {
    if (isEnvAdminPasswordConfigured()) {
      res.status(409).json({
        error: 'Admin password is managed by server environment configuration.',
      });
      return;
    }

    const db = await ensureCmsDatabaseLoaded(true);
    if (db.adminCredential) {
      res.status(409).json({
        error: 'Admin account has already been claimed. Please sign in with your password.',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const email = String(body.email || 'admin@360management.lk')
      .trim()
      .toLowerCase()
      .slice(0, 160);
    const password = String(body.password || '');

    if (password.length < 8) {
      res.status(400).json({ error: 'Choose an admin password with at least 8 characters.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    db.adminCredential = {
      email: email || 'admin@360management.lk',
      passwordHash: hash,
      salt,
      claimedAtIso: new Date().toISOString(),
    };
    saveCmsDatabase(db);
    await runSupabaseWrite(() => upsertSupabaseAdminCredential(db.adminCredential!));

    const token = createAdminSessionToken(db.adminCredential.email);
    res.status(201).json({
      token,
      adminEmail: db.adminCredential.email,
    });
  });

  app.post('/api/admin/auth/login', async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const envConfigured = isEnvAdminPasswordConfigured();

    if (!envConfigured && !db.adminCredential) {
      res.status(409).json({
        error: 'No admin password has been set yet. Complete the initial setup first.',
        needsFirstRunSetup: true,
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const password = String(body.password || '');
    const emailInput = String(body.email || db.adminCredential?.email || 'admin@360management.lk')
      .trim()
      .toLowerCase();

    if (!verifyAdminCredentials(password, db.adminCredential)) {
      res.status(401).json({ error: 'Invalid admin password. Please try again.' });
      return;
    }

    const token = createAdminSessionToken(emailInput || 'admin@360management.lk');
    res.json({
      token,
      adminEmail: emailInput || 'admin@360management.lk',
    });
  });

  app.post('/api/admin/auth/logout', (req, res) => {
    revokeAdminSessionToken(extractBearerToken(req));
    res.json({ ok: true });
  });

  /* ------------------------------------------------------------------------ */
  /* PROTECTED ADMIN CMS ROUTES                                               */
  /* ------------------------------------------------------------------------ */

  app.get('/api/admin/state', requireAdminAuth, async (_req, res) => {
    await ensureCmsDatabaseLoaded(true);
    res.setHeader('Cache-Control', 'no-store');
    res.json(getAdminCmsPayload());
  });

  app.put('/api/admin/settings', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const incoming = req.body as Partial<SiteSettings>;
    if (!incoming || typeof incoming !== 'object') {
      res.status(400).json({ error: 'Invalid settings payload.' });
      return;
    }

    const safeSocials = Array.isArray(incoming.socials)
      ? incoming.socials.map((s) => ({
          ...s,
          id: String(s.id || `social-${crypto.randomBytes(4).toString('hex')}`),
          label: String(s.label || s.platform || 'Social').slice(0, 60),
          href: sanitizeSafeUrl(s.href) || 'https://360management.lk',
          enabled: Boolean(s.enabled),
        }))
      : db.settings.socials;

    db.settings = {
      ...db.settings,
      ...incoming,
      socials: safeSocials,
      whatsapp: incoming.whatsapp
        ? {
            ...db.settings.whatsapp,
            ...incoming.whatsapp,
            bubbles: Array.isArray(incoming.whatsapp.bubbles)
              ? incoming.whatsapp.bubbles
                  .map((b) => String(b || '').trim())
                  .filter(Boolean)
                  .slice(0, 30)
              : db.settings.whatsapp.bubbles,
          }
        : db.settings.whatsapp,
      enquiryForm: incoming.enquiryForm
        ? {
            ...db.settings.enquiryForm,
            ...incoming.enquiryForm,
            requirementOptions: Array.isArray(incoming.enquiryForm.requirementOptions)
              ? incoming.enquiryForm.requirementOptions
                  .map((opt) => String(opt || '').trim())
                  .filter(Boolean)
              : db.settings.enquiryForm.requirementOptions,
          }
        : db.settings.enquiryForm,
    };

    saveCmsDatabase(db);
    await runSupabaseWrite(() => upsertSupabaseSettings(db.settings, db.updatedAtIso));
    res.json({ ok: true, settings: db.settings, updatedAtIso: db.updatedAtIso });
  });

  /* --- Brand Categories --- */
  app.put('/api/admin/brand-categories', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const list = req.body?.categories as BrandCategoryEntity[] | undefined;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: 'Expected categories array.' });
      return;
    }

    db.brandCategories = list
      .filter((c) => c && String(c.label || '').trim().length > 0)
      .map((c, idx) => {
        const slug = sanitizeSlug(c.slug || c.label, `category-${idx + 1}`);
        return {
          id: String(c.id || slug),
          slug,
          label: String(c.label).trim().slice(0, 80),
          displayOrder: typeof c.displayOrder === 'number' ? c.displayOrder : idx + 1,
        };
      });

    saveCmsDatabase(db);
    await runSupabaseWrite(() => syncSupabaseBrandCategories(db.brandCategories));
    res.json({ ok: true, brandCategories: db.brandCategories });
  });

  /* --- Brands CRUD --- */
  app.post('/api/admin/brands', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const input = req.body as Partial<CmsBrandEntity>;
    const name = String(input?.name || '').trim();
    if (!name) {
      res.status(400).json({ error: 'Brand name is required.' });
      return;
    }

    const baseSlug = sanitizeSlug(input.slug || name, 'brand');
    const uniqueSlug = db.brands.some((b) => b.slug === baseSlug)
      ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`
      : baseSlug;

    const categoryId = String(input.categoryId || db.brandCategories[0]?.id || 'corporate');
    const brandGroup =
      categoryId === 'creative'
        ? 'creative'
        : categoryId === 'corporate'
        ? 'corporate'
        : 'other';

    const newBrand: CmsBrandEntity = {
      id: String(input.id || uniqueSlug),
      slug: uniqueSlug,
      name,
      cardTitle: String(input.cardTitle || name.toUpperCase()).trim(),
      cardSubtitle: String(input.cardSubtitle || input.shortCategory || 'Business Solutions').trim(),
      shortCategory: String(input.shortCategory || input.cardSubtitle || 'Specialized Solutions').trim(),
      brandGroup,
      categoryId,
      tagline: String(input.tagline || '').trim(),
      summary: String(input.summary || '').trim(),
      overview: String(input.overview || input.summary || '').trim(),
      capabilities: Array.isArray(input.capabilities) ? input.capabilities : [],
      keyOutcomes: Array.isArray(input.keyOutcomes) ? input.keyOutcomes : [],
      idealFor: Array.isArray(input.idealFor) ? input.idealFor : [],
      accentTint: String(input.accentTint || '#E51B2A'),
      logoLightUrl: sanitizeSafeUrl(input.logoLightUrl) || undefined,
      logoDarkUrl: sanitizeSafeUrl(input.logoDarkUrl) || undefined,
      bannerImage: {
        src:
          sanitizeSafeUrl(input.bannerImage?.src) || '/assets/images/journal-corporate-overview.jpg',
        alt: String(input.bannerImage?.alt || `${name} hero banner`),
        focalPointClass: String(input.bannerImage?.focalPointClass || 'object-center'),
      },
      gallery: Array.isArray(input.gallery)
        ? input.gallery
            .map((g) => ({
              src: sanitizeSafeUrl(g.src),
              alt: String(g.alt || name),
              caption: g.caption ? String(g.caption) : undefined,
            }))
            .filter((g) => Boolean(g.src))
        : [],
      seo: {
        metaTitle: input.seo?.metaTitle || `${name} | 360 Management`,
        metaDescription: input.seo?.metaDescription || String(input.summary || ''),
        canonicalPath: normalizeRoutePath(input.seo?.canonicalPath || `/brands/${uniqueSlug}`),
        ogImageUrl: sanitizeSafeUrl(input.seo?.ogImageUrl) || undefined,
        keywords: input.seo?.keywords || '',
        robots: input.seo?.robots || 'index, follow',
      },
      displayOrder:
        typeof input.displayOrder === 'number' ? input.displayOrder : db.brands.length + 1,
      isActive: input.isActive !== false,
    };

    db.brands.push(newBrand);
    saveCmsDatabase(db);
    await runSupabaseWrite(() => upsertSupabaseBrand(newBrand, db.updatedAtIso));
    res.status(201).json({ ok: true, brand: newBrand, brands: db.brands });
  });

  app.put('/api/admin/brands/:id', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const idx = db.brands.findIndex((b) => b.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Brand not found.' });
      return;
    }

    const existing = db.brands[idx];
    const input = req.body as Partial<CmsBrandEntity>;
    const nextSlug = sanitizeSlug(input.slug || existing.slug, existing.slug);
    if (db.brands.some((b, i) => i !== idx && b.slug === nextSlug)) {
      res.status(409).json({ error: `Another brand already uses URL slug "${nextSlug}".` });
      return;
    }

    const categoryId = String(input.categoryId ?? existing.categoryId ?? 'corporate');
    const brandGroup =
      categoryId === 'creative'
        ? 'creative'
        : categoryId === 'corporate'
        ? 'corporate'
        : 'other';

    const updated: CmsBrandEntity = {
      ...existing,
      ...input,
      id: existing.id,
      slug: nextSlug,
      categoryId,
      brandGroup,
      logoLightUrl:
        input.logoLightUrl !== undefined
          ? sanitizeSafeUrl(input.logoLightUrl) || undefined
          : existing.logoLightUrl,
      logoDarkUrl:
        input.logoDarkUrl !== undefined
          ? sanitizeSafeUrl(input.logoDarkUrl) || undefined
          : existing.logoDarkUrl,
      bannerImage: input.bannerImage
        ? {
            src: sanitizeSafeUrl(input.bannerImage.src) || existing.bannerImage.src,
            alt: String(input.bannerImage.alt || existing.bannerImage.alt),
            focalPointClass: String(
              input.bannerImage.focalPointClass || existing.bannerImage.focalPointClass
            ),
          }
        : existing.bannerImage,
      gallery: Array.isArray(input.gallery)
        ? input.gallery
            .map((g) => ({
              src: sanitizeSafeUrl(g.src),
              alt: String(g.alt || existing.name),
              caption: g.caption ? String(g.caption) : undefined,
            }))
            .filter((g) => Boolean(g.src))
        : existing.gallery,
      seo: {
        ...(existing.seo ?? {}),
        ...(input.seo ?? {}),
        canonicalPath: normalizeRoutePath(input.seo?.canonicalPath || `/brands/${nextSlug}`),
      },
    };

    db.brands[idx] = updated;
    saveCmsDatabase(db);
    await runSupabaseWrite(() => upsertSupabaseBrand(updated, db.updatedAtIso));
    res.json({ ok: true, brand: updated, brands: db.brands });
  });

  app.delete('/api/admin/brands/:id', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const before = db.brands.length;
    db.brands = db.brands.filter((b) => b.id !== req.params.id);
    if (db.brands.length === before) {
      res.status(404).json({ error: 'Brand not found.' });
      return;
    }
    saveCmsDatabase(db);
    await runSupabaseWrite(() => deleteSupabaseRow('brands', req.params.id));
    res.json({ ok: true, brands: db.brands });
  });

  /* --- News Categories --- */
  app.put('/api/admin/news-categories', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const list = req.body?.categories as NewsCategoryEntity[] | undefined;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: 'Expected categories array.' });
      return;
    }

    db.newsCategories = list
      .filter((c) => c && String(c.label || '').trim().length > 0)
      .map((c, idx) => {
        const label = String(c.label).trim().slice(0, 80);
        const slug = sanitizeSlug(c.slug || label, `news-category-${idx + 1}`);
        return {
          id: String(c.id || `news-cat-${slug}`),
          slug,
          label,
          displayOrder: typeof c.displayOrder === 'number' ? c.displayOrder : idx + 1,
        };
      });

    saveCmsDatabase(db);
    await runSupabaseWrite(() => syncSupabaseNewsCategories(db.newsCategories));
    res.json({ ok: true, newsCategories: db.newsCategories });
  });

  /* --- News Articles CRUD --- */
  app.post('/api/admin/news', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const input = req.body as Partial<CmsNewsArticle>;
    const title = String(input?.title || '').trim();
    if (!title) {
      res.status(400).json({ error: 'Article title is required.' });
      return;
    }

    const baseSlug = sanitizeSlug(input.slug || title, 'article');
    const uniqueSlug = db.news.some((n) => n.slug === baseSlug)
      ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`
      : baseSlug;

    const category = String(
      input.category || db.newsCategories[0]?.label || 'Corporate Structure'
    ).trim();

    const newArticle: CmsNewsArticle = {
      id: String(input.id || `news-${crypto.randomBytes(4).toString('hex')}`),
      slug: uniqueSlug,
      title,
      category,
      divisionName: String(input.divisionName || '360 Management').trim(),
      brandId: String(input.brandId || '360').trim(),
      logoUrl: sanitizeSafeUrl(input.logoUrl) || undefined,
      publishedAt: String(input.publishedAt || new Date().toISOString().slice(0, 10)),
      publishedLabel: String(input.publishedLabel || 'Official Group Briefing').trim(),
      readTime: String(input.readTime || '3 min read').trim(),
      isSampleEntry: false,
      isPublished: input.isPublished !== false,
      coverImage: {
        src:
          sanitizeSafeUrl(input.coverImage?.src) || '/assets/images/journal-corporate-overview.jpg',
        alt: String(input.coverImage?.alt || title),
        caption: input.coverImage?.caption ? String(input.coverImage.caption) : undefined,
        focalPointClass: String(input.coverImage?.focalPointClass || 'object-center'),
      },
      shortIntro: String(input.shortIntro || '').trim(),
      content: Array.isArray(input.content)
        ? input.content.map((p) => String(p).trim()).filter(Boolean)
        : [],
      keyHighlights: Array.isArray(input.keyHighlights)
        ? input.keyHighlights.map((h) => String(h).trim()).filter(Boolean)
        : [],
      gallery: Array.isArray(input.gallery)
        ? input.gallery
            .map((g) => ({
              src: sanitizeSafeUrl(g.src),
              alt: String(g.alt || title),
              caption: g.caption ? String(g.caption) : undefined,
              focalPointClass: g.focalPointClass || 'object-center',
            }))
            .filter((g) => Boolean(g.src))
        : [],
      relatedSlugs: Array.isArray(input.relatedSlugs) ? input.relatedSlugs : [],
      seo: {
        metaTitle: input.seo?.metaTitle || `${title} | 360 Management Journal`,
        metaDescription: input.seo?.metaDescription || String(input.shortIntro || ''),
        canonicalPath: normalizeRoutePath(input.seo?.canonicalPath || `/news/${uniqueSlug}`),
        ogImageUrl: sanitizeSafeUrl(input.seo?.ogImageUrl) || undefined,
        keywords: input.seo?.keywords || '',
        robots: input.seo?.robots || 'index, follow',
      },
    };

    db.news.unshift(newArticle);
    saveCmsDatabase(db);
    await runSupabaseWrite(() => upsertSupabaseNews(newArticle, db.updatedAtIso));
    res.status(201).json({ ok: true, article: newArticle, news: db.news });
  });

  app.put('/api/admin/news/:id', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const idx = db.news.findIndex((n) => n.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'News article not found.' });
      return;
    }

    const existing = db.news[idx];
    const input = req.body as Partial<CmsNewsArticle>;
    const nextSlug = sanitizeSlug(input.slug || existing.slug, existing.slug);
    if (db.news.some((n, i) => i !== idx && n.slug === nextSlug)) {
      res.status(409).json({ error: `Another article already uses URL slug "${nextSlug}".` });
      return;
    }

    const updated: CmsNewsArticle = {
      ...existing,
      ...input,
      id: existing.id,
      slug: nextSlug,
      logoUrl:
        input.logoUrl !== undefined
          ? sanitizeSafeUrl(input.logoUrl) || undefined
          : existing.logoUrl,
      coverImage: input.coverImage
        ? {
            src: sanitizeSafeUrl(input.coverImage.src) || existing.coverImage.src,
            alt: String(input.coverImage.alt || existing.coverImage.alt),
            caption: input.coverImage.caption ? String(input.coverImage.caption) : undefined,
            focalPointClass: String(
              input.coverImage.focalPointClass ||
                existing.coverImage.focalPointClass ||
                'object-center'
            ),
          }
        : existing.coverImage,
      gallery: Array.isArray(input.gallery)
        ? input.gallery
            .map((g) => ({
              src: sanitizeSafeUrl(g.src),
              alt: String(g.alt || existing.title),
              caption: g.caption ? String(g.caption) : undefined,
              focalPointClass: g.focalPointClass || 'object-center',
            }))
            .filter((g) => Boolean(g.src))
        : existing.gallery,
      seo: {
        ...(existing.seo ?? {}),
        ...(input.seo ?? {}),
        canonicalPath: normalizeRoutePath(input.seo?.canonicalPath || `/news/${nextSlug}`),
      },
    };

    db.news[idx] = updated;
    saveCmsDatabase(db);
    await runSupabaseWrite(() => upsertSupabaseNews(updated, db.updatedAtIso));
    res.json({ ok: true, article: updated, news: db.news });
  });

  app.delete('/api/admin/news/:id', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const before = db.news.length;
    db.news = db.news.filter((n) => n.id !== req.params.id);
    if (db.news.length === before) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    saveCmsDatabase(db);
    await runSupabaseWrite(() => deleteSupabaseRow('news_articles', req.params.id));
    res.json({ ok: true, news: db.news });
  });

  /* --- Clients CRUD --- */
  app.post('/api/admin/clients', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const input = req.body as Partial<ClientEntity>;
    const name = String(input?.name || '').trim();
    if (!name) {
      res.status(400).json({ error: 'Client name is required.' });
      return;
    }

    const baseSlug = sanitizeSlug(input.slug || name, 'client');
    const uniqueSlug = db.clients.some((c) => c.slug === baseSlug)
      ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`
      : baseSlug;

    const newClient: ClientEntity = {
      id: String(input.id || `client-${crypto.randomBytes(4).toString('hex')}`),
      slug: uniqueSlug,
      name,
      subtitle: String(input.subtitle || '').trim(),
      accentColor: String(input.accentColor || '#1c4779'),
      logoUrl: sanitizeSafeUrl(input.logoUrl) || undefined,
      websiteUrl: sanitizeSafeUrl(input.websiteUrl) || undefined,
      displayOrder:
        typeof input.displayOrder === 'number' ? input.displayOrder : db.clients.length + 1,
      isActive: input.isActive !== false,
    };

    db.clients.push(newClient);
    saveCmsDatabase(db);
    await runSupabaseWrite(() => upsertSupabaseClient(newClient, db.updatedAtIso));
    res.status(201).json({ ok: true, client: newClient, clients: db.clients });
  });

  app.put('/api/admin/clients/:id', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const idx = db.clients.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Client not found.' });
      return;
    }

    const existing = db.clients[idx];
    const input = req.body as Partial<ClientEntity>;
    const updated: ClientEntity = {
      ...existing,
      ...input,
      id: existing.id,
      slug: sanitizeSlug(input.slug || existing.slug, existing.slug),
      logoUrl:
        input.logoUrl !== undefined
          ? sanitizeSafeUrl(input.logoUrl) || undefined
          : existing.logoUrl,
      websiteUrl:
        input.websiteUrl !== undefined
          ? sanitizeSafeUrl(input.websiteUrl) || undefined
          : existing.websiteUrl,
    };

    db.clients[idx] = updated;
    saveCmsDatabase(db);
    await runSupabaseWrite(() => upsertSupabaseClient(updated, db.updatedAtIso));
    res.json({ ok: true, client: updated, clients: db.clients });
  });

  app.delete('/api/admin/clients/:id', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const before = db.clients.length;
    db.clients = db.clients.filter((c) => c.id !== req.params.id);
    if (db.clients.length === before) {
      res.status(404).json({ error: 'Client not found.' });
      return;
    }
    saveCmsDatabase(db);
    await runSupabaseWrite(() => deleteSupabaseRow('clients', req.params.id));
    res.json({ ok: true, clients: db.clients });
  });

  /* --- Feedbacks CRUD --- */
  app.post('/api/admin/feedbacks', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const input = req.body as Partial<FeedbackEntity>;
    const company = String(input?.company || '').trim();
    const quote = String(input?.quote || '').trim();
    const author = String(input?.author || '').trim();
    if (!company || !quote || !author) {
      res.status(400).json({ error: 'Company, quote, and author name are required.' });
      return;
    }

    const computedInitials =
      String(input.initials || '').trim() ||
      author
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    const newFb: FeedbackEntity = {
      id: `fb-${crypto.randomBytes(4).toString('hex')}`,
      company,
      quote,
      author,
      role: String(input.role || 'Client Partner').trim(),
      initials: computedInitials || 'CM',
      avatarUrl: sanitizeSafeUrl(input.avatarUrl) || undefined,
      displayOrder:
        typeof input.displayOrder === 'number' ? input.displayOrder : db.feedbacks.length + 1,
      isActive: input.isActive !== false,
    };

    db.feedbacks.push(newFb);
    saveCmsDatabase(db);
    await runSupabaseWrite(() => upsertSupabaseFeedback(newFb, db.updatedAtIso));
    res.status(201).json({ ok: true, feedback: newFb, feedbacks: db.feedbacks });
  });

  app.put('/api/admin/feedbacks/:id', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const idx = db.feedbacks.findIndex((f) => f.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Feedback not found.' });
      return;
    }

    const existing = db.feedbacks[idx];
    const input = req.body as Partial<FeedbackEntity>;
    const updated: FeedbackEntity = {
      ...existing,
      ...input,
      id: existing.id,
      avatarUrl:
        input.avatarUrl !== undefined
          ? sanitizeSafeUrl(input.avatarUrl) || undefined
          : existing.avatarUrl,
    };

    db.feedbacks[idx] = updated;
    saveCmsDatabase(db);
    await runSupabaseWrite(() => upsertSupabaseFeedback(updated, db.updatedAtIso));
    res.json({ ok: true, feedback: updated, feedbacks: db.feedbacks });
  });

  app.delete('/api/admin/feedbacks/:id', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const before = db.feedbacks.length;
    db.feedbacks = db.feedbacks.filter((f) => f.id !== req.params.id);
    if (db.feedbacks.length === before) {
      res.status(404).json({ error: 'Feedback not found.' });
      return;
    }
    saveCmsDatabase(db);
    await runSupabaseWrite(() => deleteSupabaseRow('feedbacks', req.params.id));
    res.json({ ok: true, feedbacks: db.feedbacks });
  });

  /* --- Page-Level SEO Manager --- */
  app.put('/api/admin/seo', requireAdminAuth, async (req, res) => {
    const db = await ensureCmsDatabaseLoaded();
    const records = req.body?.pageSeo as PageSeoRecord[] | undefined;
    if (!Array.isArray(records)) {
      res.status(400).json({ error: 'Expected pageSeo array.' });
      return;
    }

    db.pageSeo = records
      .filter((r) => r && String(r.routePath || '').trim().length > 0)
      .map((r, idx) => ({
        id: String(r.id || `seo-${idx + 1}`),
        routePath: normalizeRoutePath(r.routePath),
        pageLabel: String(r.pageLabel || r.routePath).trim().slice(0, 100),
        metaTitle: String(r.metaTitle || '').trim().slice(0, 140),
        metaDescription: String(r.metaDescription || '').trim().slice(0, 320),
        ogTitle: String(r.ogTitle || '').trim().slice(0, 140),
        ogDescription: String(r.ogDescription || '').trim().slice(0, 320),
        ogImageUrl: sanitizeSafeUrl(r.ogImageUrl) || undefined,
        keywords: String(r.keywords || '').trim().slice(0, 320),
        canonicalPath: normalizeRoutePath(r.canonicalPath || r.routePath),
        robots: String(r.robots || 'index, follow').trim().slice(0, 60),
      }));

    saveCmsDatabase(db);
    await runSupabaseWrite(() => syncSupabasePageSeo(db.pageSeo, db.updatedAtIso));
    res.json({ ok: true, pageSeo: db.pageSeo });
  });

  /* --- Enquiries Management & Excel Export --- */
  app.get('/api/admin/enquiries', requireAdminAuth, async (_req, res) => {
    const db = await ensureCmsDatabaseLoaded(true);
    res.json({
      enquiries: [...db.enquiries].sort((a, b) =>
        b.submittedAtIso.localeCompare(a.submittedAtIso)
      ),
    });
  });

  app.patch('/api/admin/enquiries/:id', requireAdminAuth, async (req, res) => {
    await ensureCmsDatabaseLoaded();
    const body = (req.body ?? {}) as { status?: EnquiryStatus; notes?: string };
    const updated = updateEnquiryRecord(req.params.id, body);
    if (!updated) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    await runSupabaseWrite(() => upsertSupabaseEnquiry(updated));
    res.json({ ok: true, enquiry: updated });
  });

  app.delete('/api/admin/enquiries/:id', requireAdminAuth, async (req, res) => {
    await ensureCmsDatabaseLoaded();
    const deleted = deleteEnquiryRecord(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    await runSupabaseWrite(() => deleteSupabaseRow('corporate_enquiries', req.params.id));
    res.json({ ok: true });
  });

  app.get('/api/admin/enquiries/export.xlsx', requireAdminAuth, async (req, res) => {
    try {
      const db = await ensureCmsDatabaseLoaded(true);
      const statusFilter = String(req.query.status || 'all');
      const serviceFilter = String(req.query.service || 'all');

      const filtered = [...db.enquiries]
        .sort((a, b) => b.submittedAtIso.localeCompare(a.submittedAtIso))
        .filter((e) => (statusFilter === 'all' ? true : e.status === statusFilter))
        .filter((e) => (serviceFilter === 'all' ? true : e.interestedService === serviceFilter));

      const buffer = await generateEnquiriesExcelBuffer(filtered);
      const stamp = new Date().toISOString().slice(0, 10);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="360-management-enquiries-${stamp}.xlsx"`
      );
      res.send(buffer);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to generate Excel file.',
      });
    }
  });

  /* --- Media Library & Secure Image Upload --- */
  app.get('/api/admin/media', requireAdminAuth, async (_req, res) => {
    const items = await listAllMediaAssets();
    res.json({ items });
  });

  app.post('/api/admin/upload', requireAdminAuth, upload.single('file'), async (req, res) => {
    try {
      const file = req.file;
      if (!file || !file.buffer) {
        res.status(400).json({ error: 'No image file provided.' });
        return;
      }

      const detected = detectImageType(file.buffer);
      if (!detected) {
        res.status(400).json({
          error: 'Unsupported image format. Please upload a PNG, JPG, WEBP, GIF, or ICO image.',
        });
        return;
      }

      const requestedFolder = String(req.body?.folder || 'site').trim().toLowerCase();
      const folder = UPLOAD_FOLDERS.has(requestedFolder) ? requestedFolder : 'site';
      const baseSlug = sanitizeSlug(path.parse(file.originalname || 'image').name, 'asset').slice(
        0,
        40
      );
      const uniqueName = `${baseSlug}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}${detected.ext}`;

      // 1. Upload directly to Supabase Storage bucket `360` (permanent public URL for Netlify & web)
      let supabaseUrl: string | null = null;
      let supabaseUploadError: string | null = null;
      try {
        supabaseUrl = await uploadBufferToSupabaseStorage(
          `uploads/${folder}/${uniqueName}`,
          file.buffer,
          detected.mime
        );
      } catch (err) {
        supabaseUploadError = err instanceof Error ? err.message : 'Cloud storage upload failed.';
      }

      // 2. Also save to local public/uploads when running on a writable Node server (non-fatal on Netlify Lambda)
      let localUrl: string | null = null;
      try {
        const targetDir = path.resolve(UPLOADS_ROOT, folder);
        if (targetDir.startsWith(UPLOADS_ROOT + path.sep)) {
          fs.mkdirSync(targetDir, { recursive: true });
          const destination = path.resolve(targetDir, uniqueName);
          if (destination.startsWith(targetDir + path.sep)) {
            fs.writeFileSync(destination, file.buffer);
            localUrl = `/uploads/${folder}/${uniqueName}`;
          }
        }
      } catch {
        // Read-only serverless filesystem (expected on Netlify Lambda)
      }

      const resolvedUrl = supabaseUrl || localUrl;
      if (!resolvedUrl) {
        res.status(500).json({
          error:
            supabaseUploadError ||
            'Image storage is unavailable. Verify SUPABASE_SECRET_KEY and bucket 360 configuration.',
        });
        return;
      }

      res.status(201).json({
        ok: true,
        url: resolvedUrl,
        supabaseUrl,
        name: uniqueName,
        folder,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Image upload failed.',
      });
    }
  });

  // Catch unmatched /api/* cleanly as JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Ensure initial memory store is ready
  loadCmsDatabase();

  return app;
}
