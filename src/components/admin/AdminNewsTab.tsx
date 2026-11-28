import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Save,
  Tag,
  Trash2,
} from 'lucide-react';
import type { CmsBrandEntity, CmsNewsArticle, NewsCategoryEntity } from '../../types/cms';
import {
  createNewsArticle,
  deleteNewsArticle,
  saveNewsCategories,
  updateNewsArticle,
} from '../../services/adminApi';
import { sanitizeSlug } from '../../utils/cmsHelpers';
import { MediaUploadField } from './MediaUploadField';

interface AdminNewsTabProps {
  token: string;
  news: CmsNewsArticle[];
  newsCategories: NewsCategoryEntity[];
  brands: CmsBrandEntity[];
  siteOrigin: string;
  onUpdated: (patch: {
    news?: CmsNewsArticle[];
    newsCategories?: NewsCategoryEntity[];
  }) => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

const EMPTY_ARTICLE = (defaultCategory: string): CmsNewsArticle => ({
  id: '',
  slug: '',
  title: '',
  category: defaultCategory,
  brandId: '360-management',
  divisionName: '360 Management Group',
  logoUrl: '',
  publishedAt: new Date().toISOString().slice(0, 10),
  publishedLabel: new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  }),
  readTime: '3 min read',
  shortIntro: '',
  content: [''],
  keyHighlights: [''],
  coverImage: {
    src: '/assets/images/journal-corporate-overview.jpg',
    alt: '',
    focalPointClass: 'object-center',
  },
  gallery: [],
  isSampleEntry: false,
  isPublished: true,
  seo: {
    metaTitle: '',
    metaDescription: '',
    ogTitle: '',
    ogDescription: '',
    ogImageUrl: '',
    keywords: '',
    canonicalPath: '',
    robots: 'index, follow',
  },
});

