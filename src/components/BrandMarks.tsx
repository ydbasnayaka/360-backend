import React from 'react';
import {
  BRAND_LOGO_REGISTRY,
  type BrandLogoVariant,
  type BrandSurfaceTone,
  resolveBrandLogoPng,
} from '../config/brandLogos';
import { useCms } from '../context/CmsContext';
import { AutoFitLogo } from './AutoFitLogo';

interface LogoProps {
  className?: string;
  tone?: 'dark' | 'light' | 'mono-dark';
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const PARENT_LOGO_PNG = BRAND_LOGO_REGISTRY['360'].png!;

const SIZE_CLASSES = {
  xs: 'w-[128px] h-[29px]',
  sm: 'w-[156px] h-[35px]',
  md: 'w-[196px] h-[44px]',
  lg: 'w-[228px] h-[51px]',
} as const;

/**
 * Official 360 Management square emblem (uses the dedicated standalone square PNG for red/original).
 */
export const Logo360Mark: React.FC<{
  className?: string;
  variant?: 'red' | 'white' | 'black';
}> = ({ className = 'w-9 h-9', variant = 'red' }) => {
  if (variant === 'red' && PARENT_LOGO_PNG.icon) {
    return (
      <span
        className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
        aria-hidden="true"
      >
        <img
          src={PARENT_LOGO_PNG.icon}
          alt=""
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain pointer-events-none"
        />
      </span>
    );
  }

  const src = variant === 'white' ? PARENT_LOGO_PNG.white : PARENT_LOGO_PNG.black;

  return (
    <span
      className={`relative inline-block overflow-hidden shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <img
        src={src}
        alt=""
        draggable={false}
        referrerPolicy="no-referrer"
        className="absolute max-w-none w-[622%] h-[622%] -left-[91%] -top-[261%] object-contain pointer-events-none"
      />
    </span>
  );
};

/**
 * Official 360 Management full horizontal logo lockup using the hardcoded official brand PNG assets.
 */
export const BrandWordmark360: React.FC<LogoProps> = ({
  className = '',
  tone = 'light',
  size = 'md',
}) => {
  let companyName = '360 Management — Solutions Beyond Boundaries';
  try {
    const { cms } = useCms();
    companyName = `${cms.settings.company.name} — ${cms.settings.company.tagline}`;
  } catch {
    // Allow rendering outside CmsProvider cleanly
  }

  const src =
    tone === 'light'
      ? PARENT_LOGO_PNG.white
      : tone === 'mono-dark'
      ? PARENT_LOGO_PNG.black
      : PARENT_LOGO_PNG.original;

  return (
    <span
      className={`relative inline-block overflow-hidden shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={src}
        alt={companyName}
        draggable={false}
        referrerPolicy="no-referrer"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[141.5%] max-w-none h-auto object-contain pointer-events-none"
      />
    </span>
  );
};

/**
 * Official brand logo mark component.
 * Automatically trims uneven transparent margins and centers uploaded brand logos via AutoFitLogo,
 * and falls back cleanly to official bundled assets or geometric marks.
 */
export const BrandLogoMark: React.FC<{
  brandId: string;
  className?: string;
  tone?: BrandSurfaceTone;
  variant?: 'auto' | BrandLogoVariant;
  preferHorizontal?: boolean;
  customLightUrl?: string;
  customDarkUrl?: string;
  altName?: string;
}> = ({
  brandId,
  className = 'w-12 h-12',
  tone = 'light',
  variant = 'auto',
  preferHorizontal = false,
  customLightUrl,
  customDarkUrl,
  altName,
}) => {
  const customSrc =
    tone === 'light'
      ? customLightUrl || customDarkUrl
      : customDarkUrl || customLightUrl;

  if (customSrc) {
    const registryEntry = resolveBrandLogoPng(brandId, tone, variant, preferHorizontal);
    return (
      <AutoFitLogo
        src={customSrc}
        alt={`${altName || registryEntry?.brandName || brandId} official logo`}
        className={className}
      />
    );
  }

  const resolved = resolveBrandLogoPng(brandId, tone, variant, preferHorizontal);

  if (resolved) {
    if (resolved.isHorizontalLockup && brandId === 'rewave-studio') {
      return (
        <span
          className={`relative inline-flex items-center justify-center overflow-hidden shrink-0 select-none w-[112px] h-[34px] ${className}`}
        >
          <img
            src={resolved.src}
            alt={`${resolved.brandName} official logo`}
            loading="lazy"
            draggable={false}
            referrerPolicy="no-referrer"
            className="w-[178%] max-w-none h-auto object-contain pointer-events-none"
          />
        </span>
      );
    }

    if (resolved.isHorizontalLockup && (brandId === '360' || brandId === '360-management')) {
      return <Logo360Mark className={className} variant={tone === 'light' ? 'white' : 'red'} />;
    }

    return (
      <span
        className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      >
        <img
          src={resolved.src}
          alt={`${resolved.brandName} official logo`}
          loading="lazy"
          draggable={false}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-contain pointer-events-none ${
            resolved.squareScaleClass ?? ''
          }`}
        />
      </span>
    );
  }

  const strokeColor = tone === 'light' ? '#FFFFFF' : '#111111';

  switch (brandId) {
    case 'nexcen':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="10" width="19" height="19" rx="3" fill={strokeColor} />
          <rect x="35" y="10" width="19" height="19" rx="3" fill="#E51B2A" />
          <rect x="10" y="35" width="19" height="19" rx="3" fill={strokeColor} opacity="0.82" />
          <rect x="35" y="35" width="19" height="19" rx="3" fill={strokeColor} />
        </svg>
      );
    case 'bizfin-corporate':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M10 44L22 22L32 38L44 18L54 28"
            stroke={strokeColor}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="18" r="4.5" fill="#E51B2A" />
          <path
            d="M10 52H54"
            stroke={strokeColor}
            strokeOpacity="0.35"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'rewave-events':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <polygon
            points="32,10 54,48 10,48"
            stroke={strokeColor}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="34" r="6" fill="#E51B2A" />
          <path
            d="M18 54H46"
            stroke={strokeColor}
            strokeOpacity="0.45"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'hurry-up':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 22H48L43 42H19L12 22Z"
            stroke={strokeColor}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M8 16H16" stroke="#E51B32" strokeWidth="4" strokeLinecap="round" />
          <circle cx="23" cy="50" r="3.5" fill={strokeColor} />
          <circle cx="40" cy="50" r="3.5" fill="#E51B32" />
        </svg>
      );
    default:
      return <Logo360Mark className={className} variant={tone === 'light' ? 'white' : 'red'} />;
  }
};
