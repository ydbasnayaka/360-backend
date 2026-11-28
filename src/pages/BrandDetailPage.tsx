import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { PageMeta } from '../components/PageMeta';
import { PageLink } from '../components/PageLink';
import { useCms } from '../context/CmsContext';
import { BrandLogoMark } from '../components/BrandMarks';
import { CorporateMediaFrame } from '../components/CorporateMediaFrame';
import { EnquirySection } from '../components/EnquirySection';
import { RedShineServiceCard } from '../components/RedShineServiceCard';
import {
  DarkSectionShell,
  GlassCard,
  SectionHeader,
  WhiteSectionShell,
} from '../components/DesignSystem';

export const BrandDetailPage: React.FC = () => {
  const { brandSlug } = useParams<{ brandSlug: string }>();
  const { cms, isLoaded } = useCms();

  const brand = cms.brands.find((item) => item.slug === brandSlug);

  if (!brand && isLoaded) {
    return <Navigate to="/site/brands" replace />;
  }

  if (!brand) {
    return (
      <DarkSectionShell variant="burgundy-left" className="pt-[140px] min-h-[60vh]">
        <div className="max-w-3xl space-y-4 animate-pulse">
          <div className="h-4 w-32 rounded bg-white/15" />
          <div className="h-10 w-2/3 rounded bg-white/15" />
          <div className="h-5 w-1/2 rounded bg-white/10" />
        </div>
      </DarkSectionShell>
    );
  }

  const otherBrands = cms.brands.filter((item) => item.id !== brand.id);
  const brandNews = cms.news
    .filter(
      (article) =>
        article.brandId === brand.id ||
        article.brandId === brand.slug ||
        article.divisionName.toLowerCase().includes(brand.name.toLowerCase())
    )
    .slice(0, 3);

  return (
    <>
      <PageMeta
        title={`${brand.name} — ${brand.shortCategory} | ${cms.settings.company.name}`}
        description={`${brand.name} is a specialized operating brand of ${cms.settings.company.name} delivering ${brand.shortCategory.toLowerCase()}. ${brand.summary}`}
        canonicalPath={brand.seo?.canonicalPath || `/brands/${brand.slug}`}
        ogImage={brand.bannerImage.src}
        seo={brand.seo}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: brand.name,
          description: brand.overview,
          parentOrganization: {
            '@type': 'Organization',
            name: cms.settings.company.legalName,
          },
        }}
      />

      {/* DARK HERO HEADER WITH UNIQUE BRAND CINEMATIC BANNER */}
      <DarkSectionShell
        variant="burgundy-left"
        heroBanner={brand.bannerImage}
        className="pt-[116px] lg:pt-[132px]"
      >
        <PageLink
          to="/brands"
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-300 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Brand Ecosystem</span>
        </PageLink>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-8 space-y-5"
          >
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F21F32]">
              {cms.settings.company.name} Division · {brand.shortCategory}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-white">
              {brand.name}
            </h1>
            <p className="font-display text-xl text-neutral-200 font-medium">{brand.tagline}</p>
            <p className="text-base text-neutral-300 leading-relaxed max-w-2xl">{brand.overview}</p>
            <div className="pt-2 flex flex-wrap gap-4">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E51B2A] text-white text-sm font-semibold hover:bg-[#F21F32] transition-colors shadow-[0_8px_24px_-6px_rgba(229,27,42,0.5)]"
              >
                <span>Enquire with {brand.name}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <PageLink
                to="/brands"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/[0.07] border border-white/20 text-white text-sm font-semibold hover:bg-white/[0.14] transition-colors"
              >
                <span>Explore All Brands</span>
              </PageLink>
            </div>
          </motion.div>

          <div className="lg:col-span-4 flex justify-start lg:justify-end">
            <GlassCard className="w-48 h-48 sm:w-56 sm:h-56 flex flex-col items-center justify-center gap-4 p-6">
              <BrandLogoMark
                brandId={brand.id}
                customLightUrl={brand.logoLightUrl}
                customDarkUrl={brand.logoDarkUrl}
                altName={brand.name}
                className="w-24 h-24 sm:w-28 sm:h-28"
                tone="light"
              />
              <span className="font-display text-sm font-bold tracking-wider text-white text-center">
                {brand.name}
              </span>
            </GlassCard>
          </div>
        </div>
      </DarkSectionShell>

      {/* WHITE SECTION: CAPABILITIES, OUTCOMES & BRAND GALLERY */}
      <WhiteSectionShell tint="pure">
        {brand.capabilities.length > 0 && (
          <>
            <SectionHeader
              eyebrow="Capabilities"
              title={`What ${brand.name} Delivers`}
              tone="light"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
              {brand.capabilities.map((cap, index) => (
                <RedShineServiceCard
                  key={`${cap.title}-${index}`}
                  title={cap.title}
                  description={cap.description}
                  indexLabel={`0${index + 1}`}
                  size="standard"
                />
              ))}
            </div>
          </>
        )}

        {(brand.keyOutcomes.length > 0 || brand.idealFor.length > 0) && (
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-2xl bg-[#F5F5F5] border border-neutral-200 p-7 space-y-4">
              <h3 className="font-display text-lg font-bold text-[#111111]">
                Operational Outcomes
              </h3>
              <ul className="space-y-3">
                {brand.keyOutcomes.map((outcome) => (
                  <li key={outcome} className="flex items-start gap-3 text-sm text-neutral-700">
                    <CheckCircle2
                      className="w-4 h-4 text-[#E51B2A] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#F5F5F5] border border-neutral-200 p-7 space-y-4">
              <h3 className="font-display text-lg font-bold text-[#111111]">
                Designed For Organizations That Need
              </h3>
              <ul className="space-y-3">
                {brand.idealFor.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-neutral-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E51B2A] mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Dynamic Brand Showcase Photos */}
        {brand.gallery && brand.gallery.length > 0 && (
          <div className="mt-14 pt-10 border-t border-neutral-200 space-y-6">
            <SectionHeader
              eyebrow="Brand Showcase"
              title={`Inside ${brand.name}`}
              tone="light"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {brand.gallery.map((media, idx) => (
                <div
                  key={`${media.src}-${idx}`}
                  className="rounded-2xl overflow-hidden border border-neutral-200 bg-white shadow-sm"
                >
                  <CorporateMediaFrame
                    src={media.src}
                    alt={media.alt}
                    aspectClass="aspect-[16/10]"
                    fallbackBrandId={brand.id}
                    fallbackLabel={brand.name}
                  />
                  {media.caption && (
                    <p className="px-4 py-3 text-xs text-neutral-600 font-medium">
                      {media.caption}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dynamic Brand-Linked News Articles */}
        {brandNews.length > 0 && (
          <div className="mt-14 pt-10 border-t border-neutral-200 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <SectionHeader
                eyebrow="Related Briefings"
                title={`Latest Updates from ${brand.name}`}
                tone="light"
              />
              <PageLink
                to="/news"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#E51B2A] hover:text-[#111111] transition-colors shrink-0"
              >
                <span>View All News</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </PageLink>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {brandNews.map((article) => (
                <PageLink
                  key={article.id}
                  to={`/news/${article.slug}`}
                  className="group rounded-2xl overflow-hidden border border-neutral-200 bg-white hover:border-[#E51B2A]/50 transition-all flex flex-col justify-between"
                >
                  <div>
                    <CorporateMediaFrame
                      src={article.coverImage.src}
                      alt={article.coverImage.alt}
                      aspectClass="aspect-[16/10]"
                      fallbackBrandId={article.brandId}
                      fallbackLabel={article.divisionName}
                    />
                    <div className="p-5 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E51B2A]">
                        {article.category}
                      </p>
                      <h4 className="font-display text-base font-bold text-[#111111] group-hover:text-[#E51B2A] transition-colors leading-snug">
                        {article.title}
                      </h4>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-2 flex items-center justify-between text-xs text-neutral-500">
                    <span>{article.publishedLabel}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#111111] group-hover:text-[#E51B2A]">
                      Read More
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </PageLink>
              ))}
            </div>
          </div>
        )}
      </WhiteSectionShell>

      {/* DARK SECTION: SISTER BRANDS */}
      <DarkSectionShell variant="charcoal" className="py-16 lg:py-20">
        <SectionHeader
          eyebrow={`${cms.settings.company.name} Group`}
          title="Explore Sister Brands in the Ecosystem"
          tone="dark"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
          {otherBrands.map((other) => (
            <PageLink key={other.id} to={`/brands/${other.slug}`} className="group">
              <GlassCard className="p-4 flex flex-col justify-between gap-3 h-full">
                <div className="w-11 h-11 rounded-lg bg-black/40 border border-white/15 flex items-center justify-center p-1.5">
                  <BrandLogoMark
                    brandId={other.id}
                    customLightUrl={other.logoLightUrl}
                    customDarkUrl={other.logoDarkUrl}
                    altName={other.name}
                    className="w-full h-full"
                    tone="light"
                  />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-white group-hover:text-[#F21F32] transition-colors">
                    {other.name}
                  </p>
                  <p className="text-xs text-neutral-400 line-clamp-1">{other.shortCategory}</p>
                </div>
              </GlassCard>
            </PageLink>
          ))}
        </div>
      </DarkSectionShell>

      {/* WHITE SECTION: QUICK ROUTE LINK BACK */}
      <WhiteSectionShell tint="soft" className="py-12 lg:py-14">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-display text-lg font-bold text-[#111111]">
              Need multi-brand integration alongside {brand.name}?
            </p>
            <p className="text-sm text-neutral-600">
              Combine marketing, technology, finance, and human resources under one corporate team.
            </p>
          </div>
          <PageLink
            to="/brands"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] text-white text-sm font-semibold hover:bg-[#E51B2A] transition-colors shrink-0"
          >
            <span>Explore All Brands</span>
            <ArrowRight className="w-4 h-4" />
          </PageLink>
        </div>
      </WhiteSectionShell>

      {/* DARK SECTION: CONTACT */}
      <EnquirySection defaultService={brand.name} compact />
    </>
  );
};
