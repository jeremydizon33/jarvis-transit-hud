import { View, Text, StyleSheet } from 'react-native';
import { BartTransit } from '../types/timeline';
import { ReticleBrackets } from './ReticleBrackets';
import { formatDisplayTime } from '../utils/formatTime';

interface BartCardProps {
  transit: BartTransit;
}

export function BartCard({ transit }: BartCardProps) {
  const isTightBuffer = transit.walkingBufferMinutes <= 5;
  const bracketColor = isTightBuffer ? '#FFB800' : '#00F0FF';

  return (
    <ReticleBrackets color={bracketColor}>
      <View style={styles.topRow}>
        <View style={styles.lineRow}>
          <View style={[styles.dot, { backgroundColor: transit.lineColor }]} />
          <Text style={styles.departTime}>{formatDisplayTime(transit.departureTime)}</Text>
        </View>
        <View style={styles.lineRow}>
          {isTightBuffer && <Text style={styles.tightBadge}>⚠ TIGHT</Text>}
          <Text style={styles.platform}>PLT {transit.platform}</Text>
        </View>
      </View>

      <View style={styles.routeRow}>
        <Text style={styles.station}>{transit.origin}</Text>
        <Text style={styles.arrow}>→</Text>
        <Text style={styles.station}>{transit.destination}</Text>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.meta}>
          {transit.estimatedMinutes}min • {transit.line}
        </Text>
        <Text style={styles.meta}>
          🚶 {transit.walkingBufferMinutes}min buffer
        </Text>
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
  departTime: {
    color: '#00F0FF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  tightBadge: {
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
  station: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
  },
  arrow: {
    color: 'rgba(0,240,255,0.5)',
    fontSize: 10,
    marginHorizontal: 8,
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
