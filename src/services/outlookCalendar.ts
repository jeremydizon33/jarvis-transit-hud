import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { AuthTokens, NormalizedCalendarEvent } from '../types/calendar';
import { saveOutlookTokens, getOutlookTokens, clearOutlookTokens } from './tokenStore';

WebBrowser.maybeCompleteAuthSession();

const OUTLOOK_CLIENT_ID = process.env.EXPO_PUBLIC_OUTLOOK_CLIENT_ID || '';

const discovery: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
  tokenEndpoint: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
  revocationEndpoint: 'https://login.microsoftonline.com/common/oauth2/v2.0/logout',
};

const SCOPES = ['Calendars.Read', 'offline_access', 'User.Read'];

function isDevMode(): boolean {
  return !OUTLOOK_CLIENT_ID || OUTLOOK_CLIENT_ID.startsWith('YOUR_');
}

export function getOutlookAuthRequest() {
  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'jarvis-hud' });

  const request = new AuthSession.AuthRequest({
    clientId: OUTLOOK_CLIENT_ID,
    scopes: SCOPES,
    redirectUri,
    responseType: AuthSession.ResponseType.Code,
    usePKCE: true,
  });

  return { request, discovery, redirectUri, isDevMode: isDevMode() };
}

export async function exchangeOutlookCode(
  code: string,
  redirectUri: string,
  codeVerifier: string
): Promise<AuthTokens | null> {
  const tokenResult = await AuthSession.exchangeCodeAsync(
    {
      clientId: OUTLOOK_CLIENT_ID,
      code,
      redirectUri,
      extraParams: { code_verifier: codeVerifier },
    },
    discovery
  );

  if (!tokenResult.accessToken) return null;

  const tokens: AuthTokens = {
    accessToken: tokenResult.accessToken,
    refreshToken: tokenResult.refreshToken || undefined,
    expiresAt: tokenResult.issuedAt && tokenResult.expiresIn
      ? (tokenResult.issuedAt + tokenResult.expiresIn) * 1000
      : undefined,
  };

  await saveOutlookTokens(tokens);
  return tokens;
}

export async function refreshOutlookToken(): Promise<AuthTokens | null> {
  const tokens = await getOutlookTokens();
  if (!tokens?.refreshToken) return null;

  const tokenResult = await AuthSession.refreshAsync(
    {
      clientId: OUTLOOK_CLIENT_ID,
      refreshToken: tokens.refreshToken,
      scopes: SCOPES,
    },
    discovery
  );

  if (!tokenResult.accessToken) return null;

  const updated: AuthTokens = {
    accessToken: tokenResult.accessToken,
    refreshToken: tokenResult.refreshToken || tokens.refreshToken,
    expiresAt: tokenResult.issuedAt && tokenResult.expiresIn
      ? (tokenResult.issuedAt + tokenResult.expiresIn) * 1000
      : undefined,
  };

  await saveOutlookTokens(updated);
  return updated;
}

export async function fetchOutlookCalendarEvents(
  accessToken: string
): Promise<NormalizedCalendarEvent[]> {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59).toISOString();

  const url =
    `https://graph.microsoft.com/v1.0/me/calendar/events` +
    `?$select=subject,start,end,location` +
    `&$filter=start/dateTime ge '${todayStart}' and end/dateTime le '${todayEnd}'` +
    `&$orderby=start/dateTime`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error(`Microsoft Graph API: ${res.status}`);
  }

  const data = await res.json();
  const events: NormalizedCalendarEvent[] = [];

  for (const item of data.value || []) {
    const startStr = item.start?.dateTime;
    const endStr = item.end?.dateTime;
    if (!startStr || !endStr) continue;

    const startDate = new Date(startStr + 'Z');
    const endDate = new Date(endStr + 'Z');

    events.push({
      id: `outlook-${item.id}`,
      title: item.subject || 'Untitled',
      startTime: formatTime(startDate),
      endTime: formatTime(endDate),
      startISO: startStr,
      endISO: endStr,
      location: item.location?.displayName || undefined,
      source: 'OUTLOOK',
      color: '#9B59B6',
    });
  }

  return events;
}

export async function getValidOutlookToken(): Promise<string | null> {
  const tokens = await getOutlookTokens();
  if (!tokens) return null;

  if (tokens.expiresAt && Date.now() > tokens.expiresAt) {
    const refreshed = await refreshOutlookToken();
    return refreshed?.accessToken || null;
  }

  return tokens.accessToken;
}

export { clearOutlookTokens, isDevMode as isOutlookDevMode };

function formatTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
