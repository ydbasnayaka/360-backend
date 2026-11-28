import React, { useEffect, useState } from 'react';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  buildCookiePreferences,
  OPEN_COOKIE_SETTINGS_EVENT,
  readStoredCookieConsent,
  saveCookieConsent,
  type CookieConsentPreferences,
} from '../utils/cookieConsent';
import { EASE_CINEMATIC } from './MotionPrimitives';

interface ToggleDraft {
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

const COOKIE_CATEGORIES: Array<{
  key: 'necessary' | 'functional' | 'analytics' | 'marketing';
  title: string;
  description: string;
  locked?: boolean;
}> = [
  {
    key: 'necessary',
    title: 'Strictly Necessary Cookies',
    description:
      'Essential for core website navigation, security, enquiry submission integrity, and storing your cookie consent choice.',
    locked: true,
  },
  {
    key: 'functional',
    title: 'Functional & Preferences',
    description:
      'Remembers interface selections such as preferred brand filters, news categories, and viewing settings across visits.',
  },
  {
    key: 'analytics',
    title: 'Analytics & Performance',
    description:
      'Helps us understand page performance and visitor navigation patterns so we can continually improve the corporate experience.',
  },
  {
    key: 'marketing',
    title: 'Marketing & Communications',
    description:
      'Supports relevant corporate campaign measurement and communication outreach when interacting with our partner divisions.',
  },
];

export const CookieConsent: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [savedConsent, setSavedConsent] = useState<CookieConsentPreferences | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draft, setDraft] = useState<ToggleDraft>({
    functional: true,
    analytics: true,
    marketing: false,
  });

  useEffect(() => {
    const existing = readStoredCookieConsent();
    if (existing) {
      setSavedConsent(existing);
      setDraft({
        functional: existing.functional,
        analytics: existing.analytics,
        marketing: existing.marketing,
      });
      setBannerVisible(false);
    } else {
      setBannerVisible(true);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    const handleOpenSettings = () => {
      const current = readStoredCookieConsent() || savedConsent;
      if (current) {
        setDraft({
          functional: current.functional,
          analytics: current.analytics,
          marketing: current.marketing,
        });
      }
      setSettingsOpen(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
  }, [savedConsent]);

  useEffect(() => {
    if (!settingsOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settingsOpen]);

  const commitPreferences = (choices: ToggleDraft) => {
    const prefs = buildCookiePreferences(choices);
    saveCookieConsent(prefs);
    setSavedConsent(prefs);
    setDraft(choices);
    setBannerVisible(false);
    setSettingsOpen(false);
  };

  if (!hydrated) return null;

  return (
    <>
      {/* Bottom Cookie Consent Banner */}
      <AnimatePresence>
        {bannerVisible && !settingsOpen && (
          <motion.aside
            role="region"
            aria-label="Cookie consent"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.32, ease: EASE_CINEMATIC }}
            className="fixed bottom-4 left-4 right-4 sm:right-24 z-40 max-w-2xl"
          >
            <div className="rounded-2xl bg-[#111111]/95 backdrop-blur-md border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.55)] p-4 sm:p-5 text-white">
              <div className="flex items-start gap-3.5">
                <span className="w-9 h-9 rounded-xl bg-[#E51B2A]/15 border border-[#E51B2A]/35 text-[#F21F32] flex items-center justify-center shrink-0 mt-0.5">
                  <Cookie className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="space-y-3 flex-1 min-w-0">
                  <div className="space-y-1">
                    <h2 className="font-display text-sm font-bold text-white">
                      Your Privacy &amp; Cookie Preferences
                    </h2>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      We use essential cookies to keep this site secure and reliable, along with
                      optional cookies for preferences and analytics. You can accept all cookies,
                      keep only essential cookies, or customize your settings anytime.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        commitPreferences({ functional: true, analytics: true, marketing: true })
                      }
                      className="px-4 py-2 rounded-full bg-[#E51B2A] hover:bg-[#c81422] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Accept All
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        commitPreferences({ functional: false, analytics: false, marketing: false })
                      }
                      className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Reject Optional
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettingsOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-neutral-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cookie Settings</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Cookie Preferences Modal */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-settings-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSettingsOpen(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease: EASE_CINEMATIC }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-2xl bg-white text-[#111111] border border-neutral-200 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
            >
              <div className="px-6 py-4 bg-[#111111] text-white flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#F21F32]" aria-hidden="true" />
                  <div>
                    <h2 id="cookie-settings-title" className="font-display text-base font-bold">
                      Cookie &amp; Privacy Settings
                    </h2>
                    <p className="text-[11px] text-neutral-400">
                      Manage how 360 Management stores browser cookies on your device
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close cookie settings"
                  className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-3 overflow-y-auto">
                {COOKIE_CATEGORIES.map((category) => {
                  const checked =
                    category.key === 'necessary' ? true : draft[category.key];
                  return (
                    <div
                      key={category.key}
                      className="rounded-xl border border-neutral-200 bg-[#FAFAFA] p-4 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-sm font-bold text-[#111111]">
                            {category.title}
                          </h3>
                          {category.locked && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                              Always Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                          {category.description}
                        </p>
                      </div>

                      {category.locked ? (
                        <span
                          aria-label={`${category.title} always enabled`}
                          className="mt-0.5 inline-flex h-6 w-11 shrink-0 items-center justify-end rounded-full bg-emerald-600 px-1 opacity-80"
                        >
                          <span className="h-4 w-4 rounded-full bg-white shadow" />
                        </span>
                      ) : (
                        <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-0.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            aria-label={category.title}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                [category.key]: e.target.checked,
                              }))
                            }
                            className="sr-only peer"
                          />
                          <span className="w-11 h-6 rounded-full bg-neutral-300 peer-checked:bg-[#E51B2A] transition-colors after:content-[''] after:absolute after:top-1 after:left-1 after:w-4 after:h-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
                        </label>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="px-6 py-4 border-t border-neutral-200 bg-neutral-50 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    commitPreferences({ functional: false, analytics: false, marketing: false })
                  }
                  className="px-4 py-2 rounded-full border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Reject Optional
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => commitPreferences(draft)}
                    className="px-4 py-2 rounded-full bg-[#111111] hover:bg-neutral-800 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Save Preferences
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      commitPreferences({ functional: true, analytics: true, marketing: true })
                    }
                    className="px-4 py-2 rounded-full bg-[#E51B2A] hover:bg-[#c81422] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Accept All
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
