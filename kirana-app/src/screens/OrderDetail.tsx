import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert, Linking } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { orderApi, OrderData } from '../api/client';
import { getSocket } from '../api/socket';
import { colors, font, inr, minsAgo, radius, space, shadow } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import PulseDot from '../ui/PulseDot';
import Icon from '../ui/Icon';

const FLOW = [
  { key: 'pending',   label: 'Order received' },
  { key: 'accepted',  label: 'Accepted by you' },
  { key: 'packed',    label: 'Packed & ready' },
  { key: 'delivered', label: 'Delivered' },
];

const statusMeta = (s: string) => {
  if (s === 'pending')   return { bg: colors.accentLight, fg: colors.accentDark, text: 'New order' };
  if (s === 'accepted')  return { bg: colors.brandTint,   fg: colors.brand,      text: 'Accepted' };
  if (s === 'packed')    return { bg: colors.brandLight,  fg: colors.brandDark,  text: 'Ready' };
  if (s === 'delivered') return { bg: colors.successBg,   fg: colors.success,    text: 'Delivered' };
  if (s === 'cancelled') return { bg: colors.dangerBg,    fg: colors.danger,     text: 'Cancelled' };
  return { bg: colors.inkBg, fg: colors.inkMid, text: s };
};

const cName  = (o: OrderData) => o.deliveryAddress?.name  || 'Customer';
const cPhone = (o: OrderData) => o.deliveryAddress?.phone || o.customerId;
const cArea  = (o: OrderData) => o.deliveryAddress?.area  || o.deliveryAddress?.city || '';

