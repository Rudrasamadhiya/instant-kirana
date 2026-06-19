import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ScrollView } from 'react-native';
import Img from '../ui/Img';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api, Product, Store } from '../api/client';
import { peek } from '../api/prefetch';
import { useApp } from '../store';
import { colors, inr, space, font, shadow } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import PulseDot from '../ui/PulseDot';
import Shimmer from '../ui/Shimmer';
import Icon from '../ui/Icon';

export default function StoreDetail() {
  const route = useRoute<any>();
  const nav = useNavigation<any>();
  const { storeId, distanceKm } = route.params;
  const [store, setStore] = useState<Store | null>(null);
  const [offers, setOffers] = useState<any[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [cat, setCat] = useState('All');
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { cart, addToCart, setQty } = useApp();

  const loadProducts = () => {
    setLoadingProducts(true);
    // Products live in the product-service: GET /products?storeId=
    api.get('/products', { params: { storeId } })
      .then(({ data }) => {
        // Service may return an array directly OR { products: [...] } — handle both.
        setProducts(Array.isArray(data) ? data : (data?.products ?? []));
        setError(null);
      })
      .catch((e: any) => {
        const detail = [
          e?.code,
          e?.message || 'Unknown error',
          e?.response?.status ? `HTTP ${e.response.status}` : null,
        ].filter(Boolean).join(' · ');
        setError(detail || 'Could not load products');
      })
      .finally(() => setLoadingProducts(false));
  };

  useEffect(() => {
    // Predictive loading: Home already prefetched this store's page while the
    // user was still browsing — if it's warm, the screen renders with ZERO wait.
    const warmStore = peek<any>(`store:${storeId}`);
    const warmProducts = peek<any[]>(`products:${storeId}`);
    const warmOffers = peek<any[]>(`offers:${storeId}`);
    if (warmStore) setStore({ ...warmStore, distanceKm: warmStore.distanceKm ?? distanceKm ?? null });
    if (warmProducts?.length) { setProducts(warmProducts); setLoadingProducts(false); }
    if (warmOffers) setOffers(warmOffers);

    // Always revalidate in the background (prices/stock may have moved)
    api.get('/stores/' + storeId).then(({ data }) => {
      const s = data?.store ?? data;
      // Distance is computed on the Home list (needs the customer's GPS) — carry it over
      if (s) setStore({ ...s, distanceKm: s.distanceKm ?? distanceKm ?? null });
    }).catch(() => {});

    loadProducts();

    // Live offers: this shop's coupons + app-wide ones
    api.get(`/offers/store/${storeId}`)
      .then(({ data }) => setOffers(data?.offers ?? []))
      .catch(() => setOffers([]));
  }, [storeId]);

  const cats = useMemo(() => ['All', ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))], [products]);
  const list = cat === 'All' ? products : products.filter(p => p.category === cat);
  const qtyOf = (id: string) => cart.find(c => c.product.id === id)?.qty ?? 0;
  const total = cart.reduce((a, c) => a + c.qty, 0);
  const totalPrice = cart.reduce((a, c) => a + c.product.price * c.qty, 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        ListHeaderComponent={
          <FadeIn>
            <View>
              {store ? (
                <>
                  <View style={{ height: 190, position: 'relative' }}>
                    <Img uri={store.banner} width={640} style={{ width: '100%', height: '100%', backgroundColor: colors.inkBg }} />
                    <View style={[styles.statusOver, !store.isOpen && { backgroundColor: 'rgba(179,64,42,0.9)' }]}>
                      {store.isOpen && <PulseDot size={6} color="#BCDDA9" />}
                      <Text style={{ color: '#FAF7E8', fontSize: 11, fontFamily: 'Manrope_800ExtraBold', marginLeft: store.isOpen ? 6 : 0 }}>
                        {store.isOpen
                          ? `OPEN · ETA ${store.eta} min`
                          : `CLOSED${store.openTime ? ` · OPENS ${store.openTime}` : ''}`}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.storeCard}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.h1}>{store.name}</Text>
                        <Text style={styles.muted}>
                          {[
                            [store.area, store.city].filter(Boolean).join(', '),
                            store.landmark ? `near ${store.landmark}` : null,
                            store.distanceKm != null ? `${store.distanceKm} km away` : null,
                          ].filter(Boolean).join(' · ')}
                        </Text>
                      </View>
                      <View style={styles.ratingBig}>
                        <Text style={{ color: '#FAF7E8', fontFamily: 'Manrope_800ExtraBold', fontSize: 14 }}>{store.rating} ★</Text>
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 6, marginTop: 12 }}>
                      <View style={styles.metaChip}>
                        <Icon name="lightning" size={14} color={colors.inkMid} />
                        <Text style={styles.metaChipTxt}>{store.eta} min</Text>
                      </View>
                      <View style={styles.metaChip}>
                        <Icon name="money" size={14} color={colors.inkMid} />
                        <Text style={styles.metaChipTxt}>Min {inr(store.minOrder)}</Text>
                      </View>
                      <View style={styles.metaChip}>
                        <Icon name="delivery" size={14} color={colors.inkMid} />
                        <Text style={styles.metaChipTxt}>Free over ₹199</Text>
                      </View>
                    </View>
                  </View>
                </>
              ) : (
                // Store metadata still loading — show a soft placeholder, but the
                // product grid below renders independently so items never get stuck.
                <View>
                  <Shimmer style={{ width: '100%', height: 190 }} radius={0} />
                  <View style={[styles.storeCard, { gap: 10 }]}>
                    <Shimmer style={{ width: '60%', height: 22 }} radius={6} />
                    <Shimmer style={{ width: '80%', height: 12 }} radius={6} />
                  </View>
                </View>
              )}

              {/* ── Live offers ── */}
              {offers.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: space.lg, gap: 8, marginTop: 14 }}>
                  {offers.map(o => (
                    <View key={o.id} style={styles.offerCard}>
                      <Text style={{ fontSize: 18 }}>{o.emoji || '🎁'}</Text>
                      <View>
                        <View style={styles.offerCodePill}>
                          <Text style={styles.offerCodeTxt}>{o.code}</Text>
                        </View>
                        <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 12, color: colors.ink, marginTop: 3, maxWidth: 190 }} numberOfLines={1}>
                          {o.title}
                        </Text>
                        <Text style={{ color: colors.inkMid, fontSize: 10 }} numberOfLines={1}>
                          {o.minOrder ? `min ${inr(o.minOrder)} · ` : ''}
                          {o.usesLeft != null ? `🔥 only ${o.usesLeft} left!` : 'apply at checkout'}
                        </Text>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              )}

              {/* Category filter — only once we actually have products */}
              {products.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: space.lg, gap: 8, marginTop: 16, paddingBottom: 4 }}>
                  {cats.map(c => (
                    <Press key={c} onPress={() => setCat(c)} style={[styles.pill, cat === c && styles.pillOn]} haptic="light">
                      <Text style={[styles.pillTxt, cat === c && styles.pillTxtOn]}>{c}</Text>
                    </Press>
                  ))}
                </ScrollView>
              )}
            </View>
          </FadeIn>
        }
        data={list}
        numColumns={2}
        columnWrapperStyle={{ gap: 10, paddingHorizontal: space.lg }}
        contentContainerStyle={{ paddingBottom: 140, gap: 10, paddingTop: 14 }}
        keyExtractor={p => p.id}
        ListEmptyComponent={
          loadingProducts ? (
            <ProductGridSkeleton />
          ) : (
            <View style={styles.emptyBox}>
              <Text style={{ fontSize: 40 }}>{error ? '📡' : '🛒'}</Text>
              <Text style={styles.emptyTitle}>{error ? 'Could not load products' : 'No products yet'}</Text>
              <Text style={styles.emptySub}>
                {error
                  ? `${error}\nCheck your connection and try again.`
                  : 'This shop hasn’t added any items yet. Check back soon!'}
              </Text>
              <Press style={styles.retryBtn} onPress={loadProducts} haptic="medium">
                <Text style={{ color: colors.bg, fontFamily: 'Manrope_800ExtraBold' }}>↻ Try again</Text>
              </Press>
            </View>
          )
        }
        renderItem={({ item, index }) => {
          const q = qtyOf(item.id);
          const off = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;
          return (
            <FadeIn delay={index * 30} style={{ flex: 1 }}>
              <View style={styles.prod}>
                {off > 0 && (
                  <View style={styles.offTag}>
                    <Text style={{ color: '#fff', fontSize: 10, fontFamily: 'Manrope_800ExtraBold' }}>{off}% OFF</Text>
                  </View>
                )}
                <Press onPress={() => nav.navigate('Product', { product: item, store })} haptic="light">
                  <Img uri={item.imageUrl ?? item.image} width={320} style={styles.prodImg} />
                  <View style={{ paddingHorizontal: 10, paddingTop: 10, gap: 2 }}>
                    <Text numberOfLines={2} style={styles.prodName}>{item.name}</Text>
                    <Text style={{ color: colors.inkMid, fontSize: 11 }}>{item.unit}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 14, color: colors.ink }}>{inr(item.price)}</Text>
                      {item.mrp > item.price && <Text style={{ color: colors.inkSoft, fontSize: 11, textDecorationLine: 'line-through' }}>{inr(item.mrp)}</Text>}
                    </View>
                  </View>
                </Press>
                <View style={{ paddingHorizontal: 10, paddingTop: 6, paddingBottom: 10 }}>
                  {item.inStock === false ? (
                    <View style={[styles.addBtn, { borderColor: colors.inkLine, backgroundColor: colors.inkBg }]}>
                      <Text style={{ color: colors.inkSoft, fontFamily: 'Manrope_800ExtraBold', fontSize: 12 }}>OUT OF STOCK</Text>
                    </View>
                  ) : q === 0 ? (
                    <Press style={styles.addBtn} onPress={() => addToCart(item)} haptic="medium">
                      <Text style={{ color: colors.brand, fontFamily: 'Manrope_800ExtraBold', fontSize: 13 }}>ADD</Text>
                    </Press>
                  ) : (
                    <View style={styles.qtyRow}>
                      <Press style={styles.qtyBtn} onPress={() => setQty(item.id, q - 1)} haptic="light"><Text style={styles.qtyTxt}>−</Text></Press>
                      <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: '#FAF7E8' }}>{q}</Text>
                      <Press style={styles.qtyBtn} onPress={() => setQty(item.id, q + 1)} haptic="light"><Text style={styles.qtyTxt}>+</Text></Press>
                    </View>
                  )}
                </View>
              </View>
            </FadeIn>
          );
        }}
      />

      {total > 0 && (
        <Press style={styles.cartBar} onPress={() => nav.navigate('Tabs', { screen: 'Cart' })} haptic="medium">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="bag" size={18} color="rgba(247,242,232,0.9)" />
            <Text style={{ color: '#FAF7E8', fontFamily: 'Manrope_800ExtraBold' }}>{total} items · {inr(totalPrice)}</Text>
          </View>
          <Text style={{ color: '#FAF7E8', fontFamily: 'Manrope_800ExtraBold' }}>View cart ›</Text>
        </Press>
      )}
    </View>
  );
}

