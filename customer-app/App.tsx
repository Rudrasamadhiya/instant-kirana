import React, { useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Animated, StyleSheet } from 'react-native';
import {
  useFonts,
  Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import { Fraunces_600SemiBold, Fraunces_700Bold } from '@expo-google-fonts/fraunces';

import { useApp } from './src/store';
import { useConfig } from './src/sdui/useConfig';
import { colors, font } from './src/theme';
import Icon, { IconName } from './src/ui/Icon';
import Press from './src/ui/Press';
import AnimatedSplash from './src/ui/AnimatedSplash';
import Login from './src/screens/Login';
import Home from './src/screens/Home';
import Categories from './src/screens/Categories';
import StoreDetail from './src/screens/StoreDetail';
import ProductDetail from './src/screens/ProductDetail';
import Cart from './src/screens/Cart';
import Checkout from './src/screens/Checkout';
import Tracking from './src/screens/Tracking';
import Orders from './src/screens/Orders';
import Profile from './src/screens/Profile';
import AddAddress from './src/screens/AddAddress';
import Search from './src/screens/Search';
import LanguagePicker from './src/screens/LanguagePicker';
import { subscribe } from './src/api/socket';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const TAB_ICONS: Record<string, { off: IconName; on: IconName; label: string }> = {
  Home:    { off: 'home',      on: 'home-filled',    label: 'Home' },
  Aisles:  { off: 'dashboard', on: 'dashboard',      label: 'Aisles' },
  Cart:    { off: 'bag',       on: 'bag-filled',     label: 'Cart' },
  Orders:  { off: 'package',   on: 'package-filled', label: 'Orders' },
  Profile: { off: 'user',      on: 'user-filled',    label: 'Profile' },
};

// ── Floating sage pill tab bar — haldi cart FAB pops when an item lands ────
function BazaarTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const cartCount = useApp(s => s.cart.reduce((a, c) => a + c.qty, 0));
  const pop = useRef(new Animated.Value(1)).current;
  const prevCount = useRef(cartCount);

  useEffect(() => {
    if (cartCount > prevCount.current) {
      Animated.sequence([
        Animated.spring(pop, { toValue: 1.22, friction: 3, tension: 160, useNativeDriver: true }),
        Animated.spring(pop, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
      ]).start();
    }
    prevCount.current = cartCount;
  }, [cartCount]);

  const go = (route: { key: string; name: string }, focused: boolean) => () => {
    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
  };

  const cartIndex = state.routes.findIndex(r => r.name === 'Cart');
  const cartRoute = cartIndex >= 0 ? state.routes[cartIndex] : null;
  const cartFocused = state.index === cartIndex;

  return (
    <View pointerEvents="box-none" style={[styles.tabWrap, { bottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const cfg = TAB_ICONS[route.name];
          if (!cfg) return null;

          // Reserve the centre slot — the floating cart FAB sits over it.
          if (route.name === 'Cart') return <View key={route.key} style={styles.slot} />;

          return (
            <View key={route.key} style={styles.slot}>
              <Press onPress={go(route, focused)} haptic="light" style={styles.tabItem}>
                <Icon
                  name={focused ? cfg.on : cfg.off}
                  size={22}
                  color={focused ? colors.accent : 'rgba(250,247,232,0.6)'}
                  strokeWidth={focused ? 2 : 1.75}
                />
                <Text style={[styles.tabLabel, focused && styles.tabLabelOn]}>{cfg.label}</Text>
              </Press>
            </View>
          );
        })}
      </View>

      {/* Floating centre cart FAB — absolutely centred above the bar so it's
          evenly placed and never clipped by the bar's rounded, elevated edge. */}
      {cartRoute && (
        <View pointerEvents="box-none" style={styles.fabWrap}>
          <Press onPress={go(cartRoute, cartFocused)} haptic="medium">
            <Animated.View style={[styles.cartBtn, { transform: [{ scale: pop }] }, cartFocused && { backgroundColor: colors.accentDark }]}>
              <Icon name={cartFocused ? 'bag-filled' : 'bag'} size={24} color="#FFF8E4" />
              {cartCount > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeTxt}>{cartCount > 9 ? '9+' : cartCount}</Text>
                </View>
              )}
            </Animated.View>
          </Press>
        </View>
      )}
    </View>
  );
}

