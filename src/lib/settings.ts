import { Redis } from '@upstash/redis';

// Helper to check if Redis is configured
const isRedisConfigured = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);

const redis = isRedisConfigured 
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })
  : null;

/**
 * Gets the global notification email for the store.
 * Falls back to 'office@primeratop.ro' if not set or if storage is unavailable.
 */
export async function getNotificationEmail(): Promise<string> {
  const defaultEmail = "office@primeratop.ro";
  
  try {
    if (redis) {
      const email = await redis.get<string>('store:notification_email');
      return email || defaultEmail;
    }
    // TODO: Connect to Supabase when ready
    return defaultEmail;
  } catch (error) {
    console.error("❌ [SETTINGS] Failed to fetch notification email:", error);
    return defaultEmail;
  }
}

/**
 * Updates the global notification email.
 */
export async function setNotificationEmail(email: string): Promise<boolean> {
  try {
    if (redis) {
      await redis.set('store:notification_email', email);
      return true;
    }
    // TODO: Connect to Supabase when ready
    console.warn("⚠️ [SETTINGS] Redis not configured and Supabase not connected. Setting not saved.");
    return false;
  } catch (error) {
    console.error("❌ [SETTINGS] Failed to save notification email:", error);
    return false;
  }
}
