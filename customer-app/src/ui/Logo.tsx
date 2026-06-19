import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, font } from '../theme';

type Tone = 'brand' | 'accent' | 'mono';
type Props = { size?: number; showWord?: boolean; tone?: Tone };

const toneBg: Record<Tone, string> = {
  brand: colors.brand,
  accent: colors.accent,
  mono: colors.ink,
};

// Mark — forest-green rounded square, cream basket with saffron sun-dot.
// Editorial, crafted: flat color, hairline geometry, no gradients.
export function LogoMark({ size = 40, tone = 'brand' }: { size?: number; tone?: Tone }) {
  const bg = toneBg[tone];
  const inner = size * 0.52;
  const cream = '#FAF7E8';
  return (
    <View style={{
      width: size, height: size, borderRadius: size * 0.26,
      backgroundColor: bg, alignItems: 'center', justifyContent: 'center',
    }}>
      {/* saffron sun-dot, top right */}
      <View style={{
        position: 'absolute', top: size * 0.14, right: size * 0.14,
        width: size * 0.14, height: size * 0.14, borderRadius: size * 0.07,
        backgroundColor: colors.accent,
      }} />
      {/* basket handle */}
      <View style={{
        position: 'absolute', top: size * 0.2, width: inner * 0.52, height: inner * 0.34,
        borderTopLeftRadius: inner, borderTopRightRadius: inner,
        borderWidth: Math.max(2, size * 0.05), borderColor: cream, borderBottomWidth: 0,
      }} />
      {/* basket body */}
      <View style={{
        marginTop: size * 0.14,
        width: inner, height: inner * 0.62,
        borderBottomLeftRadius: inner * 0.36, borderBottomRightRadius: inner * 0.36,
        borderTopLeftRadius: 3, borderTopRightRadius: 3,
        backgroundColor: cream, alignItems: 'center', justifyContent: 'center',
      }}>
        {/* weave line */}
        <View style={{ width: inner * 0.6, height: Math.max(1.5, size * 0.035), borderRadius: 2, backgroundColor: bg }} />
      </View>
    </View>
  );
}

export default function Logo({ size = 36, showWord = true, tone = 'brand' }: Props) {
  return (
    <View style={styles.row}>
      <LogoMark size={size} tone={tone} />
      {showWord && (
        <View style={{ marginLeft: 10 }}>
          <Text style={[styles.word, { fontSize: size * 0.46 }]}>Instant Kirana</Text>
          <Text style={styles.tag}>fresh from your street</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  word: { fontFamily: font.display, color: colors.ink },
  tag: { fontSize: 10, fontFamily: 'Manrope_700Bold', letterSpacing: 1.2, textTransform: 'uppercase', color: colors.accentDark, marginTop: 1 },
});
