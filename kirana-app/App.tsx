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
import { colors } from './src/theme';
import TabBar from './src/ui/TabBar';
import Login from './src/screens/Login';
import Dashboard from './src/screens/Dashboard';
import OrderDetail from './src/screens/OrderDetail';
import History from './src/screens/History';
import Inventory from './src/screens/Inventory';
import AddProduct from './src/screens/AddProduct';
import ProductDetail from './src/screens/ProductDetail';
import StoreSetup from './src/screens/StoreSetup';
import Gate from './src/screens/Gate';
import VerificationPending from './src/screens/VerificationPending';
import EditShop from './src/screens/EditShop';
import DeliveryBoys from './src/screens/DeliveryBoys';
import Offers from './src/screens/Offers';
import Marketing from './src/screens/Marketing';
import More from './src/screens/More';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, primary: colors.brand, card: colors.bg, text: colors.ink },
};

function MainTabs() {
  return (
    <Tabs.Navigator
      tabBar={props => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        // Fast tab switching: all tabs mounted once (no first-tap lag),
        // inactive tabs frozen so they don't re-render in the background.
        lazy: false,
        freezeOnBlur: true,
      }}>
      <Tabs.Screen name="Home"   component={Dashboard} />
      <Tabs.Screen name="Orders" component={History} />
      <Tabs.Screen name="Stock"  component={Inventory} />
      <Tabs.Screen name="More"   component={More} />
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
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          {!user ? (
            <Stack.Screen name="Login" component={Login} />
          ) : (
            <>
              <Stack.Screen name="Gate"          component={Gate} />
              <Stack.Screen name="Tabs"          component={MainTabs} />
              <Stack.Screen name="OrderDetail"   component={OrderDetail} />
              <Stack.Screen name="AddProduct"    component={AddProduct} />
              <Stack.Screen name="ProductDetail" component={ProductDetail} />
              <Stack.Screen name="StoreSetup"    component={StoreSetup} />
              <Stack.Screen name="VerificationPending" component={VerificationPending} />
              <Stack.Screen name="EditShop"      component={EditShop} />
              <Stack.Screen name="DeliveryBoys"  component={DeliveryBoys} />
              <Stack.Screen name="Offers"        component={Offers} />
              <Stack.Screen name="Marketing"     component={Marketing} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
