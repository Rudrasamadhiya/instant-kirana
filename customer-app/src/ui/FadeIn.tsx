import React, { useEffect, useRef } from 'react';
import { Animated, ViewStyle } from 'react-native';

export default function FadeIn({
  children, delay = 0, from = 12, style,
}: { children: React.ReactNode; delay?: number; from?: number; style?: ViewStyle | ViewStyle[] }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 380, delay, useNativeDriver: true }).start();
  }, [v, delay]);
  const opacity = v;
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] });
  return (
    <Animated.View style={[{ opacity, transform: [{ translateY }] }, style]}>
      {children}
    </Animated.View>
  );
}
