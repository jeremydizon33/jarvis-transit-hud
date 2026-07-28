import { NormalizedCalendarEvent } from '../types/calendar';
import { TimelineItem } from '../types/timeline';
import { getValidGoogleToken, fetchGoogleCalendarEvents } from './googleCalendar';
import { getValidOutlookToken, fetchOutlookCalendarEvents } from './outlookCalendar';

export async function getUnifiedCalendarFeed(): Promise<NormalizedCalendarEvent[]> {
  const results: NormalizedCalendarEvent[] = [];

  const googleToken = await getValidGoogleToken();
  if (googleToken) {
    try {
      const events = await fetchGoogleCalendarEvents(googleToken);
      results.push(...events);
    } catch (_) {
      // silently degrade — caller handles state
    }
  }

  const outlookToken = await getValidOutlookToken();
  if (outlookToken) {
    try {
      const events = await fetchOutlookCalendarEvents(outlookToken);
      results.push(...events);
    } catch (_) {
      // silently degrade
    }
  }

  results.sort((a, b) => a.startTime.localeCompare(b.startTime));
  return results;
}

export function normalizeToTimelineItems(events: NormalizedCalendarEvent[]): TimelineItem[] {
  const now = new Date();
  const nowHHmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  return events
    .filter((event) => event.endTime > nowHHmm)
    .map((event) => ({
      type: 'CALENDAR_EVENT' as const,
      id: event.id,
      title: event.title,
      startTime: event.startTime,
      endTime: event.endTime,
      location: event.location,
      color: event.color,
      source: event.source,
    }));
}

export function interleaveWithTransitGaps(
  calendarItems: TimelineItem[],
  bartItems: TimelineItem[]
): TimelineItem[] {
  const merged: TimelineItem[] = [];
  let calIdx = 0;
  let bartIdx = 0;

  while (calIdx < calendarItems.length || bartIdx < bartItems.length) {
    const cal = calendarItems[calIdx];
    const bart = bartItems[bartIdx];

    if (!bart) {
      merged.push(cal);
      calIdx++;
      continue;
    }
    if (!cal) {
      merged.push(bart);
      bartIdx++;
      continue;
    }

    const calTime = cal.type === 'CALENDAR_EVENT' ? cal.startTime : '';
    const bartTime = bart.type === 'BART_TRANSIT' ? bart.departureTime : '';

    if (calTime <= bartTime) {
      merged.push(cal);
      calIdx++;
    } else {
      merged.push(bart);
      bartIdx++;
    }
  }

  return merged;
}
