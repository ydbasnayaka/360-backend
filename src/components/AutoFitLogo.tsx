import React, { useEffect, useState } from 'react';
import { trimTransparentLogoToDataUrl } from '../utils/logoTrim';

interface AutoFitLogoProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  disableTrim?: boolean;
}

/**
 * Automatically trims excess transparent padding around uploaded PNG/WebP logos
 * and scales/centers the visible artwork cleanly inside its allocated box.
 */
export const AutoFitLogo: React.FC<AutoFitLogoProps> = ({
  src,
  alt,
  className = 'w-full h-full',
  imgClassName = '',
  loading = 'lazy',
  disableTrim = false,
}) => {
  const [resolvedSrc, setResolvedSrc] = useState<string>(src);

  useEffect(() => {
    setResolvedSrc(src);
    if (!src || disableTrim) return;

    let cancelled = false;
    void trimTransparentLogoToDataUrl(src).then((trimmed) => {
      if (!cancelled && trimmed) {
        setResolvedSrc(trimmed);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [src, disableTrim]);

  return (
    <span
      className={`relative inline-flex items-center justify-center overflow-hidden shrink-0 select-none ${className}`}
    >
      <img
        src={resolvedSrc}
        alt={alt}
        loading={loading}
        draggable={false}
        referrerPolicy="no-referrer"
        className={`max-w-full max-h-full w-auto h-auto object-contain object-center pointer-events-none ${imgClassName}`}
      />
    </span>
  );
};
