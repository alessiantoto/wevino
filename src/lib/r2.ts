import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
export const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'primeratop-media';
export const R2_PUBLIC_URL = process.env.NEXT_PUBLIC_R2_PUBLIC_URL || 'https://media.primeratop.ro';

if (!R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_ACCOUNT_ID) {
  console.warn('[R2 STORAGE] Cloudflare R2 credentials are not fully configured in environment variables.');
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
  const cleanKey = key.replace(/^\/+/, '');

  const command = new DeleteObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: cleanKey,
  });

  return await r2Client.send(command);
}
