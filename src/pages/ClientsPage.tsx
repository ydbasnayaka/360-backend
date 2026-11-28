import React, { useMemo } from 'react';
import { ArrowRight, Handshake, Quote, ShieldCheck } from 'lucide-react';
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
import { sanitizeSafeUrl } from '../utils/cmsHelpers';
import { AutoFitLogo } from '../components/AutoFitLogo';

export const ClientsPage: React.FC = () => {
  const { cms } = useCms();
  const hero = cms.settings.pageHeroes.clients;

  const activeClients = useMemo(
    () =>
      cms.clients
        .filter((c) => c.isActive !== false)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [cms.clients]
  );

  const activeFeedbacks = useMemo(
    () =>
      cms.feedbacks
        .filter((f) => f.isActive !== false)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [cms.feedbacks]
  );

  return (
    <>
      <PageMeta
        title={`Our Clients & Partnerships | ${cms.settings.company.name}`}
        description={`Explore the valued client organizations partnering with ${cms.settings.company.name} across marketing, technology, finance, and human resources.`}
        canonicalPath="/clients"
      />

      {/* DARK HERO HEADER */}
      <DarkSectionShell
        variant="burgundy-center"
        heroBanner={
          hero.bannerImageUrl
            ? {
                src: hero.bannerImageUrl,
                alt: hero.bannerImageAlt || '360 Management client partnerships',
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
      </DarkSectionShell>

      {/* WHITE SECTION: AUTHORIZED CLIENT LOGO SHOWCASE */}
      <WhiteSectionShell tint="pure">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <SectionHeader
            eyebrow="Partner Marks"
            title="Trusted Client Organizations"
            description="Valued enterprises partnering with our divisions across Sri Lanka and international markets."
            tone="light"
          />
          <PageLink
            to="/contact"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#E51B2A] hover:text-[#111111] transition-colors shrink-0"
          >
            <span>Become a Partner</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </PageLink>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
          {activeClients.map((client) => {
            const safeWebsite = sanitizeSafeUrl(client.websiteUrl);
            const safeLogo = sanitizeSafeUrl(client.logoUrl);
            const cardInner = (
              <>
                {safeLogo ? (
                  <AutoFitLogo
                    src={safeLogo}
                    alt={client.name}
                    className="w-full h-14"
                  />
                ) : (
                  <>
                    <span
                      className="font-display text-sm font-extrabold tracking-wider"
                      style={{ color: client.accentColor || '#111111' }}
                    >
                      {client.name}
                    </span>
                    {client.subtitle && (
                      <span className="font-display text-[8px] font-semibold tracking-[0.2em] text-neutral-500 mt-1">
                        {client.subtitle}
                      </span>
                    )}
                  </>
                )}
              </>
            );

            return safeWebsite ? (
              <a
                key={client.id}
                href={safeWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="h-28 rounded-xl border border-neutral-200 bg-[#F8F8F8] hover:border-[#E51B2A]/45 flex flex-col items-center justify-center p-4 text-center transition-colors"
              >
                {cardInner}
              </a>
            ) : (
              <div
                key={client.id}
                className="h-28 rounded-xl border border-neutral-200 bg-[#F8F8F8] flex flex-col items-center justify-center p-4 text-center"
              >
                {cardInner}
              </div>
            );
          })}
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6">
          <LightCard className="p-7 space-y-3">
            <Handshake className="w-6 h-6 text-[#E51B2A]" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold text-[#111111]">
              Multi-Division Engagement Flexibility
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Clients may onboard with a single specialized brand—such as BizFin Corporate for
              accounting or NEXCEN for software—and seamlessly add HR or creative marketing support
              as priorities evolve.
            </p>
          </LightCard>
          <LightCard className="p-7 space-y-3">
            <ShieldCheck className="w-6 h-6 text-[#E51B2A]" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold text-[#111111]">
              Confidentiality &amp; Asset Integrity
            </h3>
            <p className="text-sm text-neutral-600 leading-relaxed">
              All client engagements follow strict commercial confidentiality. Brand logos and
              executive testimonials appear publicly only with explicit written partner approval.
            </p>
          </LightCard>
        </div>
      </WhiteSectionShell>

      {/* DARK SECTION: CLIENT FEEDBACKS */}
      <DarkSectionShell variant="burgundy-left">
        <SectionHeader
          eyebrow="Client Endorsements"
          title={cms.settings.feedbacksSection.title || 'Client Feedbacks'}
          description="Perspectives from business leaders partnering with 360 Management across our specialized operating divisions."
          tone="dark"
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mt-12">
          {activeFeedbacks.map((item) => {
            const safeAvatar = sanitizeSafeUrl(item.avatarUrl);
            return (
              <GlassCard key={item.id} className="p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-black/40 border border-white/15 flex items-center justify-center overflow-hidden">
                      {safeAvatar ? (
                        <img
                          src={safeAvatar}
                          alt={item.author}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-display text-xs font-extrabold text-white tracking-wider">
                          {item.initials || item.author.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <Quote className="w-5 h-5 text-[#F21F32]" aria-hidden="true" />
                  </div>

                  <p className="text-xs font-semibold uppercase tracking-wider text-[#F21F32]">
                    {item.company}
                  </p>
                  <p className="text-sm text-neutral-200 leading-relaxed">{item.quote}</p>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <p className="text-sm font-semibold text-white">{item.author}</p>
                  <p className="text-xs text-neutral-400">{item.role}</p>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </DarkSectionShell>

      {/* WHITE SECTION: QUICK CTA */}
      <WhiteSectionShell tint="soft" className="py-12 lg:py-14">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-display text-lg font-bold text-[#111111]">
              Ready to initiate a corporate partnership?
            </p>
            <p className="text-sm text-neutral-600">
              Speak with our management desk in {cms.settings.company.address} to structure your
              engagement.
            </p>
          </div>
          <PageLink
            to="/brands"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] text-white text-sm font-semibold hover:bg-[#E51B2A] transition-colors shrink-0"
          >
            <span>Explore Our Brands</span>
            <ArrowRight className="w-4 h-4" />
          </PageLink>
        </div>
      </WhiteSectionShell>

      {/* DARK SECTION: CONTACT */}
      <EnquirySection compact />
    </>
  );
};
