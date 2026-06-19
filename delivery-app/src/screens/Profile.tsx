import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../api/client';
import { useApp } from '../store';
import { colors, font, type, radius, space, shadow } from '../theme';
import Icon from '../ui/Icon';
import { Row, Divider, Badge } from '../ui/Kit';
import { LogoMark } from '../ui/Logo';

export default function Profile() {
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const { logout } = useApp();
  const [me, setMe] = useState<any>(null);
  const [storeName, setStoreName] = useState('');

  useEffect(() => {
    api.get('/stores/delivery-boys/me')
      .then(({ data }) => { setMe(data.deliveryBoy); setStoreName(data.store?.name ?? ''); })
      .catch(() => {});
  }, []);

  const confirmLogout = () =>
    Alert.alert('Log out?', 'You will need your phone number to sign back in.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 120 }}>
      {focused && <StatusBar style="dark" />}
      <Text style={[type.hero, { paddingHorizontal: space.lg }]}>Profile</Text>

      <View style={styles.card}>
        <View style={styles.avatar}><Icon name="bike" size={26} color={colors.brand} strokeWidth={1.7} /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={1}>{me?.name ?? 'Delivery partner'}</Text>
          <Text style={styles.sub}>{me?.phone ?? ''}{me?.vehicle ? ` · ${me.vehicle}` : ''}</Text>
        </View>
        {me?.isOnline != null && <Badge label={me.isOnline ? 'On duty' : 'Off duty'} tone={me.isOnline ? 'success' : 'mute'} />}
      </View>

      {storeName ? (
        <View style={styles.storeCard}>
          <Icon name="store" size={18} color={colors.brand} />
          <Text style={styles.storeTxt}>Delivering for <Text style={{ fontFamily: font.heavy }}>{storeName}</Text></Text>
        </View>
      ) : null}

      <Text style={[type.label, styles.groupLabel]}>Account</Text>
      <View style={styles.group}>
        <Row icon="logout" title="Log out" danger onPress={confirmLogout} right={<View />} />
        <Divider inset={72} />
        <Row icon="help" title="Help & support" sub="Contact your shop owner for issues" onPress={() => {}} right={<View />} />
      </View>

      <View style={{ alignItems: 'center', marginTop: 36, gap: 8, opacity: 0.7 }}>
        <LogoMark size={34} />
        <Text style={{ fontFamily: font.bold, fontSize: 11, color: colors.inkSoft, letterSpacing: 1.5 }}>INSTANT KIRANA · RIDER</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    marginHorizontal: space.lg, marginTop: 18, padding: space.lg,
    backgroundColor: colors.brandTint, borderRadius: radius.xl,
    borderWidth: 1, borderColor: colors.brandLight,
  },
  avatar: { width: 56, height: 56, borderRadius: 20, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  name: { fontFamily: font.display, fontSize: 19, color: colors.ink },
  sub: { fontFamily: font.regular, fontSize: 12.5, color: colors.inkMid, marginTop: 2 },
  storeCard: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: space.lg, marginTop: 12, padding: 14,
    backgroundColor: colors.card, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.inkLine,
  },
  storeTxt: { fontFamily: font.regular, fontSize: 13.5, color: colors.ink },
  groupLabel: { paddingHorizontal: space.lg, marginTop: 26, marginBottom: 8 },
  group: {
    marginHorizontal: space.lg, backgroundColor: colors.card,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.inkLine,
    overflow: 'hidden', ...shadow.card,
  },
});
