/**
 * Image optimization utilities using Supabase's built-in image transformation API
 * Provides automatic WebP conversion, resizing, and quality optimization
 */

const SUPABASE_PROJECT_ID = import.meta.env.VITE_SUPABASE_PROJECT_ID;

interface OptimizeImageOptions {
  width?: number;
  height?: number;
  quality?: number; // 1-100
  format?: 'webp' | 'avif' | 'origin';
}

/**
 * Optimizes a Supabase Storage image URL using the transformation API
 * Automatically serves through Supabase CDN with compression
 */
export function optimizeImageUrl(
  publicUrl: string,
  options: OptimizeImageOptions = {}
): string {
  // Default optimization settings
  const {
    width = 400,
    quality = 85,
    format = 'webp'
  } = options;

  // Check if it's a Supabase storage URL
  if (!publicUrl?.includes('supabase.co/storage/v1/object/public/')) {
    return publicUrl;
  }

  // Extract the path after /public/
  const urlParts = publicUrl.split('/storage/v1/object/public/');
  if (urlParts.length !== 2) {
    return publicUrl;
  }

  const [, pathAfterPublic] = urlParts;

  // Build optimized URL using render endpoint
  const params = new URLSearchParams({
    width: width.toString(),
    quality: quality.toString(),
  });

  if (options.height) {
    params.append('height', options.height.toString());
  }

  if (format !== 'origin') {
    params.append('format', format);
  }

  return `https://${SUPABASE_PROJECT_ID}.supabase.co/storage/v1/render/image/public/${pathAfterPublic}?${params.toString()}`;
}

/**
 * Get optimized thumbnail URL for market cards
 */
export function getOptimizedThumbnail(thumbnailUrl: string | null): string {
  if (!thumbnailUrl) {
    return '';
  }

  return optimizeImageUrl(thumbnailUrl, {
    width: 400,
    quality: 85,
    format: 'webp'
  });
}

/**
 * Generate responsive srcset for thumbnails
 * Returns srcset string with multiple resolutions for different screen sizes
 */
export function getResponsiveThumbnailSrcSet(thumbnailUrl: string | null): string {
  if (!thumbnailUrl) {
    return '';
  }

  // Generate multiple sizes for responsive images
  const sizes = [
    { width: 200, descriptor: '200w' },  // Mobile small
    { width: 300, descriptor: '300w' },  // Mobile large
    { width: 400, descriptor: '400w' },  // Tablet
    { width: 600, descriptor: '600w' },  // Desktop
  ];

  return sizes
    .map(({ width, descriptor }) => {
      const url = optimizeImageUrl(thumbnailUrl, {
        width,
        quality: 85,
        format: 'webp'
      });
      return `${url} ${descriptor}`;
    })
    .join(', ');
}

/**
 * Get optimized thumbnail URL for detail pages (larger)
 */
export function getOptimizedThumbnailLarge(thumbnailUrl: string | null): string {
  if (!thumbnailUrl) {
    return '';
  }

  return optimizeImageUrl(thumbnailUrl, {
    width: 800,
    quality: 90,
    format: 'webp'
  });
}

/**
 * Generate responsive srcset for large thumbnails (detail pages)
 */
export function getResponsiveThumbnailLargeSrcSet(thumbnailUrl: string | null): string {
  if (!thumbnailUrl) {
    return '';
  }

  const sizes = [
    { width: 400, descriptor: '400w' },   // Mobile
    { width: 600, descriptor: '600w' },   // Tablet
    { width: 800, descriptor: '800w' },   // Desktop
    { width: 1200, descriptor: '1200w' }, // Large desktop/retina
  ];

  return sizes
    .map(({ width, descriptor }) => {
      const url = optimizeImageUrl(thumbnailUrl, {
        width,
        quality: 90,
        format: 'webp'
      });
      return `${url} ${descriptor}`;
    })
    .join(', ');
}
