import React, { useMemo, useState } from 'react';
import {
  ExternalLink,
  Globe,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
} from 'lucide-react';
import type { CmsBrandEntity, CmsNewsArticle } from '../../types/cms';

type ViewportPreset = 'desktop' | 'tablet' | 'mobile';

interface AdminWebPreviewTabProps {
  previewPath: string;
  previewVersion: number;
  brands: CmsBrandEntity[];
  news: CmsNewsArticle[];
  siteOrigin: string;
  onChangePath: (path: string) => void;
}

const CORE_PAGES: Array<{ label: string; path: string }> = [
  { label: 'Home', path: '/site' },
  { label: 'News', path: '/site/news' },
  { label: 'Brands', path: '/site/brands' },
  { label: 'About Us', path: '/site/about' },
  { label: 'Contact', path: '/site/contact' },
  { label: 'Clients', path: '/site/clients' },
];

const VIEWPORT_WIDTHS: Record<ViewportPreset, string> = {
  desktop: 'w-full',
  tablet: 'w-[768px] max-w-full',
  mobile: 'w-[390px] max-w-full',
};

export const AdminWebPreviewTab: React.FC<AdminWebPreviewTabProps> = ({
  previewPath,
  previewVersion,
  brands,
  news,
  siteOrigin,
  onChangePath,
}) => {
  const [viewport, setViewport] = useState<ViewportPreset>('desktop');
  const [manualReloadCount, setManualReloadCount] = useState(0);

  const normalizedOrigin = (siteOrigin || 'https://360management.lk').replace(/\/+$/, '');

  const displayUrl = useMemo(() => {
    const cleanPath = previewPath === '/site' ? '/' : previewPath.replace(/^\/site/, '') || '/';
    return `${normalizedOrigin}${cleanPath}`;
  }, [normalizedOrigin, previewPath]);

  const iframeSrc = useMemo(() => {
    const sep = previewPath.includes('?') ? '&' : '?';
    return `${previewPath}${sep}_cmsv=${previewVersion}-${manualReloadCount}`;
  }, [previewPath, previewVersion, manualReloadCount]);

  const activeBrands = useMemo(() => brands.filter((b) => b.isActive !== false), [brands]);
  const publishedNews = useMemo(() => news.filter((n) => n.isPublished !== false), [news]);

  return (
    <div className="space-y-4">
      {/* Top Preview Control Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Core Page Quick Switchers */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Preview page">
            {CORE_PAGES.map((page) => {
              const isActive = previewPath === page.path;
              return (
                <button
                  key={page.path}
                  type="button"
                  onClick={() => onChangePath(page.path)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#E51B2A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {page.label}
                </button>
              );
            })}
          </div>

          {/* Viewport Switchers & Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5"
              role="group"
              aria-label="Preview viewport size"
            >
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                aria-label="Desktop preview"
                aria-pressed={viewport === 'desktop'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  viewport === 'desktop'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport('tablet')}
                aria-label="Tablet preview"
                aria-pressed={viewport === 'tablet'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  viewport === 'tablet'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Tablet className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Tablet</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                aria-label="Mobile preview"
                aria-pressed={viewport === 'mobile'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  viewport === 'mobile'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Mobile</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setManualReloadCount((c) => c + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>

            <a
              href={previewPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              <span>Open Full Tab</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Dynamic Brand & News Jump Selectors + URL Bar */}
        <div className="pt-2.5 border-t border-slate-100 flex flex-col md:flex-row md:items-center gap-2.5">
          <div className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 min-w-0">
            <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <span className="font-mono truncate">{displayUrl}</span>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <label htmlFor="preview-brand-select" className="sr-only">
              Preview specific brand page
            </label>
            <select
              id="preview-brand-select"
              value={previewPath.startsWith('/site/brands/') ? previewPath : ''}
              onChange={(e) => {
                if (e.target.value) onChangePath(e.target.value);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-[#E51B2A]"
            >
              <option value="">Jump to Brand page...</option>
              {activeBrands.map((brand) => (
                <option key={brand.id} value={`/site/brands/${brand.slug}`}>
                  Brand: {brand.name}
                </option>
              ))}
            </select>

            <label htmlFor="preview-news-select" className="sr-only">
              Preview specific news article
            </label>
            <select
              id="preview-news-select"
              value={previewPath.startsWith('/site/news/') ? previewPath : ''}
              onChange={(e) => {
                if (e.target.value) onChangePath(e.target.value);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 max-w-[240px] focus:outline-none focus:border-[#E51B2A]"
            >
              <option value="">Jump to News article...</option>
              {publishedNews.map((article) => (
                <option key={article.id} value={`/site/news/${article.slug}`}>
                  News: {article.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Embedded Live Website Frame */}
      <div className="bg-slate-200/70 rounded-2xl border border-slate-300/80 p-2 sm:p-4 flex justify-center overflow-x-auto">
        <div
          className={`${VIEWPORT_WIDTHS[viewport]} bg-white rounded-xl overflow-hidden shadow-lg border border-slate-200 transition-all duration-300`}
        >
          <iframe
            key={`${previewPath}-${previewVersion}-${manualReloadCount}`}
            src={iframeSrc}
            title="360 Management Live Website Preview"
            className="w-full h-[740px] lg:h-[calc(100vh-250px)] min-h-[640px] border-0 bg-white block"
          />
        </div>
      </div>
    </div>
  );
};
