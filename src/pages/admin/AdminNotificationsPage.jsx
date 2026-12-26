import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  BellOff,
  CheckCheck,
  CheckCircle2,
  ExternalLink,
  Info,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Smartphone,
  Star,
  Trash2,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdminNotifications } from '../../context/AdminNotificationContext';
import {
  detectDeviceCapabilities,
  isAudioUnlocked,
  playNotificationSound,
  stopNotificationSound,
  triggerNotificationVibration,
  unlockNotificationAudio,
} from '../../lib/notificationSound';
import {
  disableAdminPushNotifications,
  enableAdminPushNotifications,
  getCurrentPushSubscription,
  isVapidConfigured,
  showLocalSystemNotification,
  triggerServerAdminPush,
} from '../../services/notificationService';

export default function AdminNotificationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    loading,
    soundPlaying,
    prefs,
    updatePrefs,
    refreshNotifications,
    markRead,
    markAllRead,
    removeNotification,
  } = useAdminNotifications();

  const [tab, setTab] = useState('history'); // 'history' | 'settings'
  const [caps, setCaps] = useState(() => detectDeviceCapabilities());
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [audioReady, setAudioReady] = useState(() => isAudioUnlocked());
  const [busyPush, setBusyPush] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');

  const refreshDeviceStatus = async () => {
    setCaps(detectDeviceCapabilities());
    const sub = await getCurrentPushSubscription();
    setPushSubscribed(Boolean(sub));
    setAudioReady(isAudioUnlocked());
  };

  useEffect(() => {
    refreshDeviceStatus();
  }, []);

  const handleEnablePush = async () => {
    setBusyPush(true);
    setStatusMessage('');
    setStatusError('');
    const res = await enableAdminPushNotifications(user?.id);
    setBusyPush(false);
    await refreshDeviceStatus();
    if (!res.success) {
      setStatusError(res.error || 'Could not enable notifications.');
    } else {
      setStatusMessage(res.message || 'Notifications enabled.');
    }
  };

  const handleDisablePush = async () => {
    setBusyPush(true);
    setStatusMessage('');
    setStatusError('');
    const res = await disableAdminPushNotifications();
    setBusyPush(false);
    await refreshDeviceStatus();
    if (!res.success) {
      setStatusError(res.error || 'Could not disable push notifications.');
    } else {
      setStatusMessage('Push notifications disabled for this device.');
    }
  };

  const handleUnlockSound = async () => {
    setStatusError('');
    const ok = await unlockNotificationAudio();
    setAudioReady(ok);
    if (ok) {
      updatePrefs({ soundEnabled: true });
      await playNotificationSound('inquiry', { force: true });
      setStatusMessage(
        'Notification sound unlocked! Note: browser alerts respect your device volume and silent mode.'
      );
    } else {
      setStatusError('Could not unlock audio in this browser.');
    }
  };

  const handleTestSound = async (type) => {
    setStatusError('');
    await unlockNotificationAudio();
    setAudioReady(isAudioUnlocked());
    const played = await playNotificationSound(type, { force: true });
    if (!played) {
      setStatusError('Audio playback was blocked. Click "Enable Notification Sound" first.');
    }
    if (caps.supportsVibration && prefs.vibrationEnabled) {
      triggerNotificationVibration({ force: true });
    }
  };

  const handleTestNotification = async () => {
    setStatusMessage('');
    setStatusError('');
    await unlockNotificationAudio();
    setAudioReady(isAudioUnlocked());

    if (prefs.soundEnabled) {
      await playNotificationSound('inquiry', { force: true });
    }
    if (caps.supportsVibration && prefs.vibrationEnabled) {
      triggerNotificationVibration({ force: true });
    }

    const shown = await showLocalSystemNotification({
      title: 'CEBU PLUMBING – TEST NOTIFICATION',
      body: 'Real-time admin notifications are working on this device.',
      url: '/admin/notifications',
      tag: 'cebu-plumbing-test',
    });

    if (shown) {
      setStatusMessage('Local test notification sent! Now testing server Web Push...');
    } else {
      setStatusError(
        'Browser notification permission is not granted yet. Click "Enable Notifications" first.'
      );
      return;
    }

    // Also test the actual server-side Edge Function (`send-admin-push`)
    const pushRes = await triggerServerAdminPush({
      type: 'system',
      title: 'CEBU PLUMBING – SERVER PUSH TEST',
      body: 'Background Web Push from Supabase is working on this device!',
      url: '/admin/notifications',
      tag: `cebu-plumbing-server-test-${Date.now()}`,
    });

    if (pushRes?.error) {
      setStatusError(
        `Local notification worked, but Server Push failed: ${pushRes.error}. Make sure the "send-admin-push" Edge Function is deployed in Supabase with VAPID secrets and JWT Verification turned OFF.`
      );
    } else if (pushRes?.data?.sent > 0) {
      setStatusMessage(
        `Success! Server Web Push delivered to ${pushRes.data.sent} subscribed device(s).`
      );
    } else {
      setStatusError(
        'Server Push ran, but 0 devices were subscribed in Supabase `push_subscriptions`. Tap "Enable Notifications" on your phone first.'
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-navy-900 sm:text-2xl">
            Notifications &amp; Alerts
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time alerts for new customer inquiries and reviews, plus mobile
            push &amp; sound settings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {soundPlaying && (
            <button
              type="button"
              onClick={stopNotificationSound}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
            >
              <VolumeX className="h-3.5 w-3.5" />
              Stop Sound
            </button>
          )}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab('history')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'history'
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              History ({unreadCount} unread)
            </button>
            <button
              type="button"
              onClick={() => setTab('settings')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'settings'
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Settings &amp; Mobile Setup
            </button>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{statusMessage}</span>
        </div>
      )}
      {statusError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {statusError}
        </div>
      )}

      {tab === 'history' ? (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-bold text-navy-900">
              Notification History
            </h2>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all as read
                </button>
              )}
              <button
                type="button"
                onClick={refreshNotifications}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                />
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-14 text-center text-sm text-slate-500">
              No notifications yet. New customer inquiries and reviews will
              appear here automatically.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className={`flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center ${
                    n.is_read ? 'bg-white' : 'bg-sky-50/50'
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        n.type === 'review'
                          ? 'bg-amber-50 text-amber-600'
                          : 'bg-sky-100 text-sky-700'
                      }`}
                    >
                      {n.type === 'review' ? (
                        <Star className="h-4 w-4" />
                      ) : (
                        <MessageSquareText className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-extrabold uppercase tracking-wide text-navy-900">
                          {n.title}
                        </p>
                        {!n.is_read && (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                            Unread
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-slate-700">{n.message}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {new Date(n.created_at).toLocaleString('en-PH', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!n.is_read) await markRead(n.id);
                        navigate(n.target_url || '/admin/dashboard');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open
                    </button>
                    {!n.is_read && (
                      <button
                        type="button"
                        onClick={() => markRead(n.id)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Mark read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeNotification(n.id)}
                      className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100 cursor-pointer"
                      aria-label="Delete notification"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="space-y-6 lg:col-span-7">
            {/* Push Notifications Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-sky-600" />
                <h2 className="text-base font-bold text-navy-900">
                  Browser &amp; Background Push Notifications
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Receive system notifications on Android Chrome, Desktop, and
                installed iPhone Home Screen PWA even when the dashboard is in
                the background.
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={busyPush}
                  onClick={handleEnablePush}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-60 cursor-pointer"
                >
                  {busyPush ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Bell className="h-4 w-4" />
                  )}
                  Enable Notifications
                </button>
                <button
                  type="button"
                  disabled={busyPush}
                  onClick={handleDisablePush}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <BellOff className="h-4 w-4" />
                  Disable Notifications
                </button>
                <button
                  type="button"
                  onClick={handleTestNotification}
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-semibold text-navy-900 hover:bg-sky-100 cursor-pointer"
                >
                  Test Notification
                </button>
              </div>
            </div>

            {/* Sound & Vibration Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Volume2 className="h-5 w-5 text-sky-600" />
                <h2 className="text-base font-bold text-navy-900">
                  Sound Alerts &amp; Vibration
                </h2>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <div>
                  <p className="text-xs font-bold text-navy-900">
                    Notification Sound Alerts
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Plays a distinct alert chime when a new inquiry or review
                    arrives while the dashboard is open.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updatePrefs({ soundEnabled: !prefs.soundEnabled })
                  }
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                    prefs.soundEnabled
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {prefs.soundEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <div>
                  <p className="text-xs font-bold text-navy-900">
                    Sound Repeat
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Play once or repeat once per new alert (never loops endlessly).
                  </p>
                </div>
                <select
                  value={prefs.repeatCount}
                  onChange={(e) =>
                    updatePrefs({ repeatCount: Number(e.target.value) })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900"
                >
                  <option value={1}>Play once</option>
                  <option value={2}>Play twice</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold text-navy-900">
                    <Vibrate className="h-3.5 w-3.5 text-sky-600" />
                    Vibration Pattern
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {caps.supportsVibration
                      ? 'Supported on this device (best-effort Android Chrome vibration).'
                      : 'Not supported on iPhone/iOS browsers or desktop devices.'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!caps.supportsVibration}
                  onClick={() =>
                    updatePrefs({ vibrationEnabled: !prefs.vibrationEnabled })
                  }
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${
                    !caps.supportsVibration
                      ? 'cursor-not-allowed bg-slate-200 text-slate-400'
                      : prefs.vibrationEnabled
                      ? 'bg-emerald-600 text-white cursor-pointer'
                      : 'bg-slate-200 text-slate-700 cursor-pointer'
                  }`}
                >
                  {!caps.supportsVibration
                    ? 'Unsupported'
                    : prefs.vibrationEnabled
                    ? 'ON'
                    : 'OFF'}
                </button>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleUnlockSound}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  {audioReady ? 'Sound Unlocked' : 'Enable Notification Sound'}
                </button>
                <button
                  type="button"
                  onClick={() => handleTestSound('inquiry')}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                >
                  Test Inquiry Sound
                </button>
                <button
                  type="button"
                  onClick={() => handleTestSound('review')}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                >
                  Test Review Sound
                </button>
                <button
                  type="button"
                  onClick={stopNotificationSound}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <VolumeX className="h-3.5 w-3.5" />
                  Stop Sound
                </button>
              </div>
            </div>
          </div>

          {/* Status & Mobile Setup Guide Column */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-sky-600" />
                <h2 className="text-base font-bold text-navy-900">
                  Device Compatibility Status
                </h2>
              </div>
              <dl className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Detected Device</dt>
                  <dd className="text-right font-semibold text-navy-900">
                    {caps.environmentLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Browser Permission</dt>
                  <dd className="font-semibold capitalize text-navy-900">
                    {caps.permission}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                  <dt className="text-slate-500">Push Subscription</dt>
                  <dd className="font-semibold text-navy-900">
                    {pushSubscribed
                      ? 'Active (Subscribed)'
                      : isVapidConfigured()
                      ? 'Not Subscribed'
                      : 'Awaiting VAPID Key'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Vibration API</dt>
                  <dd className="font-semibold text-navy-900">
                    {caps.supportsVibration ? 'Supported' : 'Not Supported'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5 text-xs text-slate-700 space-y-3">
              <div className="flex items-center gap-2 font-bold text-navy-900">
                <Info className="h-4 w-4 text-sky-700" />
                Mobile Setup Guide (Android &amp; iPhone)
              </div>
              <div>
                <p className="font-bold text-navy-900">Android Chrome:</p>
                <ol className="mt-1 list-decimal space-y-1 pl-4">
                  <li>Open this Admin Portal in Chrome on Android.</li>
                  <li>
                    Tap <strong>Enable Notifications</strong> and allow
                    notifications when prompted.
                  </li>
                  <li>
                    Optional: Tap Chrome&apos;s menu (⋮) →{' '}
                    <strong>Add to Home screen</strong> for quick app access.
                  </li>
                </ol>
              </div>
              <div>
                <p className="font-bold text-navy-900">
                  iPhone / iPad (iOS 16.4+):
                </p>
                <ol className="mt-1 list-decimal space-y-1 pl-4">
                  <li>
                    Open this website in <strong>Safari</strong>.
                  </li>
                  <li>
                    Tap the <strong>Share</strong> icon →{' '}
                    <strong>Add to Home Screen</strong>.
                  </li>
                  <li>
                    Open the installed <strong>Cebu Plumbing</strong> icon from
                    your Home Screen, log in, and tap{' '}
                    <strong>Enable Notifications</strong>.
                  </li>
                </ol>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Note: iOS uses the system notification sound and does not
                  support custom browser vibration patterns.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
