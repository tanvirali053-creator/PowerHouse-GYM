import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Resolves the PowerHouse GYM backend API base URL for Web, Android Emulator,
 * and physical Android devices running Expo Go.
 *
 * Set EXPO_PUBLIC_API_URL in mobile/.env when testing on a physical phone:
 *   EXPO_PUBLIC_API_URL=http://192.168.1.25:5000/api
 */
export function resolveApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured && configured.trim().length > 0) {
    return configured.trim().replace(/\/+$/, '');
  }

  if (Platform.OS === 'web') {
    return 'http://localhost:5000/api';
  }

  // Extract LAN host automatically when running inside Expo Go on a physical phone
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const lanIp = hostUri.split(':')[0];
    if (lanIp && lanIp !== 'localhost' && lanIp !== '127.0.0.1') {
      return `http://${lanIp}:5000/api`;
    }
  }

  // Android Emulator loopback alias to host machine localhost
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }

  return 'http://localhost:5000/api';
}

export const API_BASE_URL = resolveApiBaseUrl();
