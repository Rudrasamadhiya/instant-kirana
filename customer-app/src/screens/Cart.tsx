import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import Img from '../ui/Img';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../store';
import { colors, inr, space, font, type, shadow } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import Icon from '../ui/Icon';

export default function Cart() {
  const { cart, setQty } = useApp();
  const nav = useNavigation<any>();
  const subtotal = cart.reduce((a, c) => a + c.product.price * c.qty, 0);
  const savings = cart.reduce((a, c) => a + (c.product.mrp - c.product.price) * c.qty, 0);
  const fee = subtotal >= 199 || !subtotal ? 0 : 19;
  const total = subtotal + fee;

  if (!cart.length) return (
    <View style={styles.empty}>
      <FadeIn>
        <View style={{ alignItems: 'center' }}>
          <View style={styles.emptyArt}><Icon name="bag" size={48} color={colors.brand} strokeWidth={1.5} /></View>
          <Text style={styles.emptyTitle}>Your basket is empty</Text>
          <Text style={styles.emptySub}>
            Browse stores nearby and add a few essentials — they'll show up here.
          </Text>
          <Press style={styles.primary} onPress={() => nav.navigate('Home')} haptic="medium">
            <Text style={styles.primaryTxt}>Browse stores</Text>
          </Press>
        </View>
      </FadeIn>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={cart}
        keyExtractor={c => c.product.id}
        contentContainerStyle={{ padding: space.lg, paddingTop: 64, paddingBottom: 220 }}
        ListHeaderComponent={
          <FadeIn>
            <Text style={type.eyebrow()}>Your basket</Text>
            <Text style={[type.display(28), { marginTop: 4, marginBottom: 16 }]}>
              {cart.length} item{cart.length !== 1 ? 's' : ''}
            </Text>
            {savings > 0 && (
              <View style={styles.savingsTag}>
                <Icon name="gift" size={18} color={colors.brand} />
                <Text style={{ color: colors.brand, fontFamily: 'Manrope_700Bold', marginLeft: 8 }}>
                  You're saving {inr(savings)} on this order
                </Text>
              </View>
            )}
          </FadeIn>
        }
        renderItem={({ item: c, index }) => (
          <FadeIn delay={index * 40}>
            <View style={styles.row}>
              <Img uri={(c.product as any).imageUrl ?? c.product.image} width={160} style={styles.thumb} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: 'Manrope_700Bold', fontSize: 14, color: colors.ink }} numberOfLines={2}>{c.product.name}</Text>
                <Text style={{ color: colors.inkMid, fontSize: 12 }}>{c.product.unit}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                  <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: colors.ink }}>{inr(c.product.price)}</Text>
                  {c.product.mrp > c.product.price && (
                    <Text style={{ color: colors.inkSoft, fontSize: 12, textDecorationLine: 'line-through' }}>{inr(c.product.mrp)}</Text>
                  )}
                </View>
              </View>
              <View style={styles.qtyGroup}>
                <Press onPress={() => setQty(c.product.id, c.qty - 1)} style={styles.qtyBtn} haptic="light"><Text style={styles.qtyTxt}>−</Text></Press>
                <Text style={{ width: 22, textAlign: 'center', fontFamily: 'Manrope_800ExtraBold', color: colors.brand }}>{c.qty}</Text>
                <Press onPress={() => setQty(c.product.id, c.qty + 1)} style={styles.qtyBtn} haptic="light"><Text style={styles.qtyTxt}>+</Text></Press>
              </View>
            </View>
          </FadeIn>
        )}
        ListFooterComponent={
          <FadeIn delay={100}>
            <View style={styles.billCard}>
              <Text style={styles.billHead}>Bill details</Text>
              <BillRow label="Item total" value={inr(subtotal)} />
              {savings > 0 && <BillRow label="You saved" value={`− ${inr(savings)}`} good />}
              <BillRow label="Delivery fee" value={fee ? inr(fee) : 'FREE'} />
              <View style={styles.divider} />
              <BillRow label="To pay" value={inr(total)} bold big />
              {fee > 0 && (
                <Text style={{ color: colors.brand, fontSize: 11, marginTop: 8, textAlign: 'center', fontFamily: 'Manrope_600SemiBold' }}>
                  Add {inr(199 - subtotal)} more for FREE delivery
                </Text>
              )}
            </View>
          </FadeIn>
        }
      />

      {/* sticky CTA */}
      <View style={styles.ctaWrap}>
        <View>
          <Text style={type.eyebrow()}>Total</Text>
          <Text style={{ fontFamily: font.display, fontSize: 20, color: colors.ink }}>{inr(total)}</Text>
        </View>
        <Press style={styles.cta} onPress={() => nav.navigate('Checkout')} haptic="medium">
          <Text style={{ color: '#FAF7E8', fontFamily: 'Manrope_800ExtraBold', fontSize: 15 }}>Proceed to checkout ›</Text>
        </Press>
      </View>
    </View>
  );
}

const BillRow = ({ label, value, bold, big, good }: { label: string; value: string; bold?: boolean; big?: boolean; good?: boolean }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
    <Text style={{ fontWeight: bold ? '800' : '500', color: good ? colors.brand : (bold ? colors.ink : colors.inkMid), fontSize: big ? 16 : 14 }}>{label}</Text>
    <Text style={{ fontWeight: bold ? '900' : '600', color: good ? colors.brand : colors.ink, fontSize: big ? 18 : 14 }}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl, backgroundColor: colors.bg },
  emptyArt: { width: 120, height: 120, borderRadius: 60, backgroundColor: colors.brandLight, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(30,91,63,0.15)' },
  emptyTitle: { fontFamily: font.display, fontSize: 22, marginTop: 20, color: colors.ink },
  emptySub: { color: colors.inkMid, marginTop: 6, textAlign: 'center', maxWidth: 280, lineHeight: 19 },
  primary: { backgroundColor: colors.brand, paddingHorizontal: 22, paddingVertical: 14, borderRadius: 14, marginTop: 22, ...shadow.float },
  primaryTxt: { color: '#FAF7E8', fontFamily: 'Manrope_800ExtraBold', fontSize: 14 },

  savingsTag: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, marginBottom: 12, backgroundColor: colors.brandLight, borderWidth: 1, borderColor: 'rgba(30,91,63,0.15)' },

  row: { backgroundColor: colors.card, padding: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10, borderWidth: 1, borderColor: colors.inkLine },
  thumb: { width: 56, height: 56, borderRadius: 12, backgroundColor: colors.inkBg },
  qtyGroup: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: colors.brandLight, borderRadius: 12, padding: 4 },
  qtyBtn: { width: 30, height: 30, backgroundColor: colors.card, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(30,91,63,0.2)' },
  qtyTxt: { fontFamily: 'Manrope_800ExtraBold', color: colors.brand, fontSize: 16 },

  billCard: { backgroundColor: colors.cardWarm, padding: 16, borderRadius: 16, marginTop: 4, borderWidth: 1, borderColor: colors.inkLine },
  billHead: { fontFamily: font.display, fontSize: 16, marginBottom: 8, color: colors.ink },
  divider: { height: 1, backgroundColor: colors.inkLine, marginVertical: 8 },

  ctaWrap: { position: 'absolute', bottom: 92, left: 16, right: 16, borderRadius: 22, backgroundColor: colors.cardWarm, padding: 14, borderTopWidth: 1, borderTopColor: colors.inkLine, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cta: { flex: 1, marginLeft: 16, paddingHorizontal: 18, paddingVertical: 14, borderRadius: 14, alignItems: 'center', backgroundColor: colors.brand },
});