export default function OrderDetail() {
  const route = useRoute<any>();
  const nav   = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { orderId } = route.params;
  const [order,   setOrder]   = useState<OrderData | null>(null);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    orderApi.get(`/orders/${orderId}`)
      .then(r => setOrder(r.data))
      .catch(e => Alert.alert('Failed to load order', String(e)));
  }, [orderId]);

  useEffect(() => {
    const sock = getSocket();
    if (!sock) return;
    const handler = ({ orderId: oid, status }: { orderId: string; status: string }) => {
      if (oid === orderId) setOrder(o => o ? { ...o, status: status as any } : o);
    };
    sock.on('order:updated', handler);
    return () => { sock.off('order:updated', handler); };
  }, [orderId]);

  if (!order) return (
    <View style={styles.center}>
      <PulseDot size={12} color={colors.brand} />
      <Text style={{ fontFamily: font.regular, color: colors.inkMid, marginTop: 12 }}>Loading order…</Text>
    </View>
  );

  const doAction = async (action: 'accept' | 'reject' | 'packed', reason?: string) => {
    setPosting(true);
    try {
      const body = reason ? { reason } : undefined;
      const { data } = await orderApi.patch(`/orders/${orderId}/${action}`, body);
      setOrder(data);
    } catch (e) {
      Alert.alert('Action failed', String(e));
    } finally { setPosting(false); }
  };

  const meta     = statusMeta(order.status);
  const stepIdx  = FLOW.findIndex(f => f.key === order.status);
  const terminal = order.status === 'delivered' || order.status === 'cancelled';
  const hot      = order.status === 'pending';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 48 }}>
      <FadeIn>
        <View style={[styles.header, { paddingTop: insets.top + 10, backgroundColor: hot ? colors.accentDark : colors.brand }]}>
          <Press onPress={() => nav.goBack()} style={styles.backBtn} haptic="light">
            <Icon name="arrow-left" size={19} color="#fff" strokeWidth={2.2} />
          </Press>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginTop: 14 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerMeta}>ORDER</Text>
              <Text style={styles.headerOrderId}>#{order.id.slice(-8).toUpperCase()}</Text>
              <Text style={styles.headerSub}>{cName(order)} · {minsAgo(order.createdAt)}</Text>
              {cArea(order) ? <Text style={styles.headerArea}>{cArea(order)}</Text> : null}
            </View>
            <View style={{ alignItems: 'flex-end', gap: 8 }}>
              <View style={[styles.statusPill, { backgroundColor: meta.bg }]}>
                {hot && <PulseDot size={5} color={meta.fg} />}
                <Text style={{ color: meta.fg, fontFamily: font.heavy, fontSize: 11, letterSpacing: 0.4, marginLeft: hot ? 5 : 0 }}>
                  {meta.text.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.headerAmt}>{inr(order.totalAmount)}</Text>
              <Text style={styles.headerPay}>
                {order.paymentMethod === 'COD' ? 'Cash on delivery' : (order.paymentMethod || 'Online')}
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
            <Press style={styles.contactBtn} onPress={() => Linking.openURL('tel:' + cPhone(order))} haptic="light">
              <Icon name="phone" size={15} color="#fff" strokeWidth={2} />
              <Text style={styles.contactBtnTxt}>Call customer</Text>
            </Press>
            <Press style={styles.contactBtn} onPress={() => Linking.openURL('sms:' + cPhone(order))} haptic="light">
              <Icon name="bell" size={15} color="#fff" strokeWidth={2} />
              <Text style={styles.contactBtnTxt}>SMS</Text>
            </Press>
          </View>
        </View>
      </FadeIn>

      <View style={{ padding: space.lg, gap: 14 }}>
        <FadeIn delay={50}>
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Order timeline</Text>
            {FLOW.map((step, i) => {
              const done = i <= stepIdx && stepIdx !== -1;
              const cur  = i === stepIdx && !terminal;
              return (
                <View key={step.key} style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={{ alignItems: 'center', width: 28 }}>
                    <View style={[styles.stepDot, done && { backgroundColor: colors.brand, borderColor: colors.brand }]}>
                      {done
                        ? <Icon name="check" size={13} color="#fff" strokeWidth={2.8} />
                        : <Text style={{ fontFamily: font.bold, color: colors.inkSoft, fontSize: 11 }}>{i + 1}</Text>}
                    </View>
                    {i < FLOW.length - 1 && <View style={[styles.stepLine, i < stepIdx && { backgroundColor: colors.brand }]} />}
                  </View>
                  <View style={{ flex: 1, paddingBottom: i < FLOW.length - 1 ? 16 : 0 }}>
                    <Text style={{ fontFamily: done ? font.heavy : font.regular, color: done ? colors.ink : colors.inkMid, fontSize: 13.5 }}>{step.label}</Text>
                    {cur && <Text style={{ fontFamily: font.bold, color: colors.accentDark, fontSize: 11.5, marginTop: 2 }}>In progress…</Text>}
                  </View>
                </View>
              );
            })}
          </View>
        </FadeIn>

        <FadeIn delay={80}>
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Items to pack ({(order.items || []).length})</Text>
            {(order.items || []).map((it, i) => (
              <View key={it.id || it.productId} style={[styles.itemRow, i === order.items.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={styles.itemQtyBadge}>
                  <Text style={{ color: colors.accentDark, fontFamily: font.heavy, fontSize: 12.5 }}>×{it.quantity}</Text>
                </View>
                <Text style={styles.itemName} numberOfLines={1}>{it.name}</Text>
                <Text style={styles.itemPrice}>{inr(it.price * it.quantity)}</Text>
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={{ fontFamily: font.heavy, color: colors.ink, fontSize: 14 }}>Order total</Text>
              <Text style={{ fontFamily: font.display, fontSize: 20, color: colors.ink }}>{inr(order.totalAmount)}</Text>
            </View>
          </View>
        </FadeIn>

        <FadeIn delay={110}>
          {order.status === 'pending' && (
            <View style={{ gap: 10 }}>
              <Press style={[styles.btnPrimary, { backgroundColor: colors.brand }, posting && { opacity: 0.6 }]} disabled={posting} onPress={() => doAction('accept')} haptic="success">
                <Icon name="check" size={18} color="#fff" strokeWidth={2.6} />
                <Text style={styles.btnPrimaryTxt}>{posting ? 'Processing…' : 'Accept order'}</Text>
              </Press>
              <Press style={[styles.btnGhost, posting && { opacity: 0.6 }]} disabled={posting}
                onPress={() => Alert.alert('Reject order?', 'The customer will be notified.', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Reject', style: 'destructive', onPress: () => doAction('reject', 'Rejected by store') },
                ])} haptic="light">
                <Text style={{ fontFamily: font.heavy, color: colors.danger, fontSize: 14 }}>Reject order</Text>
              </Press>
            </View>
          )}
          {order.status === 'accepted' && (
            <Press style={[styles.btnPrimary, { backgroundColor: colors.accent }, posting && { opacity: 0.6 }]} disabled={posting} onPress={() => doAction('packed')} haptic="medium">
              <Icon name="package" size={18} color="#fff" strokeWidth={2.2} />
              <Text style={styles.btnPrimaryTxt}>{posting ? 'Updating…' : 'Mark ready for pickup'}</Text>
            </Press>
          )}
          {order.status === 'packed' && (
            <View style={styles.waitCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <PulseDot size={8} color={colors.accent} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: font.heavy, color: colors.accentDark, fontSize: 14 }}>Waiting for delivery rider</Text>
                  <Text style={{ fontFamily: font.regular, color: colors.accentDark, fontSize: 12, marginTop: 2, opacity: 0.85 }}>A rider has been notified.</Text>
                </View>
              </View>
            </View>
          )}
          {order.status === 'delivered' && (
            <View style={{ gap: 10 }}>
              <View style={[styles.waitCard, { backgroundColor: colors.successBg, borderColor: '#B5DCC4' }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={styles.doneGlyph}><Icon name="check" size={20} color={colors.success} strokeWidth={2.6} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: font.heavy, color: colors.success, fontSize: 14 }}>Order delivered!</Text>
                    <Text style={{ fontFamily: font.regular, color: colors.success, fontSize: 12, marginTop: 2, opacity: 0.9 }}>
                      ₹{Math.round(order.totalAmount * 0.85)} will be credited to your account
                    </Text>
                  </View>
                </View>
              </View>
              <Press style={styles.btnGhost} onPress={() => nav.goBack()} haptic="light">
                <Text style={{ fontFamily: font.bold, color: colors.ink }}>Back to dashboard</Text>
              </Press>
            </View>
          )}
        </FadeIn>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  header: { padding: space.lg, paddingBottom: 24, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  backBtn: { width: 40, height: 40, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },
  headerMeta: { color: colors.onBrandSoft, fontFamily: font.heavy, fontSize: 10, letterSpacing: 1.4 },
  headerOrderId: { color: '#fff', fontFamily: font.display, fontSize: 24, marginTop: 3 },
  headerSub: { color: colors.onBrandSoft, fontFamily: font.regular, fontSize: 13, marginTop: 4 },
  headerArea: { color: 'rgba(255,255,255,0.55)', fontFamily: font.regular, fontSize: 12, marginTop: 1 },
  headerAmt: { color: '#fff', fontFamily: font.display, fontSize: 24 },
  headerPay: { color: colors.onBrandSoft, fontFamily: font.regular, fontSize: 12 },
  statusPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  contactBtn: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  contactBtnTxt: { color: '#fff', fontFamily: font.bold, fontSize: 13 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, borderWidth: 1, borderColor: colors.inkLine, ...shadow.card },
  sectionLabel: { fontFamily: font.bold, color: colors.inkSoft, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 14 },
  stepDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.inkBg, borderWidth: 1.5, borderColor: colors.inkLine, alignItems: 'center', justifyContent: 'center' },
  stepLine: { width: 2, flex: 1, backgroundColor: colors.inkLine, marginVertical: 3, borderRadius: 1 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.inkBg },
  itemQtyBadge: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.accentLight, alignItems: 'center', justifyContent: 'center' },
  itemName: { flex: 1, fontFamily: font.semibold, color: colors.ink, fontSize: 13.5 },
  itemPrice: { fontFamily: font.bold, color: colors.ink, fontSize: 13.5 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.inkBg },
  btnPrimary: { flexDirection: 'row', gap: 8, borderRadius: radius.pill, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', ...shadow.float },
  btnPrimaryTxt: { color: '#fff', fontFamily: font.heavy, fontSize: 15 },
  btnGhost: { borderRadius: radius.pill, paddingVertical: 14, alignItems: 'center', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.inkLine },
  waitCard: { backgroundColor: colors.accentLight, borderRadius: radius.lg, padding: 16, borderWidth: 1, borderColor: '#F2D9B8' },
  doneGlyph: { width: 40, height: 40, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' },
});
