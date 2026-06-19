import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api } from '../api/client';
import { useApp } from '../store';
import { colors, inr, space, font, shadow } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import Icon, { IconName } from '../ui/Icon';

const PAYMENTS: { id: 'UPI' | 'COD' | 'Card'; title: string; sub: string; icon: IconName }[] = [
  { id: 'UPI',  title: 'UPI',              sub: 'GPay · PhonePe · Paytm',    icon: 'phone' },
  { id: 'COD',  title: 'Cash on delivery', sub: 'Pay when it arrives',       icon: 'cash' },
  { id: 'Card', title: 'Debit / Credit',   sub: 'Visa · Mastercard · Rupay', icon: 'credit-card' },
];

export default function Checkout() {
  const { cart, cartStoreId, user, addresses, selectedAddressId } = useApp();
  const clear = useApp(s => s.clearCart);
  const nav = useNavigation<any>();
  const [pay, setPay] = useState<'UPI' | 'COD' | 'Card'>('UPI');
  const [submitting, setSubmitting] = useState(false);

  // Coupon
  const [coupon, setCoupon] = useState('');
  const [applied, setApplied] = useState<any | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);

  const addr = addresses.find(a => a.id === selectedAddressId) ?? addresses[0];

  const subtotal = cart.reduce((a, c) => a + c.product.price * c.qty, 0);
  const savings  = cart.reduce((a, c) => a + (c.product.mrp - c.product.price) * c.qty, 0);
  const fee      = subtotal >= 199 ? 0 : 19;

  // Estimated coupon discount (the server recomputes & counts it at order time)
  const discount = (() => {
    if (!applied) return 0;
    let eligible = subtotal;
    if (applied.productIds?.length) {
      const ok = new Set<string>(applied.productIds);
      eligible = cart.filter(c => ok.has(c.product.id))
        .reduce((a, c) => a + c.product.price * c.qty, 0);
      if (eligible <= 0) return 0;
    }
    let d = applied.type === 'flat' ? Number(applied.value) : (eligible * Number(applied.value)) / 100;
    if (applied.maxDiscount != null) d = Math.min(d, applied.maxDiscount);
    return Math.round(Math.min(d, eligible));
  })();

  const total = Math.max(0, subtotal + fee - discount);

  const applyCoupon = async () => {
    const code = coupon.trim().toUpperCase();
    if (!code) return;
    setCouponBusy(true);
    try {
      const { data } = await api.get('/offers/validate', {
        params: {
          code, storeId: cartStoreId, subtotal,
          productIds: cart.map(c => c.product.id).join(','),
        },
      });
      setApplied(data.offer);
    } catch (e: any) {
      setApplied(null);
      Alert.alert('Coupon not applied', e?.response?.data?.message || 'Invalid coupon code');
    } finally { setCouponBusy(false); }
  };

  const submit = async () => {
    if (!cart.length || !cartStoreId || !user) return;
    if (!addr) return Alert.alert('Add an address first');
    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', {
        customerName: user.name,
        customerPhone: user.phone,
        storeId: cartStoreId,
        items: cart.map(c => ({
          productId: c.product.id, name: c.product.name, quantity: c.qty,
          price: c.product.price, unit: c.product.unit,
        })),
        paymentMethod: pay,
        deliveryFee: fee,
        couponCode: applied?.code ?? undefined,
        deliveryAddress: {
          name: user.name, phone: user.phone,
          label: addr.label, address: addr.line, area: addr.area,
          city: addr.city, pin: addr.pin,
        },
      });
      const orderId = data?.order?.id ?? data?.id;
      if (!orderId) throw new Error('Order placed but no id was returned by the server.');
      clear();
      nav.reset({ index: 1, routes: [{ name: 'Tabs' }, { name: 'Track', params: { orderId } }] as any });
    } catch (e: any) {
      // Nest sends the useful text in data.message (string or string[]);
      // data.error is just the status name ("Bad Request"). Show the real cause.
      const m = e?.response?.data?.message;
      const status = e?.response?.status;
      const detail = Array.isArray(m) ? m.join('\n') : (m || e?.response?.data?.error || e?.message || 'Network error');
      Alert.alert('Could not place order', status ? `${detail} (HTTP ${status})` : String(detail));
    } finally { setSubmitting(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>

        {/* Delivery ETA banner */}
        <FadeIn>
          <View style={styles.etaBanner}>
            <View style={styles.etaIconWrap}>
              <Icon name="bike" size={26} color="rgba(247,242,232,0.9)" strokeWidth={1.75} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.etaTitle}>Delivery in ~22 minutes</Text>
              <Text style={styles.etaSub}>From store to your door</Text>
            </View>
            <View style={styles.etaBadge}>
              <Text style={{ color: colors.brandDark, fontFamily: 'Manrope_800ExtraBold', fontSize: 11 }}>FAST</Text>
            </View>
          </View>
        </FadeIn>

        <View style={{ padding: space.lg, gap: 14 }}>

          {/* Delivery address */}
          <FadeIn delay={50}>
            <View style={styles.card}>
              <View style={styles.cardHead}>
                <View style={styles.cardIconWrap}><Icon name="location" size={18} color={colors.brand} /></View>
                <Text style={styles.cardTitle}>Delivering to</Text>
                <Press style={styles.editBtn} onPress={() => nav.navigate('Tabs', { screen: 'Profile' })} haptic="light">
                  <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: colors.brand, fontSize: 11 }}>CHANGE</Text>
                </Press>
              </View>
              {addr ? (
                <View style={{ marginTop: 10, paddingLeft: 42 }}>
                  <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: colors.ink, fontSize: 14 }}>{addr.label}</Text>
                  <Text style={{ color: colors.inkMid, fontSize: 13, marginTop: 2, lineHeight: 18 }}>
                    {addr.line}, {addr.area}, {addr.city} {addr.pin}
                  </Text>
                </View>
              ) : (
                <Press onPress={() => nav.navigate('AddAddress')} style={{ marginTop: 10, paddingLeft: 42 }}>
                  <Text style={{ color: colors.brand, fontFamily: 'Manrope_700Bold' }}>+ Add delivery address</Text>
                </Press>
              )}
            </View>
          </FadeIn>

          {/* Payment method */}
          <FadeIn delay={100}>
            <View style={styles.card}>
              <View style={styles.cardHead}>
                <View style={styles.cardIconWrap}><Icon name="credit-card" size={18} color={colors.inkMid} /></View>
                <Text style={styles.cardTitle}>Payment method</Text>
              </View>
              <View style={{ gap: 8, marginTop: 12 }}>
                {PAYMENTS.map(p => (
                  <Press key={p.id} style={[styles.payRow, pay === p.id && styles.payRowOn]} onPress={() => setPay(p.id)} haptic="light">
                    <View style={[styles.payIcon, pay === p.id && { backgroundColor: colors.brand }]}>
                      <Icon name={p.icon} size={20} color={pay === p.id ? '#FAF7E8' : colors.inkMid} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 13, color: colors.ink }}>{p.title}</Text>
                      <Text style={{ color: colors.inkMid, fontSize: 11, marginTop: 1 }}>{p.sub}</Text>
                    </View>
                    <View style={[styles.radio, pay === p.id && styles.radioOn]}>
                      {pay === p.id && <View style={styles.radioDot} />}
                    </View>
                  </Press>
                ))}
              </View>
            </View>
          </FadeIn>

          {/* Bill details */}
          <FadeIn delay={160}>
            <View style={styles.card}>
              <View style={styles.cardHead}>
                <View style={styles.cardIconWrap}><Icon name="receipt" size={18} color={colors.inkMid} /></View>
                <Text style={styles.cardTitle}>Bill details</Text>
              </View>
              <View style={{ marginTop: 12, gap: 2 }}>
                {cart.map(c => (
                  <View key={c.product.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                    <Text style={{ flex: 1, marginRight: 8, color: colors.inkMid, fontSize: 13 }} numberOfLines={1}>
                      {c.product.name} × {c.qty}
                    </Text>
                    <Text style={{ fontFamily: 'Manrope_600SemiBold', fontSize: 13, color: colors.ink }}>{inr(c.product.price * c.qty)}</Text>
                  </View>
                ))}
                <View style={styles.divider} />

                {/* ── Coupon ── */}
                {applied ? (
                  <View style={styles.couponApplied}>
                    <Text style={{ fontSize: 16 }}>🎟️</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 12, color: colors.brand, letterSpacing: 1 }}>{applied.code}</Text>
                      <Text style={{ color: colors.inkMid, fontSize: 11 }} numberOfLines={1}>{applied.title}</Text>
                    </View>
                    <Press onPress={() => { setApplied(null); setCoupon(''); }} haptic="light">
                      <Text style={{ color: colors.danger, fontFamily: 'Manrope_800ExtraBold', fontSize: 12 }}>Remove</Text>
                    </Press>
                  </View>
                ) : (
                  <View style={styles.couponRow}>
                    <TextInput
                      style={styles.couponInput}
                      value={coupon}
                      onChangeText={t => setCoupon(t.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                      placeholder="Have a coupon code?"
                      placeholderTextColor={colors.inkSoft}
                      autoCapitalize="characters"
                    />
                    <Press style={[styles.couponBtn, (!coupon || couponBusy) && { opacity: 0.5 }]}
                      disabled={!coupon || couponBusy} onPress={applyCoupon} haptic="medium">
                      <Text style={{ color: '#FAF7E8', fontFamily: 'Manrope_800ExtraBold', fontSize: 13 }}>{couponBusy ? '…' : 'Apply'}</Text>
                    </Press>
                  </View>
                )}

                <BillRow label="Item total"   value={inr(subtotal)} />
                {savings > 0 && <BillRow label={`You save`} value={`− ${inr(savings)}`} positive />}
                {discount > 0 && <BillRow label={`Coupon ${applied?.code}`} value={`− ${inr(discount)}`} positive />}
                <BillRow label="Delivery fee" value={fee ? inr(fee) : 'FREE'} positive={!fee} />
                <View style={styles.divider} />
                <BillRow label="Total to pay" value={inr(total)} bold />
              </View>
              {fee > 0 && (
                <View style={styles.freeTip}>
                  <Text style={{ color: colors.brand, fontSize: 12, fontFamily: 'Manrope_700Bold' }}>
                    Add {inr(199 - subtotal)} more for FREE delivery
                  </Text>
                </View>
              )}
            </View>
          </FadeIn>

          {/* Safety note */}
          <FadeIn delay={200}>
            <View style={styles.safeRow}>
              <Icon name="lock" size={16} color={colors.brand} />
              <Text style={{ color: colors.inkMid, fontSize: 12, flex: 1 }}>
                100% secure checkout · Encrypted & safe · No card data stored
              </Text>
            </View>
          </FadeIn>
        </View>
      </ScrollView>

      {/* Sticky CTA */}
      <View style={styles.ctaWrap}>
        <View>
          <Text style={{ color: colors.inkSoft, fontSize: 10, fontFamily: 'Manrope_800ExtraBold', letterSpacing: 1.4 }}>TOTAL AMOUNT</Text>
          <Text style={{ fontFamily: font.display, fontSize: 22, color: colors.ink, }}>{inr(total)}</Text>
          {savings > 0 && <Text style={{ color: colors.brand, fontSize: 11, fontFamily: 'Manrope_700Bold' }}>Saving {inr(savings)}</Text>}
        </View>
        <Press style={[styles.cta, submitting && { opacity: 0.6 }]} disabled={submitting} onPress={submit} haptic="success">
          <Text style={{ color: '#FAF7E8', fontFamily: 'Manrope_800ExtraBold', fontSize: 15 }}>
            {submitting ? 'Placing…' : 'Place order ›'}
          </Text>
        </Press>
      </View>
    </View>
  );
}

