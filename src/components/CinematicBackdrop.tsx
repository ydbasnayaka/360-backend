import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useCms } from '../context/CmsContext';
import { sanitizeSafeUrl } from '../utils/cmsHelpers';
import { EASE_CINEMATIC } from './MotionPrimitives';

export const CinematicBackdrop: React.FC = () => {
  const { cms } = useCms();
  const [videoFailed, setVideoFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const prefersReduced = useReducedMotion();

  const heroImageUrl =
    sanitizeSafeUrl(cms.settings.homeHero.heroImageUrl) ||
    '/assets/logo/Crimson_Gallery_of_Light__1__5e7c4d74.png';
  const heroVideoUrl = sanitizeSafeUrl(cms.settings.homeHero.heroVideoUrl);

  useEffect(() => {
    setImageFailed(false);
  }, [heroImageUrl]);

  useEffect(() => {
    setVideoFailed(false);
  }, [heroVideoUrl]);

  const { scrollY } = useScroll();
  const parallaxY = useTransform(scrollY, [0, 700], [0, 42]);

  const hasVideoUrl = Boolean(heroVideoUrl) && !videoFailed;

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-gradient-to-br from-[#111111] via-[#191919] to-[#380B10]"
      aria-hidden="true"
    >
      {/* Subtle scroll parallax wrapper keeping exact image aspect & crop */}
      <motion.div
        style={prefersReduced ? undefined : { y: parallaxY }}
        className="absolute inset-0 will-change-transform"
      >
        {!imageFailed && (
          <motion.img
            src={heroImageUrl}
            alt="360 Management corporate gallery gathering"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            initial={prefersReduced ? { scale: 1 } : { scale: 1.09, opacity: 0.88 }}
            animate={
              prefersReduced
                ? { scale: 1, opacity: 1 }
                : {
                    scale: [1.03, 1.065, 1.03],
                    opacity: 1,
                  }
            }
            transition={
              prefersReduced
                ? { duration: 0.4 }
                : {
                    opacity: { duration: 0.9, ease: EASE_CINEMATIC },
                    scale: {
                      duration: 22,
                      repeat: Infinity,
                      repeatType: 'mirror',
                      ease: 'easeInOut',
                    },
                  }
            }
            className="w-full h-full object-cover object-[center_45%] will-change-transform brightness-[1.26] contrast-[1.04] saturate-[1.08]"
          />
        )}

        {hasVideoUrl && (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-50 mix-blend-luminosity"
          >
            <source src={heroVideoUrl} type="video/mp4" />
          </video>
        )}
      </motion.div>

      {/* Slow cinematic crimson ambient lighting drift */}
      {!prefersReduced && (
        <motion.div
          initial={{ opacity: 0.34, scale: 0.98 }}
          animate={{ opacity: [0.34, 0.56, 0.34], scale: [0.98, 1.05, 0.98] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-16 right-[10%] w-[60%] h-[75%] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(229, 27, 50, 0.32) 0%, rgba(162, 12, 33, 0.16) 45%, transparent 72%)',
          }}
        />
      )}

      {/* Lighter contrast scrims preserving brighter crimson gallery & silhouettes while keeping text legible */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0708]/75 via-[#111111]/10 to-transparent" />
      <div className="absolute inset-0 md:w-[68%] bg-gradient-to-tr from-[#0a0607]/72 via-[#111111]/20 to-transparent" />
      <div className="hidden md:block absolute top-0 right-0 w-[44%] h-[52%] bg-gradient-to-bl from-[#111111]/55 via-[#111111]/18 to-transparent" />
    </div>
  );
};
