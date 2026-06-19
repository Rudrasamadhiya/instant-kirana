import React, { useEffect, useRef } from 'react';
import { Animated, View, ViewStyle, StyleSheet } from 'react-native';
import { colors, radius } from '../theme';

export function Skeleton({ style }: { style?: ViewStyle | ViewStyle[] }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, [v]);
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.9] });
  return <Animated.View style={[{ backgroundColor: colors.inkBg, borderRadius: radius.sm, opacity }, style]} />;
}

export function StoreCardSkeleton() {
  return (
    <View style={styles.card}>
      <Skeleton style={{ width: '100%', height: 140, borderRadius: 0 }} />
      <View style={{ padding: 14, gap: 8 }}>
        <Skeleton style={{ width: '60%', height: 16 }} />
        <Skeleton style={{ width: '40%', height: 12 }} />
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
          <Skeleton style={{ width: 60, height: 22, borderRadius: radius.pill }} />
          <Skeleton style={{ width: 60, height: 22, borderRadius: radius.pill }} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, marginBottom: 12, overflow: 'hidden', borderWidth: 1, borderColor: colors.inkLine },
});
