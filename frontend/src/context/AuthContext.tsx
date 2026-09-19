import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, AccountMode, UserRole } from '../types';
import { api } from '../lib/api';

interface AuthContextType {
  user: Profile | null;
  role: UserRole;
  mode: AccountMode;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<void>;
  register: (email: string, fullName: string) => Promise<void>;
  logout: () => void;
  setMode: (mode: AccountMode) => void;
  switchUser: (userId: string) => Promise<void>;
  toggleRole: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<Profile | null>(null);
  const [mode, setModeState] = useState<AccountMode>(() => {
    return (localStorage.getItem('macrobex_account_mode') as AccountMode) || 'main';
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Initial load: default to Tariq Hasan (Demo User for Case 1)
    const initAuth = async () => {
      try {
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

  const register = async (email: string, fullName: string) => {
    setIsLoading(true);
    try {
      const res = await api.auth.register(email, fullName);
      const profile = await api.profile.get(res.user_id);
      setUser(profile);
      localStorage.setItem('macrobex_active_user_id', profile.id);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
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

  const toggleRole = () => {
    if (!user) return;
    if (user.role === 'admin') {
      switchUser('usr_tariq_01');
    } else {
      switchUser('usr_admin_00');
    }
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
