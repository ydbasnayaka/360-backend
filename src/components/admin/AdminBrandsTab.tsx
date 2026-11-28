import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  FolderKanban,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import type { BrandCategoryEntity, CmsBrandEntity } from '../../types/cms';
import {
  createBrand,
  deleteBrand,
  saveBrandCategories,
  updateBrand,
} from '../../services/adminApi';
import { sanitizeSlug } from '../../utils/cmsHelpers';
import { MediaUploadField } from './MediaUploadField';

interface AdminBrandsTabProps {
  token: string;
  brands: CmsBrandEntity[];
  categories: BrandCategoryEntity[];
  siteOrigin: string;
  onUpdated: (patch: {
    brands?: CmsBrandEntity[];
    brandCategories?: BrandCategoryEntity[];
  }) => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

const EMPTY_BRAND = (defaultCategoryId: string, nextOrder: number): CmsBrandEntity => ({
  id: '',
  slug: '',
  name: '',
  cardTitle: '',
  cardSubtitle: '',
  shortCategory: '',
  tagline: '',
  summary: '',
  overview: '',
  capabilities: [{ title: '', description: '' }],
  keyOutcomes: [''],
  idealFor: [''],
  accentTint: 'from-[#E51B2A]/25 via-[#8B0D18]/10 to-transparent',
  brandGroup:
    defaultCategoryId === 'creative'
      ? 'creative'
      : defaultCategoryId === 'corporate'
      ? 'corporate'
      : 'other',
  categoryId: defaultCategoryId,
  logoLightUrl: '',
  logoDarkUrl: '',
  bannerImage: {
    src: '/assets/images/banner-360-leadership.jpg',
    alt: '',
    focalPointClass: 'object-center',
  },
  gallery: [],
  displayOrder: nextOrder,
  isActive: true,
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

export const AdminBrandsTab: React.FC<AdminBrandsTabProps> = ({
  token,
  brands,
  categories,
  siteOrigin,
  onUpdated,
  onNotify,
}) => {
  const [editingBrand, setEditingBrand] = useState<CmsBrandEntity | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [savingBrand, setSavingBrand] = useState(false);

  const [localCategories, setLocalCategories] = useState<BrandCategoryEntity[]>(categories);
  const [newCategoryLabel, setNewCategoryLabel] = useState('');
  const [savingCategories, setSavingCategories] = useState(false);

  React.useEffect(() => {
    setLocalCategories(categories);
  }, [categories]);

  const sortedBrands = [...brands].sort((a, b) => a.displayOrder - b.displayOrder);
  const cleanOrigin = (siteOrigin || 'https://360management.lk').replace(/\/+$/, '');

  const handleSaveCategories = async (nextList: BrandCategoryEntity[]) => {
    setSavingCategories(true);
    try {
      const res = await saveBrandCategories(token, nextList);
      setLocalCategories(res.brandCategories);
      onUpdated({ brandCategories: res.brandCategories });
      onNotify('Brand categories updated.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save brand categories', 'error');
    } finally {
      setSavingCategories(false);
    }
  };

  const handleAddCategory = async () => {
    const label = newCategoryLabel.trim();
    if (!label) return;
    const slug = sanitizeSlug(label, `cat-${Date.now()}`);
    if (localCategories.some((c) => c.slug === slug)) {
      onNotify('A brand category with this name already exists.', 'error');
      return;
    }
    const next: BrandCategoryEntity[] = [
      ...localCategories,
      { id: slug, slug, label, displayOrder: localCategories.length + 1 },
    ];
    setNewCategoryLabel('');
    await handleSaveCategories(next);
  };

  const handleDeleteCategory = async (catId: string) => {
    if (localCategories.length <= 1) {
      onNotify('Keep at least one brand category.', 'error');
      return;
    }
    const next = localCategories
      .filter((c) => c.id !== catId)
      .map((c, idx) => ({ ...c, displayOrder: idx + 1 }));
    await handleSaveCategories(next);
  };

  const startCreate = () => {
    const defaultCat = localCategories[0]?.id || 'corporate';
    setEditingBrand(EMPTY_BRAND(defaultCat, brands.length + 1));
    setIsCreating(true);
  };

  const startEdit = (brand: CmsBrandEntity) => {
    setEditingBrand({
      ...brand,
      capabilities:
        brand.capabilities && brand.capabilities.length > 0
          ? brand.capabilities.map((c) => ({ ...c }))
          : [{ title: '', description: '' }],
      keyOutcomes: brand.keyOutcomes && brand.keyOutcomes.length > 0 ? [...brand.keyOutcomes] : [''],
      idealFor: brand.idealFor && brand.idealFor.length > 0 ? [...brand.idealFor] : [''],
      bannerImage: {
        src: brand.bannerImage?.src || '/assets/images/banner-360-leadership.jpg',
        alt: brand.bannerImage?.alt || `${brand.name} hero banner`,
        focalPointClass: brand.bannerImage?.focalPointClass || 'object-center',
      },
      gallery: [...(brand.gallery || [])],
      seo: { ...(brand.seo || {}) },
    });
    setIsCreating(false);
  };

  const handleSaveBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBrand) return;
    if (!editingBrand.name.trim()) {
      onNotify('Brand name is required.', 'error');
      return;
    }

    setSavingBrand(true);
    try {
      const payload: Partial<CmsBrandEntity> = {
        ...editingBrand,
        slug: sanitizeSlug(editingBrand.slug || editingBrand.name, 'brand'),
        cardTitle: editingBrand.cardTitle.trim() || editingBrand.name.toUpperCase(),
        cardSubtitle: editingBrand.cardSubtitle.trim() || editingBrand.shortCategory,
        capabilities: editingBrand.capabilities
          .map((c) => ({ title: c.title.trim(), description: c.description.trim() }))
          .filter((c) => c.title || c.description),
        keyOutcomes: editingBrand.keyOutcomes.map((s) => s.trim()).filter(Boolean),
        idealFor: editingBrand.idealFor.map((s) => s.trim()).filter(Boolean),
        gallery: (editingBrand.gallery || []).filter((g) => g.src.trim()),
      };

      if (isCreating) {
        const res = await createBrand(token, payload);
        onUpdated({ brands: res.brands });
        onNotify(`Brand "${res.brand.name}" created.`);
      } else {
        const res = await updateBrand(token, editingBrand.id, payload);
        onUpdated({ brands: res.brands });
        onNotify(`Brand "${res.brand.name}" updated.`);
      }
      setEditingBrand(null);
      setIsCreating(false);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save brand', 'error');
    } finally {
      setSavingBrand(false);
    }
  };

  const handleDeleteBrand = async (brand: CmsBrandEntity) => {
    try {
      const res = await deleteBrand(token, brand.id);
      onUpdated({ brands: res.brands });
      onNotify(`Brand "${brand.name}" removed.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete brand', 'error');
    }
  };

  if (editingBrand) {
    const slugPreview = sanitizeSlug(editingBrand.slug || editingBrand.name, 'brand');
    return (
      <form onSubmit={handleSaveBrand} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditingBrand(null);
                setIsCreating(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Brands
            </button>
            <h2 className="text-lg font-bold text-slate-900">
              {isCreating ? 'Add New Brand' : `Edit Brand: ${editingBrand.name}`}
            </h2>
          </div>

          <button
            type="submit"
            disabled={savingBrand}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold hover:bg-[#c81422] disabled:opacity-60 cursor-pointer"
          >
            {savingBrand ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{savingBrand ? 'Saving...' : 'Save Brand'}</span>
          </button>
        </div>

        {/* Core Identity & Category */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Brand Identity &amp; URL Path</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label htmlFor="brand-name" className="block text-xs font-semibold text-slate-700">
                Brand Name *
              </label>
              <input
                id="brand-name"
                type="text"
                required
                value={editingBrand.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setEditingBrand((prev) =>
                    prev
                      ? {
                          ...prev,
                          name,
                          slug: isCreating ? sanitizeSlug(name, '') : prev.slug,
                        }
                      : null
                  );
                }}
                placeholder="e.g. Rewave Studio"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="brand-slug" className="block text-xs font-semibold text-slate-700">
                Custom URL Slug (SEO Path)
              </label>
              <input
                id="brand-slug"
                type="text"
                value={editingBrand.slug}
                onChange={(e) =>
                  setEditingBrand((prev) => (prev ? { ...prev, slug: e.target.value } : null))
                }
                placeholder="rewave-studio"
                className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
              <p className="text-[11px] text-slate-500 font-mono truncate">
                {cleanOrigin}/brands/{slugPreview}
              </p>
            </div>

            <div className="space-y-1">
              <label htmlFor="brand-category" className="block text-xs font-semibold text-slate-700">
                Brand Category
              </label>
              <select
                id="brand-category"
                value={editingBrand.categoryId}
                onChange={(e) => {
                  const val = e.target.value;
                  setEditingBrand((prev) =>
                    prev
                      ? {
                          ...prev,
                          categoryId: val,
                          brandGroup:
                            val === 'creative'
                              ? 'creative'
                              : val === 'corporate'
                              ? 'corporate'
                              : 'other',
                        }
                      : null
                  );
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#E51B2A]"
              >
                {localCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="brand-card-title" className="block text-xs font-semibold text-slate-700">
                Home Card Title
              </label>
              <input
                id="brand-card-title"
                type="text"
                value={editingBrand.cardTitle}
                onChange={(e) =>
                  setEditingBrand((prev) => (prev ? { ...prev, cardTitle: e.target.value } : null))
                }
                placeholder="REWAVE STUDIO"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="brand-card-sub" className="block text-xs font-semibold text-slate-700">
                Home Card Subtitle
              </label>
              <input
                id="brand-card-sub"
                type="text"
                value={editingBrand.cardSubtitle}
                onChange={(e) =>
                  setEditingBrand((prev) =>
                    prev ? { ...prev, cardSubtitle: e.target.value } : null
                  )
                }
                placeholder="Marketing Solutions"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="brand-short-cat" className="block text-xs font-semibold text-slate-700">
                Short Division Label
              </label>
              <input
                id="brand-short-cat"
                type="text"
                value={editingBrand.shortCategory}
                onChange={(e) =>
                  setEditingBrand((prev) =>
                    prev ? { ...prev, shortCategory: e.target.value } : null
                  )
                }
                placeholder="Creative Media & Marketing Solutions"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>

            <div className="space-y-1 md:col-span-2">
              <label htmlFor="brand-tagline" className="block text-xs font-semibold text-slate-700">
                Hero Tagline
              </label>
              <input
                id="brand-tagline"
                type="text"
                value={editingBrand.tagline}
                onChange={(e) =>
                  setEditingBrand((prev) => (prev ? { ...prev, tagline: e.target.value } : null))
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="brand-order" className="block text-xs font-semibold text-slate-700">
                  Display Order
                </label>
                <input
                  id="brand-order"
                  type="number"
                  min={1}
                  value={editingBrand.displayOrder}
                  onChange={(e) =>
                    setEditingBrand((prev) =>
                      prev ? { ...prev, displayOrder: Number(e.target.value) || 1 } : null
                    )
                  }
                  className="w-full px-3 py-2 text-sm tabular-nums rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>

              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingBrand.isActive !== false}
                    onChange={(e) =>
                      setEditingBrand((prev) =>
                        prev ? { ...prev, isActive: e.target.checked } : null
                      )
                    }
                    className="w-4 h-4 accent-[#E51B2A]"
                  />
                  Active on Site
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1">
              <label htmlFor="brand-summary" className="block text-xs font-semibold text-slate-700">
                Card Summary
              </label>
              <textarea
                id="brand-summary"
                rows={3}
                value={editingBrand.summary}
                onChange={(e) =>
                  setEditingBrand((prev) => (prev ? { ...prev, summary: e.target.value } : null))
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="brand-overview" className="block text-xs font-semibold text-slate-700">
                Full Brand Page Overview
              </label>
              <textarea
                id="brand-overview"
                rows={3}
                value={editingBrand.overview}
                onChange={(e) =>
                  setEditingBrand((prev) => (prev ? { ...prev, overview: e.target.value } : null))
                }
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
              />
            </div>
          </div>
        </section>

        {/* Logos & Hero Banner */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-5">
          <h3 className="text-sm font-bold text-slate-900">Brand Logos &amp; Hero Banner</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MediaUploadField
              label="Brand Logo (Light / For Dark Backgrounds)"
              value={editingBrand.logoLightUrl || ''}
              onChange={(url) =>
                setEditingBrand((prev) => (prev ? { ...prev, logoLightUrl: url } : null))
              }
              token={token}
              folder="brands"
              previewBg="dark"
              helperText="Displayed on dark red brand cards and dark hero headers."
            />
            <MediaUploadField
              label="Brand Logo (Dark / For White Backgrounds)"
              value={editingBrand.logoDarkUrl || ''}
              onChange={(url) =>
                setEditingBrand((prev) => (prev ? { ...prev, logoDarkUrl: url } : null))
              }
              token={token}
              folder="brands"
              previewBg="light"
              helperText="Displayed on active white hover cards and white pages."
            />
          </div>

          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-2 gap-5">
            <MediaUploadField
              label="Brand Hero Banner Image"
              value={editingBrand.bannerImage.src}
              onChange={(url) =>
                setEditingBrand((prev) =>
                  prev
                    ? {
                        ...prev,
                        bannerImage: {
                          ...prev.bannerImage,
                          src: url,
                          alt: prev.bannerImage.alt || `${prev.name} hero banner`,
                        },
                      }
                    : null
                )
              }
              token={token}
              folder="brands"
              helperText="Hero banner displayed on this brand's detail page and directory card."
            />
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Hero Banner Alt Text (SEO)
                </label>
                <input
                  type="text"
                  value={editingBrand.bannerImage.alt}
                  onChange={(e) =>
                    setEditingBrand((prev) =>
                      prev
                        ? {
                            ...prev,
                            bannerImage: { ...prev.bannerImage, alt: e.target.value },
                          }
                        : null
                    )
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Focal Point Class
                </label>
                <select
                  value={editingBrand.bannerImage.focalPointClass || 'object-center'}
                  onChange={(e) =>
                    setEditingBrand((prev) =>
                      prev
                        ? {
                            ...prev,
                            bannerImage: { ...prev.bannerImage, focalPointClass: e.target.value },
                          }
                        : null
                    )
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-[#E51B2A]"
                >
                  <option value="object-center">Center</option>
                  <option value="object-top">Top</option>
                  <option value="object-bottom">Bottom</option>
                  <option value="object-[72%_35%] md:object-center">Right-Focused (Mobile)</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Core Capabilities</h3>
            <button
              type="button"
              onClick={() =>
                setEditingBrand((prev) =>
                  prev
                    ? {
                        ...prev,
                        capabilities: [...prev.capabilities, { title: '', description: '' }],
                      }
                    : null
                )
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#E51B2A] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Capability
            </button>
          </div>
          <div className="space-y-3">
            {editingBrand.capabilities.map((cap, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={cap.title}
                    onChange={(e) =>
                      setEditingBrand((prev) => {
                        if (!prev) return null;
                        const next = [...prev.capabilities];
                        next[idx] = { ...next[idx], title: e.target.value };
                        return { ...prev, capabilities: next };
                      })
                    }
                    placeholder={`Capability #${idx + 1} Title`}
                    className="flex-1 px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-200 bg-white"
                  />
                  <button
                    type="button"
                    aria-label={`Remove capability ${idx + 1}`}
                    onClick={() =>
                      setEditingBrand((prev) =>
                        prev
                          ? {
                              ...prev,
                              capabilities: prev.capabilities.filter((_, i) => i !== idx),
                            }
                          : null
                      )
                    }
                    className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={cap.description}
                  onChange={(e) =>
                    setEditingBrand((prev) => {
                      if (!prev) return null;
                      const next = [...prev.capabilities];
                      next[idx] = { ...next[idx], description: e.target.value };
                      return { ...prev, capabilities: next };
                    })
                  }
                  placeholder="Capability description..."
                  className="w-full px-3 py-1.5 text-xs rounded-md border border-slate-200 bg-white"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Key Outcomes & Ideal For */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Key Business Outcomes</h3>
              <button
                type="button"
                onClick={() =>
                  setEditingBrand((prev) =>
                    prev ? { ...prev, keyOutcomes: [...prev.keyOutcomes, ''] } : null
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E51B2A] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Outcome
              </button>
            </div>
            {editingBrand.keyOutcomes.map((out, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={out}
                  onChange={(e) =>
                    setEditingBrand((prev) => {
                      if (!prev) return null;
                      const next = [...prev.keyOutcomes];
                      next[idx] = e.target.value;
                      return { ...prev, keyOutcomes: next };
                    })
                  }
                  placeholder={`Outcome ${idx + 1}`}
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200"
                />
                <button
                  type="button"
                  aria-label={`Remove outcome ${idx + 1}`}
                  onClick={() =>
                    setEditingBrand((prev) =>
                      prev
                        ? { ...prev, keyOutcomes: prev.keyOutcomes.filter((_, i) => i !== idx) }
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

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Ideal For (Target Clients)</h3>
              <button
                type="button"
                onClick={() =>
                  setEditingBrand((prev) =>
                    prev ? { ...prev, idealFor: [...prev.idealFor, ''] } : null
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E51B2A] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Segment
              </button>
            </div>
            {editingBrand.idealFor.map((seg, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={seg}
                  onChange={(e) =>
                    setEditingBrand((prev) => {
                      if (!prev) return null;
                      const next = [...prev.idealFor];
                      next[idx] = e.target.value;
                      return { ...prev, idealFor: next };
                    })
                  }
                  placeholder={`Target segment ${idx + 1}`}
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200"
                />
                <button
                  type="button"
                  aria-label={`Remove segment ${idx + 1}`}
                  onClick={() =>
                    setEditingBrand((prev) =>
                      prev ? { ...prev, idealFor: prev.idealFor.filter((_, i) => i !== idx) } : null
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

        {/* Brand Photo Gallery */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Brand Showcase Gallery</h3>
              <p className="text-xs text-slate-500">
                Add photos or project visuals shown on this brand&apos;s detail page.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditingBrand((prev) =>
                  prev
                    ? {
                        ...prev,
                        gallery: [
                          ...(prev.gallery || []),
                          { src: '', alt: `${prev.name} showcase`, caption: '' },
                        ],
                      }
                    : null
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Gallery Image
            </button>
          </div>

          <div className="space-y-4">
            {(editingBrand.gallery || []).map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Gallery Photo #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingBrand((prev) =>
                        prev
                          ? {
                              ...prev,
                              gallery: (prev.gallery || []).filter((_, i) => i !== idx),
                            }
                          : null
                      )
                    }
                    className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                <MediaUploadField
                  label="Photo URL / Upload"
                  value={item.src}
                  onChange={(url) =>
                    setEditingBrand((prev) => {
                      if (!prev) return null;
                      const next = [...(prev.gallery || [])];
                      next[idx] = { ...next[idx], src: url };
                      return { ...prev, gallery: next };
                    })
                  }
                  token={token}
                  folder="brands"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={item.caption || ''}
                    onChange={(e) =>
                      setEditingBrand((prev) => {
                        if (!prev) return null;
                        const next = [...(prev.gallery || [])];
                        next[idx] = { ...next[idx], caption: e.target.value };
                        return { ...prev, gallery: next };
                      })
                    }
                    placeholder="Photo caption"
                    className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                  />
                  <input
                    type="text"
                    value={item.alt || ''}
                    onChange={(e) =>
                      setEditingBrand((prev) => {
                        if (!prev) return null;
                        const next = [...(prev.gallery || [])];
                        next[idx] = { ...next[idx], alt: e.target.value };
                        return { ...prev, gallery: next };
                      })
                    }
                    placeholder="SEO alt description"
                    className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Per-Brand SEO */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Brand Page SEO Settings</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">SEO Meta Title</label>
              <input
                type="text"
                value={editingBrand.seo?.metaTitle || ''}
                onChange={(e) =>
                  setEditingBrand((prev) =>
                    prev
                      ? { ...prev, seo: { ...(prev.seo || {}), metaTitle: e.target.value } }
                      : null
                  )
                }
                placeholder={`${editingBrand.name || 'Brand'} | 360 Management`}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Canonical Path Override
              </label>
              <input
                type="text"
                value={editingBrand.seo?.canonicalPath || ''}
                onChange={(e) =>
                  setEditingBrand((prev) =>
                    prev
                      ? { ...prev, seo: { ...(prev.seo || {}), canonicalPath: e.target.value } }
                      : null
                  )
                }
                placeholder={`/brands/${slugPreview}`}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200"
              />
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                SEO Meta Description
              </label>
              <textarea
                rows={2}
                value={editingBrand.seo?.metaDescription || ''}
                onChange={(e) =>
                  setEditingBrand((prev) =>
                    prev
                      ? { ...prev, seo: { ...(prev.seo || {}), metaDescription: e.target.value } }
                      : null
                  )
                }
                placeholder={editingBrand.summary}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Keywords</label>
              <input
                type="text"
                value={editingBrand.seo?.keywords || ''}
                onChange={(e) =>
                  setEditingBrand((prev) =>
                    prev
                      ? { ...prev, seo: { ...(prev.seo || {}), keywords: e.target.value } }
                      : null
                  )
                }
                placeholder="keyword 1, keyword 2, sri lanka"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
              />
            </div>
            <MediaUploadField
              label="Social Share Image (OG Image)"
              value={editingBrand.seo?.ogImageUrl || ''}
              onChange={(url) =>
                setEditingBrand((prev) =>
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
      {/* Brand Categories Manager */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-[#E51B2A]" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">Brand Categories</h2>
              <p className="text-xs text-slate-500">
                Organize brands into custom filter tabs shown on the Brands Directory page.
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
                aria-label={`Category ${idx + 1} label`}
                onChange={(e) => {
                  const next = localCategories.map((c) =>
                    c.id === cat.id ? { ...c, label: e.target.value } : c
                  );
                  setLocalCategories(next);
                }}
                className="flex-1 min-w-[180px] px-3 py-1.5 text-xs rounded-md border border-slate-200 bg-white focus:outline-none focus:border-[#E51B2A]"
              />
              <span className="text-[11px] font-mono text-slate-400 px-2">slug: {cat.slug}</span>
              <button
                type="button"
                onClick={() => handleSaveCategories(localCategories)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-900 text-white text-[11px] font-medium hover:bg-[#E51B2A] cursor-pointer"
              >
                <Check className="w-3 h-3" /> Save
              </button>
              <button
                type="button"
                onClick={() => handleDeleteCategory(cat.id)}
                aria-label={`Delete category ${cat.label}`}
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
            placeholder="New brand category name (e.g. Digital & Commerce)"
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

      {/* Brands Directory Table */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Brands ({sortedBrands.length})</h2>
            <p className="text-xs text-slate-500">
              Manage all operating brands, logos, hero banners, showcase galleries, and SEO URLs.
            </p>
          </div>
          <button
            type="button"
            onClick={startCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold hover:bg-[#c81422] cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add New Brand
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Brand</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">URL Path</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sortedBrands.map((brand) => {
                const catLabel =
                  localCategories.find((c) => c.id === brand.categoryId)?.label ||
                  brand.categoryId;
                return (
                  <tr key={brand.id} className="hover:bg-slate-50/80">
                    <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums">
                      #{brand.displayOrder}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg border border-slate-200 bg-slate-900 overflow-hidden flex items-center justify-center p-1 shrink-0">
                          {brand.logoLightUrl ? (
                            <img
                              src={brand.logoLightUrl}
                              alt={brand.name}
                              className="max-w-full max-h-full object-contain"
                            />
                          ) : (
                            <span className="text-[10px] font-bold text-white">
                              {brand.name.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">{brand.name}</p>
                          <p className="text-xs text-slate-500 truncate">{brand.shortCategory}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{catLabel}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">
                      <a
                        href={`/site/brands/${brand.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#E51B2A]"
                      >
                        /brands/{brand.slug}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span
                        className={`font-semibold ${
                          brand.isActive !== false ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        {brand.isActive !== false ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(brand)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete brand ${brand.name}`}
                          onClick={() => handleDeleteBrand(brand)}
                          className="p-1.5 rounded-md border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
