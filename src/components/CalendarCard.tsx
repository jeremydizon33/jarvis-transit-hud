import { View, Text, StyleSheet } from 'react-native';
import { CalendarEvent } from '../types/timeline';
import { TimelineCard } from './TimelineCard';
import { formatDisplayTime } from '../utils/formatTime';

interface CalendarCardProps {
  event: CalendarEvent;
}

const SOURCE_LABELS: Record<string, string> = {
  GMAIL: 'G',
  OUTLOOK: 'O',
};

export function CalendarCard({ event }: CalendarCardProps) {
  const accentColor = event.color || '#FFB800';
  const sourceLabel = event.source ? SOURCE_LABELS[event.source] : null;

  return (
    <TimelineCard accentColor={accentColor}>
      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          {sourceLabel && (
            <View style={[styles.badge, { backgroundColor: accentColor }]}>
              <Text style={styles.badgeText}>{sourceLabel}</Text>
            </View>
          )}
          <Text style={styles.title} numberOfLines={1}>{event.title}</Text>
        </View>
        <View style={styles.timeCol}>
          <Text style={styles.time}>{formatDisplayTime(event.startTime)}</Text>
          {event.endTime && (
            <Text style={styles.endTime}>{formatDisplayTime(event.endTime)}</Text>
          )}
        </View>
      </View>

      {event.location && (
        <Text style={styles.location} numberOfLines={1}>{event.location}</Text>
      )}
    </TimelineCard>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  badge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    opacity: 0.9,
  },
  badgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '700',
  },
  title: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  timeCol: {
    alignItems: 'flex-end',
  },
  time: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  endTime: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  location: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
    marginTop: 5,
    letterSpacing: 0.3,
  },
});
