import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, Clock, Expand, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PageMeta } from '../components/PageMeta';
import { PageLink } from '../components/PageLink';
import type { JournalMediaAsset } from '../data/newsJournal';
import { CorporateMediaFrame } from '../components/CorporateMediaFrame';
import { BrandLogoMark, BrandWordmark360 } from '../components/BrandMarks';
import { AutoFitLogo } from '../components/AutoFitLogo';
import { EnquirySection } from '../components/EnquirySection';
import {
  DarkSectionShell,
  GlassCard,
  SectionHeader,
  WhiteSectionShell,
} from '../components/DesignSystem';
import { EASE_CINEMATIC, VIEWPORT_REVEAL } from '../components/MotionPrimitives';
import { useCms } from '../context/CmsContext';
import { sanitizeSafeUrl, sanitizeSlug } from '../utils/cmsHelpers';

export const NewsDetailPage: React.FC = () => {
  const { articleSlug } = useParams<{ articleSlug: string }>();
  const prefersReduced = useReducedMotion();
  const { cms, isLoaded } = useCms();

  const [lightboxMedia, setLightboxMedia] = useState<JournalMediaAsset | null>(null);

  useEffect(() => {
    setLightboxMedia(null);
  }, [articleSlug]);

  useEffect(() => {
    if (!lightboxMedia) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxMedia(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxMedia]);

  const publishedArticles = useMemo(
    () => cms.news.filter((item) => item.isPublished !== false),
    [cms.news]
  );

  const normalizedParam = sanitizeSlug(articleSlug || '', '');
  const article = useMemo(
    () =>
      publishedArticles.find(
        (item) => item.slug === articleSlug || sanitizeSlug(item.slug, '') === normalizedParam
      ),
    [publishedArticles, articleSlug, normalizedParam]
  );

  const relatedArticles = useMemo(() => {
    if (!article) return [];
    const others = publishedArticles.filter((item) => item.id !== article.id);
    const sameCategory = others.filter((item) => item.category === article.category);
    const remaining = others.filter((item) => item.category !== article.category);
    return [...sameCategory, ...remaining].slice(0, 3);
  }, [publishedArticles, article]);

  if (!article && isLoaded) {
    return <Navigate to="/site/news" replace />;
  }

  if (!article) {
    return (
      <DarkSectionShell variant="burgundy-left" className="pt-[140px] min-h-[60vh]">
        <div className="max-w-3xl space-y-4 animate-pulse">
          <div className="h-4 w-32 rounded bg-white/15" />
          <div className="h-10 w-3/4 rounded bg-white/15" />
          <div className="h-5 w-2/3 rounded bg-white/10" />
        </div>
      </DarkSectionShell>
    );
  }

  const linkedBrand = cms.brands.find((b) => b.id === article.brandId);

  return (
    <>
      <PageMeta
        title={`${article.title} | ${cms.settings.company.name} Journal`}
        description={article.shortIntro}
        canonicalPath={`/news/${article.slug}`}
        ogType="article"
        ogImage={article.coverImage.src}
        seo={article.seo}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'NewsArticle',
          headline: article.title,
          description: article.shortIntro,
          datePublished: article.publishedAt,
          publisher: {
            '@type': 'Organization',
            name: cms.settings.company.legalName,
          },
        }}
      />

      {/* DARK CINEMATIC ARTICLE HEADER */}
      <DarkSectionShell variant="burgundy-left" className="pt-[116px] lg:pt-[132px]">
        <PageLink
          to="/news"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-300 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Corporate News &amp; Project Journal</span>
        </PageLink>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, ease: EASE_CINEMATIC }}
          className="max-w-4xl space-y-5"
        >
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="px-3 py-1 rounded-sm bg-[#e51b32] text-white font-display font-bold uppercase tracking-[0.14em]">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-neutral-300">
              <Calendar className="w-3.5 h-3.5 text-[#F21F32]" aria-hidden="true" />
              {article.publishedLabel}
            </span>
            <span aria-hidden="true" className="text-neutral-500">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 text-neutral-300">
              <Clock className="w-3.5 h-3.5 text-neutral-400" aria-hidden="true" />
              {article.readTime}
            </span>
            {sanitizeSafeUrl(article.logoUrl) ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-white/95 border border-white/20 shadow-sm">
                <AutoFitLogo
                  src={sanitizeSafeUrl(article.logoUrl)}
                  alt={article.divisionName || article.title}
                  className="h-6 max-w-[124px]"
                />
              </span>
            ) : article.brandId === '360' || article.brandId === '360-management' ? (
              <span className="inline-flex items-center pl-1">
                <BrandWordmark360 tone="light" size="xs" />
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-white/10 border border-white/20 text-neutral-100 font-display text-[11px] font-semibold">
                <BrandLogoMark
                  brandId={article.brandId}
                  customLightUrl={linkedBrand?.logoLightUrl}
                  customDarkUrl={linkedBrand?.logoDarkUrl}
                  altName={article.divisionName}
                  tone="light"
                  className="w-4 h-4"
                />
                <span>{article.divisionName}</span>
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.12]">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-neutral-200 leading-relaxed max-w-3xl">
            {article.shortIntro}
          </p>
        </motion.div>

        <div className="mt-10">
          <CorporateMediaFrame
            src={article.coverImage.src}
            alt={article.coverImage.alt}
            focalPointClass={article.coverImage.focalPointClass || 'object-center'}
            aspectClass="aspect-[16/9] max-h-[520px] w-full"
            className="rounded-2xl shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] border border-white/10"
            fallbackBrandId={article.brandId}
            fallbackLabel={article.divisionName}
            priority
            parallax
            hoverZoom={false}
          />
        </div>
      </DarkSectionShell>

      {/* WHITE SECTION: FULL ARTICLE CONTENT & PROJECT GALLERY */}
      <WhiteSectionShell tint="pure">
        <div className="max-w-4xl mx-auto space-y-12">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_REVEAL}
            transition={{ duration: 0.56, ease: EASE_CINEMATIC }}
            className="space-y-5 text-base sm:text-[17px] leading-[1.8] text-neutral-700"
          >
            {article.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </motion.div>

          {article.keyHighlights && article.keyHighlights.length > 0 && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_REVEAL}
              transition={{ duration: 0.56, delay: 0.08, ease: EASE_CINEMATIC }}
              className="rounded-2xl bg-[#F5F5F5] border border-neutral-200 p-7 sm:p-8 space-y-4"
            >
              <h2 className="font-display text-lg font-bold text-[#111111]">
                Project &amp; Operational Highlights
              </h2>
              <ul className="space-y-3">
                {article.keyHighlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-3 text-sm text-neutral-700">
                    <CheckCircle2
                      className="w-4 h-4 text-[#E51B2A] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* Project Gallery */}
          {article.gallery.length > 0 && (
            <div className="pt-4 space-y-6">
              <div className="space-y-1">
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E51B2A]">
                  Visual Documentation
                </p>
                <h2 className="font-display text-2xl font-bold text-[#111111]">
                  Project Gallery
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {article.gallery.map((media, idx) => (
                  <button
                    key={`${media.src}-${idx}`}
                    type="button"
                    onClick={() => setLightboxMedia(media)}
                    className="group text-left rounded-2xl overflow-hidden border border-neutral-200 bg-white shadow-sm hover:border-[#E51B2A]/50 hover:shadow-md transition-all cursor-pointer"
                  >
                    <CorporateMediaFrame
                      src={media.src}
                      alt={media.alt}
                      focalPointClass={media.focalPointClass || 'object-center'}
                      aspectClass="aspect-[16/10]"
                      fallbackBrandId={article.brandId}
                      fallbackLabel={article.divisionName}
                    >
                      <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm border border-white/25 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </CorporateMediaFrame>
                    {media.caption && (
                      <div className="px-4 py-3 text-xs text-neutral-600 font-medium">
                        {media.caption}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </WhiteSectionShell>

      {/* DARK SECTION: RELATED JOURNAL ARTICLES */}
      {relatedArticles.length > 0 && (
        <DarkSectionShell variant="charcoal" className="py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeader
              eyebrow="Continue Reading"
              title="Related Corporate Journal Entries"
              tone="dark"
            />
            <PageLink
              to="/news"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#F21F32] transition-colors shrink-0"
            >
              <span>View All Entries</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </PageLink>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
            {relatedArticles.map((related) => (
              <PageLink key={related.id} to={`/news/${related.slug}`} className="group">
                <GlassCard className="h-full overflow-hidden flex flex-col justify-between">
                  <div>
                    <CorporateMediaFrame
                      src={related.coverImage.src}
                      alt={related.coverImage.alt}
                      aspectClass="aspect-[16/10]"
                      fallbackBrandId={related.brandId}
                      fallbackLabel={related.divisionName}
                    />
                    <div className="p-5 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F21F32]">
                        {related.category}
                      </p>
                      <h3 className="font-display text-base font-bold text-white leading-snug group-hover:text-[#F21F32] transition-colors">
                        {related.title}
                      </h3>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-2 flex items-center justify-between text-xs text-neutral-400">
                    <span>{related.publishedLabel}</span>
                    <span className="inline-flex items-center gap-1 text-white group-hover:text-[#F21F32] font-semibold">
                      Read More
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </GlassCard>
              </PageLink>
            ))}
          </div>
        </DarkSectionShell>
      )}

      {/* Gallery Lightbox Modal */}
      <AnimatePresence>
        {lightboxMedia && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxMedia.alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setLightboxMedia(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.26, ease: EASE_CINEMATIC }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-2xl overflow-hidden bg-[#111111] border border-white/15 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxMedia(null)}
                aria-label="Close image preview"
                className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/70 border border-white/25 text-white flex items-center justify-center hover:bg-[#E51B2A] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={lightboxMedia.src}
                alt={lightboxMedia.alt}
                referrerPolicy="no-referrer"
                className="w-full max-h-[75vh] object-contain bg-black"
              />
              {lightboxMedia.caption && (
                <div className="px-6 py-4 text-xs sm:text-sm text-neutral-300 border-t border-white/10">
                  {lightboxMedia.caption}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CONTACT ENQUIRY */}
      <EnquirySection compact />
    </>
  );
};
