import { View, Text, StyleSheet } from 'react-native';
import { TimelineItem } from '../types/timeline';
import { ParsedDeparture } from '../types/bart';
import { CalendarCard } from './CalendarCard';
import { BartCard } from './BartCard';
import { DepartureCarousel } from './DepartureCarousel';

interface TimelineFeedProps {
  items: TimelineItem[];
  liveDepartures?: ParsedDeparture[];
  isRefreshing?: boolean;
  isTransitActive: boolean;
  validDestinations?: string[] | null;
}

function SectionLabel({ label }: { label: string }) {
  return (
    <View style={styles.sectionRow}>
      <View style={styles.sectionLine} />
      <Text style={styles.sectionLabel}>{label}</Text>
      <View style={styles.sectionLine} />
    </View>
  );
}

export function TimelineFeed({ items, liveDepartures, isRefreshing = false, isTransitActive, validDestinations }: TimelineFeedProps) {
  const hasLiveData = liveDepartures && liveDepartures.length > 0 && isTransitActive;

  const groupedDepartures = (() => {
    if (!hasLiveData) return [];
    let filtered = liveDepartures.filter(d => !d.cancelled);
    if (validDestinations) {
      filtered = filtered.filter(d => validDestinations.includes(d.destinationAbbr));
    }
    return filtered.slice(0, 8);
  })();

  const calendarItems = items.filter(i => i.type === 'CALENDAR_EVENT');
  const transitItems = items.filter(i => i.type === 'BART_TRANSIT');

  return (
    <View style={styles.container}>
      {hasLiveData && (
        <>
          <SectionLabel label="DEPARTURES" />
          <DepartureCarousel departures={groupedDepartures} isRefreshing={isRefreshing} />
        </>
      )}

      {!hasLiveData && transitItems.length > 0 && (
        <>
          <SectionLabel label="DEPARTURES" />
          {transitItems.map((item) => (
            <BartCard key={item.id} transit={item as any} />
          ))}
        </>
      )}

      {calendarItems.length > 0 && (
        <>
          <SectionLabel label="SCHEDULE" />
          {calendarItems.map((item) => (
            <CalendarCard key={item.id} event={item as any} />
          ))}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 4,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 8,
  },
  sectionLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(0, 240, 255, 0.15)',
  },
  sectionLabel: {
    color: 'rgba(0, 240, 255, 0.5)',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
    marginHorizontal: 12,
  },
});
