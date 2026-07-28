import { View, Text, StyleSheet } from 'react-native';
import { ParsedDeparture } from '../types/bart';
import { ReticleBrackets } from './ReticleBrackets';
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
  const bracketColor = isImmediate ? '#FF3B30' : isTight ? '#FFB800' : '#00F0FF';

  return (
    <ReticleBrackets color={bracketColor}>
      <View style={styles.topRow}>
        <View style={styles.lineRow}>
          <View style={[styles.dot, { backgroundColor: departure.lineColor }]} />
          <Text style={[styles.minutesText, { color: bracketColor }]}>
            {minutesDisplay}
          </Text>
          {isRefreshing && <PulseIndicator />}
        </View>
        <View style={styles.lineRow}>
          {departure.delay > 0 && (
            <Text style={styles.delayBadge}>+{departure.delay}s</Text>
          )}
          <Text style={styles.platform}>PLT {departure.platform}</Text>
        </View>
      </View>

      <View style={styles.routeRow}>
        <Text style={styles.destination}>{departure.destination}</Text>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.meta}>{departure.carLength} Car Train</Text>
        <Text style={styles.meta}>{departure.direction}</Text>
      </View>

    </ReticleBrackets>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  minutesText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
  },
  delayBadge: {
    color: '#FFB800',
    fontSize: 9,
    letterSpacing: 1,
    marginRight: 8,
  },
  platform: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 9,
    letterSpacing: 1,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  destination: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  meta: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 9,
    letterSpacing: 1,
  },
});
