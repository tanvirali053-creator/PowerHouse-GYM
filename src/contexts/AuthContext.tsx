import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  loadOfflineUser,
  saveOfflineUser,
} from '../data/offlineDemo';
import { apiClient, extractApiError, setAccessToken } from '../services/api';
import type { UserProfile, WeightUnit } from '../types/gym';

const DEMO_MODE_FLAG = 'powerhouse_offline_demo_active';

interface UpdateProfileInput {
  fullName?: string;
  avatarUrl?: string;
  unitPreference?: WeightUnit;
  weeklyGoal?: number;
  currentPassword?: string;
  newPassword?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  isOfflineDemo: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (payload: UpdateProfileInput) => Promise<UserProfile>;
  enterOfflineDemo: () => void;
  exitOfflineDemo: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isOfflineDemo, setIsOfflineDemo] = useState<boolean>(false);

  useEffect(() => {
    let mounted = true;

    async function bootstrapSession() {
      try {
        if (sessionStorage.getItem(DEMO_MODE_FLAG) === 'true') {
          if (mounted) {
            setUser(loadOfflineUser());
            setIsOfflineDemo(true);
            setIsLoading(false);
          }
          return;
        }

        const res = await apiClient.post<{
          user: UserProfile;
          accessToken: string;
        }>('/auth/refresh');

        if (mounted && res.data?.user && res.data?.accessToken) {
          setAccessToken(res.data.accessToken);
          setUser(res.data.user);
          setIsOfflineDemo(false);
        }
      } catch {
        if (mounted) {
          setAccessToken(null);
          setUser(null);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    bootstrapSession();
    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await apiClient.post<{
        user: UserProfile;
        accessToken: string;
      }>('/auth/login', { email, password });
      sessionStorage.removeItem(DEMO_MODE_FLAG);
      setAccessToken(res.data.accessToken);
      setIsOfflineDemo(false);
      setUser(res.data.user);
    } catch (err) {
      throw new Error(extractApiError(err, 'Unable to sign in.'));
    }
  }, []);

  const register = useCallback(
    async (fullName: string, email: string, password: string) => {
      try {
        const res = await apiClient.post<{
          user: UserProfile;
          accessToken: string;
        }>('/auth/register', { fullName, email, password });
        sessionStorage.removeItem(DEMO_MODE_FLAG);
        setAccessToken(res.data.accessToken);
        setIsOfflineDemo(false);
        setUser(res.data.user);
      } catch (err) {
        throw new Error(extractApiError(err, 'Unable to create account.'));
      }
    },
    []
  );

  const logout = useCallback(async () => {
    if (isOfflineDemo) {
      sessionStorage.removeItem(DEMO_MODE_FLAG);
      setIsOfflineDemo(false);
      setUser(null);
      return;
    }

    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Clear local session state even if network fails
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, [isOfflineDemo]);

  const updateProfile = useCallback(
    async (payload: UpdateProfileInput): Promise<UserProfile> => {
      if (isOfflineDemo) {
        const current = user || loadOfflineUser();
        const next: UserProfile = {
          ...current,
          fullName: payload.fullName ?? current.fullName,
          avatarUrl: payload.avatarUrl ?? current.avatarUrl,
          unitPreference: payload.unitPreference ?? current.unitPreference,
          weeklyGoal: payload.weeklyGoal ?? current.weeklyGoal,
        };
        saveOfflineUser(next);
        setUser(next);
        return next;
      }

      try {
        const res = await apiClient.put<{ user: UserProfile }>(
          '/profile',
          payload
        );
        setUser(res.data.user);
        return res.data.user;
      } catch (err) {
        throw new Error(extractApiError(err, 'Failed to update profile.'));
      }
    },
    [isOfflineDemo, user]
  );

  const enterOfflineDemo = useCallback(() => {
    setAccessToken(null);
    sessionStorage.setItem(DEMO_MODE_FLAG, 'true');
    setIsOfflineDemo(true);
    setUser(loadOfflineUser());
  }, []);

  const exitOfflineDemo = useCallback(() => {
    sessionStorage.removeItem(DEMO_MODE_FLAG);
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
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
