export const DEFAULT_PRODUCT_IMAGE = 'https://media.primeratop.ro/products/main/ulei_500.jpg';
export const BUNDLE_DEFAULT_IMAGE = 'https://media.primeratop.ro/products/main/coperta_gourmet.png';

// Compatibility export in case any legacy code references BUNDLE_CREATINE_IMAGE or GUMMY_FLAVOR_IMAGES
export const BUNDLE_CREATINE_IMAGE = BUNDLE_DEFAULT_IMAGE;
export const GUMMY_FLAVOR_IMAGES: Record<string, string> = {};

export const OLIVE_FLAVOR_IMAGES: Record<string, string> = {
  trufa: 'https://media.primeratop.ro/products/be9310c8-66d6-40e0-a82c-d90d68db6eff/kswxqeyzvpj_1789911909429.webp',
  truffle: 'https://media.primeratop.ro/products/be9310c8-66d6-40e0-a82c-d90d68db6eff/kswxqeyzvpj_1789911909429.webp',
  busuioc: 'https://media.primeratop.ro/products/3a50ab84-214e-44b3-9ef2-a3f664b7c801/7q8za8advbt_1789912510883.webp',
  basil: 'https://media.primeratop.ro/products/3a50ab84-214e-44b3-9ef2-a3f664b7c801/7q8za8advbt_1789912510883.webp',
  usturoi: 'https://media.primeratop.ro/products/aaff0987-9c1b-444c-844b-36a989f41136/s03r5idw17o_1789914490016.webp',
  garlic: 'https://media.primeratop.ro/products/aaff0987-9c1b-444c-844b-36a989f41136/s03r5idw17o_1789914490016.webp',
  lamaie: 'https://media.primeratop.ro/products/a2a0d8f2-e435-48f7-bdb1-0c955017f9dc/ah9kv45ubf_1789914468841.webp',
  lemon: 'https://media.primeratop.ro/products/a2a0d8f2-e435-48f7-bdb1-0c955017f9dc/ah9kv45ubf_1789914468841.webp',
  portocala: 'https://media.primeratop.ro/products/e6a605a0-17f1-4171-98ee-87363eb12311/bw9pn934esd_1789912148976.webp',
  orange: 'https://media.primeratop.ro/products/e6a605a0-17f1-4171-98ee-87363eb12311/bw9pn934esd_1789912148976.webp',
  picant: 'https://media.primeratop.ro/products/5fa2242a-32cd-42bc-b541-7470d1835659/0o9w5oenwmic_1789912049681.webp',
  chili: 'https://media.primeratop.ro/products/5fa2242a-32cd-42bc-b541-7470d1835659/0o9w5oenwmic_1789912049681.webp',
  cayenne: 'https://media.primeratop.ro/products/a708a9f7-d648-4d45-8c5c-b02ad4c996e5/sdegsr4x13b_1789912431132.webp',
  piper: 'https://media.primeratop.ro/products/abdffac5-07e5-4068-97b1-e19e1068376c/pqnfnkoyvr_1789911969895.webp',
  pepper: 'https://media.primeratop.ro/products/abdffac5-07e5-4068-97b1-e19e1068376c/pqnfnkoyvr_1789911969895.webp',
  oregano: 'https://media.primeratop.ro/products/8184e095-3b49-476f-a7f7-702e4aa9f673/ewjld76bfrj_1789914448388.webp',
  rozmarin: 'https://media.primeratop.ro/products/df553a5d-4652-42e2-a3ae-aad55f091fb4/kk6psrs8m2_1789911939255.webp',
  rosemary: 'https://media.primeratop.ro/products/df553a5d-4652-42e2-a3ae-aad55f091fb4/kk6psrs8m2_1789911939255.webp',
  hribi: 'https://media.primeratop.ro/products/b97ef7f3-a02c-4242-bab1-d57de2c7fc4a/7eh4pvszzc9_1789912474694.webp',
  boletus: 'https://media.primeratop.ro/products/b97ef7f3-a02c-4242-bab1-d57de2c7fc4a/7eh4pvszzc9_1789912474694.webp',
  milenarios: 'https://media.primeratop.ro/products/50d73b87-fe6c-4e99-b6f0-452ef516fa90/8le49ncspsk_1789911859116.webp',
  farga: 'https://media.primeratop.ro/products/dd2c480a-379c-4ac5-9b9f-5b72f602a1c0/i2p0d6f42x_1789912998084.webp',
  '500': 'https://media.primeratop.ro/products/dd2c480a-379c-4ac5-9b9f-5b72f602a1c0/i2p0d6f42x_1789912998084.webp',
  '1000': 'https://media.primeratop.ro/products/a7137ed8-2fdf-457d-8068-c4f9d02452b6/oveepztlhha_1789911809159.webp',
  '1 litru': 'https://media.primeratop.ro/products/a7137ed8-2fdf-457d-8068-c4f9d02452b6/oveepztlhha_1789911809159.webp',
  '1l': 'https://media.primeratop.ro/products/a7137ed8-2fdf-457d-8068-c4f9d02452b6/oveepztlhha_1789911809159.webp'
};

