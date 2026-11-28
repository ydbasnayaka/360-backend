import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  LineChart,
  Play,
  Rocket,
  Target,
  User,
  X,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { BrandLogoMark } from './BrandMarks';
import { AutoFitLogo } from './AutoFitLogo';
import { CinematicBackdrop } from './CinematicBackdrop';
import { PageLink } from './PageLink';
import { useCms } from '../context/CmsContext';
import type { ClientEntity } from '../data/clients';
import { getBrandSlidePageCount, getNextBrandSlidePage } from '../services/brandService';
import { computeEffectiveStats, sanitizeSafeUrl } from '../utils/cmsHelpers';
import {
  AnimatedStatValue,
  EASE_CINEMATIC,
  EASE_HOVER,
  TiltGlowCard,
  VIEWPORT_REVEAL,
} from './MotionPrimitives';

const WORKFLOW_ICONS = [Lightbulb, Target, Rocket, LineChart];

/* -------------------------------------------------------------------------- */
/* SECTION 01 – HERO                                                          */
/* -------------------------------------------------------------------------- */
export const HeroSection: React.FC = () => {
  const { cms } = useCms();
  const [storyOpen, setStoryOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  const hero = cms.settings.homeHero;
  const story = cms.settings.watchStory;
  const storyImageUrl =
    sanitizeSafeUrl(story.imageUrl) ||
    '/assets/logo/Driving_Continuous_Growth_Together__1__362dd15c.png';
  const storyVideoUrl = sanitizeSafeUrl(story.videoUrl);

  const scrollToBrands = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById('brands')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative h-[min(760px,92vh)] min-h-[610px] overflow-hidden text-white flex items-end px-[4.5%] pb-[7.5%]"
      style={{
        background: 'radial-gradient(ellipse at 70% 40%, #a20c21, #35050d 48%, #080808 82%)',
      }}
    >
      <CinematicBackdrop />

      {/* Top-Right Intro Paragraph */}
      <motion.p
        initial={prefersReduced ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.76, delay: 0.14, ease: EASE_CINEMATIC }}
        className="hidden md:block absolute right-[5%] top-[24%] z-10 text-right text-[14px] leading-[1.6] text-white/90 max-w-[330px]"
      >
        {hero.introParagraph}
      </motion.p>

      {/* Bottom-Left Content */}
      <div className="relative z-10 max-w-[720px]">
        <h1 className="font-display text-[42px] sm:text-[56px] lg:text-[68px] font-medium leading-[0.98] tracking-[-0.04em] text-white mb-6">
          <span className="block overflow-hidden">
            <motion.span
              className="block"
              initial={prefersReduced ? false : { opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.78, delay: 0.06, ease: EASE_CINEMATIC }}
            >
              {hero.headlineLine1}
            </motion.span>
          </span>
          <span className="block overflow-hidden">
            <motion.span
              className="block font-bold"
              initial={prefersReduced ? false : { opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.84, delay: 0.18, ease: EASE_CINEMATIC }}
            >
              {hero.headlineLine2}
            </motion.span>
          </span>
        </h1>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.3, ease: EASE_CINEMATIC }}
          className="flex flex-wrap items-center gap-5 sm:gap-6"
        >
          <motion.a
            href="#brands"
            onClick={scrollToBrands}
            whileHover={prefersReduced ? undefined : { scale: 1.03, y: -1 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.24, ease: EASE_HOVER }}
            className="group inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#e51b32] text-white font-display text-[12px] font-bold hover:bg-[#c81529] transition-all duration-300 shadow-lg hover:shadow-[0_12px_28px_-4px_rgba(229,27,50,0.6)]"
          >
            <span>{hero.primaryCtaLabel}</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-250 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </motion.a>

          <motion.button
            type="button"
            onClick={() => setStoryOpen(true)}
            whileHover={prefersReduced ? undefined : { x: 2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.22, ease: EASE_HOVER }}
            className="group inline-flex items-center gap-2.5 text-[13px] font-medium text-white hover:text-[#ff4558] transition-colors cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full border border-white flex items-center justify-center transition-all duration-300 group-hover:border-[#ff4558] group-hover:bg-[#e51b32]/20 group-hover:scale-105 group-hover:shadow-[0_0_16px_rgba(229,27,50,0.45)]">
              <Play className="w-3.5 h-3.5 fill-white ml-0.5" aria-hidden="true" />
            </span>
            <span>{hero.secondaryCtaLabel}</span>
          </motion.button>
        </motion.div>
      </div>

      {/* Interactive Story Modal */}
      <AnimatePresence>
        {storyOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="story-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setStoryOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.3, ease: EASE_CINEMATIC }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#111111] border border-white/15 text-white rounded-2xl max-w-xl w-full p-6 sm:p-8 space-y-5 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <p className="font-display text-[11px] font-bold tracking-[0.16em] uppercase text-[#e51b32]">
                    {story.eyebrow}
                  </p>
                  <h2 id="story-modal-title" className="font-display text-2xl font-extrabold mt-1">
                    {story.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setStoryOpen(false)}
                  aria-label="Close story dialog"
                  className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white/10 cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="rounded-xl overflow-hidden aspect-[16/10] bg-black">
                {storyVideoUrl ? (
                  <video
                    controls
                    autoPlay
                    playsInline
                    poster={storyImageUrl}
                    className="w-full h-full object-cover"
                  >
                    <source src={storyVideoUrl} type="video/mp4" />
                  </video>
                ) : (
                  <img
                    src={storyImageUrl}
                    alt={story.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[center_42%]"
                  />
                )}
              </div>
              <p className="text-sm text-neutral-300 leading-relaxed">{story.description}</p>
              <div className="flex flex-wrap gap-3 pt-1">
                <PageLink
                  to="/about"
                  onClick={() => setStoryOpen(false)}
                  className="px-5 py-2.5 rounded-full bg-[#e51b32] text-white text-xs font-bold hover:bg-[#c81529] transition-colors"
                >
                  {story.primaryCtaLabel}
                </PageLink>
                <a
                  href="#about"
                  onClick={() => setStoryOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-white/25 text-white text-xs font-bold hover:bg-white/10 transition-colors"
                >
                  {story.secondaryCtaLabel}
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/* SECTION 02 – WHO WE ARE                                                    */
/* -------------------------------------------------------------------------- */
export const WhoWeAreSection: React.FC = () => {
  const { cms } = useCms();
  const prefersReduced = useReducedMotion();
  const imageFrameRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: imageFrameRef,
    offset: ['start end', 'end start'],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], [-10, 10]);

  const who = cms.settings.whoWeAre;
  const imageUrl =
    sanitizeSafeUrl(who.imageUrl) ||
    '/assets/logo/Driving_Continuous_Growth_Together__1__362dd15c.png';

  return (
    <section id="about" className="bg-white text-[#161616] py-[76px] px-[5.5%] overflow-hidden">
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.08fr] gap-10 lg:gap-[7%] items-center">
        <motion.div
          ref={imageFrameRef}
          initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={VIEWPORT_REVEAL}
          transition={{ duration: 0.8, ease: EASE_CINEMATIC }}
          className="group relative rounded-[12px] overflow-hidden bg-[#111111] shadow-[0_15px_40px_rgba(0,0,0,0.14)] aspect-[16/10]"
        >
          <motion.div
            style={prefersReduced ? undefined : { y: imageParallaxY }}
            className="w-full h-full scale-[1.03] will-change-transform"
          >
            <img
              src={imageUrl}
              alt={who.imageAlt || '360 Management overview'}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[center_42%] transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
          </motion.div>
        </motion.div>

        <div>
          <motion.h2
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_REVEAL}
            transition={{ duration: 0.56, ease: EASE_CINEMATIC }}
            className="font-display text-[28px] sm:text-[34px] font-extrabold text-[#161616] mb-4"
          >
            {who.headingPrefix} <span className="text-[#e51b32]">{who.headingHighlight}</span>
          </motion.h2>
          <div className="space-y-3.5 text-[13px] sm:text-[14px] leading-[1.65] text-[#444444]">
            {who.paragraphs.map((paragraph, idx) => (
              <motion.p
                key={idx}
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_REVEAL}
                transition={{ duration: 0.52, delay: 0.08 * (idx + 1), ease: EASE_CINEMATIC }}
              >
                {paragraph}
              </motion.p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/* SECTION 03 – OUR ECO-SYSTEM OF BRANDS                                      */
/* -------------------------------------------------------------------------- */
export const EcosystemSection: React.FC = () => {
  const { cms } = useCms();
  const desktopTrackRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [mobilePage, setMobilePage] = useState(0);
  const prefersReduced = useReducedMotion();

  const brands = cms.brands;
  const mobilePageCount = getBrandSlidePageCount(brands.length, 2);

  const stepDesktopCarousel = (dir: 'prev' | 'next') => {
    if (brands.length === 0) return;
    const nextIdx =
      dir === 'next'
        ? (activeIdx + 1) % brands.length
        : (activeIdx - 1 + brands.length) % brands.length;
    setActiveIdx(nextIdx);

    if (desktopTrackRef.current) {
      const child = desktopTrackRef.current.children[nextIdx] as HTMLElement | undefined;
      if (child) {
        desktopTrackRef.current.scrollTo({ left: child.offsetLeft, behavior: 'smooth' });
      }
    }
  };

  const scrollMobileToPage = (targetPage: number) => {
    setMobilePage(targetPage);
    if (mobileTrackRef.current) {
      const targetCardIdx = Math.min(targetPage * 2, Math.max(0, brands.length - 1));
      const child = mobileTrackRef.current.children[targetCardIdx] as HTMLElement | undefined;
      if (child) {
        mobileTrackRef.current.scrollTo({ left: child.offsetLeft, behavior: 'smooth' });
      }
    }
  };

  const stepMobileCarousel = (dir: 'prev' | 'next') => {
    const nextPage = getNextBrandSlidePage(mobilePage, dir, brands.length, 2);
    scrollMobileToPage(nextPage);
  };

  const handleMobileScroll = () => {
    const el = mobileTrackRef.current;
    if (!el || el.clientWidth <= 0) return;
    const approxPage = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.max(0, Math.min(mobilePageCount - 1, approxPage));
    if (clamped !== mobilePage) {
      setMobilePage(clamped);
    }
  };

  return (
    <section
      id="brands"
      className="py-[76px] px-[4.5%] sm:px-[5.5%] text-white text-center relative overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at 50% 100%, #a90d22, #33050c 48%, #080808 82%)',
      }}
    >
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0.28 }}
          animate={{ opacity: [0.28, 0.52, 0.28] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[70%] h-[260px] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(229, 27, 50, 0.32), transparent 70%)',
          }}
        />
      )}

      <div className="relative z-10 max-w-[1280px] mx-auto">
        <motion.h2
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_REVEAL}
          transition={{ duration: 0.7, ease: EASE_CINEMATIC }}
          className="font-display text-[25px] sm:text-[28px] font-extrabold text-white"
        >
          {cms.settings.ecosystemSection.title}
        </motion.h2>

        {/* Mobile Horizontal 2-Up Brand Slider matching Desktop Card Aesthetic */}
        <div className="md:hidden mt-7 mb-7" data-testid="mobile-ecosystem-carousel">
          <div className="relative flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepMobileCarousel('prev')}
              aria-label="Previous brands"
              className="w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-white/80 hover:text-white active:scale-90 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.25]" aria-hidden="true" />
            </button>

            <div
              ref={mobileTrackRef}
              onScroll={handleMobileScroll}
              className="flex-1 flex gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory py-2"
            >
              {brands.map((brand, idx) => {
                const isHighlighted = idx === mobilePage * 2;
                return (
                  <div key={brand.id} className="snap-start shrink-0 w-[calc(50%-5px)] flex">
                    <PageLink
                      to={`/brands/${brand.slug}`}
                      className={`w-full min-h-[182px] rounded-[13px] px-2.5 py-5 flex flex-col items-center justify-center text-center transition-all duration-300 shadow-[0_12px_28px_rgba(0,0,0,0.28)] active:scale-[0.98] ${
                        isHighlighted
                          ? 'bg-white text-[#161616] border border-white'
                          : 'text-white border border-white/15'
                      }`}
                      style={
                        isHighlighted
                          ? undefined
                          : { background: 'linear-gradient(145deg, #380910, #a80e23)' }
                      }
                    >
                      <div className="mb-3 flex items-center justify-center">
                        <BrandLogoMark
                          brandId={brand.id}
                          customLightUrl={brand.logoLightUrl}
                          customDarkUrl={brand.logoDarkUrl}
                          altName={brand.name}
                          className="w-12 h-12"
                          tone={isHighlighted ? 'dark' : 'light'}
                        />
                      </div>
                      <strong className="font-display text-[11px] font-extrabold tracking-[0.06em] leading-tight">
                        {brand.cardTitle}
                      </strong>
                      <small
                        className={`text-[10.5px] mt-1.5 leading-[1.35] ${
                          isHighlighted ? 'text-neutral-600' : 'text-neutral-200'
                        }`}
                      >
                        {brand.cardSubtitle}
                      </small>
                    </PageLink>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => stepMobileCarousel('next')}
              aria-label="Next brands"
              className="w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-white/80 hover:text-white active:scale-90 transition-all cursor-pointer"
            >
              <ChevronRight className="w-5 h-5 stroke-[2.25]" aria-hidden="true" />
            </button>
          </div>

          {mobilePageCount > 1 && (
            <div
              className="flex items-center justify-center gap-2 mt-3"
              aria-label="Brand carousel pages"
            >
              {Array.from({ length: mobilePageCount }).map((_, pageIdx) => {
                const isCurrent = pageIdx === mobilePage;
                return (
                  <button
                    key={pageIdx}
                    type="button"
                    onClick={() => scrollMobileToPage(pageIdx)}
                    aria-label={`Show brands slide ${pageIdx + 1}`}
                    aria-current={isCurrent ? 'true' : undefined}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isCurrent ? 'w-6 bg-white' : 'w-2 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Desktop & Tablet Horizontal 4-Card Carousel + Prev/Next Controls */}
        <div className="hidden md:flex relative mt-9 mb-7 items-center gap-3">
          <motion.button
            type="button"
            onClick={() => stepDesktopCarousel('prev')}
            aria-label="Previous brand"
            whileHover={prefersReduced ? undefined : { scale: 1.08 }}
            whileTap={prefersReduced ? undefined : { scale: 0.92 }}
            transition={{ duration: 0.2, ease: EASE_HOVER }}
            className="flex w-10 h-10 shrink-0 rounded-full items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-7 h-7" />
          </motion.button>

          <div
            ref={desktopTrackRef}
            className="flex-1 flex gap-[18px] overflow-x-auto no-scrollbar snap-x snap-mandatory py-3 px-1"
          >
            {brands.map((brand, idx) => {
              const isWhiteCard = idx === activeIdx;
              return (
                <motion.div
                  key={brand.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_REVEAL}
                  transition={{
                    duration: 0.52,
                    delay: Math.min(idx, 3) * 0.08,
                    ease: EASE_CINEMATIC,
                  }}
                  className="snap-start shrink-0 w-[calc(50%-9px)] lg:w-[calc(25%-14px)] flex"
                >
                  <TiltGlowCard
                    maxTilt={4}
                    liftY={-6}
                    glowColor="rgba(229, 27, 50, 0.36)"
                    className="w-full rounded-[13px]"
                  >
                    <PageLink
                      to={`/brands/${brand.slug}`}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onFocus={() => setActiveIdx(idx)}
                      className={`group w-full h-full min-h-[210px] rounded-[13px] px-4 py-7 flex flex-col items-center justify-center transition-colors duration-300 shadow-[0_14px_35px_rgba(0,0,0,0.28)] ${
                        isWhiteCard
                          ? 'bg-white text-[#161616] border border-white'
                          : 'text-white border border-white/15 hover:bg-white hover:text-[#161616]'
                      }`}
                      style={
                        isWhiteCard
                          ? undefined
                          : { background: 'linear-gradient(145deg, #380910, #a80e23)' }
                      }
                    >
                      <div className="mb-4 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                        <BrandLogoMark
                          brandId={brand.id}
                          customLightUrl={brand.logoLightUrl}
                          customDarkUrl={brand.logoDarkUrl}
                          altName={brand.name}
                          className="w-16 h-16"
                          tone={isWhiteCard ? 'dark' : 'light'}
                        />
                      </div>
                      <strong className="font-display text-[12px] font-extrabold tracking-[0.07em]">
                        {brand.cardTitle}
                      </strong>
                      <small
                        className={`text-[11px] mt-1.5 transition-colors duration-200 ${
                          isWhiteCard ? 'text-neutral-600' : 'text-neutral-200'
                        }`}
                      >
                        {brand.cardSubtitle}
                      </small>
                    </PageLink>
                  </TiltGlowCard>
                </motion.div>
              );
            })}
          </div>

          <motion.button
            type="button"
            onClick={() => stepDesktopCarousel('next')}
            aria-label="Next brand"
            whileHover={prefersReduced ? undefined : { scale: 1.08 }}
            whileTap={prefersReduced ? undefined : { scale: 0.92 }}
            transition={{ duration: 0.2, ease: EASE_HOVER }}
            className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-7 h-7" />
          </motion.button>
        </div>

        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_REVEAL}
          transition={{ duration: 0.56, delay: 0.12, ease: EASE_CINEMATIC }}
          className="text-[12px] sm:text-[13px] leading-[1.7] text-[#dddddd] max-w-[740px] mx-auto"
        >
          {cms.settings.ecosystemSection.description}
        </motion.p>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/* SECTION 04 – WHY CHOOSE US (WITH DYNAMIC EDITABLE RED STATS BAR)           */
/* -------------------------------------------------------------------------- */
export const WhyChooseUsSection: React.FC = () => {
  const { cms } = useCms();
  const prefersReduced = useReducedMotion();

  const why = cms.settings.whyChooseUs;
  const stats = computeEffectiveStats(why.stats, cms.brands.length);
  const gridColsClass =
    stats.length === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : stats.length === 2
      ? 'grid-cols-2'
      : 'grid-cols-2 md:grid-cols-4';

  return (
    <section className="bg-white text-[#161616] py-[76px] px-[5.5%] text-center overflow-hidden">
      <div className="max-w-[1280px] mx-auto">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_REVEAL}
          transition={{ duration: 0.48, ease: EASE_CINEMATIC }}
          className="font-display text-[11px] font-bold tracking-[0.16em] text-[#e51b32]"
        >
          {why.eyebrow}
        </motion.div>
        <motion.h2
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_REVEAL}
          transition={{ duration: 0.54, delay: 0.06, ease: EASE_CINEMATIC }}
          className="font-display text-[24px] sm:text-[31px] font-extrabold text-[#161616] my-2"
        >
          {why.title}
        </motion.h2>
        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_REVEAL}
          transition={{ duration: 0.52, delay: 0.12, ease: EASE_CINEMATIC }}
          className="text-[13px] leading-[1.6] text-[#555555] max-w-[600px] mx-auto"
        >
          {why.description}
        </motion.p>

        {/* Signature Horizontal Red Stats Bar (Editable from CMS Backend) */}
        <motion.div
          data-testid="red-stats-bar"
          initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={VIEWPORT_REVEAL}
          transition={{ duration: 0.72, delay: 0.16, ease: EASE_CINEMATIC }}
          className={`max-w-[930px] mx-auto mt-7 bg-[#e51b32] text-white rounded-[8px] py-4 grid ${gridColsClass} gap-y-4 shadow-[0_14px_34px_-8px_rgba(229,27,50,0.45)]`}
        >
          {stats.map((stat, idx) => (
            <div
              key={stat.id}
              className={`flex flex-col gap-1 px-4 ${
                idx < stats.length - 1 ? 'md:border-r md:border-white/55' : ''
              }`}
            >
              <b className="font-display text-[28px] sm:text-[32px] font-extrabold leading-none tabular-nums">
                <AnimatedStatValue value={stat.value} durationMs={820 + idx * 100} />
              </b>
              <small className="font-display text-[9px] font-bold tracking-[0.08em] uppercase">
                {stat.label}
              </small>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/* SECTION 05 – OUR WORKFLOW                                                  */
/* -------------------------------------------------------------------------- */
export const WorkflowSection: React.FC = () => {
  const { cms } = useCms();
  const prefersReduced = useReducedMotion();
  const wf = cms.settings.workflowSection;

  return (
    <section
      id="workflow"
      className="py-[76px] px-[5.5%] text-white relative overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at 75% 40%, #8f0d20, #26050a 57%, #080808)',
      }}
    >
      <div className="max-w-[1280px] mx-auto">
        <motion.div
          initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={VIEWPORT_REVEAL}
          transition={{ duration: 0.8, ease: EASE_CINEMATIC }}
          className="w-32 h-[1.5px] bg-[#e51b32] mb-10 origin-left"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.6fr] gap-10 lg:gap-[6%] items-center">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={VIEWPORT_REVEAL}
            transition={{ duration: 0.72, ease: EASE_CINEMATIC }}
          >
            <div className="font-display text-[11px] font-bold tracking-[0.16em] text-[#e51b32]">
              {wf.eyebrow}
            </div>
            <h2 className="font-display text-[30px] sm:text-[34px] font-extrabold leading-[1.08] text-white my-3">
              {wf.titleLine1}
              <br />
              {wf.titleLine2}
            </h2>
            <p className="text-[12px] sm:text-[13px] text-[#dddddd] leading-[1.55] max-w-[260px]">
              {wf.description}
            </p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-6 gap-x-2">
            {wf.steps.map((step, idx) => {
              const Icon = WORKFLOW_ICONS[idx % WORKFLOW_ICONS.length];
              return (
                <motion.article
                  key={step.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_REVEAL}
                  transition={{
                    duration: 0.52,
                    delay: idx * 0.1,
                    ease: EASE_CINEMATIC,
                  }}
                  className={`group flex flex-col items-center text-center px-3 ${
                    idx < wf.steps.length - 1 ? 'sm:border-r sm:border-white/35' : ''
                  }`}
                >
                  <motion.span
                    whileHover={prefersReduced ? undefined : { scale: 1.07, y: -3 }}
                    transition={{ duration: 0.26, ease: EASE_HOVER }}
                    className="w-[74px] h-[74px] rounded-full border border-[#ed4054] bg-white/[0.03] flex items-center justify-center mb-3.5 text-white transition-all duration-300 group-hover:bg-[#e51b32]/20 group-hover:border-[#ff4558] group-hover:shadow-[0_0_24px_rgba(229,27,50,0.42)]"
                  >
                    <Icon
                      className="w-7 h-7 stroke-[1.75] transition-transform duration-300 group-hover:scale-105"
                      aria-hidden="true"
                    />
                  </motion.span>
                  <b className="font-display text-[13px] font-extrabold text-white">{step.title}</b>
                  <small className="text-[10px] leading-[1.5] text-[#dddddd] mt-1.5">
                    {step.line1}
                    <br />
                    {step.line2}
                  </small>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/* SECTION 06 – OUR CLIENTS                                                   */
/* -------------------------------------------------------------------------- */
const ClientMarqueeItem: React.FC<{ client: ClientEntity }> = ({ client }) => {
  const safeLogo = sanitizeSafeUrl(client.logoUrl);
  const safeWeb = sanitizeSafeUrl(client.websiteUrl);

  const inner = safeLogo ? (
    <AutoFitLogo
      src={safeLogo}
      alt={client.name}
      className="h-10 w-[136px]"
    />
  ) : (
    <>
      <span
        className="font-display text-[15px] font-extrabold tracking-wider leading-tight whitespace-nowrap"
        style={{ color: client.accentColor }}
      >
        {client.name}
      </span>
      {client.subtitle && (
        <span className="font-display text-[8px] font-semibold tracking-[0.22em] text-neutral-500 mt-0.5 whitespace-nowrap">
          {client.subtitle}
        </span>
      )}
    </>
  );

  if (safeWeb) {
    return (
      <a
        href={safeWeb}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col items-center justify-center shrink-0 min-w-[132px] sm:min-w-[152px] py-2 px-3 opacity-85 hover:opacity-100 hover:scale-105 transition-all duration-300 select-none"
      >
        {inner}
      </a>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center shrink-0 min-w-[132px] sm:min-w-[152px] py-2 px-3 opacity-85 hover:opacity-100 hover:scale-105 transition-all duration-300 cursor-default select-none">
      {inner}
    </div>
  );
};

export const ClientsSection: React.FC = () => {
  const { cms } = useCms();
  const prefersReduced = useReducedMotion();
  const clients = cms.clients;

  return (
    <section
      id="clients"
      className="bg-white text-[#161616] py-[76px] px-[5.5%] text-center overflow-hidden"
    >
      <div className="max-w-[1100px] mx-auto">
        <div className="flex items-center justify-center gap-4">
          <motion.span
            initial={prefersReduced ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={VIEWPORT_REVEAL}
            transition={{ duration: 0.72, ease: EASE_CINEMATIC }}
            className="h-px flex-1 max-w-[220px] bg-neutral-300 origin-right"
            aria-hidden="true"
          />
          <motion.h2
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_REVEAL}
            transition={{ duration: 0.56, ease: EASE_CINEMATIC }}
            className="font-display text-[25px] font-extrabold tracking-tight text-[#161616]"
          >
            {cms.settings.clientsSection.headingPrefix}{' '}
            <span className="text-[#e51b32]">{cms.settings.clientsSection.headingHighlight}</span>
          </motion.h2>
          <motion.span
            initial={prefersReduced ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={VIEWPORT_REVEAL}
            transition={{ duration: 0.72, ease: EASE_CINEMATIC }}
            className="h-px flex-1 max-w-[220px] bg-neutral-300 origin-left"
            aria-hidden="true"
          />
        </div>

        <div
          className="clients-marquee-viewport relative mt-10 overflow-hidden"
          aria-label="Our Clients showcase"
        >
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-white to-transparent z-10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-white to-transparent z-10"
            aria-hidden="true"
          />

          <div className="clients-marquee-track items-center py-2">
            <div className="clients-marquee-group flex items-center shrink-0 gap-8 sm:gap-12 pr-8 sm:pr-12">
              {clients.map((client) => (
                <ClientMarqueeItem key={client.id} client={client} />
              ))}
            </div>

            <div
              className="clients-marquee-duplicate flex items-center shrink-0 gap-8 sm:gap-12 pr-8 sm:pr-12"
              aria-hidden="true"
            >
              {clients.map((client) => (
                <ClientMarqueeItem key={`${client.id}-dup`} client={client} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/* SECTION 07 – FEEDBACKS                                                     */
/* -------------------------------------------------------------------------- */
export const FeedbacksSection: React.FC = () => {
  const { cms } = useCms();
  const prefersReduced = useReducedMotion();
  const feedbacks = cms.feedbacks;

  return (
    <section
      id="feedbacks"
      className="py-[76px] px-[5.5%] text-white text-center overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse at 50% 100%, #b20f24, #31050b 58%, #080808)',
      }}
    >
      <div className="max-w-[1080px] mx-auto">
        <div className="flex items-center justify-center gap-4">
          <motion.span
            initial={prefersReduced ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={VIEWPORT_REVEAL}
            transition={{ duration: 0.72, ease: EASE_CINEMATIC }}
            className="h-px flex-1 max-w-[240px] bg-white/25 origin-right"
            aria-hidden="true"
          />
          <motion.h2
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_REVEAL}
            transition={{ duration: 0.56, ease: EASE_CINEMATIC }}
            className="font-display text-[25px] font-extrabold text-white"
          >
            {cms.settings.feedbacksSection.title}
          </motion.h2>
          <motion.span
            initial={prefersReduced ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={VIEWPORT_REVEAL}
            transition={{ duration: 0.72, ease: EASE_CINEMATIC }}
            className="h-px flex-1 max-w-[240px] bg-white/25 origin-left"
            aria-hidden="true"
          />
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-7">
          {feedbacks.map((item, idx) => {
            const safeAvatar = sanitizeSafeUrl(item.avatarUrl);
            return (
              <motion.div
                key={item.id}
                initial={prefersReduced ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_REVEAL}
                transition={{
                  duration: 0.58,
                  delay: (idx % 3) * 0.1,
                  ease: EASE_CINEMATIC,
                }}
                className="flex"
              >
                <TiltGlowCard
                  maxTilt={3.5}
                  liftY={-5}
                  glowColor="rgba(229, 27, 50, 0.34)"
                  className="w-full rounded-[23px]"
                >
                  <article className="group relative w-full h-full min-h-[250px] pt-11 pb-9 px-6 bg-white text-[#222222] rounded-[23px] shadow-[0_15px_30px_rgba(0,0,0,0.28)] flex flex-col justify-between">
                    <div className="absolute -top-[30px] left-1/2 -translate-x-1/2 w-[60px] h-[60px] rounded-full border-4 border-white bg-gradient-to-br from-[#1c3558] to-[#35050d] shadow-md flex items-center justify-center text-white font-display text-sm font-bold overflow-hidden transition-transform duration-300 group-hover:scale-105">
                      {safeAvatar ? (
                        <img
                          src={safeAvatar}
                          alt={item.author}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-6 h-6 text-white/90" aria-hidden="true" />
                      )}
                    </div>

                    <div>
                      <h3 className="font-display text-[17px] font-extrabold text-[#161616]">
                        {item.company}
                      </h3>
                      <p className="mt-3 text-[11px] sm:text-[12px] leading-[1.6] text-[#444444]">
                        {item.quote}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-neutral-100">
                      <p className="font-display text-[11px] font-bold text-[#161616]">
                        {item.author}
                      </p>
                      {item.role && (
                        <p className="text-[10px] text-neutral-500 mt-0.5">{item.role}</p>
                      )}
                    </div>

                    {/* Signature Bottom Red Accent Curve */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-0 w-[62%] h-[5px] rounded-t-full bg-[#e51b32]"
                    />
                  </article>
                </TiltGlowCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
