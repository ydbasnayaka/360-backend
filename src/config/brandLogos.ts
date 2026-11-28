export type BrandLogoVariant = 'original' | 'black' | 'white';
export type BrandSurfaceTone = 'light' | 'dark';

export interface BrandLogoAssetSet {
  brandId: string;
  brandName: string;
  /** Official PNG variations uploaded for this brand (undefined when vector mark is used). */
  png?: {
    original: string;
    black: string;
    white: string;
    icon?: string;
    horizontalOriginal?: string;
    /** Optional non-clipping scale boost for PNGs with wider transparent padding inside square canvases. */
    squareScaleClass?: string;
  };
}

/**
 * Centralized official brand logo asset registry for 360 Management and its brands.
 * Uses ONLY the verified original uploaded PNG files under /public/assets/logo.
 * Never substitutes one brand's asset for another.
 */
export const BRAND_LOGO_REGISTRY: Record<string, BrandLogoAssetSet> = {
  '360': {
    brandId: '360',
    brandName: '360 Management',
    png: {
      original: '/assets/logo/360_Logo_-_Black_Text__PNG__a57518a5.png',
      black: '/assets/logo/360_-_Black_0864b7c2.png',
      white: '/assets/logo/360_-_White_8ff03c21.png',
      icon: '/assets/logo/360_Logo_-_Black_Text__PNG__a57518a5_e4752958.png',
    },
  },
  arvid: {
    brandId: 'arvid',
    brandName: 'ARVID',
    png: {
      original: '/assets/logo/ARVID_-_Black_baca553f.png',
      black: '/assets/logo/ARVID_-_Black_baca553f.png',
      white: '/assets/logo/ARVID_-_White_78e38e8b.png',
    },
  },
  'hire-now-lanka': {
    brandId: 'hire-now-lanka',
    brandName: 'Hire Now Lanka',
    png: {
      original: '/assets/logo/Hire_Now_Lanka_Logo_-_Black_Text__PNG__6efce6a9.png',
      black: '/assets/logo/Hire_Now_Lanka_-_Black_ce036c86.png',
      white: '/assets/logo/Hire_Now_Lanka_-_White_39b745d5.png',
      squareScaleClass: 'scale-[1.24]',
    },
  },
  'rewave-studio': {
    brandId: 'rewave-studio',
    brandName: 'Rewave Studio',
    png: {
      original: '/assets/logo/Rewave_-_Black_a1700051.png',
      black: '/assets/logo/Rewave_-_Black_a1700051.png',
      white: '/assets/logo/Rewave_-_White_74136eb1.png',
      horizontalOriginal: '/assets/logo/Rewave_Logo_-_Black_Text__PNG__-_Horizontal_13798b6f.png',
    },
  },
  nexcen: {
    brandId: 'nexcen',
    brandName: 'NEXCEN',
  },
  'bizfin-corporate': {
    brandId: 'bizfin-corporate',
    brandName: 'BizFin Corporate',
  },
  'rewave-events': {
    brandId: 'rewave-events',
    brandName: 'Rewave Events',
  },
  'hurry-up': {
    brandId: 'hurry-up',
    brandName: 'Hurry-Up.lk',
  },
};

export const normalizeBrandId = (brandId: string): string => {
  if (brandId === '360-management') return '360';
  return brandId;
};

/**
 * Resolves the official PNG path for a brand based on background contrast tone
 * (`light` = white/light surface -> white logo; `dark` = light surface needing dark ink -> original/black logo)
 * or an explicit requested variant (`original` | `black` | `white`).
 */
export const resolveBrandLogoPng = (
  brandId: string,
  tone: BrandSurfaceTone = 'light',
  preferredVariant: 'auto' | BrandLogoVariant = 'auto',
  preferHorizontal = false
): { src: string; brandName: string; squareScaleClass?: string; isHorizontalLockup: boolean } | null => {
  const key = normalizeBrandId(brandId);
  const entry = BRAND_LOGO_REGISTRY[key];
  if (!entry?.png) return null;

  const isDarkSurface = tone === 'light';

  if (preferredVariant === 'white' || (preferredVariant === 'auto' && isDarkSurface)) {
    return {
      src: entry.png.white,
      brandName: entry.brandName,
      squareScaleClass: entry.png.squareScaleClass,
      isHorizontalLockup: key === '360',
    };
  }

  if (preferredVariant === 'black') {
    return {
      src: entry.png.black,
      brandName: entry.brandName,
      squareScaleClass: entry.png.squareScaleClass,
      isHorizontalLockup: key === '360',
    };
  }

  // Light background -> Original full-color logo when available (or horizontal lockup if requested)
  if (preferHorizontal && entry.png.horizontalOriginal) {
    return {
      src: entry.png.horizontalOriginal,
      brandName: entry.brandName,
      isHorizontalLockup: true,
    };
  }

  return {
    src: entry.png.original,
    brandName: entry.brandName,
    squareScaleClass: entry.png.squareScaleClass,
    isHorizontalLockup: key === '360',
  };
};