// Two-column shimmer placeholder while products load
function ProductGridSkeleton() {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: space.lg, gap: 10 }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <View key={i} style={[styles.prod, { width: '47.5%' }]}>
          <Shimmer style={{ width: '100%', aspectRatio: 1 }} radius={0} />
          <View style={{ padding: 10, gap: 8 }}>
            <Shimmer style={{ width: '85%', height: 12 }} radius={6} />
            <Shimmer style={{ width: '45%', height: 10 }} radius={6} />
            <Shimmer style={{ width: '60%', height: 28 }} radius={10} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 23, fontFamily: 'Manrope_700Bold', color: colors.ink },
  muted: { color: colors.inkMid, fontSize: 12, marginTop: 3 },
  statusOver: { position: 'absolute', top: 14, left: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(20,63,43,0.85)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  storeCard: { backgroundColor: colors.cardWarm, borderRadius: 18, padding: 16, marginHorizontal: space.lg, marginTop: -28, borderWidth: 1, borderColor: colors.inkLine, ...shadow.card },
  ratingBig: { backgroundColor: colors.brand, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.inkBg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  metaChipTxt: { fontSize: 12, fontFamily: 'Manrope_700Bold', color: colors.ink },

  pill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: colors.cardWarm, borderWidth: 1, borderColor: colors.inkLine },
  offerCard: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.accentLight, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9, borderWidth: 1, borderColor: 'rgba(232,135,14,0.35)' },
  offerCodePill: { alignSelf: 'flex-start', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.accent, borderStyle: 'dashed', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 1 },
  offerCodeTxt: { fontFamily: 'Manrope_800ExtraBold', fontSize: 11, color: colors.accentDark, letterSpacing: 1 },
  pillOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  pillTxt: { fontFamily: 'Manrope_600SemiBold', color: colors.inkMid, fontSize: 13 },
  pillTxtOn: { color: '#FAF7E8', fontFamily: 'Manrope_800ExtraBold' },

  prod: { flex: 1, backgroundColor: colors.card, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: colors.inkLine },
  prodImg: { width: '100%', aspectRatio: 1, backgroundColor: colors.inkBg },
  prodName: { fontFamily: 'Manrope_700Bold', fontSize: 13, minHeight: 34, lineHeight: 17, color: colors.ink },
  offTag: { position: 'absolute', top: 8, left: 8, backgroundColor: colors.accent, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 5, zIndex: 1 },
  addBtn: { borderWidth: 1.5, borderColor: colors.brand, borderRadius: 10, alignItems: 'center', padding: 6, backgroundColor: colors.brandLight },
  qtyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.brand, borderRadius: 10, padding: 4 },
  qtyBtn: { width: 26, height: 26, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  qtyTxt: { fontFamily: font.sansHeavy, color: colors.bg, fontSize: 16 },

  emptyBox: { alignItems: 'center', backgroundColor: colors.cardWarm, borderRadius: 18, padding: 28, marginHorizontal: space.lg, marginTop: 8, borderWidth: 1, borderColor: colors.inkLine },
  emptyTitle: { fontFamily: font.display, fontSize: 18, color: colors.ink, marginTop: 10 },
  emptySub: { color: colors.inkMid, fontFamily: font.sans, fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 19 },
  retryBtn: { marginTop: 16, backgroundColor: colors.brand, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },

  cartBar: { position: 'absolute', bottom: 18, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderRadius: 16, padding: 16, backgroundColor: colors.brand, ...shadow.float },
});
