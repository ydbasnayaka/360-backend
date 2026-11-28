import React, { useState } from 'react';
import { Loader2, Plus, Save, Trash2 } from 'lucide-react';
import type { PageHeroConfig, SiteSettings } from '../../types/cms';
import { saveAdminSettings } from '../../services/adminApi';
import { MediaUploadField } from './MediaUploadField';

interface AdminPagesTabProps {
  token: string;
  settings: SiteSettings;
  activeBrandCount: number;
  onSaved: (settings: SiteSettings) => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

type SubTab = 'home-hero' | 'stats-who' | 'page-heroes' | 'about-team';

export const AdminPagesTab: React.FC<AdminPagesTabProps> = ({
  token,
  settings,
  activeBrandCount,
  onSaved,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<SubTab>('home-hero');
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await saveAdminSettings(token, draft);
      onSaved(res.settings);
      onNotify('Page content, heroes & stats bar saved.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save page settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateHero = (
    key: keyof SiteSettings['pageHeroes'],
    patch: Partial<PageHeroConfig>
  ) => {
    setDraft((prev) => ({
      ...prev,
      pageHeroes: {
        ...prev.pageHeroes,
        [key]: { ...prev.pageHeroes[key], ...patch },
      },
    }));
  };

  const heroEntries: Array<{ key: keyof SiteSettings['pageHeroes']; label: string }> = [
    { key: 'brands', label: 'Brands Page Hero (/brands)' },
    { key: 'news', label: 'News Page Hero (/news)' },
    { key: 'about', label: 'About Us Page Hero (/about)' },
    { key: 'contact', label: 'Contact Page Hero (/contact)' },
    { key: 'clients', label: 'Clients Page Hero (/clients)' },
  ];

  return (
    <div className="space-y-6">
      {/* Sub-navigation + Sticky Save */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist">
          {(
            [
              { id: 'home-hero', label: 'Home Hero & Watch Story' },
              { id: 'stats-who', label: 'Red Stats Bar, Who We Are & Workflow' },
              { id: 'page-heroes', label: 'Every Page Heroes' },
              { id: 'about-team', label: 'About Us & Leadership' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={subTab === tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                subTab === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold hover:bg-[#c81422] disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save All Page Changes'}</span>
        </button>
      </div>

      {/* SUB-TAB 1: HOME HERO & WATCH OUR STORY */}
      {subTab === 'home-hero' && (
        <div className="space-y-6">
          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Home Hero Section</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Headline Line 1
                </label>
                <input
                  type="text"
                  value={draft.homeHero.headlineLine1}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      homeHero: { ...p.homeHero, headlineLine1: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Headline Line 2
                </label>
                <input
                  type="text"
                  value={draft.homeHero.headlineLine2}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      homeHero: { ...p.homeHero, headlineLine2: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
              <div className="space-y-1 md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Hero Intro Paragraph
                </label>
                <textarea
                  rows={2}
                  value={draft.homeHero.introParagraph}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      homeHero: { ...p.homeHero, introParagraph: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Primary Button Text
                </label>
                <input
                  type="text"
                  value={draft.homeHero.primaryCtaLabel}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      homeHero: { ...p.homeHero, primaryCtaLabel: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Secondary Button Text (Watch Our Story)
                </label>
                <input
                  type="text"
                  value={draft.homeHero.secondaryCtaLabel}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      homeHero: { ...p.homeHero, secondaryCtaLabel: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <MediaUploadField
                label="Home Hero Background Image"
                value={draft.homeHero.heroImageUrl}
                onChange={(url) =>
                  setDraft((p) => ({ ...p, homeHero: { ...p.homeHero, heroImageUrl: url } }))
                }
                token={token}
                folder="site"
                helperText="Upload a custom Home hero backdrop or leave empty to use the default crimson gallery visual."
              />
            </div>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Watch Our Story Modal (Image / Logo / Video)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Eyebrow Label</label>
                <input
                  type="text"
                  value={draft.watchStory.eyebrow}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      watchStory: { ...p.watchStory, eyebrow: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Modal Title</label>
                <input
                  type="text"
                  value={draft.watchStory.title}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      watchStory: { ...p.watchStory, title: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
              <div className="space-y-1 md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Story Description
                </label>
                <textarea
                  rows={2}
                  value={draft.watchStory.description}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      watchStory: { ...p.watchStory, description: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
              <MediaUploadField
                label="Watch Our Story Visual / Logo"
                value={draft.watchStory.imageUrl}
                onChange={(url) =>
                  setDraft((p) => ({ ...p, watchStory: { ...p.watchStory, imageUrl: url } }))
                }
                token={token}
                folder="site"
                previewBg="dark"
                helperText="Displayed inside the Watch Our Story popup (or replaces the default 360 Management wordmark)."
              />
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Story Video URL (YouTube / Vimeo / MP4)
                  </label>
                  <input
                    type="text"
                    value={draft.watchStory.videoUrl}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        watchStory: { ...p.watchStory, videoUrl: e.target.value },
                      }))
                    }
                    placeholder="https://www.youtube.com/embed/... or direct .mp4"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Primary CTA Label
                    </label>
                    <input
                      type="text"
                      value={draft.watchStory.primaryCtaLabel}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          watchStory: { ...p.watchStory, primaryCtaLabel: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Secondary CTA Label
                    </label>
                    <input
                      type="text"
                      value={draft.watchStory.secondaryCtaLabel}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          watchStory: { ...p.watchStory, secondaryCtaLabel: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* SUB-TAB 2: RED STATS BAR, WHO WE ARE & WORKFLOW */}
      {subTab === 'stats-who' && (
        <div className="space-y-6">
          {/* Editable Red Stats Bar (Screenshot 3) */}
          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Red Stats Bar (Why Choose Us Metrics)
                </h3>
                <p className="text-xs text-slate-500">
                  Edit the numbers and labels inside the red metrics strip on the Home page.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    whyChooseUs: {
                      ...p.whyChooseUs,
                      stats: [
                        ...p.whyChooseUs.stats,
                        {
                          id: `stat-${Date.now()}`,
                          value: '100%',
                          label: 'NEW METRIC',
                          autoBrandCount: false,
                          displayOrder: p.whyChooseUs.stats.length + 1,
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Metric
              </button>
            </div>

            {/* Live Visual Preview of Red Stats Bar */}
            <div className="rounded-xl bg-[#E51B2A] px-4 py-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center text-white">
              {draft.whyChooseUs.stats.map((stat) => (
                <div key={stat.id} className="space-y-1">
                  <p className="font-display text-2xl font-black tabular-nums">
                    {stat.autoBrandCount ? String(activeBrandCount) : stat.value}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-white/90">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              {draft.whyChooseUs.stats.map((stat, idx) => (
                <div
                  key={stat.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 rounded-lg border border-slate-200 bg-slate-50/70"
                >
                  <div className="md:col-span-3 space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Value
                    </label>
                    <input
                      type="text"
                      disabled={Boolean(stat.autoBrandCount)}
                      value={stat.autoBrandCount ? String(activeBrandCount) : stat.value}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          whyChooseUs: {
                            ...p.whyChooseUs,
                            stats: p.whyChooseUs.stats.map((s) =>
                              s.id === stat.id ? { ...s, value: e.target.value } : s
                            ),
                          },
                        }))
                      }
                      aria-label={`Stat ${idx + 1} value`}
                      className="w-full px-3 py-1.5 text-sm font-bold tabular-nums rounded-md border border-slate-200 bg-white disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:border-[#E51B2A]"
                    />
                  </div>
                  <div className="md:col-span-5 space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600">
                      Label
                    </label>
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          whyChooseUs: {
                            ...p.whyChooseUs,
                            stats: p.whyChooseUs.stats.map((s) =>
                              s.id === stat.id ? { ...s, label: e.target.value } : s
                            ),
                          },
                        }))
                      }
                      aria-label={`Stat ${idx + 1} label`}
                      className="w-full px-3 py-1.5 text-xs uppercase rounded-md border border-slate-200 bg-white focus:outline-none focus:border-[#E51B2A]"
                    />
                  </div>
                  <div className="md:col-span-3 pt-4">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(stat.autoBrandCount)}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            whyChooseUs: {
                              ...p.whyChooseUs,
                              stats: p.whyChooseUs.stats.map((s) =>
                                s.id === stat.id
                                  ? { ...s, autoBrandCount: e.target.checked }
                                  : s
                              ),
                            },
                          }))
                        }
                        className="w-4 h-4 accent-[#E51B2A]"
                      />
                      Auto brand count
                    </label>
                  </div>
                  <div className="md:col-span-1 text-right pt-3">
                    <button
                      type="button"
                      aria-label={`Delete stat ${stat.label}`}
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          whyChooseUs: {
                            ...p.whyChooseUs,
                            stats: p.whyChooseUs.stats.filter((s) => s.id !== stat.id),
                          },
                        }))
                      }
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Why Choose Us Eyebrow
                </label>
                <input
                  type="text"
                  value={draft.whyChooseUs.eyebrow}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      whyChooseUs: { ...p.whyChooseUs, eyebrow: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Why Choose Us Title
                </label>
                <input
                  type="text"
                  value={draft.whyChooseUs.title}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      whyChooseUs: { ...p.whyChooseUs, title: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
              <div className="space-y-1 md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Why Choose Us Description
                </label>
                <textarea
                  rows={2}
                  value={draft.whyChooseUs.description}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      whyChooseUs: { ...p.whyChooseUs, description: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#E51B2A]"
                />
              </div>
            </div>
          </section>

          {/* Who We Are & Ecosystem Section Copy */}
          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Who We Are &amp; Ecosystem Copy</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Who We Are Heading Prefix
                </label>
                <input
                  type="text"
                  value={draft.whoWeAre.headingPrefix}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      whoWeAre: { ...p.whoWeAre, headingPrefix: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Who We Are Red Highlight Word
                </label>
                <input
                  type="text"
                  value={draft.whoWeAre.headingHighlight}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      whoWeAre: { ...p.whoWeAre, headingHighlight: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                />
              </div>
            </div>

            <MediaUploadField
              label="Who We Are Featured Image"
              value={draft.whoWeAre.imageUrl}
              onChange={(url) =>
                setDraft((p) => ({ ...p, whoWeAre: { ...p.whoWeAre, imageUrl: url } }))
              }
              token={token}
              folder="site"
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Who We Are Paragraphs
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      whoWeAre: { ...p.whoWeAre, paragraphs: [...p.whoWeAre.paragraphs, ''] },
                    }))
                  }
                  className="text-xs font-semibold text-[#E51B2A] hover:underline cursor-pointer"
                >
                  + Add Paragraph
                </button>
              </div>
              {draft.whoWeAre.paragraphs.map((para, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <textarea
                    rows={2}
                    value={para}
                    onChange={(e) =>
                      setDraft((p) => {
                        const next = [...p.whoWeAre.paragraphs];
                        next[idx] = e.target.value;
                        return { ...p, whoWeAre: { ...p.whoWeAre, paragraphs: next } };
                      })
                    }
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        whoWeAre: {
                          ...p.whoWeAre,
                          paragraphs: p.whoWeAre.paragraphs.filter((_, i) => i !== idx),
                        },
                      }))
                    }
                    className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Ecosystem Section Title
                </label>
                <input
                  type="text"
                  value={draft.ecosystemSection.title}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      ecosystemSection: { ...p.ecosystemSection, title: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Ecosystem Subtitle
                </label>
                <input
                  type="text"
                  value={draft.ecosystemSection.description}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      ecosystemSection: { ...p.ecosystemSection, description: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                />
              </div>
            </div>
          </section>

          {/* Workflow Section */}
          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              4-Step Workflow (How We Work)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                value={draft.workflowSection.eyebrow}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    workflowSection: { ...p.workflowSection, eyebrow: e.target.value },
                  }))
                }
                placeholder="Eyebrow"
                className="px-3 py-2 text-xs rounded-lg border border-slate-200"
              />
              <input
                type="text"
                value={draft.workflowSection.titleLine1}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    workflowSection: { ...p.workflowSection, titleLine1: e.target.value },
                  }))
                }
                placeholder="Heading Line 1"
                className="px-3 py-2 text-xs rounded-lg border border-slate-200"
              />
              <input
                type="text"
                value={draft.workflowSection.titleLine2}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    workflowSection: { ...p.workflowSection, titleLine2: e.target.value },
                  }))
                }
                placeholder="Heading Line 2"
                className="px-3 py-2 text-xs rounded-lg border border-slate-200"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.workflowSection.steps.map((step, idx) => (
                <div
                  key={step.id}
                  className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2"
                >
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={step.step}
                      onChange={(e) =>
                        setDraft((p) => {
                          const steps = [...p.workflowSection.steps];
                          steps[idx] = { ...steps[idx], step: e.target.value };
                          return { ...p, workflowSection: { ...p.workflowSection, steps } };
                        })
                      }
                      className="px-2.5 py-1.5 text-xs font-mono rounded border border-slate-200 bg-white"
                    />
                    <input
                      type="text"
                      value={step.title}
                      onChange={(e) =>
                        setDraft((p) => {
                          const steps = [...p.workflowSection.steps];
                          steps[idx] = { ...steps[idx], title: e.target.value };
                          return { ...p, workflowSection: { ...p.workflowSection, steps } };
                        })
                      }
                      className="col-span-2 px-2.5 py-1.5 text-xs font-semibold rounded border border-slate-200 bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={step.line1}
                      onChange={(e) =>
                        setDraft((p) => {
                          const steps = [...p.workflowSection.steps];
                          steps[idx] = { ...steps[idx], line1: e.target.value };
                          return { ...p, workflowSection: { ...p.workflowSection, steps } };
                        })
                      }
                      placeholder="Short Line 1"
                      className="px-2.5 py-1.5 text-xs rounded border border-slate-200 bg-white"
                    />
                    <input
                      type="text"
                      value={step.line2}
                      onChange={(e) =>
                        setDraft((p) => {
                          const steps = [...p.workflowSection.steps];
                          steps[idx] = { ...steps[idx], line2: e.target.value };
                          return { ...p, workflowSection: { ...p.workflowSection, steps } };
                        })
                      }
                      placeholder="Short Line 2"
                      className="px-2.5 py-1.5 text-xs rounded border border-slate-200 bg-white"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={step.description}
                    onChange={(e) =>
                      setDraft((p) => {
                        const steps = [...p.workflowSection.steps];
                        steps[idx] = { ...steps[idx], description: e.target.value };
                        return { ...p, workflowSection: { ...p.workflowSection, steps } };
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-200 bg-white"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* SUB-TAB 3: EVERY PAGE HEROES & LOGOS */}
      {subTab === 'page-heroes' && (
        <div className="space-y-5">
          {heroEntries.map(({ key, label }) => {
            const hero = draft.pageHeroes[key];
            return (
              <section
                key={key}
                className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
              >
                <h3 className="text-sm font-bold text-slate-900">{label}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">Eyebrow</label>
                    <input
                      type="text"
                      value={hero.eyebrow}
                      onChange={(e) => updateHero(key, { eyebrow: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Hero Heading
                    </label>
                    <input
                      type="text"
                      value={hero.title}
                      onChange={(e) => updateHero(key, { title: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                    />
                  </div>
                  <div className="space-y-1 md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Hero Subtitle
                    </label>
                    <textarea
                      rows={2}
                      value={hero.subtitle}
                      onChange={(e) => updateHero(key, { subtitle: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                    />
                  </div>
                </div>
                <div className="pt-2">
                  <MediaUploadField
                    label="Hero Banner Image"
                    value={hero.bannerImageUrl}
                    onChange={(url) => updateHero(key, { bannerImageUrl: url })}
                    token={token}
                    folder="site"
                  />
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* SUB-TAB 4: ABOUT PAGE & TEAM */}
      {subTab === 'about-team' && (
        <div className="space-y-6">
          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">About Us Corporate Model Copy</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                value={draft.aboutPage.modelEyebrow}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    aboutPage: { ...p.aboutPage, modelEyebrow: e.target.value },
                  }))
                }
                placeholder="Model Eyebrow"
                className="px-3 py-2 text-xs rounded-lg border border-slate-200"
              />
              <input
                type="text"
                value={draft.aboutPage.modelTitlePrefix}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    aboutPage: { ...p.aboutPage, modelTitlePrefix: e.target.value },
                  }))
                }
                placeholder="Model Title Prefix"
                className="px-3 py-2 text-xs rounded-lg border border-slate-200"
              />
              <input
                type="text"
                value={draft.aboutPage.modelTitleHighlight}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    aboutPage: { ...p.aboutPage, modelTitleHighlight: e.target.value },
                  }))
                }
                placeholder="Highlight Phrase"
                className="px-3 py-2 text-xs rounded-lg border border-slate-200"
              />
            </div>
            <textarea
              rows={2}
              value={draft.aboutPage.modelDescription}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  aboutPage: { ...p.aboutPage, modelDescription: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="space-y-2">
                <input
                  type="text"
                  value={draft.aboutPage.purposeTitle}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      aboutPage: { ...p.aboutPage, purposeTitle: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200"
                />
                <textarea
                  rows={3}
                  value={draft.aboutPage.purposeBody}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      aboutPage: { ...p.aboutPage, purposeBody: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                />
              </div>
              <div className="space-y-2">
                <input
                  type="text"
                  value={draft.aboutPage.structureTitle}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      aboutPage: { ...p.aboutPage, structureTitle: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200"
                />
                <textarea
                  rows={3}
                  value={draft.aboutPage.structureBody}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      aboutPage: { ...p.aboutPage, structureBody: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                />
              </div>
              <div className="space-y-2">
                <input
                  type="text"
                  value={draft.aboutPage.standardTitle}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      aboutPage: { ...p.aboutPage, standardTitle: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200"
                />
                <textarea
                  rows={3}
                  value={draft.aboutPage.standardBody}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      aboutPage: { ...p.aboutPage, standardBody: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
                />
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Leadership / Team Profiles</h3>
                <p className="text-xs text-slate-500">
                  Manage executive profiles displayed in the About Us page.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    aboutPage: {
                      ...p.aboutPage,
                      teamMembers: [
                        ...(p.aboutPage.teamMembers || []),
                        {
                          id: `team-${Date.now()}`,
                          fullName: '',
                          title: '',
                          division: '360 Management Group',
                          photoUrl: '',
                          displayOrder: (p.aboutPage.teamMembers || []).length + 1,
                          isActive: true,
                        },
                      ],
                    },
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Team Member
              </button>
            </div>

            <div className="space-y-3">
              {(draft.aboutPage.teamMembers || []).map((member, idx) => (
                <div
                  key={member.id}
                  className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Member #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          aboutPage: {
                            ...p.aboutPage,
                            teamMembers: p.aboutPage.teamMembers.filter((m) => m.id !== member.id),
                          },
                        }))
                      }
                      className="text-xs text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={member.fullName}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          aboutPage: {
                            ...p.aboutPage,
                            teamMembers: p.aboutPage.teamMembers.map((m) =>
                              m.id === member.id ? { ...m, fullName: e.target.value } : m
                            ),
                          },
                        }))
                      }
                      placeholder="Full Name"
                      className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                    />
                    <input
                      type="text"
                      value={member.title}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          aboutPage: {
                            ...p.aboutPage,
                            teamMembers: p.aboutPage.teamMembers.map((m) =>
                              m.id === member.id ? { ...m, title: e.target.value } : m
                            ),
                          },
                        }))
                      }
                      placeholder="Designation / Title"
                      className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                    />
                    <input
                      type="text"
                      value={member.division}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          aboutPage: {
                            ...p.aboutPage,
                            teamMembers: p.aboutPage.teamMembers.map((m) =>
                              m.id === member.id ? { ...m, division: e.target.value } : m
                            ),
                          },
                        }))
                      }
                      placeholder="Division"
                      className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                  <MediaUploadField
                    label="Portrait Photo (Optional)"
                    value={member.photoUrl || ''}
                    onChange={(url) =>
                      setDraft((p) => ({
                        ...p,
                        aboutPage: {
                          ...p.aboutPage,
                          teamMembers: p.aboutPage.teamMembers.map((m) =>
                            m.id === member.id ? { ...m, photoUrl: url } : m
                          ),
                        },
                      }))
                    }
                    token={token}
                    folder="team"
                    compact
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
