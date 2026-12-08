import { supabaseAdmin, isSupabaseAdminConfigured } from "@/lib/supabase-admin";
import { revalidateTag } from "next/cache";

export interface StockReservationItem {
  id: string;
  name?: string;
  quantity: number;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function aggregateItems(items: StockReservationItem[]): StockReservationItem[] {
  const map = new Map<string, StockReservationItem>();
  for (const raw of items) {
    const qty = Math.max(0, Math.floor(Number(raw.quantity) || 0));
    if (!raw.id || qty <= 0) continue;
    const key = String(raw.id);
    const prev = map.get(key);
    if (prev) {
      prev.quantity += qty;
    } else {
      map.set(key, { id: key, name: raw.name, quantity: qty });
    }
  }
  return Array.from(map.values());
}

/**
 * Atomically reserves/decrements stock for all items in an order.
 * Uses DB RPC `reserve_product_stock` if available, and falls back cleanly
 * to per-item optimistic CAS updates with full automatic rollback on failure.
 */
export async function reserveOrderStock(
  rawItems: StockReservationItem[]
): Promise<{ ok: true; reserved: StockReservationItem[] } | { ok: false; error: string }> {
  const items = aggregateItems(rawItems);
  if (!isSupabaseAdminConfigured || items.length === 0) {
    return { ok: true, reserved: [] };
  }

  const uuidItems = items.filter((i) => UUID_REGEX.test(i.id));
  if (uuidItems.length === 0) {
    return { ok: true, reserved: [] };
  }

  // Try atomic stored procedure first
  const { data: rpcOk, error: rpcErr } = await supabaseAdmin.rpc("reserve_product_stock", {
    items_payload: uuidItems.map((i) => ({ id: i.id, quantity: i.quantity })),
  });

  if (!rpcErr) {
    if (rpcOk === true) {
      try {
        revalidateTag("products", "max");
      } catch {
        // Ignore outside request lifecycle
      }
      return { ok: true, reserved: uuidItems };
    }
    return { ok: false, error: "Stock insuffisant pour une ou plusieurs cuvées." };
  }

  // Fallback: optimistic CAS per item with rollback if RPC is not yet installed
  const reservedSoFar: StockReservationItem[] = [];

  for (const item of uuidItems) {
    let success = false;
    let lastErrorMsg = "Stock insuffisant.";

    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: prod, error: fetchErr } = await supabaseAdmin
        .from("products")
        .select("id, stock_quantity, is_active, name")
        .eq("id", item.id)
        .maybeSingle();

      if (fetchErr || !prod) {
        lastErrorMsg = `Produit introuvable en stock (${item.name || item.id}).`;
        break;
      }

      if (prod.is_active === false) {
        lastErrorMsg = `${item.name || "Cuvée"} n'est plus disponible.`;
        break;
      }

      const currentStock = Number(prod.stock_quantity ?? 0);
      if (currentStock < item.quantity) {
        lastErrorMsg =
          currentStock <= 0
            ? `${item.name || "Cuvée"} est en rupture de stock.`
            : `Stock insuffisant pour ${item.name || "cette cuvée"} (${currentStock} disponible(s)).`;
        break;
      }

      const nextStock = currentStock - item.quantity;
      const { data: updatedRows, error: updateErr } = await supabaseAdmin
        .from("products")
        .update({ stock_quantity: nextStock, updated_at: new Date().toISOString() })
        .eq("id", item.id)
        .eq("stock_quantity", currentStock)
        .select("id");

      if (!updateErr && Array.isArray(updatedRows) && updatedRows.length === 1) {
        success = true;
        break;
      }
    }

    if (!success) {
      if (reservedSoFar.length > 0) {
        await releaseOrderStock(reservedSoFar);
      }
      return { ok: false, error: lastErrorMsg };
    }

    reservedSoFar.push(item);
  }

  try {
    revalidateTag("products", "max");
  } catch {
    // Ignore outside request lifecycle
  }
  return { ok: true, reserved: reservedSoFar };
}

/**
 * Releases previously reserved stock when an order fails, cancels, or expires.
 */
export async function releaseOrderStock(rawItems: StockReservationItem[]): Promise<void> {
  const items = aggregateItems(rawItems).filter((i) => UUID_REGEX.test(i.id));
  if (!isSupabaseAdminConfigured || items.length === 0) return;

  const { error: rpcErr } = await supabaseAdmin.rpc("release_product_stock", {
    items_payload: items.map((i) => ({ id: i.id, quantity: i.quantity })),
  });

  if (!rpcErr) {
    try {
      revalidateTag("products", "max");
    } catch {
      // Ignore outside request lifecycle
    }
    return;
  }

  for (const item of items) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: prod } = await supabaseAdmin
        .from("products")
        .select("id, stock_quantity")
        .eq("id", item.id)
        .maybeSingle();

      if (!prod) break;
      const currentStock = Number(prod.stock_quantity ?? 0);
      const { data: updatedRows } = await supabaseAdmin
        .from("products")
        .update({
          stock_quantity: currentStock + item.quantity,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id)
        .eq("stock_quantity", currentStock)
        .select("id");

      if (Array.isArray(updatedRows) && updatedRows.length === 1) break;
    }
  }

  try {
    revalidateTag("products", "max");
  } catch {
    // Ignore outside request lifecycle
  }
}

/**
 * Atomically claims one use of a coupon respecting `usage_limit`.
 */
export async function claimCouponUsage(couponId: string): Promise<boolean> {
  if (!isSupabaseAdminConfigured || !couponId) return false;

  const { data: claimed, error: rpcErr } = await supabaseAdmin.rpc("claim_coupon_usage", {
    p_coupon_id: couponId,
  });

  if (!rpcErr) {
    return claimed === true;
  }

  // Optimistic CAS fallback if RPC is not deployed yet
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: coupon } = await supabaseAdmin
      .from("coupons")
      .select("id, is_active, usage_limit, used_count")
      .eq("id", couponId)
      .maybeSingle();

    if (!coupon || !coupon.is_active) return false;
    const used = Number(coupon.used_count ?? 0);
    if (coupon.usage_limit && used >= Number(coupon.usage_limit)) return false;

    const { data: updated } = await supabaseAdmin
      .from("coupons")
      .update({ used_count: used + 1 })
      .eq("id", couponId)
      .eq("used_count", used)
      .select("id");

    if (Array.isArray(updated) && updated.length === 1) return true;
  }
  return false;
}

/**
 * Decrements coupon `used_count` cleanly if an order using the coupon fails or is cancelled.
 */
export async function releaseCouponUsage(couponId: string): Promise<void> {
  if (!isSupabaseAdminConfigured || !couponId) return;

  const { error: rpcErr } = await supabaseAdmin.rpc("release_coupon_usage", {
    p_coupon_id: couponId,
  });
  if (!rpcErr) return;

  const { data: coupon } = await supabaseAdmin
    .from("coupons")
    .select("id, used_count")
    .eq("id", couponId)
    .maybeSingle();

  if (!coupon) return;
  const used = Number(coupon.used_count ?? 0);
  if (used <= 0) return;

  await supabaseAdmin
    .from("coupons")
    .update({ used_count: used - 1 })
    .eq("id", couponId)
    .eq("used_count", used);
}
