import { View, Text, StyleSheet } from 'react-native';

interface OfflineBannerProps {
  message: string;
}

export function OfflineBanner({ message }: OfflineBannerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>[{message}]</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.4)',
    borderRadius: 4,
    backgroundColor: 'rgba(255, 59, 48, 0.05)',
  },
  text: {
    color: '#FF3B30',
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1,
    textAlign: 'center',
  },
});
