import React, { useRef } from 'react';
import { Animated, Pressable, PressableProps, StyleProp, View, ViewStyle, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

type Props = PressableProps & {
  style?: StyleProp<ViewStyle>;
  scale?: number;
  haptic?: boolean | 'light' | 'medium' | 'heavy' | 'success';
  children?: React.ReactNode;
};

// A pressable that smoothly shrinks + plays a haptic on press. Subtle but
// makes every tap feel deliberate, like Blinkit/Zomato.
export default function Press({ children, style, scale = 0.97, haptic = 'light', onPressIn, onPressOut, onPress, ...rest }: Props) {
  const v = useRef(new Animated.Value(1)).current;
  const animate = (to: number) => Animated.spring(v, { toValue: to, useNativeDriver: true, bounciness: 0, speed: 50 }).start();

  const fire = (e: any) => {
    if (haptic && Platform.OS !== 'web') {
      const fn =
        haptic === 'success' ? () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : haptic === 'heavy' ? () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        : haptic === 'medium' ? () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
        : () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      fn().catch(() => {});
    }
    onPress?.(e);
  };

  return (
    <Animated.View style={{ transform: [{ scale: v }] }}>
      <Pressable
        {...rest}
        style={style as any}
        onPressIn={(e) => { animate(scale); onPressIn?.(e); }}
        onPressOut={(e) => { animate(1); onPressOut?.(e); }}
        onPress={fire}
      >
        {children as any}
      </Pressable>
    </Animated.View>
  );
}
