import { supabaseAdmin } from "@/lib/supabase-admin";

/**
 * Server-only helper (NOT a public Server Action) that closes any pending
 * checkout sessions once an order is placed or paid so abandoned-cart recovery
 * emails are never sent to buyers.
 */
export async function completeCheckoutSession(
  paymentIntentId: string | null,
  email?: string,
  restoredSessionId?: string | null
) {
  try {
    if (!paymentIntentId && !email && !restoredSessionId) {
      return { success: false, error: "Session identifier is required" };
    }

    const nowIso = new Date().toISOString();

    if (restoredSessionId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(restoredSessionId.trim())) {
      await supabaseAdmin
        .from("checkout_sessions")
        .update({ status: "recovered", updated_at: nowIso })
        .eq("id", restoredSessionId.trim());
    }

    let query = supabaseAdmin
      .from("checkout_sessions")
      .update({ status: "completed", updated_at: nowIso });

    if (paymentIntentId) {
      query = query.eq("payment_intent_id", paymentIntentId);
    } else if (email) {
      query = query
        .eq("email", email.trim().toLowerCase())
        .in("status", ["initiated", "abandoned"]);
    }

    const { error } = await query;
    if (error) throw error;

    console.log(
      `✅ [completeCheckoutSession] Session closed: ID=${paymentIntentId}, Email=${email}, Restored=${restoredSessionId || "-"}`
    );
    return { success: true };
  } catch (error: any) {
    console.error("❌ [completeCheckoutSession] Error:", error?.message || error);
    return { success: false, error: error?.message || "Failed to close session" };
  }
}
