import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { toSafeErrorMessage } from '../lib/security';
import { triggerServerAdminPush } from './notificationService';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const INQUIRY_STATUSES = ['Pending', 'Contacted', 'Completed'];

/**
 * Saves a customer inquiry to Supabase (`inquiries` table) with status "Pending",
 * then triggers the server-side `notify-inquiry` Edge Function for email delivery.
 * Email failures are caught gracefully so the saved inquiry is never lost.
 */
export async function submitCustomerInquiry({
  customerName,
  contact,
  message,
  productId = null,
  productName = null,
}) {
  const cleanName = String(customerName || '').trim();
  const cleanContact = String(contact || '').trim();
  const cleanMessage = String(message || '').trim();

  if (!cleanName || !cleanContact || !cleanMessage) {
    return {
      success: false,
      error: 'Please fill in your name, phone number or email, and inquiry message.',
    };
  }

  if (!isSupabaseConfigured || !supabase) {
    return {
      success: false,
      error:
        'Supabase is not configured yet. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.',
    };
  }

  // Generate a unique UUID on the client so we have the inquiry ID even when
  // public visitors do not have SELECT permission on `inquiries` (strict RLS).
  const inquiryId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const createdAt = new Date().toISOString();

  // Only send product_id if it is a valid UUID (cart/package/service inquiries use non-UUID IDs)
  const safeProductId =
    typeof productId === 'string' && UUID_RE.test(productId.trim())
      ? productId.trim()
      : null;

  const { error: insertError } = await supabase.from('inquiries').insert([
    {
      id: inquiryId,
      customer_name: cleanName,
      contact: cleanContact,
      message: cleanMessage,
      status: 'Pending',
      product_id: safeProductId,
      product_name: productName || null,
      created_at: createdAt,
    },
  ]);

  if (insertError) {
    return {
      success: false,
      error: toSafeErrorMessage(
        insertError.message,
        'Unable to submit your inquiry right now. Please try again or call us directly.'
      ),
    };
  }

  // Trigger server-side email notification ONLY after successful DB insertion.
  // Never fail the customer's saved inquiry if email delivery encounters an issue.
  let emailSent = false;
  try {
    const { data: fnData } = await supabase.functions.invoke('notify-inquiry', {
      body: {
        id: inquiryId,
        customer_name: cleanName,
        contact: cleanContact,
        message: cleanMessage,
        product_name: productName || null,
        created_at: createdAt,
      },
    });
    emailSent = Boolean(fnData?.sent);
  } catch {
    emailSent = false;
  }

  // Trigger background Web Push notification for subscribed admin devices
  triggerServerAdminPush({
    type: 'inquiry',
    title: 'NEW CUSTOMER INQUIRY',
    body: productName
      ? `${cleanName} inquired about ${productName}.`
      : `${cleanName} submitted a new inquiry. Open the Admin Dashboard to view details.`,
    url: '/admin/inquiries',
    tag: `inquiry-${inquiryId}`,
  });

  return {
    success: true,
    inquiry: {
      id: inquiryId,
      customer_name: cleanName,
      contact: cleanContact,
      message: cleanMessage,
      status: 'Pending',
      created_at: createdAt,
    },
    emailSent,
  };
}

/**
 * Admin: Fetch all inquiries from Supabase (requires authenticated admin session).
 */
export async function fetchAllInquiries() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: 'Supabase is not configured.' };
  }

  const { data, error } = await supabase
    .from('inquiries')
    .select('id, customer_name, contact, message, status, product_name, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: data || [], error: null };
}

/**
 * Admin: Update an inquiry's status ('Pending' | 'Contacted' | 'Completed').
 */
export async function updateInquiryStatus(inquiryId, status) {
  if (!isSupabaseConfigured || !supabase) {
    return { success: false, error: 'Supabase is not configured.' };
  }

  if (!INQUIRY_STATUSES.includes(status)) {
    return { success: false, error: 'Invalid status value.' };
  }

  const { error } = await supabase
    .from('inquiries')
    .update({ status })
    .eq('id', inquiryId);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, error: null };
}

/**
 * Admin: Permanently delete an inquiry.
 */
export async function deleteInquiry(inquiryId) {
  if (!isSupabaseConfigured || !supabase) {
    return { success: false, error: 'Supabase is not configured.' };
  }

  const { error } = await supabase.from('inquiries').delete().eq('id', inquiryId);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, error: null };
}
