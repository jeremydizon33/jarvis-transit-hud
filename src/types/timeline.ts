export type TimelineItemType = 'CALENDAR_EVENT' | 'BART_TRANSIT';

export interface CalendarEvent {
  type: 'CALENDAR_EVENT';
  id: string;
  title: string;
  startTime: string; // HH:mm
  endTime: string;
  location?: string;
  color?: string;
  source?: 'GMAIL' | 'OUTLOOK';
}

export interface BartTransit {
  type: 'BART_TRANSIT';
  id: string;
  departureTime: string; // HH:mm
  origin: string;
  destination: string;
  line: string;
  lineColor: string;
  estimatedMinutes: number;
  walkingBufferMinutes: number;
  platform?: number;
}

export type TimelineItem = CalendarEvent | BartTransit;
