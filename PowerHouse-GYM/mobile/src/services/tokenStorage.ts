import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const REFRESH_KEY = 'powerhouse_refresh_token';

// Access token stays strictly in memory on all platforms
let memoryAccessToken: string | null = null;
let memoryWebRefreshToken: string | null = null;

export function getAccessToken(): string | null {
  return memoryAccessToken;
}

export function setAccessToken(token: string | null): void {
  memoryAccessToken = token;
}

/**
 * On Android/iOS native (Expo Go), refresh tokens are encrypted using Expo SecureStore.
 * On Web browsers, tokens are kept in memory (never exposed in URLs or logs), with
 * optional HttpOnly cookie refresh when hosted behind a same-site HTTPS proxy.
 */
export async function saveRefreshToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    memoryWebRefreshToken = token;
    return;
  }
  await SecureStore.setItemAsync(REFRESH_KEY, token);
}

export async function getRefreshToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return memoryWebRefreshToken;
  }
  return SecureStore.getItemAsync(REFRESH_KEY);
}

export async function clearAllTokens(): Promise<void> {
  memoryAccessToken = null;
  memoryWebRefreshToken = null;
  if (Platform.OS !== 'web') {
    await SecureStore.deleteItemAsync(REFRESH_KEY);
  }
}
