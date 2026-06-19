import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput, Alert, Linking,
  Animated, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRoute, useNavigation } from '@react-navigation/native';
import { api, Order, Store, normalizeOrder } from '../api/client';
import { colors, inr, radius, space } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import PulseDot from '../ui/PulseDot';

export default function ActiveDelivery() {
  const route = useRoute<any>();
  const nav = useNavigation<any>();
  const { orderId } = route.params;
  const [order, setOrder] = useState<Order | null>(null);
  const [store, setStore] = useState<Store | null>(null);
  const [otp, setOtp] = useState('');
  const [posting, setPosting] = useState(false);

  const bounce = useRef(new Animated.Value(0)).current;
  const glow   = useRef(new Animated.Value(0)).current;

  const load = async () => {
    try {
      const { data } = await api.get('/orders/' + orderId);
      const raw = data.order ?? data;
      const o = normalizeOrder(raw);
      setOrder(o);
      if (data.store) setStore(data.store);
      else if (raw.storeId) {
        const r = await api.get('/stores/' + raw.storeId).catch(() => null);
        const s = r?.data?.store ?? (r?.data?.id ? r.data : null);
        if (s) setStore(s);
      }
    } catch {}
  };

  useEffect(() => { load(); }, [orderId]);

  useEffect(() => {
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(bounce, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    );
    const g = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ])
    );
    b.start(); g.start();
    return () => { b.stop(); g.stop(); };
  }, []);

  if (!order || !store) return (
    <View style={styles.center}>
      <PulseDot size={14} color={colors.brand} />
      <Text style={{ color: colors.inkMid, marginTop: 14 }}>Loading delivery…</Text>
    </View>
  );

  const phase = order.status === 'picked' ? 'dropoff' : 'pickup';

  const patch = async (path: string, body?: any) => {
    setPosting(true);
    try {
      const { data } = await api.patch(`/orders/${order.id}/${path}`, body);
      setOrder(normalizeOrder(data.order ?? data));
      return true;
    } catch (e: any) {
      Alert.alert('Action failed', e?.response?.data?.message || e?.message || '');
      return false;
    } finally { setPosting(false); }
  };

  const pickup = () => {
    if (order.status === 'accepted') {
      return Alert.alert('Not packed yet', 'The store is still packing this order. You can pick it up once it\'s marked packed.');
    }
    patch('picked');
  };
  const deliver = async () => {
    if (otp.length !== 4) return Alert.alert('Enter the 4-digit OTP from the customer');
    const ok = await patch('delivered', { otp });
    if (ok) {
      Alert.alert('🎉 Delivered!', `Great job! ₹35 has been added to your earnings.`, [
        { text: 'Done', onPress: () => nav.goBack() },
      ]);
    }
  };

  const translateY = bounce.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });
  const opacity    = glow.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });

  return (
    <View style={{ flex: 1, backgroundColor: '#FAF6EE' }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>

        {/* Route visualization */}
        <FadeIn>
          <LinearGradient
            colors={phase === 'pickup' ? ['#0E2C1F', '#143F2B'] : ['#1E5B3F', '#143F2B']}
            style={styles.routeCard}>

            {/* Phase badge */}
            <View style={styles.phaseBadge}>
              <PulseDot size={6} color={phase === 'pickup' ? '#EE8B1F' : '#1B7A4E'} />
              <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 11, marginLeft: 6, letterSpacing: 0.5 }}>
                {phase === 'pickup' ? 'PICK UP FROM STORE' : 'DELIVER TO CUSTOMER'}
              </Text>
            </View>

            {/* Route strip */}
            <View style={styles.routeStrip}>
              {/* From */}
              <View style={styles.routePin}>
                <View style={[styles.pinIcon, { backgroundColor: '#fff3' }]}>
                  <Text style={{ fontSize: 18 }}>🏪</Text>
                </View>
                <Text style={styles.pinLabel} numberOfLines={1}>{store.name.split(' ').slice(0, 2).join(' ')}</Text>
                <Text style={styles.pinSub}>{store.area}</Text>
              </View>

              {/* Scooter in middle */}
              <View style={{ flex: 1, alignItems: 'center' }}>
                <View style={styles.dashLine} />
                <Animated.View style={{ transform: [{ translateY }], opacity }}>
                  <Text style={{ fontSize: 32 }}>🛵</Text>
                </Animated.View>
              </View>

              {/* To */}
              <View style={styles.routePin}>
                <View style={[styles.pinIcon, { backgroundColor: '#fff3' }]}>
                  <Text style={{ fontSize: 18 }}>📍</Text>
                </View>
                <Text style={styles.pinLabel} numberOfLines={1}>{order.customerName.split(' ')[0]}</Text>
                <Text style={styles.pinSub}>{order.customerArea.split(' ·')[0]}</Text>
              </View>
            </View>

            {/* Order ID + amount */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
              <View style={styles.orderChip}>
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, fontFamily: 'Manrope_700Bold' }}>ORDER</Text>
                <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 13 }}>{order.id}</Text>
              </View>
              <View style={styles.orderChip}>
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, fontFamily: 'Manrope_700Bold' }}>VALUE</Text>
                <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 13 }}>{inr(order.total)}</Text>
              </View>
              <View style={styles.orderChip}>
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, fontFamily: 'Manrope_700Bold' }}>EARN</Text>
                <Text style={{ color: '#A9D4B8', fontFamily: 'Manrope_800ExtraBold', fontSize: 13 }}>₹35</Text>
              </View>
            </View>
          </LinearGradient>
        </FadeIn>

        <View style={{ padding: space.lg, gap: 12 }}>

          {/* Phase-specific action card */}
          {phase === 'pickup' ? (
            <FadeIn delay={60}>
              <View style={styles.card}>
                <View style={styles.cardHead}>
                  <View style={styles.headIcon}><Text style={{ fontSize: 20 }}>📦</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>Collect from store</Text>
                    <Text style={styles.cardSub}>{store.name} · {store.area}</Text>
                  </View>
                  <Press
                    style={styles.callBtn}
                    onPress={() => Linking.openURL('tel:' + (store as any).phone).catch(() => {})}
                    haptic="light">
                    <Text style={{ fontSize: 18 }}>📞</Text>
                  </Press>
                </View>

                {/* Items */}
                <View style={styles.itemsBox}>
                  <Text style={styles.sectionLabel}>Items to collect ({order.items.length})</Text>
                  {order.items.map((it, i) => (
                    <View key={it.productId} style={[styles.itemRow, i === order.items.length - 1 && { borderBottomWidth: 0 }]}>
                      <View style={styles.itemBullet} />
                      <Text style={styles.itemName} numberOfLines={1}>{it.name}</Text>
                      <Text style={styles.itemQty}>× {it.qty}</Text>
                    </View>
                  ))}
                </View>

                <Press
                  style={[styles.ctaBtn, posting && { opacity: 0.6 }]}
                  disabled={posting}
                  onPress={pickup}
                  haptic="success">
                  <LinearGradient colors={[colors.brand, colors.brandDark]} style={StyleSheet.absoluteFill} />
                  <Text style={styles.ctaBtnTxt}>{posting ? 'Updating…' : '✓  Picked up — heading to customer'}</Text>
                </Press>
              </View>
            </FadeIn>
          ) : (
            <FadeIn delay={60}>
              <View style={styles.card}>
                <View style={styles.cardHead}>
                  <View style={[styles.headIcon, { backgroundColor: colors.brandLight }]}><Text style={{ fontSize: 20 }}>🏠</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>Deliver to customer</Text>
                    <Text style={styles.cardSub}>{order.customerName} · {order.customerArea}</Text>
                  </View>
                  <Press
                    style={styles.callBtn}
                    onPress={() => Linking.openURL('tel:' + (order as any).customerPhone).catch(() => {})}
                    haptic="light">
                    <Text style={{ fontSize: 18 }}>📞</Text>
                  </Press>
                </View>

                {/* COD alert */}
                {order.payment === 'COD' && (
                  <View style={styles.codAlert}>
                    <Text style={{ fontSize: 18 }}>💵</Text>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={{ color: '#B97D10', fontFamily: 'Manrope_800ExtraBold', fontSize: 14 }}>Collect cash on delivery</Text>
                      <Text style={{ color: '#B97D10', fontSize: 12, marginTop: 1 }}>{inr(order.total)} from customer</Text>
                    </View>
                  </View>
                )}

                {/* OTP */}
                <View style={{ marginTop: 12 }}>
                  <Text style={styles.sectionLabel}>Enter customer's 4-digit OTP</Text>
                  <OtpInput value={otp} onChange={setOtp} />
                </View>

                <Press
                  style={[styles.ctaBtn, (otp.length !== 4 || posting) && { opacity: 0.45 }]}
                  disabled={otp.length !== 4 || posting}
                  onPress={deliver}
                  haptic="success">
                  <LinearGradient colors={[colors.brand, colors.brandDark]} style={StyleSheet.absoluteFill} />
                  <Text style={styles.ctaBtnTxt}>{posting ? 'Confirming…' : '🎉  Confirm delivery'}</Text>
                </Press>
              </View>
            </FadeIn>
          )}

          {/* Order summary */}
          <FadeIn delay={100}>
            <View style={styles.card}>
              <Text style={styles.sectionLabel}>Order summary</Text>
              {order.items.map((it, i) => (
                <View key={it.productId} style={[{ flexDirection: 'row', paddingVertical: 6 }, i < order.items.length - 1 && { borderBottomWidth: 1, borderBottomColor: '#F2EDE0' }]}>
                  <Text style={{ flex: 1, color: colors.ink, fontFamily: 'Manrope_500Medium' }} numberOfLines={1}>{it.name}</Text>
                  <Text style={{ color: colors.inkMid, marginRight: 12 }}>× {it.qty}</Text>
                  <Text style={{ fontFamily: 'Manrope_700Bold' }}>{inr(it.price * it.qty)}</Text>
                </View>
              ))}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F2EDE0' }}>
                <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: colors.ink }}>
                  {order.payment === 'COD' ? '💵 Cash on delivery' : `💳 ${order.payment} — paid online`}
                </Text>
                <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 16, color: colors.ink }}>{inr(order.total)}</Text>
              </View>
            </View>
          </FadeIn>
        </View>
      </ScrollView>
    </View>
  );
}

function OtpInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<TextInput>(null);
  return (
    <Press onPress={() => ref.current?.focus()} haptic={false}>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, marginBottom: 4 }}>
        {[0, 1, 2, 3].map(i => (
          <View key={i} style={[styles.otpBox, value[i] !== undefined && styles.otpBoxFilled]}>
            <Text style={styles.otpDigit}>{value[i] ?? ''}</Text>
          </View>
        ))}
      </View>
      <TextInput ref={ref} value={value} onChangeText={t => onChange(t.replace(/\D/g, '').slice(0, 4))}
        keyboardType="number-pad" maxLength={4}
        style={{ position: 'absolute', opacity: 0, height: 1, width: 1 }} autoFocus={false} />
    </Press>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAF6EE' },
  routeCard: { padding: space.lg, paddingBottom: 22 },
  phaseBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.1)', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, marginBottom: 18 },
  routeStrip: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  routePin: { width: 80, alignItems: 'center', gap: 5 },
  pinIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  pinLabel: { color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 12, textAlign: 'center' },
  pinSub: { color: 'rgba(255,255,255,0.55)', fontSize: 10, textAlign: 'center' },
  dashLine: { position: 'absolute', left: 0, right: 0, top: '50%', height: 2, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.3)', borderWidth: 1 },
  orderChip: { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)', shadowColor: '#0E2C1F', shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 2 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  headIcon: { width: 44, height: 44, borderRadius: 13, backgroundColor: '#F2EDE0', alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontFamily: 'Manrope_800ExtraBold', fontSize: 16, color: colors.ink },
  cardSub: { color: colors.inkMid, fontSize: 12, marginTop: 2 },
  callBtn: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#F2EDE0', alignItems: 'center', justifyContent: 'center' },
  sectionLabel: { color: colors.inkMid, fontSize: 11, fontFamily: 'Manrope_800ExtraBold', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 },
  itemsBox: { backgroundColor: '#FAF6EE', borderRadius: 12, padding: 10 },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#eef2f7' },
  itemBullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.brand, marginRight: 8 },
  itemName: { flex: 1, fontFamily: 'Manrope_600SemiBold', color: colors.ink, fontSize: 13 },
  itemQty: { color: colors.inkMid, fontFamily: 'Manrope_700Bold', fontSize: 13 },
  codAlert: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FBF1DC', borderRadius: 14, padding: 12, marginTop: 4 },
  otpBox: { flex: 1, height: 58, borderRadius: 14, borderWidth: 1.5, borderColor: colors.inkLine, backgroundColor: '#FAF6EE', alignItems: 'center', justifyContent: 'center' },
  otpBoxFilled: { borderColor: colors.brand, backgroundColor: '#fff' },
  otpDigit: { fontSize: 26, fontFamily: 'Manrope_800ExtraBold', color: colors.ink },
  ctaBtn: { marginTop: 14, borderRadius: 16, paddingVertical: 16, alignItems: 'center', overflow: 'hidden', shadowColor: colors.brandDark, shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  ctaBtnTxt: { color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 15 },
});
