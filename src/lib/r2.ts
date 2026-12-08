import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
export const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'wevino-media';
export const R2_PUBLIC_URL = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || 'https://media.wevino.be').replace(/\/+$/, '');
export const isR2Configured = Boolean(R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY);

if (!isR2Configured) {
  console.warn('[R2 STORAGE] Cloudflare R2 credentials are not fully configured in environment variables.');
}

const KNOWN_R2_PREFIXES = [
  'products/',
  'blog/',
  'videos/',
  'promotie/',
  'campaigns/',
  'guides/',
  'reviews/',
  'images/',
];

export function extractR2Key(urlOrKey: string): string | null {
  if (!urlOrKey || typeof urlOrKey !== 'string') return null;
  const trimmed = urlOrKey.trim().split('#')[0].split('?')[0];
  if (!trimmed) return null;

  let rawKey: string | null = null;
  if (trimmed.startsWith(`${R2_PUBLIC_URL}/`)) {
    rawKey = trimmed.slice(R2_PUBLIC_URL.length + 1);
  } else if (trimmed.includes('media.wevino.be/')) {
    rawKey = trimmed.split('media.wevino.be/')[1] || null;
  } else if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('/')) {
    const clean = trimmed.replace(/^\/+/, '');
    if (KNOWN_R2_PREFIXES.some((p) => clean.startsWith(p))) {
      rawKey = clean;
    }
  }

  if (!rawKey) return null;
  const cleanRaw = rawKey.replace(/^\/+/, '');
  try {
    return decodeURIComponent(cleanRaw);
  } catch {
    return cleanRaw;
  }
}

/**
 * Cloudflare R2 Client (S3-compatible API)
 */
export const r2Client = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID || '',
    secretAccessKey: R2_SECRET_ACCESS_KEY || '',
  },
});

/**
 * Returns the public CDN URL for an object key stored in R2
 */
export function getR2PublicUrl(key: string): string {
  const cleanKey = key.replace(/^\/+/, '');
  return `${R2_PUBLIC_URL}/${cleanKey}`;
}

/**
 * Generates a presigned URL allowing the browser to directly PUT a file into R2
 * This eliminates Vercel serverless function execution time and bandwidth costs!
 */
export async function getR2SignedUploadUrl(
  key: string,
  contentType: string,
  expiresInSeconds = 300 // 5 minutes default
): Promise<{ signedUrl: string; publicUrl: string; key: string }> {
  const cleanKey = key.replace(/^\/+/, '');

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: cleanKey,
    ContentType: contentType,
  });

  const signedUrl = await getSignedUrl(r2Client, command, {
    expiresIn: expiresInSeconds,
  });

  return {
    signedUrl,
    publicUrl: getR2PublicUrl(cleanKey),
    key: cleanKey,
  };
}

/**
 * Upload a buffer or stream directly to R2 from the server
 */
export async function uploadBufferToR2(
  key: string,
  buffer: Buffer | Uint8Array,
  contentType: string,
  cacheControl = 'public, max-age=31536000, immutable'
) {
  const cleanKey = key.replace(/^\/+/, '');

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: cleanKey,
    Body: buffer,
    ContentType: contentType,
    CacheControl: cacheControl,
  });

  await r2Client.send(command);

  return {
    key: cleanKey,
    publicUrl: getR2PublicUrl(cleanKey),
  };
}

/**
 * Delete an object from R2
 */
export async function deleteFromR2(key: string) {
  let cleanKey = key.replace(/^\/+/, '');
  try {
    cleanKey = decodeURIComponent(cleanKey);
  } catch {
    // keep cleanKey as-is if already decoded or malformed
  }

  const command = new DeleteObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: cleanKey,
  });

  return await r2Client.send(command);
}

/**
 * List objects stored in R2 (supports pagination)
 */
export async function listR2Objects(
  prefix?: string
): Promise<Array<{ key: string; size: number; lastModified?: Date }>> {
  const results: Array<{ key: string; size: number; lastModified?: Date }> = [];
  let continuationToken: string | undefined;

  do {
    const command = new ListObjectsV2Command({
      Bucket: R2_BUCKET_NAME,
      Prefix: prefix,
      ContinuationToken: continuationToken,
    });
    const res = await r2Client.send(command);
    for (const item of res.Contents || []) {
      if (item.Key) {
        results.push({
          key: item.Key,
          size: item.Size ?? 0,
          lastModified: item.LastModified,
        });
      }
    }
    continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (continuationToken);

  return results;
}