function MainTabs() {
  return (
    <Tabs.Navigator
      tabBar={(props) => <BazaarTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        // Fast tab switching: mount every tab once up-front (no first-tap delay),
        // then freeze inactive tabs so they cost zero re-renders while hidden.
        lazy: false,
        freezeOnBlur: true,
      }}>
      <Tabs.Screen name="Home" component={Home} />
      <Tabs.Screen name="Aisles" component={Categories} />
      <Tabs.Screen name="Cart" component={Cart} />
      <Tabs.Screen name="Orders" component={Orders} />
      <Tabs.Screen name="Profile" component={Profile} />
    </Tabs.Navigator>
  );
}

export default function App() {
  const { hydrated, hydrate, user } = useApp();
  const configReady = useConfig(s => s.ready);
  const loadConfig = useConfig(s => s.load);
  const [fontsLoaded] = useFonts({
    Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold,
    Fraunces_600SemiBold, Fraunces_700Bold,
  });

  // Boot: local state + SDUI config load in parallel (config also applies
  // server theme overrides before the main UI mounts).
  useEffect(() => { hydrate(); loadConfig(); }, [hydrate, loadConfig]);
  useEffect(() => { if (user) subscribe('customer', user.id); }, [user]);

  const ready = hydrated && fontsLoaded && configReady;

  // Fonts gate everything (Text styles reference them); until then show the
  // plain parchment sheet — the native splash is still covering the screen.
  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>
        {ready && (
          <NavigationContainer>
            <Stack.Navigator
              screenOptions={{
                headerStyle: { backgroundColor: colors.bg },
                headerTitleStyle: { fontFamily: font.display, fontSize: 18, color: colors.ink },
                headerTintColor: colors.ink,
                headerShadowVisible: false,
                contentStyle: { backgroundColor: colors.bg },
                animation: 'slide_from_right',
              }}>
              {/* LanguagePicker is accessible from both Login and authenticated screens */}
              <Stack.Screen name="LanguagePicker" component={LanguagePicker} options={{ headerShown: false }} />

              {!user ? (
                <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
              ) : (
                <>
                  <Stack.Screen name="Tabs"       component={MainTabs}    options={{ headerShown: false }} />
                  <Stack.Screen name="Store"      component={StoreDetail} options={{ title: 'Store' }} />
                  <Stack.Screen name="Product"    component={ProductDetail} options={{ title: 'Product' }} />
                  <Stack.Screen name="Checkout"   component={Checkout}    options={{ title: 'Checkout' }} />
                  <Stack.Screen name="Track"      component={Tracking}    options={{ title: 'Track order' }} />
                  <Stack.Screen name="AddAddress" component={AddAddress}  options={{ title: 'Add address' }} />
                  <Stack.Screen name="Search"     component={Search}      options={{ headerShown: false }} />
                </>
              )}
            </Stack.Navigator>
          </NavigationContainer>
        )}
        {/* Branded boot overlay — breathes in, lifts away when ready */}
        <AnimatedSplash ready={ready} />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabWrap: { position: 'absolute', left: 16, right: 16 },
  tabBar: {
    flexDirection: 'row', alignItems: 'stretch',
    backgroundColor: colors.brandDeep,
    borderRadius: 28, height: 64, paddingHorizontal: 6,
    shadowColor: colors.brandDeep, shadowOpacity: 0.32, shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 }, elevation: 9,
  },
  // Equal-width columns so the five tabs always spread evenly and centred.
  slot: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabItem: { alignItems: 'center', justifyContent: 'center', gap: 3, paddingVertical: 8, paddingHorizontal: 4 },
  tabLabel: { fontSize: 10, fontFamily: font.sansHeavy, letterSpacing: 0.4, color: 'rgba(250,247,232,0.55)' },
  tabLabelOn: { color: '#FAF7E8' },

  // Centre FAB floats over the reserved middle slot, raised above the bar.
  fabWrap: { position: 'absolute', left: 0, right: 0, top: -18, alignItems: 'center' },
  cartBtn: {
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 4, borderColor: colors.bg,
    shadowColor: colors.accentDark, shadowOpacity: 0.35, shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 }, elevation: 7,
  },
  cartBadge: {
    position: 'absolute', top: -2, right: -4,
    minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5,
    backgroundColor: colors.brandDeep,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: colors.bg,
  },
  cartBadgeTxt: { color: '#FAF7E8', fontSize: 10, fontFamily: font.sansHeavy },
});
