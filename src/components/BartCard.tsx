import { View, Text, StyleSheet } from 'react-native';
import { BartTransit } from '../types/timeline';
import { TimelineCard } from './TimelineCard';
import { formatDisplayTime } from '../utils/formatTime';

interface BartCardProps {
  transit: BartTransit;
}

export function BartCard({ transit }: BartCardProps) {
  const isTight = transit.walkingBufferMinutes <= 5;
  const accentColor = isTight ? '#FFB800' : '#00F0FF';

  return (
    <TimelineCard accentColor={accentColor}>
      <View style={styles.topRow}>
        <View style={styles.left}>
          <View style={[styles.dot, { backgroundColor: transit.lineColor }]} />
          <Text style={[styles.time, { color: accentColor }]}>
            {formatDisplayTime(transit.departureTime)}
          </Text>
        </View>
        <View style={styles.right}>
          {isTight && <Text style={styles.tightBadge}>TIGHT</Text>}
          {transit.platform && (
            <Text style={styles.platform}>PLT {transit.platform}</Text>
          )}
        </View>
      </View>

      <View style={styles.routeRow}>
        <Text style={styles.station}>{transit.origin}</Text>
        <Text style={styles.arrow}>→</Text>
        <Text style={styles.station}>{transit.destination}</Text>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.meta}>{transit.estimatedMinutes}min</Text>
        <Text style={styles.metaSep}>·</Text>
        <Text style={styles.meta}>{transit.line}</Text>
        <Text style={styles.metaSep}>·</Text>
        <Text style={styles.meta}>🚶 {transit.walkingBufferMinutes}min</Text>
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
  time: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  tightBadge: {
    color: '#FFB800',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    marginRight: 8,
  },
  platform: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 9,
    letterSpacing: 1,
    fontWeight: '600',
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  station: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    fontWeight: '500',
  },
  arrow: {
    color: 'rgba(0, 240, 255, 0.5)',
    fontSize: 11,
    marginHorizontal: 8,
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
