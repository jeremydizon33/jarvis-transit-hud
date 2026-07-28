import { View, Text, Pressable, StyleSheet } from 'react-native';
import { CalendarConnectionState } from '../types/calendar';
import { isGoogleDevMode } from '../services/googleCalendar';
import { isOutlookDevMode } from '../services/outlookCalendar';

interface HudHeaderProps {
  isTransitActive: boolean;
  onToggle: () => void;
  connectionState: CalendarConnectionState;
  stationAbbr: string;
  onStationPress: () => void;
  direction: 'toWork' | 'toHome';
  onDirectionToggle: () => void;
}

export function HudHeader({ isTransitActive, onToggle, connectionState, stationAbbr, onStationPress, direction, onDirectionToggle }: HudHeaderProps) {
  const accentColor = isTransitActive ? '#00F0FF' : '#FFB800';
  const googleDev = isGoogleDevMode();
  const outlookDev = isOutlookDevMode();

  const googleStatus = connectionState.google.connected
    ? googleDev ? 'DEV' : 'SYNCED'
    : 'OFF';
  const outlookStatus = connectionState.outlook.connected
    ? outlookDev ? 'DEV' : 'SYNCED'
    : 'OFF';

  return (
    <View style={styles.container}>
      {/* @ts-ignore - web-only style for Electron window dragging */}
      <View style={styles.dragRegion} />
      <View>
        <Text style={styles.title}>JARVIS TRANSIT</Text>
        <View style={styles.stationRow}>
          <Pressable onPress={onStationPress} style={styles.stationBtn}>
            <Text style={styles.stationText}>◉ {stationAbbr}</Text>
          </Pressable>
          <Pressable onPress={onDirectionToggle} style={styles.directionBtn}>
            <Text style={styles.directionText}>
              {direction === 'toWork' ? '→ WORK' : '← HOME'}
            </Text>
          </Pressable>
        </View>
        <View style={styles.statusRow}>
          <Text style={[
            styles.statusBadge,
            { color: connectionState.google.connected ? '#34D399' : 'rgba(255,255,255,0.25)' },
          ]}>
            GMAIL: {googleStatus}
          </Text>
          <Text style={styles.statusSep}>|</Text>
          <Text style={[
            styles.statusBadge,
            { color: connectionState.outlook.connected ? '#34D399' : 'rgba(255,255,255,0.25)' },
          ]}>
            OUTLOOK: {outlookStatus}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={onToggle}
        style={[
          styles.toggleBtn,
          { borderColor: accentColor, backgroundColor: accentColor + '10' },
        ]}
      >
        <Text style={[styles.toggleText, { color: accentColor }]}>
          {isTransitActive ? '🚆 COMMUTE HUD: ON' : '🛡️ STEALTH MODE: WFH'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 12,
    position: 'relative',
  },
  dragRegion: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 36,
    // @ts-ignore - web only
    WebkitAppRegion: 'drag',
  } as any,
  title: {
    fontSize: 10,
    letterSpacing: 3,
    color: 'rgba(0, 240, 255, 0.6)',
    textTransform: 'uppercase',
  },
  stationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    gap: 8,
  },
  stationBtn: {
    paddingVertical: 2,
  },
  stationText: {
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#00F0FF',
    fontWeight: '600',
  },
  directionBtn: {
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.3)',
    borderRadius: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  directionText: {
    fontSize: 8,
    letterSpacing: 1,
    color: '#00F0FF',
    fontWeight: '700',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusBadge: {
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 1,
  },
  statusSep: {
    color: 'rgba(255,255,255,0.15)',
    fontSize: 8,
    marginHorizontal: 6,
  },
  toggleBtn: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 2,
  },
  toggleText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
