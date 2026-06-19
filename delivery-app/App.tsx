import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import {
  useFonts,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import { Fraunces_600SemiBold, Fraunces_700Bold } from '@expo-google-fonts/fraunces';

import { useApp } from './src/store';
import { colors, font } from './src/theme';
import TabBar from './src/ui/TabBar';
import Login from './src/screens/Login';
import Home from './src/screens/Home';
import ActiveDelivery from './src/screens/ActiveDelivery';
import Earnings from './src/screens/Earnings';
import Profile from './src/screens/Profile';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, primary: colors.brand, card: colors.bg, text: colors.ink },
};

function MainTabs() {
  return (
    <Tabs.Navigator tabBar={props => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="Home"     component={Home} />
      <Tabs.Screen name="Earnings" component={Earnings} />
      <Tabs.Screen name="Profile"  component={Profile} />
    </Tabs.Navigator>
  );
}

export default function App() {
  const { hydrated, hydrate, user } = useApp();
  const [fontsLoaded] = useFonts({
    Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold,
    Fraunces_600SemiBold, Fraunces_700Bold,
  });
  useEffect(() => { hydrate(); }, [hydrate]);

  if (!hydrated || !fontsLoaded) return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
      <ActivityIndicator color={colors.brand} size="large" />
    </View>
  );

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: colors.bg },
            headerTitleStyle: { fontFamily: font.display, fontSize: 19, color: colors.ink },
            headerTintColor: colors.ink,
            headerShadowVisible: false,
            animation: 'slide_from_right',
          }}>
          {!user ? <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} /> : (
            <>
              <Stack.Screen name="Tabs"           component={MainTabs}       options={{ headerShown: false }} />
              <Stack.Screen name="ActiveDelivery" component={ActiveDelivery} options={{ title: 'Active delivery' }} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
