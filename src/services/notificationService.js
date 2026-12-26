import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { detectDeviceCapabilities } from '../lib/notificationSound';

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY || '';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isVapidConfigured() {
  return Boolean(VAPID_PUBLIC_KEY && VAPID_PUBLIC_KEY.trim().length > 20);
}

export async function registerNotificationServiceWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return { registration: null, error: 'Service Workers are not supported on this browser.' };
  }
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    return { registration, error: null };
  } catch (err) {
    return { registration: null, error: err?.message || 'Failed to register service worker.' };
  }
}

export async function getCurrentPushSubscription() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const reg = await navigator.serviceWorker.getRegistration('/sw.js');
    if (!reg || !reg.pushManager) return null;
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

/**
 * Requests browser notification permission ONLY when called from a button click,
 * subscribes to Web Push (when VAPID key is configured), and saves to Supabase.
 */
export async function enableAdminPushNotifications(adminUserId) {
  const caps = detectDeviceCapabilities();
  if (!caps.supportsNotificationApi) {
    return {
      success: false,
      error: caps.isIOS
        ? 'On iPhone/iPad, tap Share → Add to Home Screen first, then open the installed app to enable notifications.'
        : 'Notifications are not supported in this browser.',
    };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return {
      success: false,
      error:
        permission === 'denied'
          ? 'Notification permission was denied. Please allow notifications in your browser site settings.'
          : 'Notification permission was dismissed.',
    };
  }

  const { registration, error: swErr } = await registerNotificationServiceWorker();
  if (swErr || !registration) {
    return { success: false, error: swErr || 'Service worker unavailable.' };
  }

  if (!isVapidConfigured()) {
    return {
      success: true,
      pushSubscribed: false,
      message:
        'Browser notifications enabled! Add VITE_VAPID_PUBLIC_KEY to enable background Web Push when the browser is closed.',
    };
  }

  if (!registration.pushManager) {
    return {
      success: false,
      error: 'PushManager is not supported on this browser.',
    };
  }

  try {
    // Wait until the service worker is fully active before subscribing to PushManager
    const activeReg = (await navigator.serviceWorker.ready) || registration;
    let subscription = await activeReg.pushManager.getSubscription();
    if (!subscription) {
      subscription = await activeReg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY.trim()),
      });
    }

    const json = subscription.toJSON();
    if (isSupabaseConfigured && supabase && json.endpoint && json.keys?.p256dh && json.keys?.auth) {
      const { error: dbErr } = await supabase.from('push_subscriptions').upsert(
        [
          {
            admin_user_id: adminUserId || null,
            endpoint: json.endpoint,
            p256dh: json.keys.p256dh,
            auth: json.keys.auth,
            device_name: caps.environmentLabel,
            updated_at: new Date().toISOString(),
          },
        ],
        { onConflict: 'endpoint' }
      );
      if (dbErr) {
        return { success: false, error: dbErr.message };
      }
    }

    return {
      success: true,
      pushSubscribed: true,
      message: 'Push notifications are enabled and registered for this device.',
    };
  } catch (err) {
    const raw = err?.message || '';
    if (raw.toLowerCase().includes('push service error')) {
      return {
        success: false,
        error:
          'Browser push service was blocked (common on Brave if "Use Google services for push messaging" is OFF in brave://settings/privacy, or when using Incognito/VPN). Real-time notifications & sound still work while the Admin tab is open, or try standard Chrome/Edge.',
      };
    }
    return {
      success: false,
      error: raw || 'Failed to subscribe to Web Push notifications.',
    };
  }
}

export async function disableAdminPushNotifications() {
  try {
    const sub = await getCurrentPushSubscription();
    if (sub) {
      const endpoint = sub.endpoint;
      await sub.unsubscribe();
      if (isSupabaseConfigured && supabase && endpoint) {
        await supabase.from('push_subscriptions').delete().eq('endpoint', endpoint);
      }
    }
    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: err?.message || 'Failed to disable push notifications.' };
  }
}

/**
 * Displays a local browser/service-worker notification (used for Test Notification
 * and foreground/background-tab fallback).
 */
export async function showLocalSystemNotification({ title, body, url = '/admin/dashboard', tag }) {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  try {
    const reg = await navigator.serviceWorker?.getRegistration('/sw.js');
    if (reg && typeof reg.showNotification === 'function') {
      await reg.showNotification(title, {
        body,
        icon: '/favicon.png',
        badge: '/favicon.png',
        tag: tag || `cebu-plumbing-${Date.now()}`,
        vibrate: [300, 150, 300, 150, 500],
        data: { url },
      });
      return true;
    }
    new Notification(title, { body, icon: '/favicon.png', tag });
    return true;
  } catch {
    return false;
  }
}

/**
 * Invokes the Supabase Edge Function `send-admin-push` to deliver background Web Push
 * alerts to all subscribed admin devices. Never throws or breaks customer submissions.
 */
export async function triggerServerAdminPush({ title, body, url, tag, type }) {
  try {
    const res = await fetch('/api/send-admin-push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, body, url, tag, type }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { data: null, error: data?.error || `HTTP ${res.status}` };
    }
    return { data, error: data?.error || null };
  } catch (err) {
    return { data: null, error: err?.message || 'Push request failed.' };
  }
}

/* ==================== NOTIFICATION HISTORY CRUD ==================== */

export async function listAdminNotifications(limit = 50) {
  if (!isSupabaseConfigured || !supabase) {
    return { data: [], error: null };
  }
  const { data, error } = await supabase
    .from('admin_notifications')
    .select('id, type, title, message, target_url, reference_id, is_read, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) return { data: [], error: error.message };
  return { data: data || [], error: null };
}

export async function markAdminNotificationRead(id) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  const { error } = await supabase
    .from('admin_notifications')
    .update({ is_read: true })
    .eq('id', id);
  return { error: error?.message || null };
}

export async function markAllAdminNotificationsRead() {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  const { error } = await supabase
    .from('admin_notifications')
    .update({ is_read: true })
    .eq('is_read', false);
  return { error: error?.message || null };
}

export async function deleteAdminNotification(id) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  const { error } = await supabase
    .from('admin_notifications')
    .delete()
    .eq('id', id);
  return { error: error?.message || null };
}
