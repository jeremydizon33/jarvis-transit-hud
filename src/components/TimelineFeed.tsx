import { View, StyleSheet } from 'react-native';
import { TimelineItem } from '../types/timeline';
import { ParsedDeparture } from '../types/bart';
import { CalendarCard } from './CalendarCard';
import { BartCard } from './BartCard';
import { LiveBartCard } from './LiveBartCard';

interface TimelineFeedProps {
  items: TimelineItem[];
  liveDepartures?: ParsedDeparture[];
  isRefreshing?: boolean;
  isTransitActive: boolean;
}

export function TimelineFeed({ items, liveDepartures, isRefreshing = false, isTransitActive }: TimelineFeedProps) {
  const hasLiveData = liveDepartures && liveDepartures.length > 0 && isTransitActive;

  const groupedDepartures = (() => {
    if (!hasLiveData) return [];
    const byDest: Record<string, ParsedDeparture[]> = {};
    for (const dep of liveDepartures) {
      if (!byDest[dep.destination]) byDest[dep.destination] = [];
      if (byDest[dep.destination].length < 2) byDest[dep.destination].push(dep);
    }
    return Object.values(byDest).flat();
  })();

  return (
    <View style={styles.container}>
      <View style={styles.axis} />

      {hasLiveData && groupedDepartures.map((dep, i) => (
        <LiveBartCard
          key={`live-${dep.destination}-${dep.minutes}-${i}`}
          departure={dep}
          isRefreshing={isRefreshing}
        />
      ))}

      {items.map((item) => {
        if (item.type === 'BART_TRANSIT') {
          if (hasLiveData) return null;
          return <BartCard key={item.id} transit={item} />;
        }
        return <CalendarCard key={item.id} event={item} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 4,
  },
  axis: {
    position: 'absolute',
    left: 24,
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(0, 240, 255, 0.15)',
  },
});
