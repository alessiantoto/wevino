import { supabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase-admin";
import { getWeVinoFullConfig } from "@/lib/wevino-settings";

/**
 * Gets the global notification email for the store from Supabase settings.
 */
export async function getNotificationEmail(): Promise<string> {
  const cfg = await getWeVinoFullConfig();
  return cfg.notificationEmail;
}

/**
 * Updates the global notification email directly in Supabase store_settings.
 * Note: Callers from UI must invoke through an admin-authorized server action.
 */
export async function setNotificationEmail(email: string): Promise<boolean> {
  if (!isSupabaseAdminConfigured) {
    console.warn("[SETTINGS] Supabase admin not configured; notification_email not saved.");
    return false;
  }

  const normalized = String(email || "").trim().toLowerCase();
  if (!normalized || !normalized.includes("@")) {
    return false;
  }

  try {
    const { data: existingBiz } = await supabaseAdmin
      .from("store_settings")
      .select("value")
      .eq("key", "wevino_business_config")
      .maybeSingle();

    const updatedBiz = {
      ...(existingBiz?.value && typeof existingBiz.value === "object"
        ? existingBiz.value
        : {}),
      notificationEmail: normalized,
    };

    const [{ error: err1 }, { error: err2 }] = await Promise.all([
      supabaseAdmin.from("store_settings").upsert(
        {
          key: "notification_email",
          value: normalized,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      ),
      supabaseAdmin.from("store_settings").upsert(
        {
          key: "wevino_business_config",
          value: updatedBiz,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      ),
    ]);

    if (err1 || err2) {
      console.error("[SETTINGS] Failed saving notification_email:", err1 || err2);
      return false;
    }

    return true;
  } catch (error) {
    console.error("[SETTINGS] Failed saving notification email:", error);
    return false;
  }
}
