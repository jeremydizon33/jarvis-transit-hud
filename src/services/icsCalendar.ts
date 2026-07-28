import { Platform } from 'react-native';
import { NormalizedCalendarEvent } from '../types/calendar';

const ICS_URL = process.env.EXPO_PUBLIC_OUTLOOK_ICS_URL || '';

function getProxyUrl(): string {
  if (typeof window === 'undefined') return '/api/ics';
  const host = window.location?.hostname || '';
  if (host === '127.0.0.1') return '/api/ics';
  if (host === 'localhost') return 'http://localhost:3001/ics';
  return '/api/ics';
}

export function isIcsConfigured(): boolean {
  return !!ICS_URL;
}

export async function fetchIcsCalendarEvents(): Promise<NormalizedCalendarEvent[]> {
  if (!ICS_URL) return [];

  const fetchUrl = Platform.OS !== 'web'
    ? ICS_URL
    : `${getProxyUrl()}?url=${encodeURIComponent(ICS_URL)}`;

  const res = await fetch(fetchUrl);
  if (!res.ok) {
    throw new Error(`ICS fetch failed: ${res.status}`);
  }

  const raw = await res.text();
  return parseIcs(raw);
}

function parseIcs(icsText: string): NormalizedCalendarEvent[] {
  const events: NormalizedCalendarEvent[] = [];
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  const todayDayOfWeek = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][now.getDay()];

  const cancelledUids = new Set<string>();
  const overriddenUids = new Set<string>();
  const blocks = icsText.split('BEGIN:VEVENT');

  for (let i = 1; i < blocks.length; i++) {
    const block = unfold(blocks[i].split('END:VEVENT')[0]);
    const status = extractField(block, 'STATUS');
    const uid = extractField(block, 'UID');
    if (status && status.toUpperCase() === 'CANCELLED') {
      if (uid) cancelledUids.add(uid);
    }
    const recurrenceId = extractDateTime(block, 'RECURRENCE-ID');
    if (recurrenceId && uid) {
      const recDate = new Date(recurrenceId.getFullYear(), recurrenceId.getMonth(), recurrenceId.getDate());
      if (recDate.getTime() === todayStart.getTime()) {
        overriddenUids.add(uid);
      }
    }
  }

  for (let i = 1; i < blocks.length; i++) {
    const block = unfold(blocks[i].split('END:VEVENT')[0]);

    const status = extractField(block, 'STATUS');
    if (status && status.toUpperCase() === 'CANCELLED') continue;

    const dtStart = extractDateTime(block, 'DTSTART');
    const dtEnd = extractDateTime(block, 'DTEND');
    if (!dtStart || !dtEnd) continue;

    const summary = extractField(block, 'SUMMARY') || 'Untitled';
    const location = extractField(block, 'LOCATION') || undefined;
    const uid = extractField(block, 'UID') || `ics-${i}`;

    const rrule = extractField(block, 'RRULE');
    const recurrenceId = extractDateTime(block, 'RECURRENCE-ID');
    const durationMs = dtEnd.getTime() - dtStart.getTime();

    if (rrule) {
      if (overriddenUids.has(uid)) continue;
      if (!occursToday(rrule, dtStart, todayStart, todayEnd, todayDayOfWeek)) continue;

      const untilMatch = rrule.match(/UNTIL=(\d{8})/);
      if (untilMatch) {
        const untilDate = parseIcsDate(untilMatch[1]);
        if (untilDate < todayStart) continue;
      }

      const todayOccurrenceStart = new Date(
        now.getFullYear(), now.getMonth(), now.getDate(),
        dtStart.getHours(), dtStart.getMinutes(), dtStart.getSeconds()
      );
      const todayOccurrenceEnd = new Date(todayOccurrenceStart.getTime() + durationMs);

      events.push({
        id: `outlook-${uid}-${now.toISOString().slice(0, 10)}`,
        title: summary,
        startTime: formatTime(todayOccurrenceStart),
        endTime: formatTime(todayOccurrenceEnd),
        startISO: todayOccurrenceStart.toISOString(),
        endISO: todayOccurrenceEnd.toISOString(),
        location,
        source: 'OUTLOOK',
        color: '#9B59B6',
      });
    } else {
      if (dtStart > todayEnd || dtEnd < todayStart) continue;
      if (cancelledUids.has(uid) && recurrenceId) continue;

      events.push({
        id: `outlook-${uid}${recurrenceId ? '-override' : ''}`,
        title: summary,
        startTime: formatTime(dtStart),
        endTime: formatTime(dtEnd),
        startISO: dtStart.toISOString(),
        endISO: dtEnd.toISOString(),
        location,
        source: 'OUTLOOK',
        color: '#9B59B6',
      });
    }
  }

  const timed = events.filter((e) => e.startTime !== e.endTime);

  const seen = new Set<string>();
  const deduped = timed.filter((e) => {
    const key = `${e.title}|${e.startTime}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  deduped.sort((a, b) => a.startTime.localeCompare(b.startTime));
  return deduped;
}


function occursToday(
  rrule: string,
  dtStart: Date,
  todayStart: Date,
  todayEnd: Date,
  todayDayOfWeek: string
): boolean {
  const parts: Record<string, string> = {};
  for (const part of rrule.split(';')) {
    const [k, v] = part.split('=');
    if (k && v) parts[k] = v;
  }

  const freq = parts['FREQ'];
  if (!freq) return false;

  if (dtStart > todayEnd) return false;

  if (freq === 'DAILY') {
    const interval = parseInt(parts['INTERVAL'] || '1');
    const daysDiff = Math.floor((todayStart.getTime() - new Date(dtStart.getFullYear(), dtStart.getMonth(), dtStart.getDate()).getTime()) / 86400000);
    return daysDiff >= 0 && daysDiff % interval === 0;
  }

  if (freq === 'WEEKLY') {
    const interval = parseInt(parts['INTERVAL'] || '1');
    const byDay = parts['BYDAY'] || todayDayOfWeek;
    const days = byDay.split(',').map(d => d.trim().replace(/^\d+/, ''));
    if (!days.includes(todayDayOfWeek)) return false;
    const weeksDiff = Math.floor((todayStart.getTime() - new Date(dtStart.getFullYear(), dtStart.getMonth(), dtStart.getDate()).getTime()) / (7 * 86400000));
    return weeksDiff >= 0 && weeksDiff % interval === 0;
  }

  if (freq === 'MONTHLY') {
    const byMonthDay = parts['BYMONTHDAY'];
    if (byMonthDay) {
      return todayStart.getDate() === parseInt(byMonthDay);
    }
    return todayStart.getDate() === dtStart.getDate();
  }

  if (freq === 'YEARLY') {
    return todayStart.getMonth() === dtStart.getMonth() && todayStart.getDate() === dtStart.getDate();
  }

  return false;
}

function unfold(text: string): string {
  return text.replace(/\r?\n[ \t]/g, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

function extractField(block: string, field: string): string | null {
  const regex = new RegExp(`^${field}[;:](.*)$`, 'm');
  const match = block.match(regex);
  if (!match) return null;

  let value = match[1];
  const colonIdx = value.indexOf(':');
  if (match[0].charAt(field.length) === ';' && colonIdx !== -1) {
    value = value.substring(colonIdx + 1);
  }

  return value
    .replace(/\\n/g, ' ')
    .replace(/\\,/g, ',')
    .replace(/\\\\/g, '\\')
    .trim();
}

function extractDateTime(block: string, field: string): Date | null {
  const patterns = [
    new RegExp(`^${field};[^:]*:(\\d{8}T\\d{6}Z?)`, 'm'),
    new RegExp(`^${field}:(\\d{8}T\\d{6}Z?)`, 'm'),
    new RegExp(`^${field};[^:]*VALUE=DATE:(\\d{8})`, 'm'),
    new RegExp(`^${field};[^:]*:(\\d{8})`, 'm'),
    new RegExp(`^${field}:(\\d{8})`, 'm'),
  ];

  for (const pattern of patterns) {
    const match = block.match(pattern);
    if (match) return parseIcsDate(match[1]);
  }

  return null;
}

function parseIcsDate(str: string): Date {
  if (str.length === 8) {
    const y = parseInt(str.slice(0, 4));
    const m = parseInt(str.slice(4, 6)) - 1;
    const d = parseInt(str.slice(6, 8));
    return new Date(y, m, d);
  }

  const y = parseInt(str.slice(0, 4));
  const m = parseInt(str.slice(4, 6)) - 1;
  const d = parseInt(str.slice(6, 8));
  const h = parseInt(str.slice(9, 11));
  const min = parseInt(str.slice(11, 13));
  const s = parseInt(str.slice(13, 15));

  if (str.endsWith('Z')) {
    return new Date(Date.UTC(y, m, d, h, min, s));
  }
  return new Date(y, m, d, h, min, s);
}

function formatTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
