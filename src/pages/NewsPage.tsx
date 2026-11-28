import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PageMeta } from '../components/PageMeta';
import { PageLink } from '../components/PageLink';
import { EnquirySection } from '../components/EnquirySection';
import { DarkSectionShell, LightCard, WhiteSectionShell } from '../components/DesignSystem';
import { CorporateMediaFrame } from '../components/CorporateMediaFrame';
import { BrandLogoMark, BrandWordmark360 } from '../components/BrandMarks';
import { AutoFitLogo } from '../components/AutoFitLogo';
import { EASE_CINEMATIC, EASE_HOVER, VIEWPORT_REVEAL } from '../components/MotionPrimitives';
import { useCms } from '../context/CmsContext';
import { filterNewsByCategory, sanitizeSafeUrl } from '../utils/cmsHelpers';

export const NewsPage: React.FC = () => {
  const { cms } = useCms();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const prefersReduced = useReducedMotion();

  const hero = cms.settings.pageHeroes.news;

  const publishedArticles = useMemo(
    () => cms.news.filter((a) => a.isPublished !== false),
    [cms.news]
  );

  const categories = useMemo(() => {
    const ordered = [...cms.newsCategories]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((c) => c.label);
    const extras = publishedArticles
      .map((a) => a.category)
      .filter((c) => c && !ordered.some((existing) => existing.toLowerCase() === c.toLowerCase()));
    return ['All', ...ordered, ...Array.from(new Set(extras))];
  }, [cms.newsCategories, publishedArticles]);

  const visibleArticles = useMemo(
    () => filterNewsByCategory(publishedArticles, selectedCategory),
    [publishedArticles, selectedCategory]
  );

  const featuredArticle = selectedCategory === 'All' ? visibleArticles[0] : null;
  const gridArticles = featuredArticle ? visibleArticles.slice(1) : visibleArticles;

  const findBrand = (brandId: string) => cms.brands.find((b) => b.id === brandId);

  return (
    <>
      <PageMeta
        title="News & Insights | 360 Management"
        description="Official 360 Management Corporate News & Briefings across technology, finance, HR, creative media, and group operations."
        canonicalPath="/news"
      />

      {/* DARK HERO HEADER */}
      <DarkSectionShell
        variant="burgundy-center"
        heroBanner={{
          src: hero.bannerImageUrl || '/assets/images/banner-news-editorial.jpg',
          alt: hero.bannerImageAlt || '360 Management corporate news briefing room',
          focalPointClass: hero.focalPointClass || 'object-[70%_40%] md:object-center',
        }}
        className="pt-[124px] lg:pt-[140px]"
      >
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, ease: EASE_CINEMATIC }}
          className="space-y-5 max-w-3xl"
        >
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F21F32]">
            {hero.eyebrow}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
            {hero.title}
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed">{hero.subtitle}</p>
        </motion.div>
      </DarkSectionShell>

      {/* WHITE SECTION: FILTERABLE EDITORIAL JOURNAL */}
      <WhiteSectionShell tint="pure">
        <div
          className="flex flex-wrap items-center gap-2 mb-10 pb-6 border-b border-neutral-200"
          role="tablist"
          aria-label="News categories"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#E51B2A] text-white shadow-[0_6px_18px_-4px_rgba(229,27,42,0.45)]'
                  : 'bg-[#F5F5F5] text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {visibleArticles.length === 0 && (
          <div className="rounded-2xl border border-neutral-200 bg-[#FAFAFA] p-10 text-center space-y-2">
            <p className="font-display text-lg font-bold text-[#111111]">
              No news articles in this category yet
            </p>
            <p className="text-sm text-neutral-500">
              Select another category or view all published corporate briefings.
            </p>
          </div>
        )}

        {/* Lead Featured Editorial Story when viewing All */}
        <AnimatePresence mode="wait">
          {featuredArticle && (
            <motion.div
              key={featuredArticle.id}
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.5, ease: EASE_CINEMATIC }}
              className="mb-10"
            >
              <LightCard className="overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch hover:border-[#E51B2A]/45">
                <div className="lg:col-span-7">
                  <PageLink to={`/news/${featuredArticle.slug}`} className="block h-full">
                    <CorporateMediaFrame
                      src={featuredArticle.coverImage.src}
                      alt={featuredArticle.coverImage.alt}
                      focalPointClass={featuredArticle.coverImage.focalPointClass || 'object-center'}
                      aspectClass="aspect-[16/10] lg:h-full"
                      fallbackBrandId={featuredArticle.brandId}
                      fallbackLabel={featuredArticle.divisionName}
                      priority
                      parallax
                    >
                      <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-sm bg-[#e51b32] text-white font-display text-[10px] font-bold uppercase tracking-[0.14em]">
                          {featuredArticle.category}
                        </span>
                      </div>
                    </CorporateMediaFrame>
                  </PageLink>
                </div>

                <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-[#E51B2A]" aria-hidden="true" />
                        {featuredArticle.publishedLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-neutral-400" aria-hidden="true" />
                        {featuredArticle.readTime}
                      </span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-[26px] font-bold text-[#111111] leading-snug">
                      <PageLink
                        to={`/news/${featuredArticle.slug}`}
                        className="hover:text-[#E51B2A] transition-colors"
                      >
                        {featuredArticle.title}
                      </PageLink>
                    </h2>

                    <p className="text-sm text-neutral-600 leading-relaxed">
                      {featuredArticle.shortIntro}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-neutral-100 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {sanitizeSafeUrl(featuredArticle.logoUrl) ? (
                        <AutoFitLogo
                          src={sanitizeSafeUrl(featuredArticle.logoUrl)}
                          alt={featuredArticle.divisionName || featuredArticle.title}
                          className="h-9 max-w-[156px]"
                        />
                      ) : featuredArticle.brandId === '360' ||
                        featuredArticle.brandId === '360-management' ? (
                        <BrandWordmark360 tone="dark" size="sm" />
                      ) : (
                        <>
                          <span className="w-8 h-8 rounded-lg bg-[#F5F5F5] border border-neutral-200/80 flex items-center justify-center p-1 shrink-0">
                            <BrandLogoMark
                              brandId={featuredArticle.brandId}
                              customLightUrl={findBrand(featuredArticle.brandId)?.logoLightUrl}
                              customDarkUrl={findBrand(featuredArticle.brandId)?.logoDarkUrl}
                              altName={featuredArticle.divisionName}
                              tone="dark"
                              className="w-full h-full"
                            />
                          </span>
                          <span className="font-display text-xs font-bold uppercase tracking-wider text-neutral-600 truncate">
                            {featuredArticle.divisionName}
                          </span>
                        </>
                      )}
                    </div>
                    <PageLink
                      to={`/news/${featuredArticle.slug}`}
                      className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] text-white text-xs font-bold hover:bg-[#E51B2A] transition-colors shrink-0"
                    >
                      <span>Read More</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-250 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </PageLink>
                  </div>
                </div>
              </LightCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Editorial 3-Column Card Grid with Smooth Filter Transition */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          <AnimatePresence mode="popLayout">
            {gridArticles.map((article, idx) => {
              const linkedBrand = findBrand(article.brandId);
              return (
                <motion.div
                  key={article.id}
                  layout
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, scale: 0.97 }}
                  viewport={VIEWPORT_REVEAL}
                  transition={{
                    duration: 0.48,
                    delay: (idx % 3) * 0.06,
                    ease: EASE_HOVER,
                  }}
                >
                  <LightCard className="h-full overflow-hidden flex flex-col justify-between hover:border-[#E51B2A]/45">
                    <div>
                      <PageLink to={`/news/${article.slug}`} className="block">
                        <CorporateMediaFrame
                          src={article.coverImage.src}
                          alt={article.coverImage.alt}
                          focalPointClass={article.coverImage.focalPointClass || 'object-center'}
                          aspectClass="aspect-[16/10]"
                          fallbackBrandId={article.brandId}
                          fallbackLabel={article.divisionName}
                        >
                          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                            <span className="px-2.5 py-1 rounded-sm bg-[#e51b32] text-white font-display text-[9px] font-bold uppercase tracking-[0.12em]">
                              {article.category}
                            </span>
                          </div>
                        </CorporateMediaFrame>
                      </PageLink>

                      <div className="p-6 pb-4 space-y-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                          {sanitizeSafeUrl(article.logoUrl) ? (
                            <AutoFitLogo
                              src={sanitizeSafeUrl(article.logoUrl)}
                              alt={article.divisionName || article.title}
                              className="h-7 max-w-[128px]"
                            />
                          ) : article.brandId === '360' || article.brandId === '360-management' ? (
                            <BrandWordmark360 tone="dark" size="xs" />
                          ) : (
                            <>
                              <span className="w-6 h-6 rounded-md bg-[#F5F5F5] border border-neutral-200/80 inline-flex items-center justify-center p-1 shrink-0">
                                <BrandLogoMark
                                  brandId={article.brandId}
                                  customLightUrl={linkedBrand?.logoLightUrl}
                                  customDarkUrl={linkedBrand?.logoDarkUrl}
                                  altName={article.divisionName}
                                  tone="dark"
                                  className="w-full h-full"
                                />
                              </span>
                              <span className="font-semibold text-[#E51B2A]">
                                {article.divisionName}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{article.publishedLabel}</span>
                        </div>
                        <h2 className="font-display text-lg font-bold text-[#111111] leading-snug">
                          <PageLink
                            to={`/news/${article.slug}`}
                            className="hover:text-[#E51B2A] transition-colors"
                          >
                            {article.title}
                          </PageLink>
                        </h2>
                        <p className="text-sm text-neutral-600 leading-relaxed line-clamp-3">
                          {article.shortIntro}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-neutral-100 flex items-center justify-between gap-3">
                      <span className="text-xs text-neutral-400">{article.readTime}</span>
                      <PageLink
                        to={`/news/${article.slug}`}
                        className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111] hover:text-[#E51B2A] transition-colors"
                      >
                        <span>Read More</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform duration-250 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </PageLink>
                    </div>
                  </LightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </WhiteSectionShell>

      {/* DARK/WHITE CONTACT ENQUIRY */}
      <EnquirySection compact />
    </>
  );
};
