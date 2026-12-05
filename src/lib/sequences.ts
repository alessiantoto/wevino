import { supabaseAdmin } from './supabase-admin';

/**
 * Fetches the next sequential order number from the database and formats it.
 * Format: {PREFIX}-0003-DDMMYY
 * Prefix is configurable via store_settings key 'order_prefix' (default: PRIMERA)
 * Stores and increments the last order sequence number in `store_settings` (key: 'order_counter').
 */
export async function getOrderPrefix(): Promise<string> {
  try {
    const { data } = await supabaseAdmin
      .from('store_settings')
      .select('value')
      .eq('key', 'order_prefix')
      .maybeSingle();
    return (data?.value as string)?.trim().toUpperCase() || 'PRIMERA';
  } catch {
    return 'PRIMERA';
  }
}

export async function getNextOrderNumber(): Promise<string> {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = String(now.getFullYear()).slice(-2);
  const dateSuffix = `${day}${month}${year}`;

  const PREFIX = await getOrderPrefix();

  try {
    // 0. Try atomic database RPC function first if created in Supabase SQL editor
    const { data: rpcData, error: rpcError } = await supabaseAdmin.rpc('increment_invoice_counter');
    if (!rpcError && rpcData) {
      const paddedNumber = String(Number(rpcData)).padStart(4, '0');
      return `${PREFIX}-${paddedNumber}-${dateSuffix}`;
    }

    // 1. Fallback: Fetch current counter from store_settings
    const { data: row, error: fetchError } = await supabaseAdmin
      .from('store_settings')
      .select('value')
      .eq('key', 'order_counter')
      .maybeSingle();

    let currentNumber = 0;

    if (!fetchError && row?.value) {
      const val = row.value;
      currentNumber = typeof val === 'number' 
        ? val 
        : Number(val.last_number || val.counter || 0);
    }

    // 2. If counter is not initialized yet, initialize from the count of existing orders
    if (currentNumber === 0) {
      const { count } = await supabaseAdmin
        .from('orders')
        .select('*', { count: 'exact', head: true });
      currentNumber = count || 0;
    }

    const nextNumber = currentNumber + 1;

    // 3. Persist the incremented counter back to store_settings
    const { error: upsertError } = await supabaseAdmin
      .from('store_settings')
      .upsert({
        key: 'order_counter',
        value: {
          last_number: nextNumber,
          updated_at: new Date().toISOString()
        }
      });

    if (upsertError) {
      console.warn('⚠️ [SEQUENCES] Could not upsert order_counter to store_settings:', upsertError);
    }

    const paddedNumber = String(nextNumber).padStart(4, '0');
    return `${PREFIX}-${paddedNumber}-${dateSuffix}`;
  } catch (err) {
    console.error('❌ [SEQUENCES] Fatal error generating sequential order number:', err);
    // Fallback based on timestamp seconds so it remains unique
    const tsFallback = String(Math.floor(Date.now() / 1000)).slice(-4);
    return `${PREFIX}-${tsFallback}-${dateSuffix}`;
  }
}
