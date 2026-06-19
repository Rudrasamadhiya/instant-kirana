/**
 * DeliveryBoys.tsx — the shop owner's own delivery team.
 *
 * Add a partner with name + phone; they log into the Delivery app with that
 * phone number (OTP). When the shop accepts an order, it is auto-assigned to
 * the first free partner who is on duty — no searching needed.
 */
import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, Alert,
  ActivityIndicator, RefreshControl, TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { storeApi, DeliveryBoyData } from '../api/client';
import { colors, space } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import PulseDot from '../ui/PulseDot';

const VEHICLES = ['bike', 'scooter', 'cycle', 'on-foot'];
const VEHICLE_ICON: Record<string, string> = { bike: '🏍️', scooter: '🛵', cycle: '🚲', 'on-foot': '🚶' };

export default function DeliveryBoys() {
  const nav = useNavigation<any>();
  const [boys, setBoys] = useState<DeliveryBoyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Add form
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicle, setVehicle] = useState('bike');
  const [adding, setAdding] = useState(false);

  const load = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const { data } = await storeApi.get('/stores/me/delivery-boys');
      setBoys(data.deliveryBoys ?? data ?? []);
    } catch (e: any) {
      if (!manual) Alert.alert('Could not load', e?.response?.data?.message || String(e));
    } finally {
      setLoading(false);
      if (manual) setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const add = async () => {
    if (!name.trim()) return Alert.alert('Enter the partner\'s name');
    if (phone.length !== 10) return Alert.alert('Enter a valid 10-digit phone number');
    setAdding(true);
    try {
      await storeApi.post('/stores/me/delivery-boys', { name: name.trim(), phone, vehicle });
      setName(''); setPhone(''); setVehicle('bike'); setShowForm(false);
      await load();
      Alert.alert(
        '✅ Partner added',
        `${name.trim()} can now log into the Instant Kirana Delivery app with their phone number. Orders you accept will be auto-assigned to whoever is free and on duty.`,
      );
    } catch (e: any) {
      Alert.alert('Could not add', e?.response?.data?.message || String(e));
    } finally { setAdding(false); }
  };

  const remove = (boy: DeliveryBoyData) => {
    Alert.alert('Remove partner?', `${boy.name} will no longer receive orders from your shop.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: async () => {
          try {
            await storeApi.delete(`/stores/me/delivery-boys/${boy.id}`);
            setBoys(prev => prev.filter(b => b.id !== boy.id));
          } catch (e: any) {
            Alert.alert('Could not remove', e?.response?.data?.message || String(e));
          }
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: space.lg, paddingTop: 60, paddingBottom: 80 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.accent} />}>

      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
        <Press onPress={() => nav.goBack()} style={s.back} haptic="light">
          <Text style={{ fontSize: 18 }}>←</Text>
        </Press>
        <Text style={s.title}>Delivery Team</Text>
      </View>
      <Text style={s.sub}>
        Your own delivery partners. When you accept an order it's automatically
        given to whoever is free and on duty — no searching, no waiting.
      </Text>

      {/* ── Add button / form ── */}
      {!showForm ? (
        <Press style={s.addBtn} onPress={() => setShowForm(true)} haptic="medium">
          <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 15 }}>＋ Add delivery partner</Text>
        </Press>
      ) : (
        <FadeIn>
          <View style={s.formCard}>
            <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 15, marginBottom: 12 }}>New delivery partner</Text>
            <Text style={s.label}>Full name</Text>
            <TextInput style={s.input} value={name} onChangeText={setName} placeholder="e.g. Ramesh Kumar" placeholderTextColor={colors.inkSoft} autoCapitalize="words" />
            <Text style={s.label}>Phone number (they log in with this)</Text>
            <TextInput style={s.input} value={phone} onChangeText={v => setPhone(v.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile" placeholderTextColor={colors.inkSoft} keyboardType="phone-pad" />
            <Text style={s.label}>Vehicle</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
              {VEHICLES.map(v => (
                <TouchableOpacity key={v} onPress={() => setVehicle(v)} style={[s.chip, vehicle === v && s.chipOn]} activeOpacity={0.7}>
                  <Text style={[s.chipTxt, vehicle === v && s.chipTxtOn]}>{VEHICLE_ICON[v]} {v}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Press style={[s.formBtn, { backgroundColor: colors.inkLine }]} onPress={() => setShowForm(false)} haptic="light">
                <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: colors.inkMid }}>Cancel</Text>
              </Press>
              <Press style={[s.formBtn, { backgroundColor: colors.accent, flex: 1 }]} onPress={add} haptic="medium">
                {adding ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold' }}>Add partner</Text>}
              </Press>
            </View>
          </View>
        </FadeIn>
      )}

      {/* ── List ── */}
      {loading ? (
        <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
      ) : boys.length === 0 ? (
        <View style={s.empty}>
          <Text style={{ fontSize: 36 }}>🛵</Text>
          <Text style={{ fontFamily: 'Manrope_800ExtraBold', marginTop: 8 }}>No delivery partners yet</Text>
          <Text style={{ color: colors.inkMid, fontSize: 12, marginTop: 4, textAlign: 'center', lineHeight: 18 }}>
            Add your shop's delivery boy above. They'll get orders automatically
            as soon as you accept them.
          </Text>
        </View>
      ) : (
        <View style={{ gap: 10, marginTop: 4 }}>
          {boys.map((b, i) => (
            <FadeIn key={b.id} delay={i * 40}>
              <View style={s.boyRow}>
                <View style={s.avatar}>
                  <Text style={{ fontSize: 20 }}>{VEHICLE_ICON[b.vehicle ?? 'bike'] ?? '🛵'}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 15 }}>{b.name}</Text>
                  <Text style={{ color: colors.inkMid, fontSize: 12 }}>
                    {b.phone} · {b.totalDeliveries} deliveries
                  </Text>
                </View>
                <View style={[s.statusPill, b.isOnline ? s.onlinePill : s.offlinePill]}>
                  {b.isOnline && <PulseDot size={6} color="#0C5D52" />}
                  <Text style={{ fontSize: 11, fontFamily: 'Manrope_800ExtraBold', color: b.isOnline ? '#0A4A41' : colors.inkMid, marginLeft: b.isOnline ? 5 : 0 }}>
                    {b.isOnline ? 'ON DUTY' : 'OFF DUTY'}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => remove(b)} style={s.removeBtn} activeOpacity={0.7}>
                  <Text style={{ color: colors.danger, fontSize: 16 }}>✕</Text>
                </TouchableOpacity>
              </View>
            </FadeIn>
          ))}
        </View>
      )}

      {/* ── How it works ── */}
      <View style={s.howCard}>
        <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 13, marginBottom: 8 }}>How auto-assignment works</Text>
        {[
          '1. You accept an incoming order',
          '2. The first free partner who is on duty gets it instantly',
          '3. They pick up the packed order and deliver it',
          '4. Customer gives them the 4-digit OTP to confirm delivery',
        ].map(t => (
          <Text key={t} style={{ color: colors.inkMid, fontSize: 12, lineHeight: 20 }}>{t}</Text>
        ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  back: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.inkLine, marginRight: 12 },
  title: { fontFamily: 'Manrope_800ExtraBold', fontSize: 20, color: colors.ink },
  sub: { color: colors.inkMid, fontSize: 13, lineHeight: 19, marginBottom: 16 },
  addBtn: { backgroundColor: colors.accent, padding: 15, borderRadius: 14, alignItems: 'center', marginBottom: 16 },
  formCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16, borderWidth: 1.5, borderColor: colors.accent, marginBottom: 16 },
  label: { fontFamily: 'Manrope_700Bold', fontSize: 12, color: colors.inkMid, marginBottom: 6, marginTop: 4 },
  input: { backgroundColor: colors.bg, borderWidth: 1.5, borderColor: colors.inkLine, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15, marginBottom: 10, color: colors.ink },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.bg, borderWidth: 1.5, borderColor: colors.inkLine },
  chipOn: { backgroundColor: colors.accentLight, borderColor: colors.accent },
  chipTxt: { fontSize: 12, fontFamily: 'Manrope_700Bold', color: colors.inkMid },
  chipTxtOn: { color: colors.accentDark },
  formBtn: { paddingHorizontal: 18, paddingVertical: 13, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  empty: { backgroundColor: '#fff', padding: 24, borderRadius: 18, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)', marginTop: 8 },
  boyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
  avatar: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.brandLight, alignItems: 'center', justifyContent: 'center' },
  statusPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999 },
  onlinePill: { backgroundColor: '#D9ECE6' },
  offlinePill: { backgroundColor: colors.inkLine },
  removeBtn: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  howCard: { backgroundColor: '#EDF5F1', borderRadius: 16, padding: 16, marginTop: 20, borderWidth: 1, borderColor: '#BFE2D4' },
});
