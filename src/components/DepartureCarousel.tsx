import { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Animated, Pressable, Dimensions } from 'react-native';
import { ParsedDeparture } from '../types/bart';
import { LiveBartCard } from './LiveBartCard';

interface DepartureCarouselProps {
  departures: ParsedDeparture[];
  isRefreshing: boolean;
}

const CYCLE_INTERVAL = 5000;
const CARD_WIDTH = Dimensions.get('window').width - 32;

export function DepartureCarousel({ departures, isRefreshing }: DepartureCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const count = departures.length;

  useEffect(() => {
    setActiveIndex(0);
    slideAnim.setValue(0);
  }, [departures.length, slideAnim]);

  const animateTo = useCallback((index: number) => {
    Animated.timing(slideAnim, {
      toValue: -index * CARD_WIDTH,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [slideAnim]);

  const goTo = useCallback((index: number) => {
    const next = index % count;
    setActiveIndex(next);
    animateTo(next);
  }, [count, animateTo]);

  useEffect(() => {
    if (count <= 1) return;
    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % count;
        animateTo(next);
        return next;
      });
    }, CYCLE_INTERVAL);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [count, animateTo]);

  const handlePress = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    goTo(activeIndex + 1);
    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % count;
        animateTo(next);
        return next;
      });
    }, CYCLE_INTERVAL);
  };

  if (count === 0) return null;

  return (
    <View style={styles.container}>
      <Pressable onPress={handlePress} style={styles.trackWrapper}>
        <View style={[styles.track, { width: CARD_WIDTH * count }]}>
          <Animated.View
            style={[
              styles.slider,
              { transform: [{ translateX: slideAnim }], width: CARD_WIDTH * count },
            ]}
          >
            {departures.map((dep, i) => (
              <View key={`${dep.destination}-${dep.minutes}-${i}`} style={{ width: CARD_WIDTH }}>
                <LiveBartCard departure={dep} isRefreshing={isRefreshing && i === 0} />
              </View>
            ))}
          </Animated.View>
        </View>
      </Pressable>

      {count > 1 && (
        <View style={styles.dots}>
          {departures.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === activeIndex && styles.dotActive,
              ]}
            />
          ))}
          <Text style={styles.counter}>{activeIndex + 1}/{count}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 4,
  },
  trackWrapper: {
    overflow: 'hidden',
  },
  track: {
    overflow: 'hidden',
  },
  slider: {
    flexDirection: 'row',
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    marginBottom: 4,
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(0, 240, 255, 0.2)',
  },
  dotActive: {
    backgroundColor: '#00F0FF',
    shadowColor: '#00F0FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
  },
  counter: {
    color: 'rgba(255, 255, 255, 0.25)',
    fontSize: 9,
    letterSpacing: 1,
    marginLeft: 8,
  },
});
