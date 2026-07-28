import { useState, useCallback, useMemo } from 'react';
import { TimelineItem } from '../types/timeline';

export function useTransitMode(calendarItems?: TimelineItem[]) {
  const [isTransitActive, setIsTransitActive] = useState(true);

  const toggle = useCallback(() => {
    setIsTransitActive((prev) => !prev);
  }, []);

  const filteredTimeline = useMemo<TimelineItem[]>(() => {
    return calendarItems || [];
  }, [calendarItems]);

  const nextTarget = useMemo(() => {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const candidates = filteredTimeline.filter((item) => item.type === 'CALENDAR_EVENT');

    for (const item of candidates) {
      if (item.type !== 'CALENDAR_EVENT') continue;
      const [h, m] = item.startTime.split(':').map(Number);
      const itemMinutes = h * 60 + m;
      if (itemMinutes > currentMinutes) {
        return {
          label: item.title,
          minutesRemaining: itemMinutes - currentMinutes,
          timeStr: item.startTime,
        };
      }
    }

    return { label: 'No upcoming', minutesRemaining: 0, timeStr: '--:--' };
  }, [filteredTimeline]);

  return { isTransitActive, toggle, filteredTimeline, nextTarget };
}
