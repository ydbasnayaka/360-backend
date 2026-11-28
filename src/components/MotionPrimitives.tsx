import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';

export const EASE_CINEMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_HOVER: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const VIEWPORT_REVEAL = {
  once: true,
  amount: 0.18,
} as const;

interface TiltGlowCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  maxTilt?: number;
  liftY?: number;
}

/**
 * Subtle 3D tilt + ambient crimson glow wrapper using GPU-composited transforms only.
 * Gracefully disables 3D tilt on touch devices and when prefers-reduced-motion is active.
 */
export const TiltGlowCard: React.FC<TiltGlowCardProps> = ({
  children,
  className = '',
  glowColor = 'rgba(229, 27, 50, 0.24)',
  maxTilt = 4,
  liftY = -5,
}) => {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [maxTilt, -maxTilt]), {
    stiffness: 240,
    damping: 26,
    mass: 0.6,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-maxTilt, maxTilt]), {
    stiffness: 240,
    damping: 26,
    mass: 0.6,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(px);
    mouseY.set(py);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') setHovered(true);
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        prefersReduced
          ? undefined
          : {
              transformPerspective: 900,
              rotateX,
              rotateY,
            }
      }
      whileHover={prefersReduced ? undefined : { y: liftY }}
      transition={{ duration: 0.28, ease: EASE_HOVER }}
      className={`relative will-change-transform ${className}`}
    >
      {/* Subtle crimson ambient glow */}
      {!prefersReduced && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            boxShadow: `0 18px 40px -10px ${glowColor}`,
          }}
        />
      )}
      {children}
    </motion.div>
  );
};

interface AnimatedStatValueProps {
  value: string;
  durationMs?: number;
}

/**
 * Animates numeric stat counters (e.g. "5", "50+", "3+", "40+") smoothly on viewport entry.
 * Preserves exact output string and tabular numerals with zero layout shift.
 */
export const AnimatedStatValue: React.FC<AnimatedStatValueProps> = ({
  value,
  durationMs = 850,
}) => {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  const match = /^(\d+)(.*)$/.exec(value.trim());
  const target = match ? parseInt(match[1], 10) : null;
  const suffix = match ? match[2] : '';

  const [displayNum, setDisplayNum] = useState<number>(0);

  useEffect(() => {
    if (target === null || prefersReduced) {
      return;
    }
    if (!inView) return;

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);
      // Quartic ease-out
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplayNum(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target, durationMs, prefersReduced]);

  if (target === null || prefersReduced) {
    return <span ref={ref}>{value}</span>;
  }

  return (
    <span ref={ref} className="inline-block tabular-nums">
      {`${displayNum}${suffix}`}
    </span>
  );
};
