import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from './AuthContext';
import {
  getNotificationPrefs,
  playNotificationSound,
  saveNotificationPrefs,
  stopNotificationSound,
  subscribeSoundState,
  triggerNotificationVibration,
} from '../lib/notificationSound';
import {
  deleteAdminNotification,
  listAdminNotifications,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,
  showLocalSystemNotification,
} from '../services/notificationService';

const AdminNotificationContext = createContext(null);

export function AdminNotificationProvider({ children }) {
  const { user, isAdmin } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeAlert, setActiveAlert] = useState(null);
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [prefs, setPrefs] = useState(() => getNotificationPrefs());
  const seenKeysRef = useRef(new Set());

  const refreshNotifications = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    const { data } = await listAdminNotifications(50);
    setNotifications(data || []);
    setLoading(false);
  }, [isAdmin]);

  useEffect(() => {
    const unsub = subscribeSoundState(setSoundPlaying);
    return unsub;
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    refreshNotifications();
  }, [isAdmin, refreshNotifications]);

  const handleIncomingEvent = useCallback(async ({ key, type, title, message, targetUrl }) => {
    if (seenKeysRef.current.has(key)) return;
    seenKeysRef.current.add(key);

    const alertObj = {
      id: key,
      type,
      title,
      message,
      targetUrl,
      createdAt: new Date().toISOString(),
    };
    setActiveAlert(alertObj);

    // Audible alert (only if enabled & unlocked)
    await playNotificationSound(type);
    // Best-effort vibration (Android Chrome where supported)
    triggerNotificationVibration();

    // If tab is in the background, show a local system notification as well
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
      await showLocalSystemNotification({
        title,
        body: message,
        url: targetUrl,
        tag: key,
      });
    }

    // Refresh DB history so the new trigger-created row appears immediately
    refreshNotifications();
  }, [refreshNotifications]);

  useEffect(() => {
    if (!isAdmin || !user || !isSupabaseConfigured || !supabase) return undefined;

    const channel = supabase
      .channel('cebu-plumbing-admin-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'inquiries' },
        (payload) => {
          const row = payload.new || {};
          const name = row.customer_name || 'A customer';
          const detail = row.product_name
            ? `${name} inquired about ${row.product_name}.`
            : `${name} submitted a new inquiry. Open the Admin Dashboard to view details.`;
          handleIncomingEvent({
            key: `inquiry-${row.id}`,
            type: 'inquiry',
            title: 'NEW CUSTOMER INQUIRY',
            message: detail,
            targetUrl: '/admin/inquiries',
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'business_reviews' },
        (payload) => {
          const row = payload.new || {};
          const name = row.customer_name || 'A customer';
          const stars = row.rating || 5;
          handleIncomingEvent({
            key: `review-${row.id}`,
            type: 'review',
            title: 'NEW CUSTOMER REVIEW',
            message: `${name} submitted a new ${stars}-star review. Approval is required.`,
            targetUrl: '/admin/reviews',
          });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'admin_notifications' },
        () => {
          refreshNotifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isAdmin, user, handleIncomingEvent, refreshNotifications]);

  const updatePrefs = useCallback((partial) => {
    const merged = saveNotificationPrefs(partial);
    setPrefs(merged);
    return merged;
  }, []);

  const markRead = useCallback(async (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
    await markAdminNotificationRead(id);
  }, []);

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    await markAllAdminNotificationsRead();
  }, []);

  const removeNotification = useCallback(async (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    await deleteAdminNotification(id);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      loading,
      activeAlert,
      dismissAlert: () => {
        stopNotificationSound();
        setActiveAlert(null);
      },
      soundPlaying,
      stopSound: stopNotificationSound,
      prefs,
      updatePrefs,
      refreshNotifications,
      markRead,
      markAllRead,
      removeNotification,
    }),
    [
      notifications,
      unreadCount,
      loading,
      activeAlert,
      soundPlaying,
      prefs,
      updatePrefs,
      refreshNotifications,
      markRead,
      markAllRead,
      removeNotification,
    ]
  );

  return (
    <AdminNotificationContext.Provider value={value}>
      {children}
    </AdminNotificationContext.Provider>
  );
}

export function useAdminNotifications() {
  const ctx = useContext(AdminNotificationContext);
  if (!ctx) {
    throw new Error('useAdminNotifications must be used within AdminNotificationProvider');
  }
  return ctx;
}
