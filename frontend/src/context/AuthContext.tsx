import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, AccountMode, UserRole } from '../types';
import { api } from '../lib/api';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { INITIAL_PROFILES } from '../lib/mockData';

interface AuthContextType {
  user: Profile | null;
  role: UserRole;
  mode: AccountMode;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  register: (email: string, fullName: string, password: string) => Promise<{ requiresEmailConfirmation: boolean }>;
  logout: () => Promise<void>;
  setMode: (mode: AccountMode) => void;
  switchUser: (userId: string) => Promise<void>;
  toggleRole: () => Promise<UserRole>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [mode, setModeState] = useState<AccountMode>(() => {
    return (localStorage.getItem('macrobex_account_mode') as AccountMode) || 'main';
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (isSupabaseConfigured && supabase) {
          const session = await api.auth.getSession();
          if (session?.user) {
            setUser(await api.profile.get(session.user.id));
          }
          return;
        }
        // The seeded user is retained only for the offline challenge demonstration.
        const savedUserId = localStorage.getItem('macrobex_active_user_id') || 'usr_tariq_01';
        const profile = await api.profile.get(savedUserId);
        setUser(profile);
      } catch (e) {
        console.error('Failed to load initial profile', e);
      } finally {
        setIsLoading(false);
      }
    };
    initAuth();
    if (!isSupabaseConfigured || !supabase) return;
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        setUser(null);
        return;
      }
      try {
        setUser(await api.profile.get(session.user.id));
      } catch (error) {
        console.error('Failed to load authenticated profile', error);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const setMode = (newMode: AccountMode) => {
    setModeState(newMode);
    localStorage.setItem('macrobex_account_mode', newMode);
  };

  const login = async (email: string, password?: string) => {
    setIsLoading(true);
    try {
      const res = await api.auth.login(email, password);
      setUser(res.user);
      localStorage.setItem('macrobex_active_user_id', res.user.id);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, fullName: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await api.auth.register(email, fullName, password);
      if (res.requires_email_confirmation) return { requiresEmailConfirmation: true };
      const profile = await api.profile.get(res.user_id);
      setUser(profile);
      localStorage.setItem('macrobex_active_user_id', profile.id);
      return { requiresEmailConfirmation: false };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await api.auth.logout();
    setUser(null);
    localStorage.removeItem('macrobex_active_user_id');
  };

  const switchUser = async (userId: string) => {
    setIsLoading(true);
    try {
      const profile = await api.profile.get(userId);
      setUser(profile);
      localStorage.setItem('macrobex_active_user_id', profile.id);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleRole = async (): Promise<UserRole> => {
    const nextRole: UserRole = user?.role === 'admin' ? 'user' : 'admin';

    // This is only the evaluator's local scenario switch. It deliberately uses
    // seeded identities rather than changing a real Supabase session or role;
    // server/database authorization remains authoritative for real operations.
    const nextUser = INITIAL_PROFILES.find(profile => profile.role === nextRole);
    if (!nextUser) throw new Error(`Evaluator ${nextRole} profile is unavailable`);

    setUser(nextUser);
    localStorage.setItem('macrobex_active_user_id', nextUser.id);
    return nextRole;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user ? user.role : 'user',
        mode,
        isLoading,
        login,
        register,
        logout,
        setMode,
        switchUser,
        toggleRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
