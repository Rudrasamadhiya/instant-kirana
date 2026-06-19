/**
 * ProductDetail — full details for a single product.
 *
 * Opened from StoreDetail (and Search) with route params { product, store }.
 * Renders instantly from the passed product, then revalidates price/stock via
 * GET /products/:id in the background. Sticky add-to-cart bar at the bottom.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api, Product, Store } from '../api/client';
import { useApp } from '../store';
import { colors, inr, space, font, shadow, radius } from '../theme';
import Img from '../ui/Img';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import Icon, { IconName } from '../ui/Icon';

export default function ProductDetail() {
  const route = useRoute<any>();
  const nav = useNavigation<any>();
  const store: Store | undefined = route.params?.store;
  const [product, setProduct] = useState<Product>(route.params?.product);
  const { cart, addToCart, setQty } = useApp();

  // Revalidate against the product-service so price/stock are always current.
  useEffect(() => {
    if (!product?.id) return;
    api.get(`/products/${product.id}`)
      .then(({ data }) => {
        const p = data?.product ?? data;
        if (p && p.id) setProduct((prev) => ({ ...prev, ...p }));
      })
      .catch(() => {});
  }, [product?.id]);

  if (!product) {
    return (
      <View style={[styles.screen, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={styles.muted}>Product not found.</Text>
      </View>
    );
  }

  const q = cart.find((c) => c.product.id === product.id)?.qty ?? 0;
  const off = product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;
  const save = Math.max(0, (product.mrp ?? 0) - (product.price ?? 0));
  const outOfStock = product.inStock === false;
  const lowStock = product.stockQty != null && product.stockQty > 0 && product.stockQty <= 5;

  const rows: { icon: IconName; label: string; value: string }[] = [
    { icon: 'tag', label: 'Category', value: product.category || '—' },
    { icon: 'package', label: 'Net quantity', value: product.unit || '—' },
    { icon: 'check-circle', label: 'Availability', value: outOfStock ? 'Out of stock' : 'In stock' },
    { icon: 'money', label: 'MRP', value: inr(product.mrp) },
    { icon: 'tag', label: 'Our price', value: inr(product.price) },
    ...(store ? [{ icon: 'store' as IconName, label: 'Sold by', value: store.name }] : []),
  ];

  const highlights: { icon: IconName; text: string }[] = [
    { icon: 'lightning', text: `Delivered in ${store?.eta ?? 20} minutes` },
    { icon: 'shield', text: 'Quality checked before dispatch' },
    { icon: 'delivery', text: 'Free delivery on orders over ₹199' },
  ];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <FadeIn>
          {/* Hero image */}
          <View style={styles.hero}>
            <Img uri={product.imageUrl ?? product.image} width={720} style={styles.heroImg} />
            {off > 0 && (
              <View style={styles.offTag}>
                <Text style={styles.offTagTxt}>{off}% OFF</Text>
              </View>
            )}
          </View>

          {/* Title + price card */}
          <View style={styles.card}>
            <Text style={styles.name}>{product.name}</Text>
            {!!product.nameHindi && <Text style={styles.hindi}>{product.nameHindi}</Text>}

            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              {!!product.unit && (
                <View style={styles.chip}><Text style={styles.chipTxt}>{product.unit}</Text></View>
              )}
              {!!product.category && (
                <View style={styles.chip}><Text style={styles.chipTxt}>{product.category}</Text></View>
              )}
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 14 }}>
              <Text style={styles.price}>{inr(product.price)}</Text>
              {product.mrp > product.price && (
                <Text style={styles.mrp}>{inr(product.mrp)}</Text>
              )}
              {off > 0 && (
                <View style={styles.savePill}>
                  <Text style={styles.savePillTxt}>Save {inr(save)}</Text>
                </View>
              )}
            </View>

            {/* Availability */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
              <Icon
                name={outOfStock ? 'alert' : 'check-circle'}
                size={16}
                color={outOfStock ? colors.danger : colors.success}
                strokeWidth={2}
              />
              <Text style={{ fontFamily: font.sansBold, fontSize: 13, color: outOfStock ? colors.danger : colors.success }}>
                {outOfStock ? 'Currently out of stock' : lowStock ? `Only ${product.stockQty} left — order soon!` : 'In stock'}
              </Text>
            </View>
          </View>

          {/* Highlights */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Why shop here</Text>
            {highlights.map((h, i) => (
              <View key={i} style={styles.hlRow}>
                <View style={styles.hlIcon}><Icon name={h.icon} size={16} color={colors.brand} strokeWidth={2} /></View>
                <Text style={styles.hlTxt}>{h.text}</Text>
              </View>
            ))}
          </View>

          {/* Product details table */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Product details</Text>
            {rows.map((r, i) => (
              <View key={i} style={[styles.detailRow, i === rows.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Icon name={r.icon} size={15} color={colors.inkSoft} strokeWidth={1.8} />
                  <Text style={styles.detailLabel}>{r.label}</Text>
                </View>
                <Text style={styles.detailValue}>{r.value}</Text>
              </View>
            ))}
          </View>

          {/* Sold-by card → back to store */}
          {store && (
            <Press style={[styles.card, styles.soldBy]} onPress={() => nav.goBack()} haptic="light">
              <View style={styles.soldByIcon}><Icon name="store" size={20} color={colors.brand} strokeWidth={1.8} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.soldByName}>{store.name}</Text>
                <Text style={styles.muted} numberOfLines={1}>
                  {[store.area, store.city].filter(Boolean).join(', ') || 'View shop'}
                </Text>
              </View>
              <Icon name="chevron-right" size={18} color={colors.inkSoft} />
            </Press>
          )}
        </FadeIn>
      </ScrollView>

      {/* Sticky add-to-cart bar */}
      <View style={styles.bar}>
        <View style={{ flex: 1 }}>
          <Text style={styles.barPrice}>{inr(product.price)}</Text>
          {product.mrp > product.price && <Text style={styles.barMrp}>{inr(product.mrp)}</Text>}
        </View>
        {outOfStock ? (
          <View style={[styles.addBig, { backgroundColor: colors.inkBg }]}>
            <Text style={{ color: colors.inkSoft, fontFamily: 'Manrope_800ExtraBold', fontSize: 14 }}>Out of stock</Text>
          </View>
        ) : q === 0 ? (
          <Press style={styles.addBig} onPress={() => addToCart(product)} haptic="medium">
            <Icon name="bag" size={18} color="#FAF7E8" />
            <Text style={styles.addBigTxt}>Add to cart</Text>
          </Press>
        ) : (
          <View style={styles.qtyRowBig}>
            <Press style={styles.qtyBtnBig} onPress={() => setQty(product.id, q - 1)} haptic="light"><Text style={styles.qtyTxtBig}>−</Text></Press>
            <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: '#FAF7E8', fontSize: 16, minWidth: 24, textAlign: 'center' }}>{q}</Text>
            <Press style={styles.qtyBtnBig} onPress={() => setQty(product.id, q + 1)} haptic="light"><Text style={styles.qtyTxtBig}>+</Text></Press>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  muted: { color: colors.inkMid, fontSize: 12, marginTop: 3, fontFamily: font.sans },

  hero: { backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  heroImg: { width: '100%', height: 300, backgroundColor: colors.inkBg },
  offTag: { position: 'absolute', top: 14, left: 14, backgroundColor: colors.accent, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  offTagTxt: { color: '#fff', fontSize: 12, fontFamily: 'Manrope_800ExtraBold', letterSpacing: 0.5 },

  card: { backgroundColor: colors.cardWarm, borderRadius: radius.lg, padding: 16, marginHorizontal: space.lg, marginTop: 14, borderWidth: 1, borderColor: colors.inkLine, ...shadow.card },
  name: { fontFamily: font.display, fontSize: 24, color: colors.ink, lineHeight: 30 },
  hindi: { fontFamily: font.sans, fontSize: 14, color: colors.inkMid, marginTop: 2 },
  chip: { backgroundColor: colors.inkBg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  chipTxt: { fontSize: 12, fontFamily: 'Manrope_700Bold', color: colors.inkMid },

  price: { fontFamily: 'Manrope_800ExtraBold', fontSize: 28, color: colors.ink },
  mrp: { fontFamily: font.sans, fontSize: 15, color: colors.inkSoft, textDecorationLine: 'line-through', marginBottom: 4 },
  savePill: { backgroundColor: colors.successBg, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8, marginBottom: 3 },
  savePillTxt: { color: colors.success, fontFamily: 'Manrope_800ExtraBold', fontSize: 12 },

  sectionTitle: { fontFamily: font.display, fontSize: 16, color: colors.ink, marginBottom: 10 },
  hlRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  hlIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: colors.brandLight, alignItems: 'center', justifyContent: 'center' },
  hlTxt: { flex: 1, fontFamily: font.sans, fontSize: 13.5, color: colors.ink },

  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.inkLine },
  detailLabel: { fontFamily: font.sans, fontSize: 13, color: colors.inkMid },
  detailValue: { fontFamily: 'Manrope_700Bold', fontSize: 13, color: colors.ink, maxWidth: '55%', textAlign: 'right' },

  soldBy: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  soldByIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.brandLight, alignItems: 'center', justifyContent: 'center' },
  soldByName: { fontFamily: 'Manrope_800ExtraBold', fontSize: 15, color: colors.ink },

  bar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: space.lg, paddingTop: 12, paddingBottom: 26, backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.inkLine },
  barPrice: { fontFamily: 'Manrope_800ExtraBold', fontSize: 20, color: colors.ink },
  barMrp: { fontFamily: font.sans, fontSize: 12, color: colors.inkSoft, textDecorationLine: 'line-through' },
  addBig: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.brand, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14 },
  addBigTxt: { color: '#FAF7E8', fontFamily: 'Manrope_800ExtraBold', fontSize: 15 },
  qtyRowBig: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.brand, borderRadius: 14, paddingHorizontal: 8, paddingVertical: 8 },
  qtyBtnBig: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(250,247,232,0.12)' },
  qtyTxtBig: { fontFamily: font.sansHeavy, color: '#FAF7E8', fontSize: 20 },
});
