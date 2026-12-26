import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState('admin');
  const [loading, setLoading] = useState(true);

  const verifyAdminAccess = async (sessionUser) => {
    if (!sessionUser || !supabase) {
      setIsAdmin(false);
      setAdminRole('admin');
      return false;
    }

    try {
      let { data, error } = await supabase
        .from('admin_users')
        .select('email, role')
        .ilike('email', sessionUser.email || '')
        .maybeSingle();

      // Fallback if migration 0002 (adding `role` column) hasn't been run yet
      if (error) {
        const fallback = await supabase
          .from('admin_users')
          .select('email')
          .ilike('email', sessionUser.email || '')
          .maybeSingle();
        data = fallback.data;
        error = fallback.error;
      }

      const authorized = Boolean(!error && data);
      setIsAdmin(authorized);
      setAdminRole(data?.role || 'owner');
      return authorized;
    } catch {
      setIsAdmin(false);
      setAdminRole('admin');
      return false;
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let active = true;

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!active) return;
      const currentUser = session?.user || null;
      setUser(currentUser);
      await verifyAdminAccess(currentUser);
      if (active) setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const currentUser = session?.user || null;
      setUser(currentUser);
      await verifyAdminAccess(currentUser);
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Supabase is not configured. Check your .env file.',
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    const authorized = await verifyAdminAccess(data.user);
    if (!authorized) {
      await supabase.auth.signOut();
      return {
        success: false,
        error: 'This account is not authorized to access the Admin Portal.',
      };
    }

    return { success: true, error: null };
  };

  const resetPassword = async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      return { success: false, error: 'Supabase is not configured.' };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin/settings`,
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true, error: null };
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setIsAdmin(false);
    setAdminRole('admin');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        adminRole,
        isOwner: adminRole === 'owner',
        loading,
        signIn,
        resetPassword,
        signOut,
        isSupabaseConfigured,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
