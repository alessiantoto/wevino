'use server';

import { createClient } from '@/utils/supabase/server';

export async function getPublicShippingRates() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('shipping_rates')
    .select('*')
    .order('country_code', { ascending: true })
    .order('shipping_type', { ascending: true })
    .order('max_weight', { ascending: true });

  if (error) {
    console.error('Error fetching public shipping rates:', error);
    return [];
  }

  return data;
}
