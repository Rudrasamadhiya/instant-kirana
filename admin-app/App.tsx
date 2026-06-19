import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';

import { colors } from './src/theme';
import Icon from './src/ui/Icon';
import Login from './src/screens/Login';
import Overview from './src/screens/Overview';
import Stores from './src/screens/Stores';
import Partners from './src/screens/Partners';
import Verification from './src/screens/Verification';
import Campaigns from './src/screens/Campaigns';
import { setAdminKey } from './src/api/client';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function MainTabs({ onLogout }: { onLogout: () => void }) {
  return (
    <Tabs.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.inkMid,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginTop: -2 },
        tabBarStyle: {
          paddingTop: 6, height: 64, paddingBottom: 8,
          borderTopWidth: 1, borderTopColor: colors.inkLine,
          backgroundColor: '#fff',
        },
        headerStyle: { backgroundColor: '#fff' },
        headerTitleStyle: { fontWeight: '900', fontSize: 17 },
        headerShadowVisible: false,
        headerRight: () => (
          <Pressable
            onPress={onLogout}
            style={{ paddingHorizontal: 16, paddingVertical: 8, marginRight: 4 }}>
            <Text style={{ color: colors.danger, fontWeight: '700', fontSize: 13 }}>Logout</Text>
          </Pressable>
        ),
      }}>
      <Tabs.Screen
        name="Overview"
        component={Overview}
        options={{
          tabBarLabel: 'Overview',
          tabBarIcon: ({ focused, color }) => <Icon name={focused ? 'chart-bar' : 'dashboard'} size={22} color={color} />,
          headerTitle: 'Ops Console',
        }}
      />
      <Tabs.Screen
        name="Verification"
        component={Verification}
        options={{
          tabBarLabel: 'Verify',
          tabBarIcon: ({ color }) => <Icon name="receipt" size={22} color={color} />,
          headerTitle: 'Shop Verification',
        }}
      />
      <Tabs.Screen
        name="Stores"
        component={Stores}
        options={{
          tabBarLabel: 'Stores',
          tabBarIcon: ({ focused, color }) => <Icon name={focused ? 'store-filled' : 'store'} size={22} color={color} />,
          headerTitle: 'Stores',
        }}
      />
      <Tabs.Screen
        name="Campaigns"
        component={Campaigns}
        options={{
          tabBarLabel: 'Campaigns',
          tabBarIcon: ({ color }) => <Icon name="gift" size={22} color={color} />,
          headerTitle: 'Campaigns & Offers',
        }}
      />
      <Tabs.Screen
        name="Partners"
        component={Partners}
        options={{
          tabBarLabel: 'Partners',
          tabBarIcon: ({ color }) => <Icon name="bike" size={22} color={color} />,
          headerTitle: 'Delivery Partners',
        }}
      />
    </Tabs.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState<any | null>(null);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!user ? (
            <Stack.Screen name="Login">
              {() => <Login onLogin={(u, _t) => setUser(u)} />}
            </Stack.Screen>
          ) : (
            <Stack.Screen name="Main">
              {() => <MainTabs onLogout={() => { setAdminKey(null); setUser(null); }} />}
            </Stack.Screen>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
