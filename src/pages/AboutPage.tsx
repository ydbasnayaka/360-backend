import React, { useMemo } from 'react';
import { ArrowRight, Compass, Layers, ShieldCheck, UserCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { PageMeta } from '../components/PageMeta';
import { PageLink } from '../components/PageLink';
import { LEADERSHIP_GOVERNANCE, WHY_CHOOSE_PILLARS } from '../data/brands';
import { BrandLogoMark, BrandWordmark360 } from '../components/BrandMarks';
import { EnquirySection } from '../components/EnquirySection';
import {
  DarkSectionShell,
  GlassCard,
  LightCard,
  SectionHeader,
  WhiteSectionShell,
} from '../components/DesignSystem';
import { useCms } from '../context/CmsContext';
import { sanitizeSafeUrl } from '../utils/cmsHelpers';

export const AboutPage: React.FC = () => {
  const { cms } = useCms();

  const hero = cms.settings.pageHeroes.about;
  const about = cms.settings.aboutPage;
  const workflowSteps = cms.settings.workflowSection.steps;

  const activeBrands = useMemo(
    () =>
      cms.brands
        .filter((b) => b.isActive !== false)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [cms.brands]
  );

  const activeTeam = useMemo(
    () =>
      (about.teamMembers || [])
        .filter((m) => m.isActive !== false)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [about.teamMembers]
  );

  return (
    <>
      <PageMeta
        title={`About Us | ${cms.settings.company.name}`}
        description={`Discover ${cms.settings.company.legalName}, our integrated corporate model, vision, governance principles, and specialized brand ecosystem.`}
        canonicalPath="/about"
      />

      {/* DARK HERO HEADER */}
      <DarkSectionShell
        variant="burgundy-center"
        heroBanner={{
          src: hero.bannerImageUrl || '/assets/images/banner-360-leadership.jpg',
          alt: hero.bannerImageAlt || '360 Management senior corporate leadership',
          focalPointClass: hero.focalPointClass || 'object-[72%_35%] md:object-center',
        }}
        className="pt-[124px] lg:pt-[140px]"
      >
        <div className="space-y-6 max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F21F32]">
            {hero.eyebrow}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            {hero.title}
          </h1>
          <p className="text-base sm:text-lg text-neutral-300 leading-relaxed">{hero.subtitle}</p>
        </div>
      </DarkSectionShell>

      {/* WHITE SECTION: PHILOSOPHY & GOVERNANCE */}
      <WhiteSectionShell tint="pure">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-5">
            <BrandWordmark360 tone="dark" size="md" />
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E51B2A]">
              {about.modelEyebrow}
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#111111]">
              {about.modelTitlePrefix}{' '}
              <span className="text-[#E51B2A]">{about.modelTitleHighlight}</span>
            </h2>
            <p className="text-base text-neutral-600 leading-relaxed">{about.modelDescription}</p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <LightCard className="h-full p-6 space-y-3">
                <Compass className="w-6 h-6 text-[#E51B2A]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#111111]">
                  {about.purposeTitle}
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{about.purposeBody}</p>
              </LightCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.06 }}
            >
              <LightCard className="h-full p-6 space-y-3">
                <Layers className="w-6 h-6 text-[#E51B2A]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#111111]">
                  {about.structureTitle}
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{about.structureBody}</p>
              </LightCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.12 }}
            >
              <LightCard className="h-full p-6 space-y-3">
                <ShieldCheck className="w-6 h-6 text-[#E51B2A]" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-[#111111]">
                  {about.standardTitle}
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{about.standardBody}</p>
              </LightCard>
            </motion.div>
          </div>
        </div>
      </WhiteSectionShell>

      {/* DARK SECTION: GROUP CAPABILITIES & WORKFLOW */}
      <DarkSectionShell variant="burgundy-left">
        <div className="space-y-14">
          <div>
            <SectionHeader
              eyebrow="Group Capabilities"
              title="How Our Group Creates Value"
              tone="dark"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
              {WHY_CHOOSE_PILLARS.map((pillar) => (
                <GlassCard key={pillar.id} className="p-7 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#F21F32]">
                    {pillar.subtitle}
                  </p>
                  <h3 className="font-display text-xl font-bold text-white">{pillar.title}</h3>
                  <p className="text-sm text-neutral-300 leading-relaxed">{pillar.description}</p>
                </GlassCard>
              ))}
            </div>
          </div>

          <GlassCard className="p-8 lg:p-10 hover:translate-y-0">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#F21F32]">
                  Delivery Discipline
                </p>
                <h3 className="font-display text-2xl font-bold text-white mt-1">
                  {workflowSteps.map((s) => s.title).join(' → ')}
                </h3>
              </div>
              <PageLink
                to="/brands"
                className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#F21F32] transition-colors"
              >
                <span>Explore Our Brands</span>
                <ArrowRight className="w-4 h-4" />
              </PageLink>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {workflowSteps.map((stage) => (
                <div key={stage.id} className="space-y-2 border-t border-white/15 pt-4">
                  <span className="font-mono text-xs text-[#F21F32]">{stage.step}</span>
                  <h4 className="font-display text-lg font-bold text-white">{stage.title}</h4>
                  <p className="text-xs text-neutral-300 leading-relaxed">{stage.description}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </DarkSectionShell>

      {/* WHITE SECTION: OPERATING ECOSYSTEM & LEADERSHIP GOVERNANCE */}
      <WhiteSectionShell tint="pure">
        <div className="space-y-16">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <SectionHeader
                eyebrow="Our Core Brands"
                title="Our Operating Ecosystem"
                tone="light"
              />
              <PageLink
                to="/brands"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#E51B2A] hover:text-[#111111] transition-colors"
              >
                <span>Explore Ecosystem Directory</span>
                <ArrowRight className="w-4 h-4" />
              </PageLink>
            </div>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 ${
                activeBrands.length === 4 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'
              } gap-5`}
            >
              {activeBrands.map((brand) => (
                <PageLink key={brand.id} to={`/brands/${brand.slug}`} className="group">
                  <LightCard className="p-5 flex items-center gap-4 group-hover:border-[#E51B2A]/50">
                    <div className="w-12 h-12 rounded-xl bg-[#111111] flex items-center justify-center shrink-0 p-1.5">
                      <BrandLogoMark
                        brandId={brand.id}
                        customLightUrl={brand.logoLightUrl}
                        customDarkUrl={brand.logoDarkUrl}
                        altName={brand.name}
                        className="w-full h-full"
                        tone="light"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-[#111111] group-hover:text-[#E51B2A] transition-colors">
                        {brand.name}
                      </h3>
                      <p className="text-xs text-neutral-500 truncate">{brand.shortCategory}</p>
                    </div>
                  </LightCard>
                </PageLink>
              ))}
            </div>
          </div>

          <div className="pt-8 border-t border-neutral-200 space-y-8">
            <SectionHeader
              eyebrow="Executive Governance"
              title="Leadership Framework"
              description="Structured executive leadership aligning governance, operations, and specialized brand delivery."
              tone="light"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {LEADERSHIP_GOVERNANCE.map((item) => (
                <LightCard key={item.id} className="p-6 bg-[#F5F5F5]/60 space-y-2">
                  <span className="font-mono text-xs text-[#E51B2A]">{item.code}</span>
                  <h3 className="font-display text-lg font-bold text-[#111111]">{item.title}</h3>
                  <p className="text-xs font-semibold text-[#E51B2A]">{item.roleScope}</p>
                  <p className="text-sm text-neutral-600 leading-relaxed">{item.description}</p>
                </LightCard>
              ))}
            </div>

            {activeTeam.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {activeTeam.map((member) => {
                  const safePhoto = sanitizeSafeUrl(member.photoUrl);
                  return (
                    <div
                      key={member.id}
                      className="rounded-2xl border border-neutral-200 bg-[#FAFAFA] p-5 flex items-center gap-4"
                    >
                      <div className="w-12 h-12 rounded-xl bg-white border border-neutral-200 flex items-center justify-center shrink-0 overflow-hidden">
                        {safePhoto ? (
                          <img
                            src={safePhoto}
                            alt={member.fullName}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <UserCheck className="w-5 h-5 text-neutral-400" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#E51B2A] truncate">
                          {member.division}
                        </p>
                        <p className="font-display text-sm font-bold text-[#111111] truncate">
                          {member.fullName}
                        </p>
                        {member.title && (
                          <p className="text-xs text-neutral-500 truncate">{member.title}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </WhiteSectionShell>

      {/* DARK SECTION: CONTACT */}
      <EnquirySection compact />
    </>
  );
};
