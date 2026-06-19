/**
 * Custom floating tab bar — dark teal pill with a saffron center FAB.
 */
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { colors, font, shadow } from '../theme';
import Icon, { IconName } from './Icon';

const TAB_META: Record<string, { icon: IconName; iconActive: IconName; label: string }> = {
  Home:   { icon: 'home', iconActive: 'home-filled', label: 'Home' },
  Orders: { icon: 'receipt', iconActive: 'receipt', label: 'Orders' },
  Stock:  { icon: 'package', iconActive: 'package-filled', label: 'Stock' },
  More:   { icon: 'dashboard', iconActive: 'dashboard', label: 'More' },
};

export default function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const routes = state.routes.filter(r => TAB_META[r.name]);
  const left = routes.slice(0, 2);
  const right = routes.slice(2);

  const renderTab = (route: (typeof routes)[number]) => {
    const idx = state.routes.findIndex(r => r.key === route.key);
    const focused = state.index === idx;
    const meta = TAB_META[route.name];
    return (
      <Pressable
        key={route.key}
        onPress={() => {
          Haptics.selectionAsync();
          const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !e.defaultPrevented) navigation.navigate(route.name);
        }}
        style={{ flex: 1, alignItems: 'center', paddingVertical: 9, gap: 3 }}
      >
        <Icon name={focused ? meta.iconActive : meta.icon} size={22} color={focused ? colors.accent : 'rgba(255,255,255,0.55)'} strokeWidth={focused ? 2 : 1.75} />
        <Text style={{ fontFamily: font.heavy, fontSize: 10, letterSpacing: 0.3, color: focused ? '#fff' : 'rgba(255,255,255,0.5)' }}>
          {meta.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, bottom: Math.max(insets.bottom, 12) }}>
      <View style={{
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: colors.brandDeep, borderRadius: 28,
        paddingHorizontal: 10, height: 64,
        ...shadow.float,
      }}>
        {left.map(renderTab)}
        {/* center FAB — Add product */}
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            navigation.navigate('AddProduct' as never);
          }}
          style={{
            width: 58, height: 58, borderRadius: 22, marginTop: -26,
            backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center',
            borderWidth: 4, borderColor: colors.bg,
            shadowColor: colors.accentDark, shadowOpacity: 0.4, shadowRadius: 12,
            shadowOffset: { width: 0, height: 6 }, elevation: 9,
          }}
        >
          <Icon name="plus" size={26} color="#fff" strokeWidth={2.6} />
        </Pressable>
        {right.map(renderTab)}
      </View>
    </View>
  );
}
