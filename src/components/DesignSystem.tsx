import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { EASE_CINEMATIC, EASE_HOVER, VIEWPORT_REVEAL } from './MotionPrimitives';

export interface HeroBannerConfig {
  src: string;
  alt: string;
  focalPointClass?: string;
}

interface DarkSectionShellProps {
  id?: string;
  variant?: 'burgundy-left' | 'burgundy-center' | 'burgundy-right' | 'charcoal';
  heroBanner?: HeroBannerConfig;
  className?: string;
  children: React.ReactNode;
}

/**
 * Reusable Dark Section wrapper implementing the deep black (#111111),
 * dark charcoal (#191919), and deep burgundy (#380B10) radial lighting system,
 * with optional cinematic wide hero banner backdrop matching the Home Page aesthetic.
 */
export const DarkSectionShell: React.FC<DarkSectionShellProps> = ({
  id,
  variant = 'burgundy-center',
  heroBanner,
  className = '',
  children,
}) => {
  const prefersReduced = useReducedMotion();
  const [bannerError, setBannerError] = useState(false);
  const [bannerLoaded, setBannerLoaded] = useState(false);
  const bannerImgRef = useRef<HTMLImageElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setBannerError(false);
    if (bannerImgRef.current?.complete && bannerImgRef.current.naturalWidth > 0) {
      setBannerLoaded(true);
    } else {
      setBannerLoaded(false);
    }
  }, [heroBanner?.src]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const bannerParallaxY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`relative bg-[#080808] text-white py-20 lg:py-24 overflow-hidden ${className}`}
    >
      {/* Subtle base depth gradient */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#080808] via-[#191919]/60 to-[#080808]"
        aria-hidden="true"
      />

      {/* Optional Cinematic Hero Banner Layer (16:9 eager loading, subtle zoom, parallax & dark/crimson readability scrim) */}
      {heroBanner && !bannerError && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <motion.div
            style={prefersReduced ? undefined : { y: bannerParallaxY }}
            className="absolute inset-0 will-change-transform"
          >
            <motion.img
              ref={bannerImgRef}
              src={heroBanner.src}
              alt={heroBanner.alt}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              onLoad={() => setBannerLoaded(true)}
              onError={() => setBannerError(true)}
              initial={prefersReduced ? { scale: 1 } : { scale: 1.08, opacity: 0.75 }}
              animate={
                prefersReduced
                  ? { scale: 1, opacity: bannerLoaded ? 1 : 0.85 }
                  : {
                      scale: [1.02, 1.06, 1.02],
                      opacity: bannerLoaded ? 1 : 0.75,
                    }
              }
              transition={
                prefersReduced
                  ? { duration: 0.4 }
                  : {
                      opacity: { duration: 0.85, ease: EASE_CINEMATIC },
                      scale: {
                        duration: 22,
                        repeat: Infinity,
                        repeatType: 'mirror',
                        ease: 'easeInOut',
                      },
                    }
              }
              className={`w-full h-full object-cover ${
                heroBanner.focalPointClass || 'object-center'
              } will-change-transform`}
            />
          </motion.div>

          {/* Balanced dark & subtle crimson readability scrims keeping banner photography clearly visible */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#080808]/80 via-[#080808]/45 to-[#080808]/18" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/75 via-[#080808]/18 to-[#080808]/35" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 78% 35%, rgba(229, 27, 50, 0.14) 0%, rgba(53, 5, 13, 0.10) 46%, transparent 75%)',
            }}
          />
        </div>
      )}

      {/* Strategic ambient red/burgundy glow placement with slow cinematic breath */}
      {variant === 'burgundy-center' && (
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { opacity: heroBanner ? [0.28, 0.42, 0.28] : [0.72, 0.96, 0.72] }
          }
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className={`pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[760px] h-[340px] rounded-full blur-[130px] ${
            heroBanner ? 'bg-[#380B10]/45' : 'bg-[#380B10]/90'
          }`}
          aria-hidden="true"
        />
      )}
      {variant === 'burgundy-left' && (
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { opacity: heroBanner ? [0.28, 0.42, 0.28] : [0.72, 0.96, 0.72] }
          }
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 -left-24 w-[580px] h-[420px] rounded-full blur-[130px] ${
            heroBanner ? 'bg-[#380B10]/45' : 'bg-[#380B10]/95'
          }`}
          aria-hidden="true"
        />
      )}
      {variant === 'burgundy-right' && (
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { opacity: heroBanner ? [0.28, 0.42, 0.28] : [0.72, 0.96, 0.72] }
          }
          transition={{ duration: 9.5, repeat: Infinity, ease: 'easeInOut' }}
          className={`pointer-events-none absolute -bottom-24 -right-16 w-[620px] h-[360px] rounded-full blur-[130px] ${
            heroBanner ? 'bg-[#380B10]/45' : 'bg-[#380B10]/95'
          }`}
          aria-hidden="true"
        />
      )}
      {variant === 'charcoal' && (
        <>
          <div
            className="pointer-events-none absolute top-0 right-1/4 w-[480px] h-[220px] rounded-full bg-[#E51B2A]/10 blur-[120px]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
            aria-hidden="true"
          />
        </>
      )}

      {/* Subtle architectural hairline */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
};

interface WhiteSectionShellProps {
  id?: string;
  tint?: 'pure' | 'soft';
  className?: string;
  children: React.ReactNode;
}

/**
 * Reusable White Editorial Section wrapper with generous whitespace and crisp borders.
 */
export const WhiteSectionShell: React.FC<WhiteSectionShellProps> = ({
  id,
  tint = 'pure',
  className = '',
  children,
}) => {
  return (
    <section
      id={id}
      className={`${
        tint === 'soft' ? 'bg-[#F5F5F5]' : 'bg-white'
      } text-[#111111] py-20 lg:py-24 border-y border-neutral-200/70 ${className}`}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
};

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  featured?: boolean;
}

