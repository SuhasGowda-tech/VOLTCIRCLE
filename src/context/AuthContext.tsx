import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { voltShareRepo } from '../services/repository';
import type { LoginPayload, PublicUser, RegisterPayload, UserRole } from '../types/voltshare';

interface AuthContextValue {
  user: PublicUser | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<PublicUser>;
  loginDemo: (userId: string) => Promise<PublicUser>;
  register: (payload: RegisterPayload) => Promise<PublicUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  switchRole: (role: UserRole) => Promise<void>;
  updateProfile: (
    updates: Parameters<typeof voltShareRepo.updateProfile>[1]
  ) => Promise<PublicUser>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const current = await voltShareRepo.getCurrentSessionUser();
    setUser(current);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await voltShareRepo.ensureInitialized();
        const current = await voltShareRepo.getCurrentSessionUser();
        if (mounted) setUser(current);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const login = async (payload: LoginPayload) => {
    const loggedIn = await voltShareRepo.login(payload);
    setUser(loggedIn);
    return loggedIn;
  };

  const loginDemo = async (userId: string) => {
    const loggedIn = await voltShareRepo.loginDemoAccount(userId);
    setUser(loggedIn);
    return loggedIn;
  };

  const register = async (payload: RegisterPayload) => {
    const created = await voltShareRepo.register(payload);
    setUser(created);
    return created;
  };

  const logout = async () => {
    await voltShareRepo.logout();
    setUser(null);
  };

  const updateProfile = async (updates: Parameters<typeof voltShareRepo.updateProfile>[1]) => {
    if (!user) throw new Error('Not authenticated');
    const updated = await voltShareRepo.updateProfile(user.id, updates);
    setUser(updated);
    return updated;
  };

  const switchRole = async (role: UserRole) => {
    if (!user) return;
    if (!user.roles.includes(role)) return;
    const updated = await voltShareRepo.updateProfile(user.id, { activeRole: role });
    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        loginDemo,
        register,
        logout,
        refreshUser,
        switchRole,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
