import { View, Text, StyleSheet } from 'react-native';
import { ParsedDeparture } from '../types/bart';
import { TimelineCard } from './TimelineCard';
import { PulseIndicator } from './PulseIndicator';

interface LiveBartCardProps {
  departure: ParsedDeparture;
  isRefreshing: boolean;
}

export function LiveBartCard({ departure, isRefreshing }: LiveBartCardProps) {
  const minutesDisplay =
    typeof departure.minutes === 'number'
      ? `${departure.minutes} min`
      : departure.minutes;

  const isTight = typeof departure.minutes === 'number' && departure.minutes <= 5;
  const isImmediate = departure.minutes === 'Leaving' || departure.minutes === 'Boarding';
  const accentColor = isImmediate ? '#FF3B30' : isTight ? '#FFB800' : '#00F0FF';

  return (
    <TimelineCard accentColor={accentColor}>
      <View style={styles.topRow}>
        <View style={styles.left}>
          <View style={[styles.dot, { backgroundColor: departure.lineColor }]} />
          <Text style={[styles.minutes, { color: accentColor }]}>
            {minutesDisplay}
          </Text>
          {isRefreshing && <PulseIndicator />}
        </View>
        <View style={styles.right}>
          {departure.delay > 0 && (
            <Text style={styles.delayBadge}>+{departure.delay}s</Text>
          )}
          <Text style={styles.platform}>PLT {departure.platform}</Text>
        </View>
      </View>

      <Text style={styles.destination}>{departure.destination}</Text>

      <View style={styles.metaRow}>
        <Text style={styles.meta}>{departure.carLength} Car</Text>
        <Text style={styles.metaSep}>·</Text>
        <Text style={styles.meta}>{departure.direction}</Text>
      </View>
    </TimelineCard>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  minutes: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  delayBadge: {
    color: '#FFB800',
    fontSize: 9,
    letterSpacing: 1,
    marginRight: 8,
  },
  platform: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 9,
    letterSpacing: 1,
    fontWeight: '600',
  },
  destination: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  meta: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 9,
    letterSpacing: 1,
  },
  metaSep: {
    color: 'rgba(255,255,255,0.2)',
    fontSize: 9,
    marginHorizontal: 6,
  },
});
