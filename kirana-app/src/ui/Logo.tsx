import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Rect, Path, Circle } from 'react-native-svg';
import { colors, font } from '../theme';

type Tone = 'brand' | 'light' | 'mono';

/**
 * "Bazaar basket" mark — deep-teal rounded square, woven basket with
 * a saffron lightning bolt (instant delivery) rising out of it.
 */
export function LogoMark({ size = 44, tone = 'brand' }: { size?: number; tone?: Tone }) {
  const bg = tone === 'light' ? '#FFFFFF' : tone === 'mono' ? colors.ink : colors.brand;
  const basket = tone === 'light' ? colors.brand : '#FFFFFF';
  const bolt = colors.accent;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x="0" y="0" width="64" height="64" rx="18" fill={bg} />
      {/* bolt */}
      <Path d="M36 10 L26 28 L33 28 L29 42 L42 22 L34.5 22 L40 10 Z" fill={bolt} />
      {/* basket body */}
      <Path d="M15 34 H49 L45.5 52 Q45 55 42 55 H22 Q19 55 18.5 52 Z" fill={basket} />
      {/* weave lines */}
      <Path d="M22 38.5 L42.5 38.5 M21 44 L43 44 M22 49.5 L42 49.5" stroke={bg} strokeWidth="2.4" strokeLinecap="round" />
      <Path d="M26 36 L27.5 53 M32 36 L32 53 M38 36 L36.5 53" stroke={bg} strokeWidth="2.4" strokeLinecap="round" />
      {/* rim */}
      <Rect x="13" y="31" width="38" height="5.5" rx="2.75" fill={basket} />
      <Circle cx="49" cy="14" r="3" fill={bolt} opacity="0.55" />
    </Svg>
  );
}

export default function Logo({ size = 40, showWord = true, tone = 'brand', onDark = false }: {
  size?: number; showWord?: boolean; tone?: Tone; onDark?: boolean;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <LogoMark size={size} tone={tone} />
      {showWord && (
        <View style={{ marginLeft: 12 }}>
          <Text style={{ fontFamily: font.display, fontSize: size * 0.42, color: onDark ? '#fff' : colors.ink, letterSpacing: 0.2 }}>
            Instant <Text style={{ color: colors.accent }}>Kirana</Text>
          </Text>
          <Text style={{ fontFamily: font.bold, fontSize: size * 0.21, letterSpacing: 2.2, textTransform: 'uppercase', color: onDark ? colors.onBrandSoft : colors.inkSoft, marginTop: 1 }}>
            Apni dukaan, turant
          </Text>
        </View>
      )}
    </View>
  );
}
