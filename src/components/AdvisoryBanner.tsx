import { View, Text, StyleSheet } from 'react-native';
import { ParsedAdvisory } from '../types/bart';

interface AdvisoryBannerProps {
  advisories: ParsedAdvisory[];
}

export function AdvisoryBanner({ advisories }: AdvisoryBannerProps) {
  if (advisories.length === 0) return null;

  return (
    <View style={styles.container}>
      {advisories.map((adv) => (
        <View
          key={adv.id}
          style={[
            styles.banner,
            { borderColor: adv.isCritical ? '#FF3B30' : '#FFB800' },
          ]}
        >
          <Text style={[styles.badge, { color: adv.isCritical ? '#FF3B30' : '#FFB800' }]}>
            {adv.isCritical ? '⛔ CRITICAL' : '⚠ ADVISORY'}
          </Text>
          <Text style={styles.description} numberOfLines={2}>
            {adv.description}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  banner: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 6,
    backgroundColor: 'rgba(255, 184, 0, 0.05)',
  },
  badge: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 4,
  },
  description: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
    lineHeight: 16,
  },
});
