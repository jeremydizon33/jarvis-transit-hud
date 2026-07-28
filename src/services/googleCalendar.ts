import { useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import { AuthTokens, NormalizedCalendarEvent } from '../types/calendar';
import { saveGoogleTokens, getGoogleTokens, clearGoogleTokens } from './tokenStore';

const GOOGLE_CLIENT_ID_WEB = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB || '';

export function isGoogleDevMode(): boolean {
  return !GOOGLE_CLIENT_ID_WEB || GOOGLE_CLIENT_ID_WEB.startsWith('YOUR_');
}

export function useGoogleAuth() {
  const [response, setResponse] = useState<any>(null);

  const messageHandler = useCallback((event: MessageEvent) => {
    if (event.data?.type === 'oauth-redirect') {
      const url = event.data.url;
      const hashParams = new URLSearchParams(url.split('#')[1] || '');
      const accessToken = hashParams.get('access_token');
      const expiresIn = hashParams.get('expires_in');
      if (accessToken) {
        setResponse({
          type: 'success',
          authentication: { accessToken, expiresIn: expiresIn ? parseInt(expiresIn) : null },
        });
      }
    }
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.addEventListener('message', messageHandler);
      return () => window.removeEventListener('message', messageHandler);
    }
  }, [messageHandler]);

  if (isGoogleDevMode()) {
    return { request: null, response: null, promptAsync: null, isDevMode: true };
  }

  const promptAsync = () => {
    const redirectUri = 'http://127.0.0.1:19847';
    const params = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID_WEB,
      redirect_uri: redirectUri,
      response_type: 'token',
      scope: 'https://www.googleapis.com/auth/calendar.readonly',
      prompt: 'select_account',
    });
    window.open(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`, '_blank');
  };

  return { request: true, response, promptAsync, isDevMode: false };
}

export async function handleGoogleAuthResponse(
  response: any
): Promise<AuthTokens | null> {
  if (response?.type !== 'success') return null;

  const { authentication } = response;
  if (!authentication) return null;

  const tokens: AuthTokens = {
    accessToken: authentication.accessToken,
    refreshToken: undefined,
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
    if (!item.start?.dateTime) continue;
    const start = item.start.dateTime;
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
