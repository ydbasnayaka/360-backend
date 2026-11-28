import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Mail,
  MapPin,
  Phone,
  Linkedin,
  Facebook,
  Instagram,
  Youtube,
  Globe,
  Share2,
  Lock,
  Cookie,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { BrandWordmark360 } from './BrandMarks';
import { PageLink } from './PageLink';
import { useCms } from '../context/CmsContext';
import type { SocialPlatform } from '../types/cms';
import { sanitizeSafeUrl, stripSitePrefix } from '../utils/cmsHelpers';
import { openCookieSettingsModal } from '../utils/cookieConsent';
import { EASE_CINEMATIC, EASE_HOVER, VIEWPORT_REVEAL } from './MotionPrimitives';

const FOOTER_NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'News', to: '/news' },
  { label: 'Brands', to: '/brands' },
  { label: 'About Us', to: '/about' },
];

function renderSocialIcon(platform: SocialPlatform) {
  switch (platform) {
    case 'linkedin':
      return <Linkedin className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'facebook':
      return <Facebook className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'instagram':
      return <Instagram className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'youtube':
      return <Youtube className="w-3.5 h-3.5" aria-hidden="true" />;
    case 'website':
      return <Globe className="w-3.5 h-3.5" aria-hidden="true" />;
    default:
      return <Share2 className="w-3.5 h-3.5" aria-hidden="true" />;
  }
}

function isPathActive(currentPath: string, linkTo: string): boolean {
  const normalized = stripSitePrefix(currentPath);
  if (linkTo === '/') return normalized === '/';
  return normalized === linkTo || normalized.startsWith(`${linkTo}/`);
}

export const Footer: React.FC = () => {
  const { cms } = useCms();
  const prefersReduced = useReducedMotion();
  const { pathname } = useLocation();

  const company = cms.settings.company;
  const activeSocials = cms.settings.socials.filter(
    (s) => s.enabled && Boolean(sanitizeSafeUrl(s.href))
  );

  return (
    <footer className="bg-[#090909] text-white pt-10 pb-24 sm:pb-20 px-[5.5%] overflow-hidden">
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_REVEAL}
        transition={{ duration: 0.55, ease: EASE_CINEMATIC }}
        className="max-w-[1280px] mx-auto"
      >
        {/* Row 1: Balanced 3-zone grid locking Logo (left) | 4 Nav Links (exact center) | Socials (right) */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-6 pb-7 border-b border-white/20">
          <div className="flex justify-center md:justify-start">
            <PageLink
              to="/"
              className="inline-block shrink-0 transition-transform duration-200 hover:scale-[1.02]"
              aria-label={`${company.name} Home`}
            >
              <BrandWordmark360 tone="light" size="md" />
            </PageLink>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-7 sm:gap-9 text-[13px] font-semibold"
          >
            {FOOTER_NAV_LINKS.map((item) => {
              const active = isPathActive(pathname, item.to);
              return (
                <PageLink
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[#e51b32]' : 'text-white hover:text-[#e51b32]'
                  }`}
                >
                  {item.label}
                </PageLink>
              );
            })}
          </nav>

          <div className="flex items-center justify-center md:justify-end gap-2.5">
            {activeSocials.length > 0 && (
              <span aria-hidden="true" className="hidden lg:block h-6 w-px bg-white/20 mr-3" />
            )}
            {activeSocials.map((social) => (
              <motion.a
                key={social.id}
                href={sanitizeSafeUrl(social.href)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                whileHover={prefersReduced ? undefined : { y: -2, scale: 1.06 }}
                whileTap={prefersReduced ? undefined : { scale: 0.94 }}
                transition={{ duration: 0.22, ease: EASE_HOVER }}
                className="w-8 h-8 rounded-full border border-white/35 flex items-center justify-center text-neutral-300 hover:border-[#e51b32] hover:bg-[#e51b32] hover:text-white hover:shadow-[0_6px_18px_-2px_rgba(229,27,50,0.6)] transition-colors duration-250"
              >
                {renderSocialIcon(social.platform)}
              </motion.a>
            ))}
          </div>
        </div>

        {/* Row 2: Symmetrically aligned Contact Details matching the exact vertical center spine */}
        <div className="py-6 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4 md:gap-6 text-xs text-neutral-300">
          <div className="flex items-center justify-center md:justify-start gap-2.5 text-center md:text-left">
            <MapPin className="w-4 h-4 text-[#e51b32] shrink-0" aria-hidden="true" />
            <span className="leading-relaxed">{company.address}</span>
          </div>

          <div className="flex items-center justify-center">
            <a
              href={`mailto:${company.email}`}
              className="inline-flex items-center gap-2.5 py-1 hover:text-white transition-colors whitespace-nowrap"
            >
              <Mail className="w-4 h-4 text-[#e51b32] shrink-0" aria-hidden="true" />
              <span>{company.email}</span>
            </a>
          </div>

          <div className="flex items-center justify-center md:justify-end">
            <a
              href={`tel:${company.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2.5 py-1 hover:text-white transition-colors whitespace-nowrap tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#e51b32] shrink-0" aria-hidden="true" />
              <span>{company.phone}</span>
            </a>
          </div>
        </div>

        {/* Row 3: Copyright, Cookie Settings & Subtle Admin Portal Link */}
        <div className="pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-neutral-400">
          <span className="text-center sm:text-left">{company.copyrightText}</span>
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={openCookieSettingsModal}
              className="inline-flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <Cookie className="w-3 h-3" aria-hidden="true" />
              <span>Cookie Settings</span>
            </button>
            <Link
              to="/"
              target="_top"
              className="inline-flex items-center gap-1.5 text-neutral-400 hover:text-white transition-colors"
            >
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>CMS Portal</span>
            </Link>
          </div>
        </div>
      </motion.div>
    </footer>
  );
};
