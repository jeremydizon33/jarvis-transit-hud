import { View, Text, StyleSheet } from 'react-native';
import { CalendarEvent } from '../types/timeline';
import { formatDisplayTime } from '../utils/formatTime';

interface CalendarCardProps {
  event: CalendarEvent;
}

const SOURCE_LABELS: Record<string, string> = {
  GMAIL: 'G',
  OUTLOOK: 'O',
};

export function CalendarCard({ event }: CalendarCardProps) {
  const sourceLabel = event.source ? SOURCE_LABELS[event.source] : null;

  return (
    <View style={styles.container}>
      <View style={[styles.colorBar, { backgroundColor: event.color || '#4A9EFF' }]} />
      <View style={styles.content}>
        <View style={styles.row}>
          <View style={styles.titleRow}>
            {sourceLabel && (
              <View style={[styles.sourceBadge, { backgroundColor: event.color || '#4A9EFF' }]}>
                <Text style={styles.sourceBadgeText}>{sourceLabel}</Text>
              </View>
            )}
            <Text style={styles.title}>{event.title}</Text>
          </View>
          <Text style={styles.time}>{formatDisplayTime(event.startTime)}</Text>
        </View>
        {event.location && (
          <Text style={styles.location}>◈ {event.location}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginLeft: 24,
    marginRight: 16,
    marginVertical: 6,
  },
  colorBar: {
    width: 3,
    height: 36,
    borderRadius: 2,
    marginRight: 12,
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  sourceBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
    opacity: 0.85,
  },
  sourceBadgeText: {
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
  time: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
    letterSpacing: 1,
  },
  location: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
    marginTop: 2,
    letterSpacing: 0.5,
  },
});
