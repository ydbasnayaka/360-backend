export interface LogoBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Pure RGBA alpha bounding-box detector.
 * Scans a raw ImageData pixel buffer for non-transparent pixels (`alpha > alphaThreshold`)
 * and returns the tightest crop rectangle around the visible artwork (with optional safety padding).
 */
export function computeOpaqueBounds(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  alphaThreshold = 12,
  paddingPx = 2
): LogoBounds | null {
  if (width <= 0 || height <= 0 || data.length < width * height * 4) {
    return null;
  }

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x++) {
      const alpha = data[rowOffset + x * 4 + 3];
      if (alpha > alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return null;
  }

  const pad = Math.max(0, Math.floor(paddingPx));
  const x = Math.max(0, minX - pad);
  const y = Math.max(0, minY - pad);
  const right = Math.min(width - 1, maxX + pad);
  const bottom = Math.min(height - 1, maxY + pad);

  return {
    x,
    y,
    width: right - x + 1,
    height: bottom - y + 1,
  };
}

/**
 * Determines whether trimming yields a meaningful reduction in empty transparent margin
 * (avoids unnecessary canvas re-encoding when artwork already fills the canvas tightly).
 */
export function shouldTrimBounds(
  bounds: LogoBounds,
  width: number,
  height: number,
  minSavingsRatio = 0.04
): boolean {
  if (width <= 0 || height <= 0) return false;
  const widthRatio = bounds.width / width;
  const heightRatio = bounds.height / height;
  return widthRatio < 1 - minSavingsRatio || heightRatio < 1 - minSavingsRatio;
}

const trimCache = new Map<string, Promise<string>>();
const MAX_SCAN_DIMENSION = 1024;

function isRasterCandidate(src: string): boolean {
  const clean = src.trim();
  if (!clean) return false;
  if (clean.startsWith('data:image/svg')) return false;
  if (/\.svg(\?.*)?$/i.test(clean)) return false;
  return true;
}

/**
 * Loads a transparent PNG/WebP logo in an offscreen canvas, detects its exact opaque
 * artwork bounding box, and returns a tightly cropped PNG data URL so any logo auto-scales
 * and centers uniformly regardless of uneven transparent margins.
 * Falls back transparently to the original URL if CORS blocks pixel reads or loading fails.
 */
export function trimTransparentLogoToDataUrl(src: string): Promise<string> {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !isRasterCandidate(src)) {
    return Promise.resolve(src);
  }

  const cached = trimCache.get(src);
  if (cached) return cached;

  const task = new Promise<string>((resolve) => {
    const img = new Image();
    const isRemote = /^https?:\/\//i.test(src);
    if (isRemote) {
      img.crossOrigin = 'anonymous';
    }
    img.referrerPolicy = 'no-referrer';

    img.onload = () => {
      try {
        const naturalW = img.naturalWidth || img.width;
        const naturalH = img.naturalHeight || img.height;
        if (naturalW <= 2 || naturalH <= 2) {
          resolve(src);
          return;
        }

        const scale = Math.min(1, MAX_SCAN_DIMENSION / Math.max(naturalW, naturalH));
        const scanW = Math.max(1, Math.round(naturalW * scale));
        const scanH = Math.max(1, Math.round(naturalH * scale));

        const scanCanvas = document.createElement('canvas');
        scanCanvas.width = scanW;
        scanCanvas.height = scanH;
        const scanCtx = scanCanvas.getContext('2d', { willReadFrequently: true });
        if (!scanCtx) {
          resolve(src);
          return;
        }

        scanCtx.clearRect(0, 0, scanW, scanH);
        scanCtx.drawImage(img, 0, 0, scanW, scanH);

        const imageData = scanCtx.getImageData(0, 0, scanW, scanH);
        const bounds = computeOpaqueBounds(imageData.data, scanW, scanH, 12, 2);

        if (!bounds || !shouldTrimBounds(bounds, scanW, scanH, 0.04)) {
          resolve(src);
          return;
        }

        const outCanvas = document.createElement('canvas');
        outCanvas.width = bounds.width;
        outCanvas.height = bounds.height;
        const outCtx = outCanvas.getContext('2d');
        if (!outCtx) {
          resolve(src);
          return;
        }

        outCtx.drawImage(
          scanCanvas,
          bounds.x,
          bounds.y,
          bounds.width,
          bounds.height,
          0,
          0,
          bounds.width,
          bounds.height
        );

        const trimmedUrl = outCanvas.toDataURL('image/png');
        resolve(trimmedUrl || src);
      } catch {
        // Cross-origin tainted canvas or unsupported format: fall back seamlessly to original URL
        resolve(src);
      }
    };

    img.onerror = () => {
      resolve(src);
    };

    img.src = src;
  });

  trimCache.set(src, task);
  return task;
}
