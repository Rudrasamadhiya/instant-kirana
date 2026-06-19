/**
 * Shimmer — soft sweeping highlight for loading skeletons.
 * Pure RN Animated, no extra deps.
 */
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle, StyleProp, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme';

export default function Shimmer({ style, radius = 12 }: { style?: StyleProp<ViewStyle>; radius?: number }) {
  const x = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(x, {
        toValue: 1, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [x]);

  const translateX = x.interpolate({ inputRange: [-1, 1], outputRange: [-160, 160] });

  return (
    <View style={[{ backgroundColor: colors.inkBg, borderRadius: radius, overflow: 'hidden' }, style]}>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX }] }]}>
        <LinearGradient
          colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.55)', 'rgba(255,255,255,0)']}
          start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }}
          style={{ flex: 1, width: 160 }}
        />
      </Animated.View>
    </View>
  );
}