/**
 * Resolves a reliable absolute public image URL for an order item.
 */
export function resolveItemImage(item: any): string {
  if (!item) return DEFAULT_PRODUCT_IMAGE;

  const nameStr = typeof item.name === 'object' && item.name !== null
    ? (item.name.ro || item.name.en || Object.values(item.name)[0] || '')
    : String(item.name || '');

  const variantRaw = item.selectedVariant?.name || item.variant || null;
  const variantStr = typeof variantRaw === 'object' && variantRaw !== null
    ? (variantRaw.ro || variantRaw.en || Object.values(variantRaw)[0] || '')
    : String(variantRaw || '');

  const isBundle = String(item.id || '').includes('-bundle-') ||
                   (nameStr.toLowerCase().includes('pachet') && !nameStr.toLowerCase().includes('1 litru')) ||
                   (nameStr.toLowerCase().includes('colectie')) ||
                   (nameStr.toLowerCase().includes('set') && !nameStr.toLowerCase().includes('1 litru') && !nameStr.toLowerCase().includes('250')) ||
                   nameStr.toLowerCase().includes('bundle');

  if (isBundle) {
    if (nameStr.toLowerCase().includes('mediterana')) {
      return 'https://media.primeratop.ro/products/1d836b69-844e-4f20-a46e-fac43187cb09/4sjtskt2rru_1789913841817.webp';
    }
    return BUNDLE_DEFAULT_IMAGE;
  }

  // 1. If explicit variant image or item image is provided and valid (ignore erroneous bundle covers on single bottles)
  const explicitImage = item.selectedVariant?.image || item.image;
  if (explicitImage && typeof explicitImage === 'string' && explicitImage.trim().length > 0) {
    const isFalseBundle = !isBundle && (explicitImage.includes('coperta_gourmet') || explicitImage.includes('coperta_mediterana'));
    if (!isFalseBundle) {
      if (explicitImage.startsWith('http://') || explicitImage.startsWith('https://')) {
        if (!explicitImage.includes('buwvlmuvutfuvtxngqoi.supabase.co')) {
          return explicitImage;
        }
      } else if (explicitImage.startsWith('/')) {
        return `https://primeratop.ro${explicitImage}`;
      }
    }
  }

  // 2. Keyword matching for olive varieties & flavors
  const searchStr = `${variantStr} ${nameStr}`.toLowerCase();
  for (const [keyword, url] of Object.entries(OLIVE_FLAVOR_IMAGES)) {
    if (searchStr.includes(keyword)) {
      return url;
    }
  }

  // 3. Fallback to main_image or default product image
  if (item.main_image) {
    if (item.main_image.startsWith('http://') || item.main_image.startsWith('https://')) {
      if (!item.main_image.includes('buwvlmuvutfuvtxngqoi.supabase.co')) {
        return item.main_image;
      }
    } else if (item.main_image.startsWith('/')) {
      return `https://primeratop.ro${item.main_image}`;
    }
  }

  return DEFAULT_PRODUCT_IMAGE;
}
