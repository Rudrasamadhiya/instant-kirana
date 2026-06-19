import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../store';
import { storeApi, StoreData } from '../api/client';
import { colors, font, type, radius, space, shadow } from '../theme';
import Icon from '../ui/Icon';
import { Row, Divider, Badge } from '../ui/Kit';
import { LogoMark } from '../ui/Logo';

export default function More() {
  const nav = useNavigation<any>();
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { user, logout } = useApp();
  const [store, setStore] = useState<StoreData | null>(null);

  useEffect(() => {
    storeApi.get('/stores/me').then(({ data }) => setStore(data)).catch(() => {});
  }, []);

  const confirmLogout = () =>
    Alert.alert('Log out?', 'You will need your phone number to sign back in.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 130 }}>
      {focused && <StatusBar style="dark" />}
      <Text style={[type.hero, { paddingHorizontal: space.lg }]}>More</Text>

      {/* shop card */}
      <View style={styles.shopCard}>
        <View style={styles.avatar}>
          <Icon name="store" size={26} color={colors.brand} strokeWidth={1.6} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.shopName} numberOfLines={1}>{store?.name ?? 'My dukaan'}</Text>
          <Text style={styles.shopSub}>{user?.phone ?? ''}{store?.city ? ` · ${store.city}` : ''}</Text>
        </View>
        {store?.isOpen != null && <Badge label={store.isOpen ? 'Open' : 'Closed'} tone={store.isOpen ? 'success' : 'mute'} />}
      </View>

      <Text style={[type.label, styles.groupLabel]}>Grow your business</Text>
      <View style={styles.group}>
        <Row icon="coupon" title="Offers & coupons" sub="Discounts that bring customers back" onPress={() => nav.navigate('Offers')} />
        <Divider inset={72} />
        <Row icon="share" title="Marketing posters" sub="Share your shop on WhatsApp" onPress={() => nav.navigate('Marketing')} />
      </View>

      <Text style={[type.label, styles.groupLabel]}>Operations</Text>
      <View style={styles.group}>
        <Row icon="bike" title="Delivery riders" sub="Manage your delivery team" onPress={() => nav.navigate('DeliveryBoys')} />
        <Divider inset={72} />
        <Row icon="edit" title="Edit shop details" sub="Photos, location, timings, GST" onPress={() => nav.navigate('EditShop')} />
      </View>

      <Text style={[type.label, styles.groupLabel]}>Account</Text>
      <View style={styles.group}>
        <Row icon="logout" title="Log out" danger onPress={confirmLogout} right={<View />} />
      </View>

      <View style={{ alignItems: 'center', marginTop: 32, gap: 8, opacity: 0.7 }}>
        <LogoMark size={34} />
        <Text style={{ fontFamily: font.bold, fontSize: 11, color: colors.inkSoft, letterSpacing: 1.5 }}>INSTANT KIRANA · OWNER</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  shopCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    marginHorizontal: space.lg, marginTop: 18, padding: space.lg,
    backgroundColor: colors.brandTint, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.brandLight,
  },
  avatar: { width: 56, height: 56, borderRadius: 20, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  shopName: { fontFamily: font.display, fontSize: 19, color: colors.ink },
  shopSub: { fontFamily: font.regular, fontSize: 12.5, color: colors.inkMid, marginTop: 2 },
  groupLabel: { paddingHorizontal: space.lg, marginTop: 26, marginBottom: 8 },
  group: {
    marginHorizontal: space.lg, backgroundColor: colors.card,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.inkLine,
    overflow: 'hidden', ...shadow.card,
  },
});
