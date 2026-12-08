import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL } from '../config/api';
import {
  clearAllTokens,
  getAccessToken,
  getRefreshToken,
  saveRefreshToken,
  setAccessToken,
} from './tokenStorage';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshInFlight: Promise<string | null> | null = null;

async function refreshSession(): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const refreshToken = await getRefreshToken();
      if (!refreshToken) return null;
      const res = await axios.post<{ accessToken: string; refreshToken: string }>(
        `${API_BASE_URL}/auth/refresh`,
        { refreshToken }
      );
      setAccessToken(res.data.accessToken);
      await saveRefreshToken(res.data.refreshToken);
      return res.data.accessToken;
    })()
      .catch(async () => {
        await clearAllTokens();
        return null;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const req = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    if (
      error.response?.status === 401 &&
      req &&
      !req._retry &&
      !req.url?.includes('/auth/')
    ) {
      req._retry = true;
      const nextToken = await refreshSession();
      if (nextToken) {
        req.headers.Authorization = `Bearer ${nextToken}`;
        return apiClient(req);
      }
    }
    return Promise.reject(error);
  }
);
