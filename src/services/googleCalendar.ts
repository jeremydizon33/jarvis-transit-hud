import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { AuthTokens, NormalizedCalendarEvent } from '../types/calendar';
import { saveGoogleTokens, getGoogleTokens, clearGoogleTokens } from './tokenStore';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_CLIENT_ID_WEB = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB || '';
const GOOGLE_CLIENT_ID_IOS = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS || '';
const GOOGLE_CLIENT_ID_ANDROID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_ANDROID || '';

export function isGoogleDevMode(): boolean {
  return !GOOGLE_CLIENT_ID_WEB || GOOGLE_CLIENT_ID_WEB.startsWith('YOUR_');
}

export function useGoogleAuth() {
  if (isGoogleDevMode()) {
    return { request: null, response: null, promptAsync: null, isDevMode: true };
  }

  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: GOOGLE_CLIENT_ID_WEB,
    iosClientId: GOOGLE_CLIENT_ID_IOS,
    androidClientId: GOOGLE_CLIENT_ID_ANDROID,
    scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
  });

  return { request, response, promptAsync, isDevMode: false };
}

export async function handleGoogleAuthResponse(
  response: any
): Promise<AuthTokens | null> {
  if (response?.type !== 'success') return null;

  const { authentication } = response;
  if (!authentication) return null;

  const tokens: AuthTokens = {
    accessToken: authentication.accessToken,
    refreshToken: authentication.refreshToken || undefined,
    expiresAt: authentication.expiresIn
      ? Date.now() + authentication.expiresIn * 1000
      : undefined,
  };

  await saveGoogleTokens(tokens);
  return tokens;
}

export async function fetchGoogleCalendarEvents(
  accessToken: string
): Promise<NormalizedCalendarEvent[]> {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59).toISOString();

  const url =
    `https://www.googleapis.com/calendar/v3/calendars/primary/events` +
    `?timeMin=${encodeURIComponent(todayStart)}` +
    `&timeMax=${encodeURIComponent(todayEnd)}` +
    `&singleEvents=true&orderBy=startTime`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 401) {
    await clearGoogleTokens();
    throw new Error('Session expired — please re-link Google');
  }
  if (!res.ok) {
    throw new Error(`Google Calendar API: ${res.status}`);
  }

  const data = await res.json();
  const events: NormalizedCalendarEvent[] = [];

  for (const item of data.items || []) {
    const start = item.start?.dateTime || item.start?.date;
    const end = item.end?.dateTime || item.end?.date;
    if (!start || !end) continue;

    const startDate = new Date(start);
    const endDate = new Date(end);

    events.push({
      id: `google-${item.id}`,
      title: item.summary || 'Untitled',
      startTime: formatTime(startDate),
      endTime: formatTime(endDate),
      startISO: start,
      endISO: end,
      location: item.location || undefined,
      source: 'GMAIL',
      color: '#4285F4',
    });
  }

  return events;
}

export async function getValidGoogleToken(): Promise<string | null> {
  const tokens = await getGoogleTokens();
  if (!tokens) return null;
  return tokens.accessToken;
}

export { clearGoogleTokens };

function formatTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
