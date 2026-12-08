import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient } from '../services/apiClient';
import {
  clearAllTokens,
  getRefreshToken,
  saveRefreshToken,
  setAccessToken,
} from '../services/tokenStorage';
import type { UserProfile } from '../types';

const DEMO_FLAG_KEY = 'powerhouse_offline_demo_active';
const DEMO_USER_KEY = 'powerhouse_offline_demo_user';

const DEFAULT_DEMO_USER: UserProfile = {
  id: 'offline-demo-user',
  fullName: 'Demo Athlete',
  email: 'offline.demo@local.preview',
  avatarUrl: '',
  unitPreference: 'kg',
  weeklyGoal: 4,
  createdAt: new Date().toISOString(),
};

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isOfflineDemo: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile> & { currentPassword?: string; newPassword?: string }) => Promise<void>;
  enterOfflineDemo: () => Promise<void>;
  exitOfflineDemo: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOfflineDemo, setIsOfflineDemo] = useState(false);

  useEffect(() => {
    async function restore() {
      try {
        const demoFlag = await AsyncStorage.getItem(DEMO_FLAG_KEY);
        if (demoFlag === 'true') {
          const raw = await AsyncStorage.getItem(DEMO_USER_KEY);
          setUser(raw ? (JSON.parse(raw) as UserProfile) : DEFAULT_DEMO_USER);
          setIsOfflineDemo(true);
          return;
        }

        const refreshToken = await getRefreshToken();
        if (!refreshToken) return;

        const res = await apiClient.post<{
          user: UserProfile;
          accessToken: string;
          refreshToken: string;
        }>('/auth/refresh', { refreshToken });

        setAccessToken(res.data.accessToken);
        await saveRefreshToken(res.data.refreshToken);
        setUser(res.data.user);
      } catch {
        await clearAllTokens();
      } finally {
        setIsLoading(false);
      }
    }
    restore();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiClient.post<{
      user: UserProfile;
      accessToken: string;
      refreshToken: string;
    }>('/auth/login', { email, password });

    await AsyncStorage.removeItem(DEMO_FLAG_KEY);
    setAccessToken(res.data.accessToken);
    await saveRefreshToken(res.data.refreshToken);
    setIsOfflineDemo(false);
    setUser(res.data.user);
  }, []);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    const res = await apiClient.post<{
      user: UserProfile;
      accessToken: string;
      refreshToken: string;
    }>('/auth/register', { fullName, email, password });

    await AsyncStorage.removeItem(DEMO_FLAG_KEY);
    setAccessToken(res.data.accessToken);
    await saveRefreshToken(res.data.refreshToken);
    setIsOfflineDemo(false);
    setUser(res.data.user);
  }, []);

  const logout = useCallback(async () => {
    if (isOfflineDemo) {
      await AsyncStorage.removeItem(DEMO_FLAG_KEY);
      setIsOfflineDemo(false);
      setUser(null);
      return;
    }

    try {
      const refreshToken = await getRefreshToken();
      await apiClient.post('/auth/logout', { refreshToken });
    } catch {
      // Ignore network errors on logout
    } finally {
      await clearAllTokens();
      setUser(null);
    }
  }, [isOfflineDemo]);

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile> & { currentPassword?: string; newPassword?: string }) => {
      if (isOfflineDemo) {
        const next = { ...(user || DEFAULT_DEMO_USER), ...patch };
        await AsyncStorage.setItem(DEMO_USER_KEY, JSON.stringify(next));
        setUser(next);
        return;
      }
      const res = await apiClient.put<{ user: UserProfile }>('/profile', patch);
      setUser(res.data.user);
    },
    [isOfflineDemo, user]
  );

  const enterOfflineDemo = useCallback(async () => {
    await clearAllTokens();
    await AsyncStorage.setItem(DEMO_FLAG_KEY, 'true');
    const raw = await AsyncStorage.getItem(DEMO_USER_KEY);
    setIsOfflineDemo(true);
    setUser(raw ? (JSON.parse(raw) as UserProfile) : DEFAULT_DEMO_USER);
  }, []);

  const exitOfflineDemo = useCallback(async () => {
    await AsyncStorage.removeItem(DEMO_FLAG_KEY);
    setIsOfflineDemo(false);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isOfflineDemo,
        login,
        register,
        logout,
        updateProfile,
        enterOfflineDemo,
        exitOfflineDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
