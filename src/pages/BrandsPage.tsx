import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { PageMeta } from '../components/PageMeta';
import { PageLink } from '../components/PageLink';
import { useCms } from '../context/CmsContext';
import { filterBrandsByCategory } from '../utils/cmsHelpers';
import { BrandLogoMark } from '../components/BrandMarks';
import { EnquirySection } from '../components/EnquirySection';
import { DarkSectionShell, LightCard, WhiteSectionShell } from '../components/DesignSystem';

export const BrandsPage: React.FC = () => {
  const { cms } = useCms();
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const hero = cms.settings.pageHeroes.brands;
  const categories = [
    { id: 'all', label: 'All Brands' },
    ...cms.brandCategories.map((c) => ({ id: c.id, label: c.label })),
  ];

  const visibleBrands = filterBrandsByCategory(cms.brands, activeFilter);

  const gridColsClass =
    visibleBrands.length === 4 || visibleBrands.length === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <>
      <PageMeta
        title="Our Ecosystem of Brands | 360 Management"
        description="Explore the specialized brands within 360 Management: Rewave Studio, NEXCEN, BizFin Corporate, and Hire Now Lanka."
        canonicalPath="/brands"
      />

      {/* DARK HERO HEADER */}
      <DarkSectionShell
        variant="burgundy-center"
        heroBanner={{
          src: hero.bannerImageUrl || '/assets/images/journal-corporate-overview.jpg',
          alt: hero.bannerImageAlt || '360 Management brands showcase',
          focalPointClass: hero.focalPointClass || 'object-center',
        }}
        className="pt-[124px] lg:pt-[140px]"
      >
        <div className="space-y-6">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F21F32]">
            {hero.eyebrow}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white max-w-3xl">
            {hero.title}
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 max-w-2xl leading-relaxed">
            {hero.subtitle}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-2">
            {categories.map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#E51B2A] text-white shadow-[0_6px_20px_-4px_rgba(229,27,42,0.5)]'
                      : 'bg-white/[0.06] text-neutral-300 border border-white/15 hover:border-white/35'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </DarkSectionShell>

      {/* WHITE SECTION: BRAND DIRECTORY */}
      <WhiteSectionShell tint="pure">
        {visibleBrands.length === 0 ? (
          <div className="py-12 text-center text-sm text-neutral-500">
            No brands are currently assigned to this category.
          </div>
        ) : (
          <div className={`grid ${gridColsClass} gap-7`}>
            {visibleBrands.map((brand, idx) => (
              <motion.div
                key={brand.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
              >
                <LightCard className="h-full p-7 flex flex-col justify-between hover:border-[#E51B2A]/60">
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="w-14 h-14 rounded-xl bg-[#111111] flex items-center justify-center shrink-0 p-2">
                        <BrandLogoMark
                          brandId={brand.id}
                          customLightUrl={brand.logoLightUrl}
                          customDarkUrl={brand.logoDarkUrl}
                          altName={brand.name}
                          className="w-full h-full"
                          tone="light"
                        />
                      </div>
                      <span className="text-xs font-medium text-neutral-500 text-right">
                        {brand.shortCategory}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display text-2xl font-bold text-[#111111]">
                        {brand.name}
                      </h2>
                      <p className="text-sm font-medium text-[#E51B2A] mt-1">{brand.tagline}</p>
                    </div>

                    <p className="text-sm text-neutral-600 leading-relaxed">{brand.overview}</p>

                    {brand.capabilities.length > 0 && (
                      <ul className="space-y-1.5 pt-2 border-t border-neutral-100 text-xs text-neutral-600">
                        {brand.capabilities.slice(0, 3).map((cap) => (
                          <li key={cap.title} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#E51B2A] shrink-0" />
                            <span>{cap.title}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="pt-6 mt-6 border-t border-neutral-100">
                    <PageLink
                      to={`/brands/${brand.slug}`}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#111111] text-white text-sm font-semibold hover:bg-[#E51B2A] transition-colors"
                    >
                      <span>Explore {brand.name}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </PageLink>
                  </div>
                </LightCard>
              </motion.div>
            ))}
          </div>
        )}
      </WhiteSectionShell>

      {/* DARK SECTION: CONTACT */}
      <EnquirySection compact />
    </>
  );
};
