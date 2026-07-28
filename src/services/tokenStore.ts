import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { AuthTokens } from '../types/calendar';

const GOOGLE_KEY = 'jarvis_google_tokens';
const OUTLOOK_KEY = 'jarvis_outlook_tokens';

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
  } else {
    await SecureStore.setItemAsync(key, value);
  }
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
  } else {
    await SecureStore.deleteItemAsync(key);
  }
}

export async function saveGoogleTokens(tokens: AuthTokens): Promise<void> {
  await setItem(GOOGLE_KEY, JSON.stringify(tokens));
}

export async function getGoogleTokens(): Promise<AuthTokens | null> {
  const raw = await getItem(GOOGLE_KEY);
  if (!raw) return null;
  return JSON.parse(raw);
}

export async function clearGoogleTokens(): Promise<void> {
  await deleteItem(GOOGLE_KEY);
}

export async function saveOutlookTokens(tokens: AuthTokens): Promise<void> {
  await setItem(OUTLOOK_KEY, JSON.stringify(tokens));
}

export async function getOutlookTokens(): Promise<AuthTokens | null> {
  const raw = await getItem(OUTLOOK_KEY);
  if (!raw) return null;
  return JSON.parse(raw);
}

export async function clearOutlookTokens(): Promise<void> {
  await deleteItem(OUTLOOK_KEY);
}
