'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { isAdminAuthorized } from './admin-auth';
import { sendReturnConfirmationEmail } from '@/lib/resend-service';
import { rateLimiters, getClientIpFromHeaders, checkRateLimit } from '@/lib/ratelimit';
import { headers } from 'next/headers';

// For the public frontend form
export async function submitReturnRequest(formData: FormData) {
  try {
    // 🛡️ 1. Anti-Bot: Honeypot check (silently drop bots)
    const honeypot = ((formData.get('company_name') as string) || (formData.get('website') as string) || '').trim();
    if (honeypot) {
      console.warn(`🤖 [BOT DETECTED] Honeypot triggered in return form: ${honeypot}`);
      return { success: true };
    }

    // 🛡️ 2. Anti-Bot: Submission timing check (humans take at least 2.5s)
    const formLoadedAt = Number(formData.get('form_loaded_at') || 0);
    if (formLoadedAt > 0) {
      const elapsed = Date.now() - formLoadedAt;
      if (elapsed < 2000) {
        console.warn(`🤖 [BOT DETECTED] Return form submitted unnaturally fast (${elapsed}ms)`);
        return { success: true };
      }
    }

    // 🛡️ 3. Anti-Bot: Rate Limiting per IP
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.returns, ip, 'returns');
    if (!allowed) {
      return { 
        success: false, 
        error: 'You have submitted too many requests in a short time. Please wait a few minutes before trying again.' 
      };
    }

    // 🛡️ 4. Sanitize & Validate inputs
    const rawOrderId = ((formData.get('order_id') as string) || (formData.get('orderNumber') as string) || '').trim().replace(/^#/, '').slice(0, 50);
    const combinedName = `${formData.get('lastName') || ''} ${formData.get('firstName') || ''}`.trim();
    const name = ((formData.get('customer_name') as string) || combinedName || '').trim().slice(0, 100);
    const email = ((formData.get('customer_email') as string) || (formData.get('email') as string) || '').trim().toLowerCase().slice(0, 150);
    const phone = ((formData.get('customer_phone') as string) || (formData.get('phone') as string) || '').trim().slice(0, 30);
    const rawIban = ((formData.get('iban') as string) || '').trim();
    const reason = ((formData.get('reason') as string) || '').trim().slice(0, 1000);

    if (!rawOrderId || !name || !email) {
      return { success: false, error: 'All required fields must be filled in.' };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { success: false, error: 'Invalid email address.' };
    }

    // 5. Sanitize & Validate IBAN format if provided (International ISO 13616 standard)
    let cleanIban: string | null = null;
    if (rawIban) {
      const sanitized = rawIban.replace(/\s+/g, '').toUpperCase();
      const ibanRegex = /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/;
      if (!ibanRegex.test(sanitized)) {
        return {
          success: false,
          error: 'Invalid IBAN format. Please enter a valid SEPA / international IBAN.'
        };
      }
      cleanIban = sanitized;
    }

    // 2. Safe flexible search for order by number, receipt_url or UUID (prevent PostgREST filter injection)
    const safeOrderId = rawOrderId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 50);
    if (!safeOrderId) {
      return {
        success: false,
        error: 'Invalid order number.'
      };
    }

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(safeOrderId);

    let query = supabaseAdmin
      .from('orders')
      .select('id, customer_email, status, locale, payment_intent_id, receipt_url, total_amount');

    if (isUuid) {
      query = query.or(`id.eq.${safeOrderId},payment_intent_id.ilike.%${safeOrderId}%,receipt_url.ilike.%${safeOrderId}%`);
    } else {
      query = query.or(`id.eq.${safeOrderId},payment_intent_id.ilike.%${safeOrderId}%,receipt_url.ilike.%${safeOrderId}%`);
    }

    const { data: matchedOrders, error: orderError } = await query.limit(5);

    if (orderError || !matchedOrders || matchedOrders.length === 0) {
      return { 
        success: false, 
        error: 'Order not found. Please check your order number (format: WEVINO-XXXX-DDMMYY).' 
      };
    }

    // 3. Verify that the email matches the order
    const matchingOrder = matchedOrders.find(
      (o) => o.customer_email && o.customer_email.trim().toLowerCase() === email
    );

    if (!matchingOrder) {
      return { 
        success: false, 
        error: 'The email address does not match this order. Please use the email address used at checkout.' 
      };
    }

    // 4. Check if order is already returned or refunded
    if (matchingOrder.status === 'returned' || matchingOrder.status === 'refunded') {
      return { 
        success: false, 
        error: 'This order has already been registered as returned / refunded.' 
      };
    }

    // 5. Check if a return already exists for this order
    const { data: existingReturn } = await supabaseAdmin
      .from('returns')
      .select('id, status')
      .eq('order_id', matchingOrder.id)
      .maybeSingle();

    if (existingReturn) {
      return { 
        success: false, 
        error: 'A return request already exists for this order.' 
      };
    }

    // 6. Insert into returns table with real order UUID
    const { error: insertError } = await supabaseAdmin
      .from('returns')
      .insert([
        {
          order_id: matchingOrder.id,
          customer_name: name,
          customer_email: email,
          customer_phone: phone,
          iban: cleanIban,
          reason: reason,
          status: 'pending'
        }
      ]);

    if (insertError) {
      console.error('Error inserting return:', insertError);
      throw new Error('Internal error processing return request.');
    }

    // 7. Send confirmation email with human-readable WEVINO number
    try {
      const displayOrderId = matchingOrder.payment_intent_id?.startsWith('WEVINO-')
        ? matchingOrder.payment_intent_id
        : (matchingOrder.receipt_url?.match(/(?:WEVINO|ORD)-[A-Za-z0-9-]+/)?.[0] || rawOrderId);

      const rawLocale = String(matchingOrder.locale || '').toLowerCase();
      const locale = (['fr', 'nl', 'en', 'de'].includes(rawLocale) ? rawLocale : 'fr') as 'fr' | 'nl' | 'en' | 'de';
      await sendReturnConfirmationEmail(email, displayOrderId, name, locale as any);
    } catch (emailError) {
      console.error('Error sending return confirmation email:', emailError);
    }

    return { success: true };
  } catch (error: any) {
    console.error('submitReturnRequest error:', error);
    return { success: false, error: error.message || 'Unexpected error.' };
  }
}

// For the Admin Dashboard
export async function getAdminReturns() {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) throw new Error('Unauthorized');

  const { data, error } = await supabaseAdmin
    .from('returns')
    .select(`
      *,
      orders (
        id,
        payment_intent_id,
        receipt_url,
        total_amount,
        status,
        created_at
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching returns:', error);
    return [];
  }

  return data;
}

export async function updateReturnStatus(returnId: string, newStatus: string, orderId: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: 'Unauthorized' };

  try {
    // 1. Update return status
    const { error: updateError } = await supabaseAdmin
      .from('returns')
      .update({ status: newStatus })
      .eq('id', returnId);

    if (updateError) throw updateError;

    // 2. If it's refunded or marked as returned, update original order status in orders table to 'returned'
    if (newStatus === 'refunded' || newStatus === 'returned') {
      const { error: orderUpdateError } = await supabaseAdmin
        .from('orders')
        .update({ status: 'returned' })
        .eq('id', orderId);

      if (orderUpdateError) throw orderUpdateError;
    }

    return { success: true };
  } catch (error: any) {
    console.error('updateReturnStatus error:', error);
    return { success: false, error: error.message };
  }
}

