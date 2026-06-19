import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Alert, RefreshControl, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Img from '../ui/Img';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { productApi, ProductData } from '../api/client';
import { useApp } from '../store';
import { colors, font, inr, radius, space, shadow } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import Icon from '../ui/Icon';
import { Button, Empty } from '../ui/Kit';

type StockLevel = 'in_stock' | 'low_stock' | 'out_of_stock';

const stockLevel = (qty: number): StockLevel => {
  if (qty === 0) return 'out_of_stock';
  if (qty <= 5)  return 'low_stock';
  return 'in_stock';
};

const stockMeta = (level: StockLevel) => ({
  in_stock:     { label: 'In stock',     bg: colors.successBg, fg: colors.success, dot: colors.success },
  low_stock:    { label: 'Low stock',    bg: colors.warnBg,    fg: colors.warn,    dot: colors.accent },
  out_of_stock: { label: 'Out of stock', bg: colors.dangerBg,  fg: colors.danger,  dot: colors.danger },
}[level]);

export default function Inventory() {
  const nav  = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { storeId } = useApp();
  const [products,   setProducts]   = useState<ProductData[]>([]);
  const [loaded,     setLoaded]     = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [search,     setSearch]     = useState('');
  const [cat,        setCat]        = useState('All');
  const [editId,     setEditId]     = useState<string | null>(null);
  const [editStock,  setEditStock]  = useState('');

  const load = useCallback(async () => {
    if (!storeId) return;
    setRefreshing(true);
    try {
      const { data } = await productApi.get(`/products?storeId=${storeId}`);
      const list = Array.isArray(data) ? data : [];
      setProducts(list);
      // Device cache → next cold start paints the shelf instantly (SWR).
      AsyncStorage.setItem(`cache:inv:${storeId}`, JSON.stringify(list)).catch(() => {});
    } catch (e) {
      console.warn('inventory error:', e);
    } finally { setRefreshing(false); setLoaded(true); }
  }, [storeId]);

  // Stale-while-revalidate: show the last known inventory immediately (even
  // offline), then load() refreshes it from the network behind the scenes.
  useEffect(() => {
    if (!storeId) return;
    AsyncStorage.getItem(`cache:inv:${storeId}`).then(raw => {
      if (!raw) return;
      try {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) {
          setProducts(prev => (prev.length ? prev : arr));
          setLoaded(true);
        }
      } catch { /* corrupt cache → ignore */ }
    }).catch(() => {});
  }, [storeId]);

  useEffect(() => { load(); }, [load]);

  const cats = ['All', 'Low', 'Out', ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];

  const filtered = products.filter(p => {
    const qty = p.stockQty ?? 0;
    const matchCat =
      cat === 'All' ? true :
      cat === 'Low' ? qty > 0 && qty <= 5 :
      cat === 'Out' ? qty === 0 :
      p.category === cat;
    const q = search.toLowerCase();
    const matchSearch = !search ||
      p.name.toLowerCase().includes(q) ||
      ((p as any).brand ?? '').toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const doUpdateStock = async (productId: string, newQty: number) => {
    try {
      await productApi.patch(`/products/${productId}/stock`, { stockQty: newQty });
      setProducts(prev => prev.map(p => p.id === productId ? { ...p, stockQty: newQty } : p));
      setEditId(null);
    } catch (e: any) {
      Alert.alert('Failed to update', String(e));
    }
  };

  const inStockCount  = products.filter(p => p.stockQty > 5).length;
  const lowStockCount = products.filter(p => p.stockQty > 0 && p.stockQty <= 5).length;
  const outStockCount = products.filter(p => p.stockQty === 0).length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* ── Header ── */}
      <FadeIn>
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <Text style={styles.headerKicker}>Your shelf</Text>
          <Text style={styles.headerTitle}>{products.length} products</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            <StockStat label="In stock" value={inStockCount}  color="#7FD6B8" />
            <StockStat label="Low"      value={lowStockCount} color={colors.gold} />
            <StockStat label="Out"      value={outStockCount} color="#F2A08E" />
          </View>
          {products.length > 0 && (
            <View style={styles.healthBar}>
              <View style={[styles.healthFill, { flex: inStockCount,  backgroundColor: '#7FD6B8' }]} />
              <View style={[styles.healthFill, { flex: lowStockCount, backgroundColor: colors.gold }]} />
              <View style={[styles.healthFill, { flex: outStockCount, backgroundColor: '#F2A08E' }]} />
            </View>
          )}
        </View>
      </FadeIn>

      {/* ── Search ── */}
      <View style={styles.searchWrap}>
        <Icon name="search" size={17} color={colors.inkSoft} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search your products…" placeholderTextColor={colors.inkSoft}
          value={search} onChangeText={setSearch}
        />
        {search.length > 0 && (
          <Press onPress={() => setSearch('')} haptic={false} style={{ padding: 4 }}>
            <Icon name="close" size={16} color={colors.inkSoft} />
          </Press>
        )}
      </View>

      {/* ── Category chips ── */}
      <FlatList
        data={cats} horizontal showsHorizontalScrollIndicator={false}
        keyExtractor={c => c}
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingVertical: 12, gap: 8 }}
        renderItem={({ item: c }) => (
          <Press style={[styles.catChip, c === cat && styles.catChipOn]} onPress={() => setCat(c)} haptic="light">
            <Text style={[styles.catTxt, c === cat && styles.catTxtOn]}>{c}</Text>
          </Press>
        )}
        style={{ maxHeight: 56, flexGrow: 0 }}
      />

      <FlatList
        data={loaded ? filtered : (Array.from({ length: 6 }) as any[])}
        keyExtractor={(p: any, i) => p?.id ?? String(i)}
        initialNumToRender={8}
        maxToRenderPerBatch={10}
        windowSize={9}
        removeClippedSubviews
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: space.lg, paddingTop: 4, gap: 10, paddingBottom: 130 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} tintColor={colors.brand} />}
        renderItem={({ item: p, index }) => {
          if (!loaded) return <ProductSkeleton />;
          const qty       = p.stockQty ?? 0;
          const level     = stockLevel(qty);
          const meta      = stockMeta(level);
          const off       = (p.mrp || 0) > p.price ? Math.round((((p.mrp || 0) - p.price) / (p.mrp || 1)) * 100) : 0;
          const isEditing = editId === p.id;

          return (
            <FadeIn delay={index * 25}>
              <Press
                style={[styles.productCard, level === 'out_of_stock' && styles.productCardDim]}
                onPress={() => nav.navigate('ProductDetail', { productId: p.id, product: p })}
                haptic="light">
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  {p.imageUrl ? (
                    <Img uri={p.imageUrl} width={160} style={styles.productImg} />
                  ) : (
                    <View style={[styles.productImg, { backgroundColor: colors.inkBg, alignItems: 'center', justifyContent: 'center' }]}>
                      <Icon name="package" size={26} color={colors.inkSoft} />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 4 }}>
                      <Text style={styles.productName} numberOfLines={2}>{p.name}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                        {off > 0 && <View style={styles.offBadge}><Text style={styles.offTxt}>{off}% off</Text></View>}
                        <Icon name="chevron-right" size={16} color={colors.inkSoft} />
                      </View>
                    </View>
                    <Text style={styles.productUnit}>
                      {[(p as any).brand, (p as any).size || p.unit, p.category].filter(Boolean).join(' · ')}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                      <Text style={styles.productPrice}>{inr(p.price)}</Text>
                      {(p.mrp || 0) > p.price && <Text style={styles.productMrp}>{inr(p.mrp!)}</Text>}
                    </View>
                    <View style={[styles.stockBadge, { backgroundColor: meta.bg }]}>
                      <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: meta.dot, marginRight: 5 }} />
                      <Text style={{ color: meta.fg, fontSize: 10.5, fontFamily: font.heavy }}>{meta.label}</Text>
                      <Text style={{ color: meta.fg, fontSize: 10.5, fontFamily: font.regular, opacity: 0.8, marginLeft: 4 }}>· {qty} left</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.stockControl}>
                  {isEditing ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                      <TextInput
                        style={styles.stockInput} value={editStock}
                        onChangeText={t => setEditStock(t.replace(/\D/g, ''))}
                        keyboardType="number-pad" autoFocus placeholder="qty"
                        placeholderTextColor={colors.inkSoft}
                      />
                      <Press style={styles.saveBtn} onPress={() => doUpdateStock(p.id, parseInt(editStock) || 0)} haptic="success">
                        <Text style={{ color: '#fff', fontFamily: font.heavy, fontSize: 13 }}>Save</Text>
                      </Press>
                      <Press onPress={() => setEditId(null)} haptic="light" style={{ padding: 6 }}>
                        <Icon name="close" size={16} color={colors.inkMid} />
                      </Press>
                    </View>
                  ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 8 }}>
                      <Press style={styles.qtyBtn} onPress={() => doUpdateStock(p.id, Math.max(0, qty - 1))} haptic="light">
                        <Icon name="minus" size={16} color={colors.ink} strokeWidth={2.4} />
                      </Press>
                      <Text style={styles.qtyTxt}>{qty}</Text>
                      <Press style={[styles.qtyBtn, { backgroundColor: colors.brandTint, borderColor: colors.brandLight }]} onPress={() => doUpdateStock(p.id, qty + 1)} haptic="light">
                        <Icon name="plus" size={16} color={colors.brand} strokeWidth={2.4} />
                      </Press>
                      <Press style={{ marginLeft: 'auto', paddingHorizontal: 10, paddingVertical: 6 }}
                        onPress={() => { setEditId(p.id); setEditStock(String(qty)); }} haptic="light">
                        <Text style={{ color: colors.brand, fontFamily: font.bold, fontSize: 12.5 }}>Edit qty</Text>
                      </Press>
                    </View>
                  )}
                </View>
              </Press>
            </FadeIn>
          );
        }}
        ListEmptyComponent={loaded ? (
          <FadeIn>
            <Empty
              icon="package"
              title={search ? 'No products found' : 'No products yet'}
              hint={search ? 'Try a different search term.' : 'Add your first product and start selling.'}
            />
            {!search && (
              <Button title="Add first product" icon="plus" variant="accent" onPress={() => nav.navigate('AddProduct')} style={{ alignSelf: 'center' }} />
            )}
          </FadeIn>
        ) : null}
      />
    </View>
  );
}

function StockStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={styles.stockStat}>
      <Text style={{ color, fontFamily: font.display, fontSize: 22 }}>{value}</Text>
      <Text style={styles.stockStatLabel}>{label}</Text>
    </View>
  );
}

function ProductSkeleton() {
  return (
    <View style={[styles.productCard, { opacity: 0.45 }]}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={[styles.productImg, { backgroundColor: colors.inkBg }]} />
        <View style={{ flex: 1, gap: 8, justifyContent: 'center' }}>
          <View style={{ height: 14, backgroundColor: colors.inkBg, borderRadius: 4, width: '70%' }} />
          <View style={{ height: 11, backgroundColor: colors.inkBg, borderRadius: 4, width: '45%' }} />
          <View style={{ height: 11, backgroundColor: colors.inkBg, borderRadius: 4, width: '55%' }} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.brandDeep,
    paddingHorizontal: space.lg, paddingBottom: 20,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  headerKicker: { fontFamily: font.bold, fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase', color: colors.onBrandSoft },
  headerTitle: { color: '#fff', fontFamily: font.display, fontSize: 28, marginTop: 4 },
  healthBar: { flexDirection: 'row', height: 5, borderRadius: 999, overflow: 'hidden', marginTop: 16, gap: 2 },
  healthFill: { borderRadius: 999 },
  stockStat: { flex: 1, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: radius.md, padding: 11, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  stockStatLabel: { color: 'rgba(255,255,255,0.55)', fontFamily: font.bold, fontSize: 10.5, marginTop: 2 },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    margin: space.lg, marginBottom: 0,
    backgroundColor: colors.card, borderRadius: radius.lg,
    paddingHorizontal: 14, paddingVertical: 12,
    borderWidth: 1, borderColor: colors.inkLine, ...shadow.card,
  },
  searchInput: { flex: 1, fontFamily: font.semibold, fontSize: 14.5, color: colors.ink, paddingVertical: 0 },

  catChip: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.inkLine },
  catChipOn: { backgroundColor: colors.brand, borderColor: colors.brand },
  catTxt: { fontFamily: font.bold, fontSize: 12.5, color: colors.inkMid },
  catTxtOn: { color: '#fff' },

  productCard: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, borderWidth: 1, borderColor: colors.inkLine, ...shadow.card },
  productCardDim: { opacity: 0.6 },
  productImg: { width: 76, height: 76, borderRadius: radius.md, backgroundColor: colors.inkBg },
  productName: { flex: 1, fontFamily: font.bold, fontSize: 13.5, color: colors.ink, lineHeight: 18 },
  productUnit: { fontFamily: font.regular, color: colors.inkMid, fontSize: 11.5, marginTop: 2 },
  productPrice: { fontFamily: font.display, fontSize: 16, color: colors.ink },
  productMrp: { fontFamily: font.regular, color: colors.inkSoft, fontSize: 12, textDecorationLine: 'line-through' },
  offBadge: { backgroundColor: colors.accent, paddingHorizontal: 6, paddingVertical: 2.5, borderRadius: 6 },
  offTxt: { color: '#fff', fontSize: 9.5, fontFamily: font.heavy },
  stockBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3.5, borderRadius: 7, marginTop: 6 },

  stockControl: { flexDirection: 'row', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.inkBg },
  qtyBtn: { width: 34, height: 34, borderRadius: 11, backgroundColor: colors.inkBg, borderWidth: 1, borderColor: colors.inkLine, alignItems: 'center', justifyContent: 'center' },
  qtyTxt: { fontFamily: font.heavy, minWidth: 30, textAlign: 'center', fontSize: 15, color: colors.ink },
  stockInput: { flex: 1, backgroundColor: colors.bg, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1.5, borderColor: colors.inkLine, fontSize: 15, fontFamily: font.bold, color: colors.ink },
  saveBtn: { backgroundColor: colors.brand, paddingHorizontal: 16, paddingVertical: 9, borderRadius: radius.sm },
});
