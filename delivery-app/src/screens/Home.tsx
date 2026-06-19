import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Alert, Vibration } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { api, Order, normalizeOrder } from '../api/client';
import { getSocket } from '../api/socket';
import { useApp } from '../store';
import { colors, inr, minsAgo, radius, space } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import PulseDot from '../ui/PulseDot';

export default function Home() {
  const { user } = useApp();
  const nav = useNavigation<any>();
  const [partner, setPartner] = useState<any>(null);
  const [storeName, setStoreName] = useState<string>('');
  const [assigned, setAssigned] = useState<Order[]>([]);
  const [r, setR] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setR(true);
    try {
      // My profile + the shop I work for
      const { data: me } = await api.get('/stores/delivery-boys/me');
      const boy = me.deliveryBoy;
      setStoreName(me.store?.name ?? '');

      // Active assignments (auto-assigned by the shop) + today's stats
      const { data: active } = await api.get('/orders/delivery/active');
      const list: Order[] = (active ?? []).map(normalizeOrder);
      setAssigned(list);

      const { data: history } = await api.get('/orders/delivery/history').catch(() => ({ data: [] }));
      const today = new Date().toDateString();
      const todayDone = (history ?? []).filter(
        (o: any) => o.deliveredAt && new Date(o.deliveredAt).toDateString() === today,
      );

      setPartner({
        id: boy.id,
        name: boy.name,
        vehicle: boy.vehicle ?? 'bike',
        rating: 4.8,
        online: boy.isOnline,
        todayDeliveries: todayDone.length,
        todayEarnings: todayDone.length * 35,
      });
    } catch {} finally { setR(false); }
  }, [user]);

  useEffect(() => {
    load();
    if (!user) return;
    const s = getSocket();
    const onAssigned = () => { Vibration.vibrate([0, 400, 200, 400]); load(); };
    s.on('delivery:assigned', onAssigned);
    s.on('order:updated', load);
    return () => { s.off('delivery:assigned', onAssigned); s.off('order:updated', load); };
  }, [load, user]);

  const toggleOnline = async () => {
    if (!partner) return;
    try {
      const { data } = await api.patch('/stores/delivery-boys/me/online', { isOnline: !partner.online });
      setPartner((p: any) => ({ ...p, online: data.isOnline }));
    } catch (e: any) {
      Alert.alert('Could not update status', e?.response?.data?.message || '');
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingBottom: 120 }}
      refreshControl={<RefreshControl refreshing={r} onRefresh={load} tintColor={colors.brand} />}>

      {partner && (
        <FadeIn>
          <View style={[styles.hero, { backgroundColor: partner.online ? colors.brand : '#54655F' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={styles.avatar}><Text style={{ fontSize: 26 }}>🛵</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroName}>{partner.name}</Text>
                <Text style={styles.heroSub}>{partner.vehicle} · {partner.rating}★</Text>
              </View>
              {partner.online && <View style={styles.live}><PulseDot size={6} color="#fff" /><Text style={{ color: '#fff', fontSize: 11, fontFamily: 'Manrope_800ExtraBold', marginLeft: 6 }}>ONLINE</Text></View>}
            </View>

            <Press style={styles.statusBtn} onPress={toggleOnline} haptic="medium">
              <View style={[styles.indicator, { backgroundColor: partner.online ? '#fff' : '#87948F' }]} />
              <Text style={styles.statusBtnTxt}>{partner.online ? 'Online · Receiving pickups' : 'Offline · Tap to go online'}</Text>
            </Press>
          </View>
        </FadeIn>
      )}

      {/* Stats */}
      {partner && (
        <View style={{ paddingHorizontal: space.lg, marginTop: -28, flexDirection: 'row', gap: 10 }}>
          <FadeIn delay={50} style={{ flex: 1 }}><Stat label="Today" value={String(partner.todayDeliveries)} /></FadeIn>
          <FadeIn delay={100} style={{ flex: 1 }}><Stat label="Earnings" value={inr(partner.todayEarnings)} accent /></FadeIn>
          <FadeIn delay={150} style={{ flex: 1 }}><Stat label="Rating" value={`${partner.rating}★`} /></FadeIn>
        </View>
      )}

      <View style={{ padding: space.lg, gap: 10 }}>
        {storeName ? (
          <FadeIn>
            <View style={styles.storeChip}>
              <Text style={{ fontSize: 16 }}>🏪</Text>
              <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 13, color: colors.ink }}>
                Delivering for {storeName}
              </Text>
            </View>
          </FadeIn>
        ) : null}

        <View style={styles.rowBetween}>
          <Text style={styles.h2}>Your deliveries</Text>
          {partner?.online && <PulseDot size={6} color={colors.brand} />}
        </View>

        {assigned.map((o, i) => (
          <FadeIn key={o.id} delay={i * 60}>
            <Press style={styles.activeCard} onPress={() => nav.navigate('ActiveDelivery', { orderId: o.id })} haptic="medium">
              <LinearGradient colors={[colors.accent, colors.accentDark]} style={StyleSheet.absoluteFill} />
              <View style={styles.activeIcon}><Text style={{ fontSize: 22 }}>🧭</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 15 }} numberOfLines={1}>
                  #{o.id.slice(-6).toUpperCase()} → {o.customerArea || 'customer'}
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12 }}>
                  {o.status === 'accepted' ? 'Store is packing — get ready'
                    : o.status === 'packed' ? 'Pick up from store now'
                    : 'Out for delivery'} · {minsAgo(o.placedAt)}
                </Text>
              </View>
              <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 16 }}>›</Text>
            </Press>
          </FadeIn>
        ))}

        {!partner?.online && assigned.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={{ fontSize: 36 }}>💤</Text>
            <Text style={{ marginTop: 8, fontFamily: 'Manrope_800ExtraBold' }}>You're off duty</Text>
            <Text style={{ color: colors.inkMid, fontSize: 12, marginTop: 4, textAlign: 'center' }}>
              Go on duty — orders from your shop are assigned to you automatically.
            </Text>
          </View>
        )}
        {partner?.online && assigned.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={{ fontSize: 36 }}>📭</Text>
            <Text style={{ marginTop: 8, fontFamily: 'Manrope_800ExtraBold' }}>No deliveries right now</Text>
            <Text style={{ color: colors.inkMid, fontSize: 12, marginTop: 4, textAlign: 'center' }}>
              When your shop accepts an order it lands here automatically — we'll vibrate.
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={[styles.stat, accent && { borderColor: colors.brand, borderWidth: 1.5 }]}>
      <Text style={{ color: colors.inkMid, fontSize: 11, fontFamily: 'Manrope_700Bold' }}>{label}</Text>
      <Text style={{ fontSize: 20, fontFamily: 'Manrope_800ExtraBold', marginTop: 4, color: accent ? colors.brandDark : colors.ink }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { padding: space.lg, paddingBottom: 60, paddingTop: 64, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)' },
  heroName: { color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 22, },
  heroSub: { color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  live: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  statusBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18, backgroundColor: 'rgba(0,0,0,0.18)', paddingHorizontal: 14, paddingVertical: 12, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  indicator: { width: 10, height: 10, borderRadius: 5 },
  statusBtnTxt: { color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 14 },

  stat: { backgroundColor: '#fff', padding: 14, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)', shadowColor: '#0E2C1F', shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, elevation: 2 },

  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  h2: { fontFamily: 'Manrope_800ExtraBold', fontSize: 16, color: colors.ink, marginBottom: 8, marginTop: 4 },

  activeCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, overflow: 'hidden', shadowColor: colors.accentDark, shadowOpacity: 0.4, shadowRadius: 14, elevation: 6 },
  activeIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },

  storeChip: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: 'rgba(0,0,0,0.06)' },

  emptyCard: { backgroundColor: '#fff', padding: 28, borderRadius: 18, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
});
