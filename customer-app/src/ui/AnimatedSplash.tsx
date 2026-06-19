/**
 * AnimatedSplash — branded boot overlay.
 * A soft pale-yellow → sage gradient sheet; the logo breathes in with a
 * halo glow, three haldi dots bounce while the app boots, then the whole
 * sheet lifts away once everything is ready.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, font, withAlpha } from '../theme';
import Loader from './Loader';

export default function AnimatedSplash({ ready }: { ready: boolean }) {
  const scale = useRef(new Animated.Value(0.7)).current;
  const fade  = useRef(new Animated.Value(0)).current;
  const lift  = useRef(new Animated.Value(0)).current;
  const halo  = useRef(new Animated.Value(0)).current;
  const [gone, setGone] = useState(false);

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 420, useNativeDriver: true }),
    ]).start();
    Animated.loop(Animated.sequence([
      Animated.timing(halo, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(halo, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ])).start();
  }, []);

  useEffect(() => {
    if (!ready) return;
    Animated.timing(lift, {
      toValue: 1, duration: 460, delay: 250,
      easing: Easing.in(Easing.cubic), useNativeDriver: true,
    }).start(() => setGone(true));
  }, [ready]);

  if (gone) return null;

  const translateY = lift.interpolate({ inputRange: [0, 1], outputRange: [0, -60] });
  const sheetFade  = lift.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const haloScale  = halo.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] });
  const haloOpacity = halo.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.08] });

  return (
    <Animated.View pointerEvents={ready ? 'none' : 'auto'}
      style={[StyleSheet.absoluteFill, styles.sheet, { opacity: sheetFade }]}>
      <LinearGradient
        colors={[colors.bg, colors.brandTint, colors.brandLight]}
        start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={{ alignItems: 'center', opacity: fade, transform: [{ scale }, { translateY }] }}>
        <View style={styles.markWrap}>
          <Animated.View style={[styles.halo, { backgroundColor: withAlpha(colors.accent, 1), opacity: haloOpacity, transform: [{ scale: haloScale }] }]} />
          <Image source={require('../../assets/icon.png')} style={styles.mark} />
        </View>
        <Text style={styles.word}>Instant <Text style={{ color: colors.accent }}>Kirana</Text></Text>
        <Text style={styles.tag}>APNI DUKAAN, TURANT</Text>
        <View style={{ marginTop: 22 }}>
          <Loader size={9} color={colors.brand} gap={7} />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: { alignItems: 'center', justifyContent: 'center', zIndex: 99, elevation: 99 },
  markWrap: { alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 132, height: 132, borderRadius: 40 },
  mark: { width: 96, height: 96, borderRadius: 26 },
  word: { fontFamily: font.display, fontSize: 26, color: colors.ink, marginTop: 18 },
  tag: { fontFamily: font.sansHeavy, fontSize: 10, letterSpacing: 2.4, color: colors.inkSoft, marginTop: 6 },
});
