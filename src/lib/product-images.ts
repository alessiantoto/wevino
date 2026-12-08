export const DEFAULT_PRODUCT_IMAGE = 'https://www.wevino.be/images/wine/red-wine-cutout.png';
export const BUNDLE_DEFAULT_IMAGE = 'https://www.wevino.be/images/wine/red-wine-cutout.png';

/**
 * Resolves a reliable absolute public image URL for an order item.
 */
export function resolveItemImage(item: any): string {
  if (!item) return DEFAULT_PRODUCT_IMAGE;

  // 1. If explicit variant image or item image is provided and valid
  const explicitImage = item.selectedVariant?.image || item.image;
  if (explicitImage && typeof explicitImage === 'string' && explicitImage.trim().length > 0) {
    if (explicitImage.startsWith('http://') || explicitImage.startsWith('https://')) {
      return explicitImage;
    } else if (explicitImage.startsWith('/')) {
      return `https://www.wevino.be${explicitImage}`;
    }
  }

  // 2. Fallback to main_image or default product image
  if (item.main_image && typeof item.main_image === 'string') {
    if (item.main_image.startsWith('http://') || item.main_image.startsWith('https://')) {
      return item.main_image;
    } else if (item.main_image.startsWith('/')) {
      return `https://www.wevino.be${item.main_image}`;
    }
  }

  return DEFAULT_PRODUCT_IMAGE;
}
