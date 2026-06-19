import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Linking, ScrollView, Alert, Animated, Easing } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { api, Order, Partner, Store } from '../api/client';
import { getSocket, subscribe } from '../api/socket';
import { useApp } from '../store';
import { colors, inr, space, font, shadow } from '../theme';
import Press from '../ui/Press';
import PulseDot from '../ui/PulseDot';
import FadeIn from '../ui/FadeIn';

const FLOW = [
  { key: 'placed',    label: 'Order placed',      emoji: '🧾' },
  { key: 'accepted',  label: 'Accepted by store', emoji: '👍' },
  { key: 'packed',    label: 'Being packed',      emoji: '📦' },
  { key: 'picked',    label: 'Out for delivery',  emoji: '🛵' },
  { key: 'delivered', label: 'Delivered',         emoji: '🎉' },
];

export default function Tracking() {
  const route = useRoute<any>();
  const nav = useNavigation<any>();
  const { user } = useApp();
  const { orderId } = route.params;
  const [order, setOrder] = useState<Order | null>(null);
  const [store, setStore] = useState<Store | null>(null);
  const [partner, setPartner] = useState<Partner | null>(null);

  // progress bar animation
  const prog = useRef(new Animated.Value(0)).current;
  // delivery scooter bounce
  const bounce = useRef(new Animated.Value(0)).current;

  /** Normalise the backend Order entity into the shape this screen renders. */
  const normalize = (o: any): Order => {
    const items = (o.items ?? []).map((i: any) => ({ ...i, qty: i.qty ?? i.quantity ?? 1 }));
    const subtotal = o.subtotal ?? items.reduce((s: number, i: any) => s + Number(i.price) * i.qty, 0);
    const total = Number(o.totalAmount ?? o.total ?? subtotal);
    return {
      ...o,
      status: o.status === 'pending' ? 'placed' : o.status === 'auto_rejected' ? 'cancelled' : o.status,
      items,
      subtotal,
      total,
      deliveryFee: o.deliveryFee ?? Math.max(0, Math.round((total - subtotal) * 100) / 100),
      payment: o.paymentMethod ?? o.payment ?? 'COD',
      otp: o.deliveryOtp ?? o.otp ?? '',
      placedAt: o.createdAt ?? o.placedAt,
      partnerId: o.deliveryBoyId ?? o.partnerId ?? null,
    } as Order;
  };

  const fetchOrder = async () => {
    try {
      const { data } = await api.get('/orders/' + orderId);
      const raw = data.order ?? data;          // supports both envelope and bare entity
      setOrder(normalize(raw));
      if (data.partner) setPartner(data.partner);
      if (data.store) setStore(data.store);
      else if (raw.storeId) {
        const r = await api.get('/stores/' + raw.storeId).catch(() => null);
        const s = r?.data?.store ?? (r?.data?.id ? r.data : null);
        if (s) setStore(s);
      }
    } catch {}
  };

  useEffect(() => {
    fetchOrder();
    if (user) subscribe('customer', user.id);
    const s = getSocket();
    const handler = (o: Order) => { if (o.id === orderId) fetchOrder(); };
    s.on('order:updated', handler);
    // Socket-aware polling fallback: pushes are the primary channel; when the
    // socket is down we poll fast (5 s), when it's healthy just a light
    // safety-net sync every 30 s.
    const poll = setInterval(() => {
      if (!s.connected) fetchOrder();
    }, 5000);
    const safety = setInterval(fetchOrder, 30000);
    const onReconnect = () => fetchOrder(); // catch up on anything missed while offline
    s.on('connect', onReconnect);
    return () => {
      s.off('order:updated', handler);
      s.off('connect', onReconnect);
      clearInterval(poll); clearInterval(safety);
    };
  }, [orderId]);

  useEffect(() => {
    if (!order) return;
    const idx = FLOW.findIndex(f => f.key === order.status);
    Animated.timing(prog, { toValue: idx, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [order?.status]);

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(bounce, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(bounce, { toValue: 0, duration: 700, useNativeDriver: true }),
    ])).start();
  }, []);

  if (!order || !store) return (
    <View style={styles.center}><Text style={{ color: colors.inkMid }}>Loading order…</Text></View>
  );

  const stepIdx = FLOW.findIndex(f => f.key === order.status);
  const pct = prog.interpolate({ inputRange: [0, FLOW.length - 1], outputRange: ['8%', '100%'] });
  const translateY = bounce.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });

  const call = (phone: string) => Linking.openURL('tel:' + phone).catch(() => Alert.alert('Cannot place call'));
  const sms = (phone: string) => Linking.openURL('sms:' + phone).catch(() => Alert.alert('Cannot open SMS'));

  const isLive = order.status !== 'delivered' && order.status !== 'cancelled';
  const etaMin = Math.max(1, 22 - stepIdx * 5);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: 40 }}>
      {/* HERO */}
      <FadeIn>
        <View style={[styles.hero, order.status === 'cancelled' && { backgroundColor: colors.danger }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View>
              <Text style={{ color: 'rgba(247,242,232,0.7)', fontSize: 12 }}>Order {order.id}</Text>
              <Text style={styles.heroTitle}>
                {order.status === 'delivered' ? 'Delivered 🎉' : order.status === 'cancelled' ? 'Cancelled' : `Arriving in ${etaMin} min`}
              </Text>
              <Text style={styles.heroSub}>{store.name} · {order.items.length} items · {inr(order.total)}</Text>
            </View>
            {isLive && <View style={styles.liveTag}><PulseDot size={6} color="#FAF7E8" /><Text style={{ color: '#FAF7E8', fontSize: 11, fontFamily: 'Manrope_800ExtraBold', marginLeft: 6 }}>LIVE</Text></View>}
          </View>

          {/* Map placeholder with animated scooter */}
          <View style={styles.mapBox}>
            <View style={styles.mapPinL}><Text>🏪</Text></View>
            <Animated.View style={[styles.scooter, { transform: [{ translateY }] }]}><Text style={{ fontSize: 32 }}>🛵</Text></Animated.View>
            <View style={styles.mapPinR}><Text>📍</Text></View>
            <View style={styles.dashLine} />
          </View>

          {/* Progress bar */}
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: pct }]} />
          </View>
        </View>
      </FadeIn>

      {/* Stepper */}
      <FadeIn delay={80}>
        <View style={styles.card}>
          {FLOW.map((s, i) => {
            const done = i <= stepIdx;
            const current = i === stepIdx && isLive;
            return (
              <View key={s.key} style={styles.stepRow}>
                <View style={styles.stepRailWrap}>
                  <View style={[styles.stepDot, done && { backgroundColor: colors.brand, borderColor: colors.brand }, current && { transform: [{ scale: 1.15 }] }]}>
                    <Text style={{ color: done ? '#FAF7E8' : colors.inkMid, fontFamily: 'Manrope_800ExtraBold', fontSize: 13 }}>{done ? '✓' : s.emoji}</Text>
                  </View>
                  {i < FLOW.length - 1 && <View style={[styles.stepRail, i < stepIdx && { backgroundColor: colors.brand }]} />}
                </View>
                <View style={{ flex: 1, paddingBottom: 18 }}>
                  <Text style={{ fontWeight: done ? '800' : '600', color: done ? colors.ink : colors.inkMid }}>{s.label}</Text>
                  {current && <Text style={{ color: colors.accentDark, fontSize: 12, marginTop: 2, fontFamily: 'Manrope_700Bold' }}>in progress…</Text>}
                </View>
              </View>
            );
          })}
        </View>
      </FadeIn>

      {/* Delivery partner card */}
      {partner && isLive && (
        <FadeIn delay={150}>
          <View style={styles.driverCard}>
            <View style={styles.driverHead}>
              <View style={styles.driverAvatar}><Text style={{ fontSize: 22 }}>🛵</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: font.display, fontSize: 17, color: colors.ink }}>{partner.name}</Text>
                <Text style={{ color: colors.inkMid, fontSize: 12 }}>{partner.vehicle} · {partner.rating}★</Text>
              </View>
              <Press style={styles.iconBtn} onPress={() => call(partner.phone)} haptic="medium">
                <Text style={{ fontSize: 18 }}>📞</Text>
              </Press>
              <Press style={styles.iconBtn} onPress={() => sms(partner.phone)} haptic="light">
                <Text style={{ fontSize: 18 }}>💬</Text>
              </Press>
            </View>
          </View>
        </FadeIn>
      )}

      {/* Handover OTP — shown as soon as the order is out for delivery */}
      {order.status === 'picked' && !!order.otp && (
        <FadeIn delay={160}>
          <View style={[styles.card, styles.otpBlock]}>
            <Text style={{ color: colors.accentDark, fontSize: 10, fontFamily: 'Manrope_800ExtraBold', letterSpacing: 1.4 }}>SHARE WITH DELIVERY PARTNER ON ARRIVAL</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              {order.otp.split('').map((d, i) => (
                <View key={i} style={styles.otpDigit}><Text style={{ fontFamily: font.display, fontSize: 26, color: colors.accentDark }}>{d}</Text></View>
              ))}
            </View>
            <Text style={{ color: colors.inkMid, fontSize: 11, marginTop: 8 }}>This OTP confirms safe handover</Text>
          </View>
        </FadeIn>
      )}

      {/* Items */}
      <FadeIn delay={200}>
        <View style={styles.card}>
          <Text style={styles.h2}>Order summary</Text>
          {order.items.map(it => (
            <View key={it.productId} style={styles.itemRow}>
              <Text style={{ flex: 1, marginRight: 8, color: colors.ink }} numberOfLines={1}>{it.name}</Text>
              <Text style={{ color: colors.inkMid, marginRight: 12 }}>× {it.qty}</Text>
              <Text style={{ fontFamily: 'Manrope_700Bold', color: colors.ink }}>{inr(it.price * it.qty)}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <Row label="Subtotal"      value={inr(order.subtotal)} />
          <Row label="Delivery fee"  value={order.deliveryFee ? inr(order.deliveryFee) : 'FREE'} />
          <Row label={`Paid · ${order.payment}`} value={inr(order.total)} bold />
        </View>
      </FadeIn>

      {/* Quick actions */}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Press style={[styles.btnGhost, { flex: 1 }]} onPress={() => call(store.phone)} haptic="light">
          <Text style={{ fontFamily: 'Manrope_700Bold', color: colors.ink }}>📞 Call store</Text>
        </Press>
        <Press style={[styles.btnGhost, { flex: 1 }]} onPress={() => nav.navigate('Tabs', { screen: 'Orders' })} haptic="light">
          <Text style={{ fontFamily: 'Manrope_700Bold', color: colors.ink }}>All orders</Text>
        </Press>
      </View>
    </ScrollView>
  );
}

const Row = ({ label, value, bold }: { label: string; value: string; bold?: boolean }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
    <Text style={{ fontWeight: bold ? '800' : '500', color: bold ? colors.ink : colors.inkMid }}>{label}</Text>
    <Text style={{ fontWeight: bold ? '800' : '500', color: colors.ink }}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },

  hero: { borderRadius: 20, padding: 18, overflow: 'hidden', backgroundColor: colors.brand, ...shadow.float },
  heroTitle: { color: '#FAF7E8', fontSize: 25, fontFamily: font.display, marginTop: 4, },
  heroSub: { color: 'rgba(247,242,232,0.8)', marginTop: 2, fontSize: 13 },
  liveTag: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(247,242,232,0.16)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(247,242,232,0.3)' },

  mapBox: { height: 110, marginTop: 16, borderRadius: 14, backgroundColor: 'rgba(247,242,232,0.14)', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, position: 'relative', overflow: 'hidden' },
  mapPinL: { backgroundColor: '#FAF7E8', width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  mapPinR: { backgroundColor: '#FAF7E8', width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginLeft: 'auto' },
  scooter: { position: 'absolute', left: '45%' },
  dashLine: { position: 'absolute', left: 50, right: 50, top: '50%', height: 2, borderStyle: 'dashed', borderColor: 'rgba(247,242,232,0.5)', borderWidth: 1 },

  progressTrack: { height: 6, backgroundColor: 'rgba(247,242,232,0.25)', borderRadius: 3, marginTop: 14, overflow: 'hidden' },
  progressFill: { height: 6, backgroundColor: colors.accent, borderRadius: 3 },

  card: { backgroundColor: colors.cardWarm, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: colors.inkLine },
  h2: { fontFamily: font.display, fontSize: 16, marginBottom: 8, color: colors.ink },

  stepRow: { flexDirection: 'row', gap: 12 },
  stepRailWrap: { alignItems: 'center', width: 32 },
  stepDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.inkBg, borderWidth: 1.5, borderColor: colors.inkLine },
  stepRail: { width: 2, flex: 1, backgroundColor: colors.inkLine, marginVertical: 4 },

  driverCard: { backgroundColor: colors.cardWarm, borderRadius: 18, borderWidth: 1, borderColor: colors.inkLine, overflow: 'hidden' },
  driverHead: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  driverAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.brandLight, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.brand },
  iconBtn: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.inkBg, borderWidth: 1, borderColor: colors.inkLine },

  otpBlock: { backgroundColor: colors.accentLight, padding: 14, alignItems: 'center', borderColor: 'rgba(232,135,14,0.3)' },
  otpDigit: { width: 44, height: 56, borderRadius: 12, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(232,135,14,0.3)' },

  itemRow: { flexDirection: 'row', paddingVertical: 6 },
  divider: { height: 1, backgroundColor: colors.inkLine, marginVertical: 8 },

  btnGhost: { backgroundColor: colors.cardWarm, borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: colors.inkLine },
});