export const AdminNewsTab: React.FC<AdminNewsTabProps> = ({
  token,
  news,
  newsCategories,
  brands,
  siteOrigin,
  onUpdated,
  onNotify,
}) => {
  const [editingArticle, setEditingArticle] = useState<CmsNewsArticle | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [savingArticle, setSavingArticle] = useState(false);

  const [localCategories, setLocalCategories] = useState<NewsCategoryEntity[]>(newsCategories);
  const [newCategoryLabel, setNewCategoryLabel] = useState('');
  const [savingCategories, setSavingCategories] = useState(false);

  React.useEffect(() => {
    setLocalCategories(newsCategories);
  }, [newsCategories]);

  const cleanOrigin = (siteOrigin || 'https://360management.lk').replace(/\/+$/, '');

  const handleSaveCategories = async (nextList: NewsCategoryEntity[]) => {
    setSavingCategories(true);
    try {
      const res = await saveNewsCategories(token, nextList);
      setLocalCategories(res.newsCategories);
      onUpdated({ newsCategories: res.newsCategories });
      onNotify('News categories updated.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save news categories', 'error');
    } finally {
      setSavingCategories(false);
    }
  };

  const handleAddCategory = async () => {
    const label = newCategoryLabel.trim();
    if (!label) return;
    const slug = sanitizeSlug(label, `news-cat-${Date.now()}`);
    if (localCategories.some((c) => c.slug === slug)) {
      onNotify('A news category with this name already exists.', 'error');
      return;
    }
    const next: NewsCategoryEntity[] = [
      ...localCategories,
      { id: slug, slug, label, displayOrder: localCategories.length + 1 },
    ];
    setNewCategoryLabel('');
    await handleSaveCategories(next);
  };

  const handleDeleteCategory = async (catId: string) => {
    if (localCategories.length <= 1) {
      onNotify('Keep at least one news category.', 'error');
      return;
    }
    const next = localCategories
      .filter((c) => c.id !== catId)
      .map((c, idx) => ({ ...c, displayOrder: idx + 1 }));
    await handleSaveCategories(next);
  };

  const startCreate = () => {
    const defaultCat = localCategories[0]?.label || 'Corporate Structure';
    setEditingArticle(EMPTY_ARTICLE(defaultCat));
    setIsCreating(true);
  };

  const startEdit = (article: CmsNewsArticle) => {
    setEditingArticle({
      ...article,
      content: article.content.length > 0 ? [...article.content] : [''],
      keyHighlights:
        article.keyHighlights && article.keyHighlights.length > 0
          ? [...article.keyHighlights]
          : [''],
      gallery: [...(article.gallery || [])],
      seo: { ...(article.seo || {}) },
    });
    setIsCreating(false);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle) return;
    if (!editingArticle.title.trim()) {
      onNotify('Article title is required.', 'error');
      return;
    }

    setSavingArticle(true);
    try {
      const payload: Partial<CmsNewsArticle> = {
        ...editingArticle,
        slug: sanitizeSlug(editingArticle.slug || editingArticle.title, 'article'),
        content: editingArticle.content.map((p) => p.trim()).filter(Boolean),
        keyHighlights: (editingArticle.keyHighlights || []).map((h) => h.trim()).filter(Boolean),
        gallery: (editingArticle.gallery || []).filter((g) => g.src.trim()),
      };

      if (isCreating) {
        const res = await createNewsArticle(token, payload);
        onUpdated({ news: res.news });
        onNotify(`News article "${res.article.title}" published.`);
      } else {
        const res = await updateNewsArticle(token, editingArticle.id, payload);
        onUpdated({ news: res.news });
        onNotify(`News article "${res.article.title}" updated.`);
      }
      setEditingArticle(null);
      setIsCreating(false);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save news article', 'error');
    } finally {
      setSavingArticle(false);
    }
  };

  const handleDeleteArticle = async (article: CmsNewsArticle) => {
    try {
      const res = await deleteNewsArticle(token, article.id);
      onUpdated({ news: res.news });
      onNotify(`Deleted "${article.title}".`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete article', 'error');
    }
  };

  if (editingArticle) {
    const slugPreview = sanitizeSlug(editingArticle.slug || editingArticle.title, 'article');
    return (
      <form onSubmit={handleSaveArticle} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditingArticle(null);
                setIsCreating(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to News
            </button>
            <h2 className="text-lg font-bold text-slate-900">
              {isCreating ? 'Publish News Article' : 'Edit News Article'}
            </h2>
          </div>

          <button
            type="submit"
            disabled={savingArticle}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold hover:bg-[#c81422] disabled:opacity-60 cursor-pointer"
          >
            {savingArticle ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{savingArticle ? 'Saving...' : 'Save Article'}</span>
          </button>
        </div>

        {/* Core Metadata & Custom SEO URL Path */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Article Details &amp; Custom URL Path</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1 md:col-span-2">
              <label htmlFor="news-title" className="block text-xs font-semibold text-slate-700">
                Headline *
              </label>
              <input
                id="news-title"
                type="text"
                required
                value={editingArticle.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setEditingArticle((prev) =>
                    prev
                      ? {
                          ...prev,
                          title,
                          slug: isCreating ? sanitizeSlug(title, '') : prev.slug,
                        }
                      : null
                  );
                }}
                placeholder="Aligning Technology and Financial Governance"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <label htmlFor="news-slug" className="block text-xs font-semibold text-slate-700">
                Custom Link Path / URL Slug
              </label>
              <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 overflow-hidden focus-within:border-[#E51B2A]">
                <span className="px-3 py-2 text-xs font-mono text-slate-500 border-r border-slate-200 shrink-0">
                  {cleanOrigin}/news/
                </span>
                <input
                  id="news-slug"
                  type="text"
                  value={editingArticle.slug}
                  onChange={(e) =>
                    setEditingArticle((prev) => (prev ? { ...prev, slug: e.target.value } : null))
                  }
                  placeholder="aligning-technology-and-financial-governance"
                  className="flex-1 px-3 py-2 text-xs font-mono bg-white text-slate-900 focus:outline-none"
                />
                <span className="px-2.5 text-xs font-mono text-slate-400">/</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Live URL: <span className="font-mono text-slate-700">{cleanOrigin}/news/{slugPreview}/</span>
              </p>
            </div>

            <div className="space-y-1">
              <label htmlFor="news-category" className="block text-xs font-semibold text-slate-700">
                News Category
              </label>
              <select
                id="news-category"
                value={editingArticle.category}
                onChange={(e) =>
                  setEditingArticle((prev) =>
                    prev ? { ...prev, category: e.target.value } : null
                  )
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#E51B2A]"
              >
                {localCategories.map((cat) => (
                  <option key={cat.id} value={cat.label}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="news-brand" className="block text-xs font-semibold text-slate-700">
                Linked Brand / Division
              </label>
              <select
                id="news-brand"
                value={editingArticle.brandId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  const found = brands.find((b) => b.id === nextId);
                  setEditingArticle((prev) =>
                    prev
                      ? {
                          ...prev,
                          brandId: nextId,
                          divisionName:
                            nextId === '360-management'
                              ? '360 Management Group'
                              : found?.name || prev.divisionName,
                        }
                      : null
                  );
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#E51B2A]"
              >
                <option value="360-management">360 Management Group</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Published Date</label>
              <input
                type="date"
                value={editingArticle.publishedAt}
                onChange={(e) =>
                  setEditingArticle((prev) =>
                    prev ? { ...prev, publishedAt: e.target.value } : null
                  )
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Display Label</label>
                <input
                  type="text"
                  value={editingArticle.publishedLabel}
                  onChange={(e) =>
                    setEditingArticle((prev) =>
                      prev ? { ...prev, publishedLabel: e.target.value } : null
                    )
                  }
                  placeholder="Official Group Briefing"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Read Time</label>
                <input
                  type="text"
                  value={editingArticle.readTime}
                  onChange={(e) =>
                    setEditingArticle((prev) =>
                      prev ? { ...prev, readTime: e.target.value } : null
                    )
                  }
                  placeholder="3 min read"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
            </div>

            <div className="md:col-span-2 flex items-center gap-2 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingArticle.isPublished !== false}
                  onChange={(e) =>
                    setEditingArticle((prev) =>
                      prev ? { ...prev, isPublished: e.target.checked } : null
                    )
                  }
                  className="w-4 h-4 accent-[#E51B2A]"
                />
                Published (visible on public News page &amp; sitemap)
              </label>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="news-intro" className="block text-xs font-semibold text-slate-700">
              Short Summary / Excerpt
            </label>
            <textarea
              id="news-intro"
              rows={2}
              value={editingArticle.shortIntro}
              onChange={(e) =>
                setEditingArticle((prev) =>
                  prev ? { ...prev, shortIntro: e.target.value } : null
                )
              }
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
            />
          </div>
        </section>

        {/* Cover Image, Article Logo & Body */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-5">
          <h3 className="text-sm font-bold text-slate-900">
            Cover Image, Article Logo &amp; Body Content
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <MediaUploadField
              label="Article Cover Image"
              value={editingArticle.coverImage.src}
              onChange={(url) =>
                setEditingArticle((prev) =>
                  prev
                    ? {
                        ...prev,
                        coverImage: {
                          ...prev.coverImage,
                          src: url,
                          alt: prev.coverImage.alt || prev.title,
                        },
                      }
                    : null
                )
              }
              token={token}
              folder="news"
            />
            <MediaUploadField
              label="News Article / Partner Logo"
              value={editingArticle.logoUrl || ''}
              onChange={(url) =>
                setEditingArticle((prev) => (prev ? { ...prev, logoUrl: url } : null))
              }
              token={token}
              folder="news"
              previewBg="light"
              helperText="Displayed on the News card & header. Transparent PNG logos are automatically trimmed and centered. Leave blank to use the linked brand or 360 Management logo."
            />
            <div className="space-y-1 lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Cover Image Alt Text
              </label>
              <input
                type="text"
                value={editingArticle.coverImage.alt}
                onChange={(e) =>
                  setEditingArticle((prev) =>
                    prev
                      ? { ...prev, coverImage: { ...prev.coverImage, alt: e.target.value } }
                      : null
                  )
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Article Paragraphs
              </h4>
              <button
                type="button"
                onClick={() =>
                  setEditingArticle((prev) =>
                    prev ? { ...prev, content: [...prev.content, ''] } : null
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E51B2A] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Paragraph
              </button>
            </div>
            {editingArticle.content.map((para, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <textarea
                  rows={3}
                  value={para}
                  onChange={(e) =>
                    setEditingArticle((prev) => {
                      if (!prev) return null;
                      const next = [...prev.content];
                      next[idx] = e.target.value;
                      return { ...prev, content: next };
                    })
                  }
                  placeholder={`Paragraph ${idx + 1}`}
                  className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
                <button
                  type="button"
                  aria-label={`Remove paragraph ${idx + 1}`}
                  onClick={() =>
                    setEditingArticle((prev) =>
                      prev
                        ? { ...prev, content: prev.content.filter((_, i) => i !== idx) }
                        : null
                    )
                  }
                  className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Key Highlights
              </h4>
              <button
                type="button"
                onClick={() =>
                  setEditingArticle((prev) =>
                    prev
                      ? { ...prev, keyHighlights: [...(prev.keyHighlights || []), ''] }
                      : null
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E51B2A] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Highlight
              </button>
            </div>
            {(editingArticle.keyHighlights || []).map((hl, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={hl}
                  onChange={(e) =>
                    setEditingArticle((prev) => {
                      if (!prev) return null;
                      const next = [...(prev.keyHighlights || [])];
                      next[idx] = e.target.value;
                      return { ...prev, keyHighlights: next };
                    })
                  }
                  placeholder={`Highlight ${idx + 1}`}
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
                <button
                  type="button"
                  aria-label={`Remove highlight ${idx + 1}`}
                  onClick={() =>
                    setEditingArticle((prev) =>
                      prev
                        ? {
                            ...prev,
                            keyHighlights: (prev.keyHighlights || []).filter((_, i) => i !== idx),
                          }
                        : null
                    )
                  }
                  className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* News Photo Gallery */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">News Project Gallery</h3>
              <p className="text-xs text-slate-500">
                Upload multiple photos with captions shown in the article&apos;s interactive lightbox gallery.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditingArticle((prev) =>
                  prev
                    ? {
                        ...prev,
                        gallery: [
                          ...(prev.gallery || []),
                          { src: '', alt: `${prev.title} gallery photo`, caption: '' },
                        ],
                      }
                    : null
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Gallery Photo
            </button>
          </div>

          <div className="space-y-4">
            {(editingArticle.gallery || []).map((media, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Photo #{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingArticle((prev) =>
                        prev
                          ? { ...prev, gallery: prev.gallery.filter((_, i) => i !== idx) }
                          : null
                      )
                    }
                    className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                <MediaUploadField
                  label="Gallery Photo"
                  value={media.src}
                  onChange={(url) =>
                    setEditingArticle((prev) => {
                      if (!prev) return null;
                      const next = [...prev.gallery];
                      next[idx] = { ...next[idx], src: url };
                      return { ...prev, gallery: next };
                    })
                  }
                  token={token}
                  folder="news"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={media.caption || ''}
                    onChange={(e) =>
                      setEditingArticle((prev) => {
                        if (!prev) return null;
                        const next = [...prev.gallery];
                        next[idx] = { ...next[idx], caption: e.target.value };
                        return { ...prev, gallery: next };
                      })
                    }
                    placeholder="Caption shown below photo"
                    className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#E51B2A]"
                  />
                  <input
                    type="text"
                    value={media.alt || ''}
                    onChange={(e) =>
                      setEditingArticle((prev) => {
                        if (!prev) return null;
                        const next = [...prev.gallery];
                        next[idx] = { ...next[idx], alt: e.target.value };
                        return { ...prev, gallery: next };
                      })
                    }
                    placeholder="Image alt text (SEO)"
                    className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#E51B2A]"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Per-Article SEO */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Article SEO Settings</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">SEO Meta Title</label>
              <input
                type="text"
                value={editingArticle.seo?.metaTitle || ''}
                onChange={(e) =>
                  setEditingArticle((prev) =>
                    prev
                      ? { ...prev, seo: { ...(prev.seo || {}), metaTitle: e.target.value } }
                      : null
                  )
                }
                placeholder={`${editingArticle.title || 'Article'} | 360 Management`}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Canonical Path Override
              </label>
              <input
                type="text"
                value={editingArticle.seo?.canonicalPath || ''}
                onChange={(e) =>
                  setEditingArticle((prev) =>
                    prev
                      ? { ...prev, seo: { ...(prev.seo || {}), canonicalPath: e.target.value } }
                      : null
                  )
                }
                placeholder={`/news/${slugPreview}`}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                SEO Meta Description
              </label>
              <textarea
                rows={2}
                value={editingArticle.seo?.metaDescription || ''}
                onChange={(e) =>
                  setEditingArticle((prev) =>
                    prev
                      ? { ...prev, seo: { ...(prev.seo || {}), metaDescription: e.target.value } }
                      : null
                  )
                }
                placeholder={editingArticle.shortIntro}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Keywords</label>
              <input
                type="text"
                value={editingArticle.seo?.keywords || ''}
                onChange={(e) =>
                  setEditingArticle((prev) =>
                    prev
                      ? { ...prev, seo: { ...(prev.seo || {}), keywords: e.target.value } }
                      : null
                  )
                }
                placeholder="governance, enterprise technology, sri lanka"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>
            <MediaUploadField
              label="Social Share Image (OG Image)"
              value={editingArticle.seo?.ogImageUrl || ''}
              onChange={(url) =>
                setEditingArticle((prev) =>
                  prev
                    ? { ...prev, seo: { ...(prev.seo || {}), ogImageUrl: url } }
                    : null
                )
              }
              token={token}
              folder="seo"
              compact
            />
          </div>
        </section>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      {/* News Categories Manager (Controls News page category filter pills) */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#E51B2A]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">News Categories</h2>
              <p className="text-xs text-slate-500">
                Add, rename, or remove the category filter tabs displayed at the top of the News page.
              </p>
            </div>
          </div>
          {savingCategories && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
            </span>
          )}
        </div>

        <div className="space-y-2">
          {localCategories.map((cat, idx) => (
            <div
              key={cat.id}
              className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50/70"
            >
              <span className="text-xs font-mono text-slate-400 w-6 text-center tabular-nums">
                {idx + 1}
              </span>
              <input
                type="text"
                value={cat.label}
                aria-label={`News category ${idx + 1}`}
                onChange={(e) => {
                  const next = localCategories.map((c) =>
                    c.id === cat.id ? { ...c, label: e.target.value } : c
                  );
                  setLocalCategories(next);
                }}
                className="flex-1 min-w-[200px] px-3 py-1.5 text-xs rounded-md border border-slate-200 bg-white focus:outline-none focus:border-[#E51B2A]"
              />
              <button
                type="button"
                onClick={() => handleSaveCategories(localCategories)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-900 text-white text-[11px] font-medium hover:bg-[#E51B2A] cursor-pointer"
              >
                <Check className="w-3 h-3" /> Save
              </button>
              <button
                type="button"
                aria-label={`Delete news category ${cat.label}`}
                onClick={() => handleDeleteCategory(cat.id)}
                className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <input
            type="text"
            value={newCategoryLabel}
            onChange={(e) => setNewCategoryLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handleAddCategory();
              }
            }}
            placeholder="New news category (e.g. Client Case Studies)"
            className="flex-1 min-w-[220px] px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#E51B2A]"
          />
          <button
            type="button"
            onClick={handleAddCategory}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-[#E51B2A] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Category
          </button>
        </div>
      </section>

      {/* News Articles Table */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              News &amp; Project Journal ({news.length})
            </h2>
            <p className="text-xs text-slate-500">
              Manage cover images, photo galleries, custom SEO link paths, and article content.
            </p>
          </div>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold hover:bg-[#c81422] cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New Article
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Article</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Custom Link Path</th>
                <th className="py-3 px-4">Gallery</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {news.map((article) => (
                <tr key={article.id} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={article.coverImage.src}
                        alt={article.title}
                        className="w-12 h-9 rounded-md object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0 max-w-xs">
                        <p className="font-semibold text-slate-900 truncate">{article.title}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {article.divisionName} · {article.publishedLabel}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">{article.category}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500 max-w-[220px] truncate">
                    <a
                      href={`/site/news/${article.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#E51B2A]"
                    >
                      /news/{article.slug}
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 tabular-nums">
                    {article.gallery.length} photos
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <span
                      className={`font-semibold ${
                        article.isPublished !== false ? 'text-emerald-700' : 'text-amber-600'
                      }`}
                    >
                      {article.isPublished !== false ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(article)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete article ${article.title}`}
                        onClick={() => handleDeleteArticle(article)}
                        className="p-1.5 rounded-md border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
