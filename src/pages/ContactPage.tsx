import React, { useMemo } from 'react';
import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PageLink } from '../components/PageLink';
import { EnquirySection } from '../components/EnquirySection';
import {
  DarkSectionShell,
  GlassCard,
  LightCard,
  SectionHeader,
  WhiteSectionShell,
} from '../components/DesignSystem';
import { useCms } from '../context/CmsContext';

export const ContactPage: React.FC = () => {
  const { cms } = useCms();
  const company = cms.settings.company;
  const hero = cms.settings.pageHeroes.contact;

  const activeBrands = useMemo(
    () =>
      cms.brands
        .filter((b) => b.isActive !== false)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [cms.brands]
  );

  return (
    <>
      <PageMeta
        title={`Contact Us | ${company.name}`}
        description={`Contact ${company.legalName} in ${company.address} or submit a corporate enquiry to ${company.email}.`}
        canonicalPath="/contact"
      />

      {/* DARK HERO HEADER WITH GLASS CONTACT CARDS */}
      <DarkSectionShell
        variant="burgundy-center"
        heroBanner={
          hero.bannerImageUrl
            ? {
                src: hero.bannerImageUrl,
                alt: hero.bannerImageAlt || 'Contact 360 Management',
                focalPointClass: hero.focalPointClass || 'object-center',
              }
            : undefined
        }
        className="pt-[124px] lg:pt-[140px]"
      >
        <div className="space-y-5 max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F21F32]">
            {hero.eyebrow}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
            {hero.title}
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed">{hero.subtitle}</p>
        </div>

        <div className="pt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-5 space-y-2">
            <Mail className="w-5 h-5 text-[#F21F32]" aria-hidden="true" />
            <p className="text-xs text-neutral-400">Official Email</p>
            <a
              href={`mailto:${company.email}`}
              className="text-sm font-semibold text-white hover:text-[#F21F32] transition-colors block break-all"
            >
              {company.email}
            </a>
          </GlassCard>

          <GlassCard className="p-5 space-y-2">
            <MapPin className="w-5 h-5 text-[#F21F32]" aria-hidden="true" />
            <p className="text-xs text-neutral-400">Location</p>
            <p className="text-sm font-semibold text-white">{company.address}</p>
          </GlassCard>

          <GlassCard className="p-5 space-y-2">
            <Clock className="w-5 h-5 text-[#F21F32]" aria-hidden="true" />
            <p className="text-xs text-neutral-400">Business Hours</p>
            <p className="text-sm font-semibold text-white">{company.officeHours}</p>
          </GlassCard>

          <GlassCard className="p-5 space-y-2">
            <Phone className="w-5 h-5 text-[#F21F32]" aria-hidden="true" />
            <p className="text-xs text-neutral-400">Telephone</p>
            <a
              href={`tel:${company.phone.replace(/\s+/g, '')}`}
              className="text-sm font-semibold text-white hover:text-[#F21F32] transition-colors block"
            >
              {company.phone}
            </a>
          </GlassCard>
        </div>
      </DarkSectionShell>

      {/* WHITE SECTION: DIVISION ROUTING DIRECTORY */}
      <WhiteSectionShell tint="pure">
        <SectionHeader
          eyebrow="Direct Division Routing"
          title={`Connect With Any of Our ${activeBrands.length} Specialized Brands`}
          description="Need a specialized conversation? Explore any operating division before submitting your request below."
          tone="light"
        />

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            activeBrands.length === 4 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'
          } gap-5 mt-10`}
        >
          {activeBrands.map((brand) => (
            <PageLink key={brand.id} to={`/brands/${brand.slug}`} className="group">
              <LightCard className="p-6 flex items-center justify-between gap-4 group-hover:border-[#E51B2A]/60">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#111111] group-hover:text-[#E51B2A] transition-colors">
                    {brand.name}
                  </h2>
                  <p className="text-xs text-neutral-500 mt-0.5">{brand.shortCategory}</p>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-neutral-400 group-hover:text-[#E51B2A] shrink-0"
                  aria-hidden="true"
                />
              </LightCard>
            </PageLink>
          ))}
        </div>
      </WhiteSectionShell>

      {/* DARK SECTION: ENQUIRY FORM */}
      <EnquirySection />
    </>
  );
};
