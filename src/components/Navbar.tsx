import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion, useScroll } from 'motion/react';
import { BrandWordmark360 } from './BrandMarks';
import { PageLink } from './PageLink';
import { EASE_CINEMATIC, EASE_HOVER } from './MotionPrimitives';
import { stripSitePrefix } from '../utils/cmsHelpers';

const PRIMARY_NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'News', to: '/news' },
  { label: 'Brands', to: '/brands' },
  { label: 'About Us', to: '/about' },
];

function isPathActive(currentPath: string, linkTo: string): boolean {
  const normalized = stripSitePrefix(currentPath);
  if (linkTo === '/') return normalized === '/';
  return normalized === linkTo || normalized.startsWith(`${linkTo}/`);
}

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setScrolled(latest > 24);
    });
  }, [scrollY]);

  const isHomeRoute = stripSitePrefix(location.pathname) === '/';

  const handleGetInTouch = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isHomeRoute) {
      const target = document.getElementById('contact');
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
        setMobileOpen(false);
      }
    }
  };

  return (
    <motion.header
      initial={prefersReduced ? false : { opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE_CINEMATIC }}
      className="fixed top-[10px] sm:top-[14px] left-1/2 -translate-x-1/2 w-[94%] max-w-[1340px] z-50"
    >
      <div
        className={`h-[62px] sm:h-[70px] px-4 sm:px-7 bg-white rounded-[9px] flex items-center justify-between gap-4 transition-shadow duration-300 ${
          scrolled
            ? 'shadow-[0_14px_38px_rgba(0,0,0,0.28)]'
            : 'shadow-[0_8px_30px_rgba(0,0,0,0.22)]'
        }`}
      >
        {/* Zone 1: Official 360 Management Color Logo */}
        <PageLink
          to="/"
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:rounded-md transition-transform duration-200 hover:scale-[1.015]"
          aria-label="360 Management Home"
        >
          <span className="inline-flex sm:hidden">
            <BrandWordmark360 tone="dark" size="sm" />
          </span>
          <span className="hidden sm:inline-flex">
            <BrandWordmark360 tone="dark" size="md" />
          </span>
        </PageLink>

        {/* Zone 2: Center Navigation Links (Home, News, Brands, About Us) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 lg:gap-11 text-[13px] font-bold text-[#161616]"
        >
          {PRIMARY_NAV_LINKS.map((item) => {
            const active = isPathActive(location.pathname, item.to);
            return (
              <PageLink
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`relative py-5 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  active ? 'text-[#e51b32]' : 'text-[#161616] hover:text-[#e51b32]'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#e51b32] rounded-full" />
                )}
              </PageLink>
            );
          })}
        </nav>

        {/* Zone 3: Red Pill CTA + Mobile Hamburger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <motion.a
            href={isHomeRoute ? '#contact' : '/site/contact'}
            onClick={handleGetInTouch}
            whileHover={prefersReduced ? undefined : { scale: 1.025 }}
            whileTap={prefersReduced ? undefined : { scale: 0.975 }}
            transition={{ duration: 0.24, ease: EASE_HOVER }}
            className="group hidden sm:inline-flex items-center gap-2.5 pl-5 pr-2.5 py-2 rounded-full bg-[#e51b32] text-white text-[12px] font-bold hover:bg-[#c81529] transition-all duration-300 shadow-sm hover:shadow-[0_10px_24px_-4px_rgba(229,27,50,0.55)] whitespace-nowrap shrink-0"
          >
            <span>Get in Touch</span>
            <span className="w-6 h-6 rounded-full bg-white text-[#e51b32] flex items-center justify-center transition-transform duration-250 group-hover:translate-x-0.5">
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </motion.a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#161616] hover:bg-neutral-100 transition-colors cursor-pointer"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Menu Card (no duplicate brand logo) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: 0.24, ease: EASE_HOVER }}
            className="md:hidden mt-2 rounded-[9px] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.25)] border border-neutral-200 p-3.5 origin-top"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {PRIMARY_NAV_LINKS.map((item, idx) => {
                const active = isPathActive(location.pathname, item.to);
                return (
                  <motion.div
                    key={item.to}
                    initial={prefersReduced ? false : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.22, delay: idx * 0.03, ease: EASE_HOVER }}
                  >
                    <PageLink
                      to={item.to}
                      aria-current={active ? 'page' : undefined}
                      className={`block px-3.5 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                        active
                          ? 'bg-[#e51b32]/10 text-[#e51b32]'
                          : 'text-[#161616] hover:bg-neutral-100'
                      }`}
                    >
                      {item.label}
                    </PageLink>
                  </motion.div>
                );
              })}
              <a
                href={isHomeRoute ? '#contact' : '/site/contact'}
                onClick={handleGetInTouch}
                className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#e51b32] text-white text-xs font-bold hover:bg-[#c81529] transition-colors"
              >
                <span>Get in Touch</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
