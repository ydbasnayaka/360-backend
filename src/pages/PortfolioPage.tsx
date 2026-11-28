import React, { useState } from 'react';
import { ArrowRight, FolderKanban } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageLink } from '../components/PageLink';
import { siteConfig } from '../config/siteConfig';
import { ECOSYSTEM_BRANDS } from '../data/brands';
import { BrandLogoMark } from '../components/BrandMarks';
import { EnquirySection } from '../components/EnquirySection';
import { DarkSectionShell, LightCard, WhiteSectionShell } from '../components/DesignSystem';

export const PortfolioPage: React.FC = () => {
  const [brandFilter, setBrandFilter] = useState<string>('all');

  const items =
    brandFilter === 'all'
      ? siteConfig.portfolioSlots
      : siteConfig.portfolioSlots.filter((item) => item.brandId === brandFilter);

  return (
    <>
      <PageMeta
        title="Portfolio | 360 Management"
        description="Explore cross-brand engagement blueprints and configurable case study showcases across the 360 Management ecosystem."
      />

      {/* DARK HERO HEADER */}
      <DarkSectionShell variant="burgundy-left" className="pt-[124px] lg:pt-[140px]">
        <div className="space-y-5 max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F21F32]">
            Engagement Architecture
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
            Portfolio & Capability Showcases
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed">
            Structured demonstration blueprints illustrating how each of our six brands delivers
            value. Replace with approved client case studies and verified deliverables in{' '}
            <code className="font-mono text-xs bg-white/10 px-1.5 py-0.5 rounded">
              siteConfig.ts
            </code>
            .
          </p>
        </div>
      </DarkSectionShell>

      {/* WHITE SECTION: FILTERABLE PORTFOLIO GRID */}
      <WhiteSectionShell tint="pure">
        <div className="flex flex-wrap items-center gap-2 mb-10 pb-6 border-b border-neutral-200">
          <button
            type="button"
            onClick={() => setBrandFilter('all')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              brandFilter === 'all'
                ? 'bg-[#E51B2A] text-white'
                : 'bg-[#F5F5F5] text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            All Divisions
          </button>
          {ECOSYSTEM_BRANDS.map((brand) => (
            <button
              key={brand.id}
              type="button"
              onClick={() => setBrandFilter(brand.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                brandFilter === brand.id
                  ? 'bg-[#E51B2A] text-white'
                  : 'bg-[#F5F5F5] text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {brand.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <LightCard key={item.id} className="p-7 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-[#111111] flex items-center justify-center shrink-0 p-1.5">
                    <BrandLogoMark brandId={item.brandId} className="w-full h-full" tone="light" />
                  </div>
                  <span className="text-xs font-medium text-neutral-500 inline-flex items-center gap-1.5">
                    <FolderKanban className="w-3.5 h-3.5 text-[#E51B2A]" aria-hidden="true" />
                    {item.isConfigured ? 'Published Case Study' : item.slotLabel}
                  </span>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#E51B2A]">
                    {item.brandName} · {item.sector}
                  </p>
                  <h2 className="font-display text-xl font-bold text-[#111111] leading-snug">
                    {item.title}
                  </h2>
                </div>

                <p className="text-sm text-neutral-600 leading-relaxed">{item.scopeSummary}</p>
              </div>

              <div className="pt-5 mt-5 border-t border-neutral-100 flex items-center justify-between gap-3">
                <span className="text-xs text-neutral-500 truncate">
                  {item.deliverables.join(' · ')}
                </span>
                <PageLink
                  to={`/brands/${item.brandId}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] hover:text-[#E51B2A] whitespace-nowrap shrink-0"
                >
                  <span>Division</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </PageLink>
              </div>
            </LightCard>
          ))}
        </div>
      </WhiteSectionShell>

      {/* DARK SECTION: CONTACT */}
      <EnquirySection compact />
    </>
  );
};
