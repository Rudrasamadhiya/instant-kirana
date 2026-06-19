import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme';

type Props = { size?: number; showWord?: boolean; tone?: 'brand' | 'accent' | 'mono' };

const tones = {
  brand:  ['#22c55e', '#16a34a', '#15803d'] as const,
  accent: ['#fb923c', '#f97316', '#ea580c'] as const,
  mono:   ['#0f1115', '#1a1a1a', '#27272a'] as const,
};

// Custom mark — a basket-arrow glyph drawn with overlapping rounded shapes.
// Looks crafted, not boilerplate.
export function LogoMark({ size = 40, tone = 'brand' }: { size?: number; tone?: 'brand' | 'accent' | 'mono' }) {
  const colorsArr = tones[tone];
  const inner = size * 0.5;
  return (
    <LinearGradient
      colors={colorsArr as any}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={{ width: size, height: size, borderRadius: size * 0.28, alignItems: 'center', justifyContent: 'center', shadowColor: colorsArr[2], shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 6 }}
    >
      {/* basket: a curved trapezoid */}
      <View style={{ width: inner, height: inner * 0.7, borderBottomLeftRadius: inner * 0.4, borderBottomRightRadius: inner * 0.4, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: 'rgba(255,255,255,0.96)', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 2 }}>
        {/* the "speed line" — diagonal arrow inside the basket */}
        <View style={{ width: inner * 0.55, height: 3, borderRadius: 2, backgroundColor: colorsArr[2], transform: [{ rotate: '-15deg' }] }} />
      </View>
      {/* handle */}
      <View style={{ position: 'absolute', top: size * 0.18, width: inner * 0.55, height: inner * 0.32, borderTopLeftRadius: inner, borderTopRightRadius: inner, borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.96)', borderBottomWidth: 0 }} />
    </LinearGradient>
  );
}

export default function Logo({ size = 36, showWord = true, tone = 'brand' }: Props) {
  return (
    <View style={styles.row}>
      <LogoMark size={size} tone={tone} />
      {showWord && (
        <View style={{ marginLeft: 10 }}>
          <Text style={[styles.word, { fontSize: size * 0.5 }]}>Instant</Text>
          <Text style={[styles.word, { fontSize: size * 0.5, color: tone === 'accent' ? colors.accent : colors.brand, marginTop: -2 }]}>Kirana</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  word: { fontWeight: '900', letterSpacing: -0.3, color: colors.ink },
});
