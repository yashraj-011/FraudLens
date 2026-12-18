import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const checkAdminRole = async (currentUser, currentSession) => {
    if (!currentUser || !currentSession?.access_token) {
      setIsAdmin(false);
      return;
    }
    const metaRole = currentUser.app_metadata?.role || currentUser.user_metadata?.role;
    if (metaRole === 'admin' || metaRole === 'moderator') {
      setIsAdmin(true);
      return;
    }
    try {
      const res = await api.get('/incidents/admin/me');
      setIsAdmin(Boolean(res.data?.data?.isAdmin));
    } catch {
      setIsAdmin(false);
    }
  };

  const triggerFirstLoginEmail = (currentUser, currentSession) => {
    if (!currentUser?.id || !currentSession?.access_token) return;
    if (currentUser.user_metadata?.welcome_email_sent) return;
    const key = `fraudlens_welcomed_${currentUser.id}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
    api.post('/auth/welcome').catch(() => {});
  };

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setUser(s?.user ?? null);
      checkAdminRole(s?.user ?? null, s);
      triggerFirstLoginEmail(s?.user ?? null, s);
      setLoading(false);
    });

    // Listen for auth changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, s) => {
        setSession(s);
        setUser(s?.user ?? null);
        checkAdminRole(s?.user ?? null, s);
        triggerFirstLoginEmail(s?.user ?? null, s);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // ---- Auth actions ----

  const signUp = async (email, password, fullName) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          terms_accepted_at: new Date().toISOString(),
        },
      },
    });
    return { data, error };
  };

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  };

  const signInWithGoogle = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/overview',
      },
    });
    return { data, error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      setUser(null);
      setSession(null);
    }
    return { error };
  };

  const resetPassword = async (email) => {
    const redirectTo = window.location.origin + '/reset-password';
    try {
      const res = await api.post('/auth/forgot-password', { email, redirectTo });
      if (res.data?.success) {
        return { data: res.data.data, error: null };
      }
      return { data: null, error: { message: res.data?.error || 'Could not send reset email.' } };
    } catch (err) {
      const msg = err.response?.data?.error;
      if (msg) {
        return { data: null, error: { message: msg } };
      }
      // Fallback to Supabase client if backend route is unreachable
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
      return { data, error };
    }
  };

  const updatePassword = async (newPassword) => {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    return { data, error };
  };

  const updateProfile = async (updates) => {
    const { data, error } = await supabase.auth.updateUser({
      data: updates,
    });
    if (data?.user) setUser(data.user);
    return { data, error };
  };

  // Derived helpers
  const profileName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const profileEmail = user?.email || '';
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isAuthenticated,
        isAdmin,
        profileName,
        profileEmail,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
        resetPassword,
        updatePassword,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
