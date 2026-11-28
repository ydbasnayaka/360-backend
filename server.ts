import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createApiApp } from './server/createApp';
import { ensureCmsDatabaseLoaded, getPublicCmsPayload } from './server/store';
import { normalizeRoutePath, resolveSeoMeta } from './src/utils/cmsHelpers';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const UPLOADS_ROOT = path.resolve(process.cwd(), 'public', 'uploads');

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectDynamicSeoIntoHtml(baseHtml: string, reqPath: string): string {
  const cms = getPublicCmsPayload();
  const rawNormalized = normalizeRoutePath(reqPath);
  const normalizedPath =
    rawNormalized === '/site'
      ? '/'
      : rawNormalized.startsWith('/site/')
      ? rawNormalized.slice('/site'.length) || '/'
      : rawNormalized;
  const siteOrigin = (cms.settings.company.siteOrigin || 'https://360management.lk').replace(
    /\/+$/,
    ''
  );

  let defaultTitle = `${cms.settings.company.name} | ${cms.settings.company.tagline}`;
  let defaultDesc =
    '360 Management (Pvt) Ltd. provides integrated business management solutions across technology, marketing, finance, administration, and human resources.';
  let defaultOgImage = '/assets/logo/360_Logo_-_Black_Text__PNG__a57518a5.png';
  let itemSeo = undefined;
  let ogType: 'website' | 'article' = 'website';

  if (normalizedPath.startsWith('/brands/')) {
    const slug = normalizedPath.slice('/brands/'.length);
    const brand = cms.brands.find((b) => b.slug === slug);
    if (brand) {
      defaultTitle = `${brand.name} — ${brand.shortCategory} | ${cms.settings.company.name}`;
      defaultDesc = brand.summary || brand.overview;
      defaultOgImage = brand.bannerImage.src;
      itemSeo = brand.seo;
    }
  } else if (normalizedPath.startsWith('/news/')) {
    const slug = normalizedPath.slice('/news/'.length);
    const article = cms.news.find((n) => n.slug === slug);
    if (article) {
      defaultTitle = `${article.title} | ${cms.settings.company.name} Journal`;
      defaultDesc = article.shortIntro;
      defaultOgImage = article.coverImage.src;
      itemSeo = article.seo;
      ogType = 'article';
    }
  }

  const resolved = resolveSeoMeta(
    normalizedPath,
    {
      title: defaultTitle,
      description: defaultDesc,
      ogImage: defaultOgImage,
      canonicalPath: normalizedPath,
    },
    cms.pageSeo,
    itemSeo
  );

  const canonicalUrl = `${siteOrigin}${resolved.canonicalPath}`;
  const fullOgImage = resolved.ogImage
    ? resolved.ogImage.startsWith('http')
      ? resolved.ogImage
      : `${siteOrigin}${resolved.ogImage}`
    : `${siteOrigin}/assets/logo/360_Logo_-_Black_Text__PNG__a57518a5.png`;

  const faviconHref = '/assets/logo/360_Logo_-_Black_Text__PNG__a57518a5_e4752958.png';

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(resolved.title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/i,
      `<meta name="description" content="${escapeHtmlAttr(resolved.description)}" />`
    )
    .replace(
      /<link\s+rel="canonical"[\s\S]*?\/>/i,
      `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/i,
      `<meta property="og:title" content="${escapeHtmlAttr(resolved.ogTitle)}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/i,
      `<meta property="og:description" content="${escapeHtmlAttr(resolved.ogDescription)}" />`
    )
    .replace(
      /<meta\s+property="og:type"[\s\S]*?\/>/i,
      `<meta property="og:type" content="${ogType}" />`
    )
    .replace(
      /<meta\s+property="og:url"[\s\S]*?\/>/i,
      `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`
    )
    .replace(
      /<meta\s+property="og:image"[\s\S]*?\/>/i,
      `<meta property="og:image" content="${escapeHtmlAttr(fullOgImage)}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
      `<meta name="twitter:title" content="${escapeHtmlAttr(resolved.ogTitle)}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
      `<meta name="twitter:description" content="${escapeHtmlAttr(resolved.ogDescription)}" />`
    )
    .replace(
      /<link\s+rel="icon"[\s\S]*?\/>/i,
      `<link rel="icon" type="image/png" href="${escapeHtmlAttr(faviconHref)}" />`
    );

  const extraHeadTags: string[] = [];
  if (resolved.keywords) {
    extraHeadTags.push(
      `<meta name="keywords" content="${escapeHtmlAttr(resolved.keywords)}" />`
    );
  }
  if (resolved.robots && resolved.robots !== 'index, follow') {
    extraHeadTags.push(`<meta name="robots" content="${escapeHtmlAttr(resolved.robots)}" />`);
  }
  if (extraHeadTags.length > 0) {
    html = html.replace('</head>', `    ${extraHeadTags.join('\n    ')}\n  </head>`);
  }

  return html;
}

async function startServer() {
  // Hydrate CMS state from Supabase (and auto-seed empty tables on first boot)
  await ensureCmsDatabaseLoaded();

  const app = express();
  app.disable('x-powered-by');

  // Serve local uploaded media cleanly when available
  try {
    fs.mkdirSync(UPLOADS_ROOT, { recursive: true });
    app.use('/uploads', express.static(UPLOADS_ROOT, { maxAge: '7d' }));
  } catch {
    // Non-fatal on read-only filesystems
  }

  // Mount CMS & Public API routes + dynamic sitemap.xml
  app.use(createApiApp());

  /* ------------------------------------------------------------------------ */
  /* FRONTEND SERVING (VITE DEV MIDDLEWARE OR PRODUCTION DIST + DYNAMIC SEO)  */
  /* ------------------------------------------------------------------------ */

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      if (req.method !== 'GET') return next();
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(indexPath, 'utf8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        const html = injectDynamicSeoIntoHtml(template, req.path);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexPath = path.resolve(distDir, 'index.html');
    app.use(express.static(distDir, { index: false, maxAge: '7d' }));

    app.use((req, res, next) => {
      if (req.method !== 'GET') return next();
      if (!fs.existsSync(indexPath)) {
        res.status(500).send('Production build not found. Run npm run build first.');
        return;
      }
      const template = fs.readFileSync(indexPath, 'utf8');
      const html = injectDynamicSeoIntoHtml(template, req.path);
      res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).send(html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`360 Management full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start 360 Management server:', err);
  process.exit(1);
});
