import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { formatDisplayTime } from '../utils/formatTime';

interface ArcReactorProps {
  minutesRemaining: number;
  label: string;
  timeStr: string;
  isTransitActive: boolean;
  leaveBy?: string | null;
}

export function ArcReactor({ minutesRemaining, label, timeStr, isTransitActive, leaveBy }: ArcReactorProps) {
  const size = 180;
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const maxMinutes = 60;
  const progress = Math.min(minutesRemaining / maxMinutes, 1);
  const strokeDashoffset = circumference * (1 - progress);
  const accentColor = isTransitActive ? '#00F0FF' : '#FFB800';

  return (
    <View style={styles.container}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#1A2A4A"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={accentColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={`${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>

        <View style={styles.centerText}>
          <Text style={[styles.minutes, { color: accentColor }]}>
            {minutesRemaining}
          </Text>
          <Text style={styles.minLabel}>MIN</Text>
        </View>
      </View>

      <Text style={[styles.targetLabel, { color: accentColor }]}>
        {isTransitActive ? '▸ NEXT DEPARTURE' : '▸ NEXT MEETING'}
      </Text>
      <Text style={styles.targetName}>{label}</Text>
      <Text style={styles.targetTime}>{timeStr === '--:--' ? timeStr : formatDisplayTime(timeStr)}</Text>
      {leaveBy && (
        <View style={styles.leaveByRow}>
          <Text style={styles.leaveByLabel}>LEAVE BY</Text>
          <Text style={[styles.leaveByTime, leaveBy === 'NOW' && styles.leaveByUrgent]}>
            {leaveBy}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  centerText: {
    alignItems: 'center',
  },
  minutes: {
    fontSize: 36,
    fontWeight: '700',
  },
  minLabel: {
    fontSize: 10,
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.5)',
    textTransform: 'uppercase',
    marginTop: 4,
  },
  targetLabel: {
    fontSize: 11,
    letterSpacing: 1,
    fontWeight: '500',
    marginTop: 12,
  },
  targetName: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    marginTop: 4,
  },
  targetTime: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
    marginTop: 2,
  },
  leaveByRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 8,
  },
  leaveByLabel: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 9,
    letterSpacing: 1.5,
    fontWeight: '600',
  },
  leaveByTime: {
    color: '#FFB800',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  leaveByUrgent: {
    color: '#FF3B30',
  },
});
