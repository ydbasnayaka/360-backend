import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

interface SeoRouteMeta {
  route: string;
  title: string;
  description: string;
  ogType?: 'website' | 'article';
}

const STATIC_SEO_ROUTES: SeoRouteMeta[] = [
  {
    route: '/news',
    title: 'News & Insights | 360 Management',
    description:
      'Official 360 Management Corporate News & Briefings across marketing, technology, finance, and human resources.',
  },
  {
    route: '/brands',
    title: 'Our Ecosystem of Brands | 360 Management',
    description:
      'Explore the specialized brands within 360 Management: Rewave Studio, NEXCEN, BizFin Corporate, and Hire Now Lanka.',
  },
  {
    route: '/about',
    title: 'About Us | 360 Management',
    description:
      'Discover 360 Management (Pvt) Ltd., our integrated corporate model, vision, governance principles, and brand ecosystem in Kelaniya, Sri Lanka.',
  },
  {
    route: '/contact',
    title: 'Contact Us | 360 Management',
    description:
      'Contact 360 Management (Pvt) Ltd. in Kelaniya, Sri Lanka or submit a corporate enquiry to contact@360management.lk.',
  },
  {
    route: '/brands/rewave-studio',
    title: 'Rewave Studio — Marketing, Creative & Digital Content | 360 Management',
    description:
      'Rewave Studio delivers brand identity systems, commercial video production, and strategic digital marketing campaigns.',
  },
  {
    route: '/brands/nexcen',
    title: 'NEXCEN — Technology & Digital Solutions | 360 Management',
    description:
      'NEXCEN delivers custom web engineering, enterprise resource planning, and workflow automation as part of 360 Management.',
  },
  {
    route: '/brands/bizfin-corporate',
    title: 'BizFin Corporate — Finance, Accounting & Corporate Services | 360 Management',
    description:
      'BizFin Corporate delivers structured bookkeeping, management accounting, statutory compliance support, and financial planning.',
  },
  {
    route: '/brands/hire-now-lanka',
    title: 'Hire Now Lanka — HR, Recruitment & Manpower Solutions | 360 Management',
    description:
      'Hire Now Lanka delivers end-to-end talent acquisition, HR policy structuring, and dependable manpower coordination across Sri Lanka.',
  },
];

function escapeHtmlAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function injectSeoMeta(baseHtml: string, meta: SeoRouteMeta): string {
  const siteOrigin = 'https://360management.lk';
  const canonicalUrl = `${siteOrigin}${meta.route}`;
  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const ogType = meta.ogType ?? 'website';

  return baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<link\s+rel="canonical"[\s\S]*?\/>/i,
      `<link rel="canonical" href="${canonicalUrl}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:type"[\s\S]*?\/>/i,
      `<meta property="og:type" content="${ogType}" />`
    )
    .replace(
      /<meta\s+property="og:url"[\s\S]*?\/>/i,
      `<meta property="og:url" content="${canonicalUrl}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`
    );
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
      // Generates dedicated SEO HTML entry points per route + 404.html fallback
      // so direct links, crawlers, and browser refreshes always resolve cleanly with unique metadata.
      {
        name: 'generate-seo-route-html',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const indexPath = path.resolve(distDir, 'index.html');
          if (!fs.existsSync(indexPath)) {
            return;
          }

          const baseHtml = fs.readFileSync(indexPath, 'utf-8');
          const routes: SeoRouteMeta[] = [...STATIC_SEO_ROUTES];

          // Include all published news articles from public/news-journal.json
          const journalPath = path.resolve(__dirname, 'public/news-journal.json');
          if (fs.existsSync(journalPath)) {
            try {
              const payload = JSON.parse(fs.readFileSync(journalPath, 'utf-8')) as {
                articles?: Array<{ slug?: string; title?: string; shortIntro?: string }>;
              };
              for (const article of payload.articles ?? []) {
                if (article.slug && article.title) {
                  routes.push({
                    route: `/news/${article.slug}`,
                    title: `${article.title} | 360 Management Journal`,
                    description:
                      article.shortIntro ||
                      'Official corporate briefing from 360 Management (Pvt) Ltd.',
                    ogType: 'article',
                  });
                }
              }
            } catch {
              // Ignore malformed JSON during static route emission
            }
          }

          for (const meta of routes) {
            const cleanRoute = meta.route.replace(/^\/+|\/+$/g, '');
            if (!cleanRoute) continue;
            const routeDir = path.resolve(distDir, cleanRoute);
            fs.mkdirSync(routeDir, { recursive: true });
            fs.writeFileSync(path.resolve(routeDir, 'index.html'), injectSeoMeta(baseHtml, meta));
          }

          // Write 404.html copy so static hosts serve the SPA cleanly for future dynamic Supabase slugs
          fs.writeFileSync(path.resolve(distDir, '404.html'), baseHtml);
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
