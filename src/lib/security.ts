import crypto from 'crypto';

export function getSigningSecret(): string {
  const secret =
    process.env.AUTH_COOKIE_SECRET ||
    process.env.CRON_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('AUTH_COOKIE_SECRET must be configured in production.');
    }
    return 'wevino-dev-fallback-secret';
  }
  return secret;
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function signScopedToken(purpose: string, value: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(`${purpose}:${value}`)
    .digest('hex');
}

export function verifyScopedToken(purpose: string, value: string, token: string): boolean {
  if (!token || typeof token !== 'string') return false;
  const expected = signScopedToken(purpose, value);
  return timingSafeEqualStrings(expected, token.trim());
}

const ALLOWED_IMAGE_MIMES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
};

const ALLOWED_IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif']);

export function validateImageUpload(
  file: File,
  maxBytes: number = 10 * 1024 * 1024
): { ext: string; contentType: string } {
  if (!file || typeof file.size !== 'number' || file.size <= 0) {
    throw new Error('Empty or invalid image file.');
  }
  if (file.size > maxBytes) {
    throw new Error(`Image exceeds ${(maxBytes / (1024 * 1024)).toFixed(0)} MB limit.`);
  }
  const mime = (file.type || '').toLowerCase();
  const rawExt = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (mime === 'image/svg+xml' || rawExt === 'svg' || rawExt === 'html' || rawExt === 'htm') {
    throw new Error('Unsupported file format.');
  }
  const safeExt = ALLOWED_IMAGE_MIMES[mime] || (ALLOWED_IMAGE_EXTS.has(rawExt) ? rawExt : '');
  if (!safeExt) {
    throw new Error('Unsupported image type. Allowed: JPG, PNG, WebP, AVIF, GIF.');
  }
  const contentType = ALLOWED_IMAGE_MIMES[mime] ? mime : `image/${safeExt === 'jpg' ? 'jpeg' : safeExt}`;
  return { ext: safeExt, contentType };
}

export function sanitizeFolderSegment(raw: string, fallback: string = 'uncategorized'): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '');
  return cleaned.length > 0 ? cleaned.slice(0, 64) : fallback;
}

export function isValidSafeImageUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