const BillRow = ({ label, value, bold, positive }: { label: string; value: string; bold?: boolean; positive?: boolean }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 }}>
    <Text style={{ fontWeight: bold ? '800' : '500', color: bold ? colors.ink : colors.inkMid, fontSize: bold ? 15 : 13 }}>{label}</Text>
    <Text style={{ fontWeight: bold ? '900' : '600', color: positive ? colors.brand : colors.ink, fontSize: bold ? 16 : 13 }}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  etaBanner: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, paddingVertical: 16, gap: 12, backgroundColor: colors.brand },
  etaIconWrap: { width: 48, height: 48, borderRadius: 14, backgroundColor: 'rgba(247,242,232,0.15)', alignItems: 'center', justifyContent: 'center' },
  etaTitle: { color: '#FAF7E8', fontFamily: font.display, fontSize: 16 },
  etaSub: { color: 'rgba(247,242,232,0.7)', fontSize: 12, marginTop: 1 },
  etaBadge: { backgroundColor: '#FAF7E8', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },

  card: { backgroundColor: colors.cardWarm, padding: 14, borderRadius: 18, borderWidth: 1, borderColor: colors.inkLine, ...shadow.card },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cardIconWrap: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.inkBg, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontFamily: font.display, fontSize: 16, color: colors.ink, flex: 1 },
  editBtn: { backgroundColor: colors.brandLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },

  payRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, borderWidth: 1.5, borderColor: colors.inkLine, backgroundColor: colors.card },
  payRowOn: { borderColor: colors.brand, backgroundColor: colors.brandLight },
  payIcon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.inkBg },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.inkLine, alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: colors.brand },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.brand },

  divider: { height: 1, backgroundColor: colors.inkLine, marginVertical: 8 },
  couponRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  couponInput: { flex: 1, backgroundColor: colors.inkBg, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 10, borderWidth: 1.5, borderColor: colors.inkLine, fontSize: 13, fontFamily: 'Manrope_700Bold', color: colors.ink, letterSpacing: 1 },
  couponBtn: { backgroundColor: colors.brand, paddingHorizontal: 18, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  couponApplied: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.brandLight, borderRadius: 12, padding: 10, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(30,91,63,0.2)' },
  freeTip: { marginTop: 10, backgroundColor: colors.brandLight, borderRadius: 10, padding: 10, alignItems: 'center' },

  safeRow: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingHorizontal: 4 },

  ctaWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.cardWarm, padding: 14, paddingBottom: 26, borderTopWidth: 1, borderTopColor: colors.inkLine, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cta: { flex: 1, marginLeft: 16, paddingHorizontal: 18, paddingVertical: 16, borderRadius: 14, alignItems: 'center', backgroundColor: colors.brand, ...shadow.float },
});
