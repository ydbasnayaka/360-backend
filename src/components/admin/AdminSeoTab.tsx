import React, { useState } from 'react';
import { ExternalLink, Globe, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import type { CmsBrandEntity, CmsNewsArticle, PageSeoRecord } from '../../types/cms';
import { savePageSeoRecords } from '../../services/adminApi';
import { normalizeRoutePath } from '../../utils/cmsHelpers';
import { MediaUploadField } from './MediaUploadField';

interface AdminSeoTabProps {
  token: string;
  pageSeo: PageSeoRecord[];
  brands: CmsBrandEntity[];
  news: CmsNewsArticle[];
  siteOrigin: string;
  onUpdated: (pageSeo: PageSeoRecord[]) => void;
  onJumpToTab: (tab: 'brands' | 'news') => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

export const AdminSeoTab: React.FC<AdminSeoTabProps> = ({
  token,
  pageSeo,
  brands,
  news,
  siteOrigin,
  onUpdated,
  onJumpToTab,
  onNotify,
}) => {
  const [records, setRecords] = useState<PageSeoRecord[]>(pageSeo);
  const [selectedId, setSelectedId] = useState<string>(pageSeo[0]?.id || 'seo-home');
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    setRecords(pageSeo);
  }, [pageSeo]);

  const cleanOrigin = (siteOrigin || 'https://360management.lk').replace(/\/+$/, '');
  const activeRecord = records.find((r) => r.id === selectedId) || records[0];

  const updateActive = (patch: Partial<PageSeoRecord>) => {
    if (!activeRecord) return;
    setRecords((prev) =>
      prev.map((item) => (item.id === activeRecord.id ? { ...item, ...patch } : item))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const normalized = records.map((r) => ({
        ...r,
        routePath: normalizeRoutePath(r.routePath),
        canonicalPath: normalizeRoutePath(r.canonicalPath || r.routePath),
      }));
      const res = await savePageSeoRecords(token, normalized);
      setRecords(res.pageSeo);
      onUpdated(res.pageSeo);
      onNotify('All SEO metadata saved & sitemap updated.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save SEO settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCustomRoute = () => {
    const id = `seo-custom-${Date.now()}`;
    const next: PageSeoRecord = {
      id,
      routePath: '/custom-page',
      pageLabel: 'Custom Page SEO',
      metaTitle: '360 Management',
      metaDescription: '',
      canonicalPath: '/custom-page',
      robots: 'index, follow',
    };
    setRecords((prev) => [...prev, next]);
    setSelectedId(id);
  };

  const titleLen = (activeRecord?.metaTitle || '').length;
  const descLen = (activeRecord?.metaDescription || '').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            SEO &amp; Custom URL Metadata Manager
          </h2>
          <p className="text-xs text-slate-500">
            Customize Google search titles, descriptions, canonical link paths, OpenGraph share
            cards, and robots directives for every page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A]"
          >
            <Globe className="w-3.5 h-3.5" />
            View Live sitemap.xml
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold hover:bg-[#c81422] disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Saving...' : 'Save SEO Changes'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Page List */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Core Pages ({records.length})
              </span>
              <button
                type="button"
                onClick={handleAddCustomRoute}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E51B2A] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Route
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {records.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setSelectedId(rec.id)}
                  className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                    activeRecord?.id === rec.id
                      ? 'bg-red-50/70 border-l-2 border-l-[#E51B2A]'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900">{rec.pageLabel}</p>
                  <p className="text-[11px] font-mono text-slate-500 truncate">{rec.routePath}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Jump to Brand & News SEO */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Dynamic Pages SEO ({brands.length} Brands · {news.length} News)
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every individual brand page (<span className="font-mono">/brands/...</span>) and news
              article (<span className="font-mono">/news/...</span>) has its own custom URL slug and
              dedicated SEO section inside its editor.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onJumpToTab('brands')}
                className="px-3 py-1.5 rounded-md border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A] cursor-pointer"
              >
                Edit Brand Slugs &amp; SEO
              </button>
              <button
                type="button"
                onClick={() => onJumpToTab('news')}
                className="px-3 py-1.5 rounded-md border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A] cursor-pointer"
              >
                Edit News Slugs &amp; SEO
              </button>
            </div>
          </div>
        </div>

        {/* Right: Active Page SEO Editor + Google Snippet Preview */}
        {activeRecord && (
          <div className="lg:col-span-8 space-y-5">
            {/* Live Search Result Preview */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Search Engine Preview
              </p>
              <p className="text-xs font-mono text-emerald-700 truncate">
                {cleanOrigin}
                {normalizeRoutePath(activeRecord.canonicalPath || activeRecord.routePath)}
              </p>
              <p className="text-lg font-medium text-[#1a0dab] leading-snug">
                {activeRecord.metaTitle || 'Page Title | 360 Management'}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                {activeRecord.metaDescription ||
                  'Add a concise meta description (120–160 characters) for better search visibility.'}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">{activeRecord.pageLabel}</h3>
                {activeRecord.id.startsWith('seo-custom-') && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = records.filter((r) => r.id !== activeRecord.id);
                      setRecords(next);
                      setSelectedId(next[0]?.id || '');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove Route
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Page Label</label>
                  <input
                    type="text"
                    value={activeRecord.pageLabel}
                    onChange={(e) => updateActive({ pageLabel: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Route Path</label>
                  <input
                    type="text"
                    value={activeRecord.routePath}
                    onChange={(e) => updateActive({ routePath: e.target.value })}
                    placeholder="/brands"
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200"
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-700">Meta Title</label>
                    <span
                      className={`text-[11px] tabular-nums ${
                        titleLen > 65 ? 'text-amber-600 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {titleLen} / 60 chars
                    </span>
                  </div>
                  <input
                    type="text"
                    value={activeRecord.metaTitle || ''}
                    onChange={(e) => updateActive({ metaTitle: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>

                <div className="space-y-1 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-700">
                      Meta Description
                    </label>
                    <span
                      className={`text-[11px] tabular-nums ${
                        descLen > 165 ? 'text-amber-600 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {descLen} / 160 chars
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={activeRecord.metaDescription || ''}
                    onChange={(e) => updateActive({ metaDescription: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Canonical Link Path
                  </label>
                  <input
                    type="text"
                    value={activeRecord.canonicalPath || ''}
                    onChange={(e) => updateActive({ canonicalPath: e.target.value })}
                    placeholder={activeRecord.routePath}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Search Indexing (Robots)
                  </label>
                  <select
                    value={activeRecord.robots || 'index, follow'}
                    onChange={(e) => updateActive({ robots: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="index, follow">index, follow (Recommended)</option>
                    <option value="noindex, follow">noindex, follow</option>
                    <option value="noindex, nofollow">noindex, nofollow</option>
                  </select>
                </div>

                <div className="space-y-1 md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    SEO Keywords (comma separated)
                  </label>
                  <input
                    type="text"
                    value={activeRecord.keywords || ''}
                    onChange={(e) => updateActive({ keywords: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    OpenGraph Share Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={activeRecord.ogTitle || ''}
                    onChange={(e) => updateActive({ ogTitle: e.target.value })}
                    placeholder="Defaults to Meta Title"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    OpenGraph Description (Optional)
                  </label>
                  <input
                    type="text"
                    value={activeRecord.ogDescription || ''}
                    onChange={(e) => updateActive({ ogDescription: e.target.value })}
                    placeholder="Defaults to Meta Description"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                </div>
              </div>

              <MediaUploadField
                label="OpenGraph / Social Share Card Image (1200×630 recommended)"
                value={activeRecord.ogImageUrl || ''}
                onChange={(url) => updateActive({ ogImageUrl: url })}
                token={token}
                folder="seo"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
