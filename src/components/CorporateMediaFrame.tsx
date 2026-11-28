import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { BrandLogoMark } from './BrandMarks';
import { EASE_CINEMATIC, VIEWPORT_REVEAL } from './MotionPrimitives';

interface CorporateMediaFrameProps {
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  fallbackBrandId?: string;
  fallbackLabel?: string;
  priority?: boolean;
  parallax?: boolean;
  hoverZoom?: boolean;
  focalPointClass?: string;
  overlayGradient?: boolean;
  children?: React.ReactNode;
}

/**
 * Reusable responsive corporate image frame with:
 * - Lazy loading + referrerPolicy="no-referrer"
 * - Smooth scroll reveal & optional subtle GPU parallax
 * - Hover zoom + subtle crimson sheen overlay animation without layout shift
 * - Styled architectural fallback container if an asset fails to load
 */
export const CorporateMediaFrame: React.FC<CorporateMediaFrameProps> = ({
  src,
  alt,
  aspectClass = 'aspect-[16/10]',
  className = '',
  fallbackBrandId = '360',
  fallbackLabel,
  priority = false,
  parallax = false,
  hoverZoom = true,
  focalPointClass = 'object-center',
  overlayGradient = true,
  children,
}) => {
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const prefersReduced = useReducedMotion();
  const frameRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  React.useEffect(() => {
    setHasError(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [-10, 10]);

  return (
    <motion.div
      ref={frameRef}
      initial={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={VIEWPORT_REVEAL}
      transition={{ duration: 0.72, ease: EASE_CINEMATIC }}
      className={`group relative overflow-hidden bg-[#111111] ${aspectClass} ${className}`}
    >
      {hasError || !src ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-gradient-to-br from-[#080808] via-[#191919] to-[#35050d]">
          <BrandLogoMark brandId={fallbackBrandId} className="w-12 h-12 opacity-90" tone="light" />
          <span className="font-display text-xs font-bold tracking-[0.14em] uppercase text-white/80">
            {fallbackLabel || '360 Management'}
          </span>
        </div>
      ) : (
        <motion.div
          style={!prefersReduced && parallax ? { y: parallaxY } : undefined}
          className={`w-full h-full ${!prefersReduced && parallax ? 'scale-[1.04]' : ''} will-change-transform`}
        >
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setHasError(true)}
            className={`w-full h-full object-cover ${focalPointClass} transition-all duration-700 ease-out ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${hoverZoom && !prefersReduced ? 'group-hover:scale-[1.06]' : ''}`}
          />
        </motion.div>
      )}

      {overlayGradient && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent transition-opacity duration-500 group-hover:opacity-90"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-tr from-[#e51b32]/20 via-transparent to-transparent"
          />
        </>
      )}

      {children}
    </motion.div>
  );
};
