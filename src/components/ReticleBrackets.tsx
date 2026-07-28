import { View, Text, StyleSheet } from 'react-native';

interface ReticleBracketsProps {
  color?: string;
  children: React.ReactNode;
}

export function ReticleBrackets({ color = '#00F0FF', children }: ReticleBracketsProps) {
  const bracketStyle = { color, fontSize: 14, opacity: 0.6 };

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.tl, bracketStyle]}>┌</Text>
      <Text style={[styles.tr, bracketStyle]}>┐</Text>
      <Text style={[styles.bl, bracketStyle]}>└</Text>
      <Text style={[styles.br, bracketStyle]}>┘</Text>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 16,
    marginVertical: 6,
    position: 'relative',
  },
  content: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  tl: { position: 'absolute', top: 0, left: 0 },
  tr: { position: 'absolute', top: 0, right: 0 },
  bl: { position: 'absolute', bottom: 0, left: 0 },
  br: { position: 'absolute', bottom: 0, right: 0 },
});