/**
 * Reusable Glassmorphism Card matching the reference screenshot's translucent
 * dark surfaces, backdrop blur, thin translucent border, and subtle red hover glow.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  featured = false,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      whileHover={prefersReduced ? undefined : { y: -4 }}
      transition={{ duration: 0.26, ease: EASE_HOVER }}
      className={`rounded-2xl backdrop-blur-md transition-colors duration-300 ${
        featured
          ? 'bg-white text-[#111111] border border-white/90 shadow-[0_20px_50px_-15px_rgba(229,27,42,0.35)]'
          : 'bg-white/[0.055] text-white border border-white/[0.14] hover:bg-white/[0.085] hover:border-[#F21F32]/60 hover:shadow-[0_18px_42px_-14px_rgba(229,27,42,0.32)]'
      } ${className}`}
    >
      {children}
    </motion.div>
  );
};

interface LightCardProps {
  children: React.ReactNode;
  className?: string;
}

export const LightCard: React.FC<LightCardProps> = ({ children, className = '' }) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      whileHover={prefersReduced ? undefined : { y: -3 }}
      transition={{ duration: 0.24, ease: EASE_HOVER }}
      className={`rounded-2xl bg-white border border-neutral-200 shadow-sm transition-all duration-300 hover:border-neutral-300 hover:shadow-[0_14px_32px_-12px_rgba(229,27,50,0.16)] ${className}`}
    >
      {children}
    </motion.div>
  );
};

interface SectionHeaderProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  tone?: 'dark' | 'light';
  align?: 'left' | 'center';
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  description,
  tone = 'dark',
  align = 'left',
}) => {
  const prefersReduced = useReducedMotion();
  const isCenter = align === 'center';

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_REVEAL}
      transition={{ duration: 0.56, ease: EASE_CINEMATIC }}
      className={`space-y-3 ${isCenter ? 'text-center mx-auto max-w-3xl' : 'max-w-2xl'}`}
    >
      <p
        className={`text-xs font-semibold tracking-[0.2em] uppercase ${
          tone === 'dark' ? 'text-[#F21F32]' : 'text-[#E51B2A]'
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`font-display text-3xl sm:text-4xl font-bold tracking-tight leading-tight ${
          tone === 'dark' ? 'text-white' : 'text-[#111111]'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`text-sm sm:text-base leading-relaxed ${
            tone === 'dark' ? 'text-neutral-300' : 'text-neutral-600'
          }`}
        >
          {description}
        </p>
      )}
    </motion.div>
  );
};
