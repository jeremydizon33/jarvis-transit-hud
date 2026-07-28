export type CalendarSource = 'GMAIL' | 'OUTLOOK';

export interface NormalizedCalendarEvent {
  id: string;
  title: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  startISO: string;
  endISO: string;
  location?: string;
  source: CalendarSource;
  color: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
}

export interface CalendarConnectionState {
  google: { connected: boolean; syncing: boolean; lastSync: number | null };
  outlook: { connected: boolean; syncing: boolean; lastSync: number | null };
}
