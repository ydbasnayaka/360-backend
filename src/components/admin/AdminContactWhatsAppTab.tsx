import React, { useState } from 'react';
import { Loader2, MessageCircle, Plus, Save, Trash2 } from 'lucide-react';
import type { SiteSettings, SocialPlatform } from '../../types/cms';
import { saveAdminSettings } from '../../services/adminApi';

interface AdminContactWhatsAppTabProps {
  token: string;
  settings: SiteSettings;
  onSaved: (settings: SiteSettings) => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}

const PLATFORMS: Array<{ value: SocialPlatform; label: string }> = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'twitter', label: 'X / Twitter' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'website', label: 'Website / Custom' },
];

export const AdminContactWhatsAppTab: React.FC<AdminContactWhatsAppTabProps> = ({
  token,
  settings,
  onSaved,
  onNotify,
}) => {
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [newBubble, setNewBubble] = useState('');
  const [newRequirement, setNewRequirement] = useState('');

  React.useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const cleaned: SiteSettings = {
        ...draft,
        whatsapp: {
          ...draft.whatsapp,
          bubbles: draft.whatsapp.bubbles.map((b) => b.trim()).filter(Boolean),
        },
        enquiryForm: {
          ...draft.enquiryForm,
          requirementOptions: draft.enquiryForm.requirementOptions
            .map((r) => r.trim())
            .filter(Boolean),
        },
      };
      const res = await saveAdminSettings(token, cleaned);
      onSaved(res.settings);
      onNotify('Contact, social links, WhatsApp bubbles & enquiry form saved.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Contact, Socials, WhatsApp &amp; Enquiry Form
          </h2>
          <p className="text-xs text-slate-500">
            All changes here immediately update the footer, WhatsApp widget, Contact page, and
            Enquiry form.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E51B2A] text-white text-xs font-semibold hover:bg-[#c81422] disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      {/* Contact Details */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Company &amp; Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label htmlFor="cfg-name" className="block text-xs font-semibold text-slate-700">
              Brand Name
            </label>
            <input
              id="cfg-name"
              type="text"
              value={draft.company.name}
              onChange={(e) =>
                setDraft((p) => ({ ...p, company: { ...p.company, name: e.target.value } }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="cfg-legal" className="block text-xs font-semibold text-slate-700">
              Legal Name
            </label>
            <input
              id="cfg-legal"
              type="text"
              value={draft.company.legalName}
              onChange={(e) =>
                setDraft((p) => ({ ...p, company: { ...p.company, legalName: e.target.value } }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="cfg-email" className="block text-xs font-semibold text-slate-700">
              Official Email
            </label>
            <input
              id="cfg-email"
              type="email"
              value={draft.company.email}
              onChange={(e) =>
                setDraft((p) => ({ ...p, company: { ...p.company, email: e.target.value } }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="cfg-phone" className="block text-xs font-semibold text-slate-700">
              Phone Number
            </label>
            <input
              id="cfg-phone"
              type="text"
              value={draft.company.phone}
              onChange={(e) =>
                setDraft((p) => ({ ...p, company: { ...p.company, phone: e.target.value } }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="cfg-address" className="block text-xs font-semibold text-slate-700">
              Address / Location
            </label>
            <input
              id="cfg-address"
              type="text"
              value={draft.company.address}
              onChange={(e) =>
                setDraft((p) => ({ ...p, company: { ...p.company, address: e.target.value } }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="cfg-hours" className="block text-xs font-semibold text-slate-700">
              Office Hours
            </label>
            <input
              id="cfg-hours"
              type="text"
              value={draft.company.officeHours}
              onChange={(e) =>
                setDraft((p) => ({ ...p, company: { ...p.company, officeHours: e.target.value } }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="cfg-origin" className="block text-xs font-semibold text-slate-700">
              Primary Website Domain (for SEO &amp; Sitemap)
            </label>
            <input
              id="cfg-origin"
              type="url"
              value={draft.company.siteOrigin}
              onChange={(e) =>
                setDraft((p) => ({ ...p, company: { ...p.company, siteOrigin: e.target.value } }))
              }
              placeholder="https://360management.lk"
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200"
            />
          </div>
          <div className="space-y-1 md:col-span-2">
            <label htmlFor="cfg-copy" className="block text-xs font-semibold text-slate-700">
              Footer Copyright Line
            </label>
            <input
              id="cfg-copy"
              type="text"
              value={draft.company.copyrightText}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  company: { ...p.company, copyrightText: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
        </div>
      </section>

      {/* WhatsApp Widget & Conversation Bubbles */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                WhatsApp Button &amp; Rotating Conversation Bubbles
              </h3>
              <p className="text-xs text-slate-500">
                Add as many chat prompt bubbles as you need—they cycle automatically beside the
                floating WhatsApp button.
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.whatsapp.enabled}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  whatsapp: { ...p.whatsapp, enabled: e.target.checked },
                }))
              }
              className="w-4 h-4 accent-[#E51B2A]"
            />
            Show WhatsApp Widget
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label htmlFor="wa-phone" className="block text-xs font-semibold text-slate-700">
              WhatsApp Number (with country code)
            </label>
            <input
              id="wa-phone"
              type="text"
              value={draft.whatsapp.phoneNumber}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  whatsapp: { ...p.whatsapp, phoneNumber: e.target.value },
                }))
              }
              placeholder="+94771234567"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div className="space-y-1 lg:col-span-2">
            <label htmlFor="wa-prefill" className="block text-xs font-semibold text-slate-700">
              Default Prefilled Message
            </label>
            <input
              id="wa-prefill"
              type="text"
              value={draft.whatsapp.prefillMessage}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  whatsapp: { ...p.whatsapp, prefillMessage: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-slate-600">Show (ms)</label>
              <input
                type="number"
                min={1000}
                step={500}
                value={draft.whatsapp.displayMs}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    whatsapp: { ...p.whatsapp, displayMs: Number(e.target.value) || 3500 },
                  }))
                }
                className="w-full px-2.5 py-2 text-xs tabular-nums rounded-lg border border-slate-200"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-slate-600">Pause (ms)</label>
              <input
                type="number"
                min={500}
                step={500}
                value={draft.whatsapp.pauseMs}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    whatsapp: { ...p.whatsapp, pauseMs: Number(e.target.value) || 2000 },
                  }))
                }
                className="w-full px-2.5 py-2 text-xs tabular-nums rounded-lg border border-slate-200"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <p className="text-xs font-semibold text-slate-700">
            Conversation Bubbles ({draft.whatsapp.bubbles.length})
          </p>
          {draft.whatsapp.bubbles.map((bubble, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="w-6 text-xs font-mono text-slate-400 text-center tabular-nums">
                {idx + 1}
              </span>
              <input
                type="text"
                value={bubble}
                aria-label={`WhatsApp bubble ${idx + 1}`}
                onChange={(e) =>
                  setDraft((p) => {
                    const next = [...p.whatsapp.bubbles];
                    next[idx] = e.target.value;
                    return { ...p, whatsapp: { ...p.whatsapp, bubbles: next } };
                  })
                }
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200"
              />
              <button
                type="button"
                aria-label={`Remove WhatsApp bubble ${idx + 1}`}
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    whatsapp: {
                      ...p.whatsapp,
                      bubbles: p.whatsapp.bubbles.filter((_, i) => i !== idx),
                    },
                  }))
                }
                className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={newBubble}
              onChange={(e) => setNewBubble(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newBubble.trim()) {
                  e.preventDefault();
                  setDraft((p) => ({
                    ...p,
                    whatsapp: {
                      ...p.whatsapp,
                      bubbles: [...p.whatsapp.bubbles, newBubble.trim()],
                    },
                  }));
                  setNewBubble('');
                }
              }}
              placeholder="Add new WhatsApp prompt bubble (e.g. Need a quick corporate quote?)"
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
            <button
              type="button"
              onClick={() => {
                if (!newBubble.trim()) return;
                setDraft((p) => ({
                  ...p,
                  whatsapp: {
                    ...p.whatsapp,
                    bubbles: [...p.whatsapp.bubbles, newBubble.trim()],
                  },
                }));
                setNewBubble('');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-[#E51B2A] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Bubble
            </button>
          </div>
        </div>
      </section>

      {/* Social Media Buttons */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Social Media Buttons</h3>
            <p className="text-xs text-slate-500">
              Control which social media buttons appear in the website footer and their URLs.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setDraft((p) => ({
                ...p,
                socials: [
                  ...p.socials,
                  {
                    id: `social-${Date.now()}`,
                    platform: 'instagram',
                    label: 'Instagram',
                    href: 'https://instagram.com/',
                    enabled: true,
                  },
                ],
              }))
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#E51B2A] hover:text-[#E51B2A] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Social Link
          </button>
        </div>

        <div className="space-y-2.5">
          {draft.socials.map((social) => (
            <div
              key={social.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center p-3 rounded-lg border border-slate-200 bg-slate-50/70"
            >
              <select
                value={social.platform}
                aria-label="Social platform"
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    socials: p.socials.map((s) =>
                      s.id === social.id
                        ? { ...s, platform: e.target.value as SocialPlatform }
                        : s
                    ),
                  }))
                }
                className="md:col-span-3 px-2.5 py-1.5 text-xs rounded-md border border-slate-200 bg-white"
              >
                {PLATFORMS.map((pl) => (
                  <option key={pl.value} value={pl.value}>
                    {pl.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={social.label}
                aria-label="Social button label"
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    socials: p.socials.map((s) =>
                      s.id === social.id ? { ...s, label: e.target.value } : s
                    ),
                  }))
                }
                placeholder="Label"
                className="md:col-span-2 px-2.5 py-1.5 text-xs rounded-md border border-slate-200 bg-white"
              />
              <input
                type="url"
                value={social.href}
                aria-label="Social link URL"
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    socials: p.socials.map((s) =>
                      s.id === social.id ? { ...s, href: e.target.value } : s
                    ),
                  }))
                }
                placeholder="https://..."
                className="md:col-span-5 px-2.5 py-1.5 text-xs rounded-md border border-slate-200 bg-white"
              />
              <label className="md:col-span-1 inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={social.enabled}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      socials: p.socials.map((s) =>
                        s.id === social.id ? { ...s, enabled: e.target.checked } : s
                      ),
                    }))
                  }
                  className="w-4 h-4 accent-[#E51B2A]"
                />
                On
              </label>
              <div className="md:col-span-1 text-right">
                <button
                  type="button"
                  aria-label={`Delete social link ${social.label}`}
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      socials: p.socials.filter((s) => s.id !== social.id),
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
      </section>

      {/* Enquiry Form Customization */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Enquiry Form Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">Section Eyebrow</label>
            <input
              type="text"
              value={draft.enquiryForm.eyebrow}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  enquiryForm: { ...p.enquiryForm, eyebrow: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">Section Heading</label>
            <input
              type="text"
              value={draft.enquiryForm.heading}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  enquiryForm: { ...p.enquiryForm, heading: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Recipient Email Shown
            </label>
            <input
              type="email"
              value={draft.enquiryForm.recipientEmail}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  enquiryForm: { ...p.enquiryForm, recipientEmail: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">Form Card Title</label>
            <input
              type="text"
              value={draft.enquiryForm.cardTitle}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  enquiryForm: { ...p.enquiryForm, cardTitle: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Form Card Subtitle
            </label>
            <input
              type="text"
              value={draft.enquiryForm.cardSubtitle}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  enquiryForm: { ...p.enquiryForm, cardSubtitle: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Submit Button Label
            </label>
            <input
              type="text"
              value={draft.enquiryForm.submitLabel}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  enquiryForm: { ...p.enquiryForm, submitLabel: e.target.value },
                }))
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <p className="text-xs font-semibold text-slate-700">
            Requirement Dropdown Options ({draft.enquiryForm.requirementOptions.length})
          </p>
          {draft.enquiryForm.requirementOptions.map((opt, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={opt}
                onChange={(e) =>
                  setDraft((p) => {
                    const next = [...p.enquiryForm.requirementOptions];
                    next[idx] = e.target.value;
                    return {
                      ...p,
                      enquiryForm: { ...p.enquiryForm, requirementOptions: next },
                    };
                  })
                }
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200"
              />
              <button
                type="button"
                aria-label={`Remove option ${opt}`}
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    enquiryForm: {
                      ...p.enquiryForm,
                      requirementOptions: p.enquiryForm.requirementOptions.filter(
                        (_, i) => i !== idx
                      ),
                    },
                  }))
                }
                className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newRequirement}
              onChange={(e) => setNewRequirement(e.target.value)}
              placeholder="Add new dropdown option..."
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200"
            />
            <button
              type="button"
              onClick={() => {
                if (!newRequirement.trim()) return;
                setDraft((p) => ({
                  ...p,
                  enquiryForm: {
                    ...p.enquiryForm,
                    requirementOptions: [...p.enquiryForm.requirementOptions, newRequirement.trim()],
                  },
                }));
                setNewRequirement('');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-[#E51B2A] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Option
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
