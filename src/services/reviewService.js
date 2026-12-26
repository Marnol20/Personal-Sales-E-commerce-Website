import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { triggerServerAdminPush } from './notificationService';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeText(value) {
  return String(value || '')
    .replace(/[<>]/g, '')
    .trim();
}

export async function getApprovedBusinessReviews() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: null };
  }

  const { data, error } = await supabase
    .from('business_reviews')
    .select('id, customer_name, rating, comment, admin_reply, created_at')
    .eq('status', 'Approved')
    .order('created_at', { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }
  return { data: data || [], error: null };
}

export async function submitBusinessReview({ customerName, customerEmail, rating, comment }) {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: 'Database connection is not configured.' };
  }

  const cleanEmail = sanitizeText(customerEmail || '').toLowerCase();
  const cleanName = sanitizeText(customerName || '') || 'Anonymous Customer';
  const cleanComment = sanitizeText(comment || '');
  const numRating = Number(rating);

  if (!cleanEmail || !EMAIL_RE.test(cleanEmail)) {
    return { data: null, error: 'Please enter a valid email address.' };
  }
  if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
    return { data: null, error: 'Please select a star rating from 1 to 5.' };
  }
  if (cleanComment.length < 3) {
    return { data: null, error: 'Please write a short review message.' };
  }

  const { error } = await supabase.from('business_reviews').insert([
    {
      customer_name: cleanName,
      customer_email: cleanEmail,
      rating: numRating,
      comment: cleanComment,
      status: 'Pending',
      admin_reply: null,
    },
  ]);

  if (error) {
    return { data: null, error: error.message || 'Failed to submit review. Please try again.' };
  }

  // Trigger background Web Push notification for subscribed admin devices
  triggerServerAdminPush({
    type: 'review',
    title: 'NEW CUSTOMER REVIEW',
    body: `${cleanName} submitted a new ${numRating}-star review. Approval is required.`,
    url: '/admin/reviews',
    tag: `review-${Date.now()}`,
  });

  return { data: { submitted: true }, error: null };
}

export async function adminListBusinessReviews() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: 'Supabase is not configured.' };
  }

  const { data, error } = await supabase
    .from('business_reviews')
    .select('id, customer_name, customer_email, rating, comment, status, admin_reply, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }
  return { data: data || [], error: null };
}

export async function adminUpdateBusinessReview(id, updates) {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: 'Supabase is not configured.' };
  }

  const payload = {};
  if (updates.status !== undefined) {
    payload.status = updates.status;
  }
  if (updates.admin_reply !== undefined) {
    const trimmed = sanitizeText(updates.admin_reply || '');
    payload.admin_reply = trimmed.length > 0 ? trimmed : null;
  }

  const { data, error } = await supabase
    .from('business_reviews')
    .update(payload)
    .eq('id', id)
    .select('id, customer_name, customer_email, rating, comment, status, admin_reply, created_at')
    .single();

  if (error) {
    return { data: null, error: error.message };
  }
  return { data, error: null };
}

export async function adminDeleteBusinessReview(id) {
  if (!isSupabaseConfigured || !supabase) {
    return { error: 'Supabase is not configured.' };
  }

  const { error } = await supabase.from('business_reviews').delete().eq('id', id);
  if (error) {
    return { error: error.message };
  }
  return { error: null };
}
