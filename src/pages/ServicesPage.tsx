import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PageMeta } from '../components/PageMeta';
import { ECOSYSTEM_BRANDS, GROUP_SERVICES } from '../data/brands';
import { EnquirySection } from '../components/EnquirySection';
import { DarkSectionShell, LightCard, WhiteSectionShell } from '../components/DesignSystem';
import { CorporateMediaFrame } from '../components/CorporateMediaFrame';
import { BrandLogoMark } from '../components/BrandMarks';
import { RedShineServiceCard } from '../components/RedShineServiceCard';
import { EASE_CINEMATIC, EASE_HOVER, VIEWPORT_REVEAL } from '../components/MotionPrimitives';

export const ServicesPage: React.FC = () => {
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const prefersReduced = useReducedMotion();

  const filteredServices =
    selectedBrand === 'all'
      ? GROUP_SERVICES
      : GROUP_SERVICES.filter((srv) => srv.brandSlug === selectedBrand);

  return (
    <>
      <PageMeta
        title="Our Services | 360 Management"
        description="Explore visual corporate service capabilities across Technology, Finance, HR, Marketing, Events, and Apparel delivered by 360 Management."
      />

      {/* DARK HERO HEADER */}
      <DarkSectionShell
        variant="burgundy-center"
        heroBanner={{
          src: '/assets/images/banner-services-consulting.jpg',
          alt: '360 Management corporate strategy and management consultants reviewing operational dashboards under crimson studio lighting',
          focalPointClass: 'object-[74%_40%] md:object-center',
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
            Group Capabilities
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
            Integrated Services Across Six Core Business Disciplines
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed">
            Whether you require a targeted engagement from one specialized division or a coordinated
            multi-brand transformation, our group structures delivery around measurable clarity.
          </p>
        </motion.div>
      </DarkSectionShell>

      {/* WHITE SECTION: FILTERABLE VISUAL SERVICE EXPERIENCE */}
      <WhiteSectionShell tint="pure">
        <div className="flex flex-wrap items-center gap-2 mb-10 pb-6 border-b border-neutral-200">
          <button
            type="button"
            onClick={() => setSelectedBrand('all')}
            className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
              selectedBrand === 'all'
                ? 'bg-[#E51B2A] text-white shadow-[0_6px_18px_-4px_rgba(229,27,42,0.45)]'
                : 'bg-[#F5F5F5] text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            All Disciplines
          </button>
          {GROUP_SERVICES.map((srv) => (
            <button
              key={srv.id}
              type="button"
              onClick={() => setSelectedBrand(srv.brandSlug)}
              className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                selectedBrand === srv.brandSlug
                  ? 'bg-[#E51B2A] text-white shadow-[0_6px_18px_-4px_rgba(229,27,42,0.45)]'
                  : 'bg-[#F5F5F5] text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {srv.leadBrand}
            </button>
          ))}
        </div>

        <motion.div layout className="space-y-8">
          <AnimatePresence mode="popLayout">
            {filteredServices.map((srv, idx) => {
              const brandDetails = ECOSYSTEM_BRANDS.find((b) => b.slug === srv.brandSlug);
              return (
                <motion.div
                  key={srv.id}
                  layout
                  initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -10, scale: 0.985 }}
                  viewport={VIEWPORT_REVEAL}
                  transition={{
                    duration: 0.48,
                    delay: Math.min(idx, 2) * 0.06,
                    ease: EASE_HOVER,
                  }}
                >
                  <LightCard className="overflow-hidden p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Visual Service Photography + Core Summary */}
                    <div className="lg:col-span-5 space-y-5">
                      <CorporateMediaFrame
                        src={srv.imageSrc}
                        alt={srv.imageAlt}
                        focalPointClass={srv.focalPointClass}
                        aspectClass="aspect-[16/10]"
                        className="rounded-xl shadow-[0_12px_30px_-10px_rgba(0,0,0,0.28)]"
                        fallbackBrandId={srv.brandSlug}
                        fallbackLabel={srv.leadBrand}
                        parallax
                      >
                        <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-2">
                          <span className="font-mono text-xs font-bold tracking-widest text-[#ff4558]">
                            {srv.number}
                          </span>
                          <span className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-white/95">
                            {srv.leadBrand}
                          </span>
                        </div>
                      </CorporateMediaFrame>

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 text-xs font-mono text-[#E51B2A]">
                            <span>{srv.number}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-sans font-semibold uppercase tracking-wider">
                              {srv.leadBrand}
                            </span>
                          </div>
                          <span
                            className={`inline-flex items-center justify-center rounded-lg bg-[#F5F5F5] border border-neutral-200/80 shrink-0 ${
                              srv.brandSlug === 'rewave-studio' ? 'px-2.5 py-1' : 'w-10 h-10 p-1.5'
                            }`}
                          >
                            <BrandLogoMark
                              brandId={srv.brandSlug}
                              tone="dark"
                              preferHorizontal={srv.brandSlug === 'rewave-studio'}
                              className={
                                srv.brandSlug === 'rewave-studio' ? 'w-[96px] h-[28px]' : 'w-full h-full'
                              }
                            />
                          </span>
                        </div>
                        <h2 className="font-display text-2xl font-bold text-[#111111]">
                          {srv.title}
                        </h2>
                        <p className="text-sm text-neutral-600 leading-relaxed">{srv.description}</p>
                        <div className="pt-2">
                          <Link
                            to={`/brands/${srv.brandSlug}`}
                            className="group inline-flex items-center gap-2 text-sm font-semibold text-[#E51B2A] hover:text-[#111111] transition-colors"
                          >
                            <span>Visit {srv.leadBrand} Division</span>
                            <ArrowRight
                              className="w-4 h-4 transition-transform duration-250 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Deliverables & Sub-Capabilities */}
                    <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {brandDetails?.capabilities.map((cap) => (
                        <RedShineServiceCard
                          key={cap.title}
                          title={cap.title}
                          description={cap.description}
                          size="compact"
                        />
                      ))}
                    </div>
                  </LightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </WhiteSectionShell>

      {/* DARK SECTION: CONTACT */}
      <EnquirySection compact />
    </>
  );
};
