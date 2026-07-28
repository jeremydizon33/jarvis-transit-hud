import { useState, useEffect, useCallback } from 'react';
import { CalendarConnectionState, NormalizedCalendarEvent } from '../types/calendar';
import { TimelineItem } from '../types/timeline';
import { getValidGoogleToken, fetchGoogleCalendarEvents, clearGoogleTokens } from '../services/googleCalendar';
import { fetchIcsCalendarEvents, isIcsConfigured } from '../services/icsCalendar';
import { normalizeToTimelineItems } from '../services/calendarEngine';

export function useCalendarData() {
  const [connectionState, setConnectionState] = useState<CalendarConnectionState>({
    google: { connected: false, syncing: false, lastSync: null },
    outlook: { connected: isIcsConfigured(), syncing: false, lastSync: null },
  });
  const [calendarItems, setCalendarItems] = useState<TimelineItem[]>([]);
  const [rawEvents, setRawEvents] = useState<NormalizedCalendarEvent[]>([]);
  const [syncError, setSyncError] = useState<string | null>(null);

  const checkConnections = useCallback(async () => {
    const googleToken = await getValidGoogleToken();

    setConnectionState((prev) => ({
      google: { ...prev.google, connected: !!googleToken },
      outlook: { ...prev.outlook, connected: isIcsConfigured() },
    }));
  }, []);

  const syncCalendars = useCallback(async () => {
    const events: NormalizedCalendarEvent[] = [];
    setSyncError(null);

    const googleToken = await getValidGoogleToken();

    const googlePromise = (async () => {
      if (!googleToken) return;
      setConnectionState((prev) => ({
        ...prev,
        google: { ...prev.google, syncing: true },
      }));
      try {
        const gEvents = await fetchGoogleCalendarEvents(googleToken);
        events.push(...gEvents);
        setConnectionState((prev) => ({
          ...prev,
          google: { connected: true, syncing: false, lastSync: Date.now() },
        }));
      } catch (err: any) {
        console.error('[JARVIS] Google Calendar sync failed:', err?.message || err);
        setSyncError(`GMAIL SYNC FAILED: ${err?.message || 'Unknown error'}`);
        setConnectionState((prev) => ({
          ...prev,
          google: { ...prev.google, syncing: false },
        }));
      }
    })();

    const outlookPromise = (async () => {
      if (!isIcsConfigured()) return;
      setConnectionState((prev) => ({
        ...prev,
        outlook: { ...prev.outlook, syncing: true },
      }));
      try {
        const icsEvents = await fetchIcsCalendarEvents();
        events.push(...icsEvents);
        setConnectionState((prev) => ({
          ...prev,
          outlook: { connected: true, syncing: false, lastSync: Date.now() },
        }));
      } catch (err: any) {
        console.error('[JARVIS] Outlook ICS sync failed:', err?.message || err);
        setSyncError((prev) => {
          const msg = `OUTLOOK ICS FAILED: ${err?.message || 'Unknown error'}`;
          return prev ? `${prev} | ${msg}` : msg;
        });
        setConnectionState((prev) => ({
          ...prev,
          outlook: { ...prev.outlook, syncing: false },
        }));
      }
    })();

    await Promise.all([googlePromise, outlookPromise]);

    events.sort((a, b) => a.startTime.localeCompare(b.startTime));
    setRawEvents(events);
    setCalendarItems(normalizeToTimelineItems(events));
  }, []);

  const disconnectGoogle = useCallback(async () => {
    await clearGoogleTokens();
    setConnectionState((prev) => ({
      ...prev,
      google: { connected: false, syncing: false, lastSync: null },
    }));
    setRawEvents((prev) => prev.filter((e) => e.source !== 'GMAIL'));
    setCalendarItems((prev) => prev.filter((e) => !e.id.startsWith('google-')));
  }, []);

  const disconnectOutlook = useCallback(async () => {
    setConnectionState((prev) => ({
      ...prev,
      outlook: { connected: false, syncing: false, lastSync: null },
    }));
    setRawEvents((prev) => prev.filter((e) => e.source !== 'OUTLOOK'));
    setCalendarItems((prev) => prev.filter((e) => !e.id.startsWith('outlook-')));
  }, []);

  const onGoogleConnected = useCallback(async () => {
    setConnectionState((prev) => ({
      ...prev,
      google: { connected: true, syncing: false, lastSync: null },
    }));
    await syncCalendars();
  }, [syncCalendars]);

  const onOutlookConnected = useCallback(async () => {
    setConnectionState((prev) => ({
      ...prev,
      outlook: { connected: true, syncing: false, lastSync: null },
    }));
    await syncCalendars();
  }, [syncCalendars]);

  useEffect(() => {
    checkConnections().then(() => syncCalendars());
    const syncInterval = setInterval(() => syncCalendars(), 5 * 60_000);
    return () => clearInterval(syncInterval);
  }, [checkConnections, syncCalendars]);

  useEffect(() => {
    if (rawEvents.length === 0) return;
    const filterInterval = setInterval(() => {
      setCalendarItems(normalizeToTimelineItems(rawEvents));
    }, 60_000);
    return () => clearInterval(filterInterval);
  }, [rawEvents]);

  return {
    connectionState,
    calendarItems,
    rawEvents,
    syncCalendars,
    syncError,
    disconnectGoogle,
    disconnectOutlook,
    onGoogleConnected,
    onOutlookConnected,
  };
}
