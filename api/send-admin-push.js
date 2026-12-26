import webpush from 'web-push';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ sent: 0, error: 'Method not allowed' });
  }

  const vapidPublicKey =
    process.env.VAPID_PUBLIC_KEY || process.env.VITE_VAPID_PUBLIC_KEY;
  const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
  const vapidSubject =
    process.env.VAPID_SUBJECT || 'mailto:cebuplumbingservicesandsupply@gmail.com';
  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseSecretKey =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!vapidPublicKey || !vapidPrivateKey || !supabaseUrl || !supabaseSecretKey) {
    return res.status(200).json({
      sent: 0,
      error: 'Server push environment variables are not configured on Vercel.',
    });
  }

  try {
    webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const payload = JSON.stringify({
      title: String(body.title || 'Cebu Plumbing Notification').slice(0, 120),
      body: String(body.body || 'Open the Admin Dashboard to view details.').slice(0, 240),
      url: String(body.url || '/admin/dashboard'),
      tag: String(body.tag || `cebu-plumbing-${Date.now()}`),
      type: String(body.type || 'general'),
    });

    const supabase = createClient(supabaseUrl, supabaseSecretKey);
    const { data: subs, error: subsErr } = await supabase
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth');

    if (subsErr) {
      return res.status(200).json({ sent: 0, error: subsErr.message });
    }
    if (!subs || subs.length === 0) {
      return res.status(200).json({ sent: 0, removed: 0 });
    }

    let sent = 0;
    const expiredIds = [];

    await Promise.all(
      subs.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            payload,
            {
              TTL: 86400,
              urgency: 'high',
            }
          );
          sent += 1;
        } catch (err) {
          const status = err?.statusCode;
          if (status === 404 || status === 410) {
            expiredIds.push(sub.id);
          }
        }
      })
    );

    if (expiredIds.length > 0) {
      await supabase.from('push_subscriptions').delete().in('id', expiredIds);
    }

    return res.status(200).json({ sent, removed: expiredIds.length });
  } catch (err) {
    return res.status(500).json({
      sent: 0,
      error: err?.message || 'Push delivery failed.',
    });
  }
}
