'use server';

import { supabaseAdmin } from '@/lib/supabase-admin';
import { isAdminAuthorized } from './admin-auth';
import { sendReviewEmail } from '@/lib/resend-service';

export async function sendReviewRequestAction(orderId: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: 'Unauthorized' };

  try {
    // 1. Fetch order details from DB (support both UUID and WEVINO-xxxx)
    const safeOrderId = String(orderId || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(safeOrderId);
    let query = supabaseAdmin.from('orders').select('*');
    if (isUuid) {
      query = query.eq('id', safeOrderId);
    } else if (safeOrderId) {
      query = query.or(`payment_intent_id.eq.${safeOrderId},receipt_url.ilike.%${safeOrderId}%`);
    } else {
      throw new Error("Order not found.");
    }
    const { data: order, error } = await query.maybeSingle();

    if (error || !order) {
      console.error("Error fetching order:", error);
      throw new Error("Order not found.");
    }

    // 2. Format orderData for the email template
    // The sendReviewEmail expects orderData to have: id, locale, customer.name, items
    const orderData = {
      id: order.receipt_url?.match(/(?:WEVINO|ORD)-[A-Za-z0-9-]+/)?.[0] || order.payment_intent_id || order.id,
      locale: order.locale || 'fr',
      customer: {
        name: order.customer_name || 'WeVino Customer'
      },
      items: typeof order.items === 'string' ? JSON.parse(order.items) : (order.items || [])
    };

    // 3. Send email via Resend
    const customerEmail = order.customer_email;
    if (!customerEmail) {
      throw new Error("Customer does not have a valid email address.");
    }

    await sendReviewEmail(customerEmail, orderData);

    return { success: true };
  } catch (error: any) {
    console.error("sendReviewRequestAction failed:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteOrderAction(orderId: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: 'Unauthorized' };

  try {
    const safeOrderId = String(orderId || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(safeOrderId);
    let query = supabaseAdmin.from('orders').delete();
    if (isUuid) {
      query = query.eq('id', safeOrderId);
    } else if (safeOrderId) {
      query = query.or(`payment_intent_id.eq.${safeOrderId},receipt_url.ilike.%${safeOrderId}%`);
    } else {
      throw new Error("Invalid order ID.");
    }
    const { error } = await query;

    if (error) {
      console.error("Error deleting order:", error);
      throw new Error("Error deleting order.");
    }

    return { success: true };
  } catch (error: any) {
    console.error("deleteOrderAction failed:", error);
    return { success: false, error: error.message };
  }
}

export async function updateOrderShippingAction(
  orderId: string,
  data: {
    customerFirstName?: string;
    customerLastName?: string;
    customerPhone?: string;
    customerEmail?: string;
    addrLine1?: string;
    addrLine2?: string;
    addrCity?: string;
    addrZip?: string;
    addrCountry?: string;
  }
) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: 'Unauthorized' };

  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);
    const updatePayload: Record<string, any> = {};

    if (data.customerFirstName !== undefined) updatePayload.customer_firstname = data.customerFirstName.trim();
    if (data.customerLastName !== undefined) updatePayload.customer_lastname = data.customerLastName.trim();
    if (data.customerPhone !== undefined) updatePayload.customer_phone = data.customerPhone.trim();
    if (data.customerEmail !== undefined) updatePayload.customer_email = data.customerEmail.trim();
    if (data.addrLine1 !== undefined) updatePayload.addr_line1 = data.addrLine1.trim();
    if (data.addrLine2 !== undefined) updatePayload.addr_line2 = data.addrLine2.trim();
    if (data.addrCity !== undefined) updatePayload.addr_city = data.addrCity.trim();
    if (data.addrZip !== undefined) updatePayload.addr_zip = data.addrZip.trim();
    // Order country is locked so shipping rates and routes are not invalidated

    let query = supabaseAdmin.from('orders').update(updatePayload);
    if (isUuid) {
      query = query.eq('id', orderId);
    } else {
      const safeRef = orderId.replace(/[^a-zA-Z0-9_-]/g, '');
      if (!safeRef) throw new Error('Invalid order reference.');
      query = query.or(`payment_intent_id.eq.${safeRef},receipt_url.ilike.%${safeRef}%`);
    }

    const { error } = await query;
    if (error) {
      console.error("Error updating order shipping:", error);
      throw new Error(error.message || "Error updating order shipping details.");
    }

    return { success: true };
  } catch (error: any) {
    console.error("updateOrderShippingAction failed:", error);
    return { success: false, error: error.message };
  }
}

export async function updateOrderStatusAction(orderId: string, status: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: 'Unauthorized' };

  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);
    let query = supabaseAdmin.from('orders').update({ 
      status, 
      updated_at: new Date().toISOString() 
    });

    if (isUuid) {
      query = query.eq('id', orderId);
    } else {
      const safeRef = orderId.replace(/[^a-zA-Z0-9_-]/g, '');
      if (!safeRef) throw new Error('Invalid order reference.');
      query = query.or(`payment_intent_id.eq.${safeRef},receipt_url.ilike.%${safeRef}%`);
    }

    const { error } = await query;
    if (error) {
      console.error("Error updating order status:", error);
      throw new Error(error.message || "Error updating order status.");
    }

    return { success: true };
  } catch (error: any) {
    console.error("updateOrderStatusAction failed:", error);
    return { success: false, error: error.message };
  }
}



export async function updateOrderCarrierAction(orderId: string, carrierId: string) {
  const isAuthorized = await isAdminAuthorized();
  if (!isAuthorized) return { success: false, error: 'Unauthorized' };

  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);
    let query = supabaseAdmin.from('orders').update({ carrier_id: carrierId });
    if (isUuid) {
      query = query.eq('id', orderId);
    } else {
      const safeRef = orderId.replace(/[^a-zA-Z0-9_-]/g, '');
      if (!safeRef) throw new Error('Invalid order reference.');
      query = query.or(`payment_intent_id.eq.${safeRef},receipt_url.ilike.%${safeRef}%`);
    }

    const { error } = await query;
    if (error) throw error;
    
    return { success: true };
  } catch (error: any) {
    console.error("updateOrderCarrierAction failed:", error);
    return { success: false, error: error.message };
  }
}
