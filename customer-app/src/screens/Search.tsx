import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, TextInput, FlatList, StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api, Product } from '../api/client';
import Img from '../ui/Img';

// ── Search speed helpers ─────────────────────────────────────────────────────
// In-memory LRU: going back to a query you already typed renders instantly.
const resultCache = new Map<string, Product[]>();
const cachePut = (k: string, v: Product[]) => {
  if (resultCache.size > 30) resultCache.delete(resultCache.keys().next().value as string);
  resultCache.set(k, v);
};
// GPS resolved ONCE per session, not on every keystroke.
let cachedLoc: { lat: number; lng: number } | null | undefined;
async function getLocOnce() {
  if (cachedLoc !== undefined) return cachedLoc;
  cachedLoc = null;
  try {
    const Location = await import('expo-location').catch(() => null);
    if (Location) {
      const perm = await Location.getForegroundPermissionsAsync();
      if (perm.granted) {
        const pos = await Location.getLastKnownPositionAsync().catch(() => null);
        if (pos) cachedLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      }
    }
  } catch { /* search works without location */ }
  return cachedLoc;
}
import { useApp } from '../store';
import { useT } from '../i18n/useT';
import { colors, inr, space, font, shadow } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import Icon from '../ui/Icon';

const POPULAR = ['🥛 Milk', '🍞 Bread', '🥚 Eggs', '🍚 Rice', '🛢️ Oil', '🍅 Tomato', '🧅 Onion', '🫚 Atta'];

export default function Search() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { cart, addToCart, setQty } = useApp();
  const t = useT();
  const inputRef = useRef<TextInput>(null);
  const [query, setQuery] = useState<string>(route.params?.initialQuery ?? '');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const seqRef = useRef(0);

  const qtyOf = (id: string) => cart.find(c => c.product.id === id)?.qty ?? 0;

  useEffect(() => {
    if (!route.params?.initialQuery) setTimeout(() => inputRef.current?.focus(), 100);
    getLocOnce(); // warm GPS in the background before the first keystroke
    AsyncStorage.getItem('recentSearches')
      .then(v => setRecent(v ? JSON.parse(v) : ['Amul butter', 'Parle G', 'Surf Excel']))
      .catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const search = useCallback(async (q: string) => {
    const key = q.trim().toLowerCase();
    if (!key) {
      // Invalidate any in-flight request so it can't repopulate a cleared box
      abortRef.current?.abort();
      seqRef.current++;
      setResults([]); setLoading(false);
      return;
    }

    // Instant hit from the in-memory cache — no spinner, no network
    const cached = resultCache.get(key);
    if (cached) {
      abortRef.current?.abort();
      seqRef.current++;
      setResults(cached); setLoading(false);
      return;
    }

    // Cancel the in-flight request from the previous keystroke
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const seq = ++seqRef.current;

    setLoading(true);
    try {
      const loc = await getLocOnce();
      // product-service: GET /products/search?q= (public, no auth required)
      const { data } = await api.get('/products/search', {
        params: { q, ...(loc ?? {}) },
        signal: ctrl.signal,
      });
      if (seq !== seqRef.current) return; // a newer search already resolved — drop stale result
      const list = data.products ?? [];
      cachePut(key, list);
      setResults(list);
    } catch (e: any) {
      if (e?.code === 'ERR_CANCELED' || seq !== seqRef.current) return;
      setResults([]);
    } finally {
      if (seq === seqRef.current) setLoading(false);
    }
  }, []);

  // Debounce — 250 ms feels instant; cached queries skip the wait entirely
  useEffect(() => {
    const key = query.trim().toLowerCase();
    if (resultCache.has(key)) { search(query); return; }
    const t = setTimeout(() => search(query), 250);
    return () => clearTimeout(t);
  }, [query, search]);

  const doSearch = (q: string) => {
    setQuery(q);
    if (q && !recent.includes(q)) {
      const next = [q, ...recent.slice(0, 4)];
      setRecent(next);
      AsyncStorage.setItem('recentSearches', JSON.stringify(next)).catch(() => {});
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Search Bar */}
      <View style={styles.topBar}>
        <Press onPress={() => nav.canGoBack() ? nav.goBack() : nav.navigate('Tabs' as never)} style={styles.backBtn} haptic="light">
          <Icon name="arrow-left" size={20} color={colors.ink} />
        </Press>
        <View style={styles.inputWrap}>
          <View style={{ marginRight: 8 }}><Icon name="search" size={16} color={colors.inkMid} /></View>
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder={t.searchPlaceholder}
            placeholderTextColor={colors.inkSoft}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={() => doSearch(query)}
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Press onPress={() => setQuery('')} haptic={false} style={{ padding: 4 }}>
              <Icon name="close" size={16} color={colors.inkMid} />
            </Press>
          )}
        </View>
      </View>

      {query.length === 0 ? (
        // ─── Empty state: popular + recent ──────────────
        <FadeIn>
          <View style={{ padding: space.lg }}>
            {recent.length > 0 && (
              <>
                <Text style={styles.sectionHead}>Recent searches</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
                  {recent.map(r => (
                    <Press key={r} onPress={() => doSearch(r)} style={styles.recentChip} haptic="light">
                      <Icon name="clock" size={13} color={colors.inkMid} />
                      <Text style={styles.recentTxt}>{r}</Text>
                    </Press>
                  ))}
                </View>
              </>
            )}
            <Text style={styles.sectionHead}>Popular searches</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {POPULAR.map(p => (
                <Press key={p} onPress={() => doSearch(p.split(' ').slice(1).join(' '))} style={styles.popularChip} haptic="light">
                  <Text style={styles.popularTxt}>{p}</Text>
                </Press>
              ))}
            </View>
          </View>
        </FadeIn>
      ) : (
        // ─── Results ─────────────────────────────────────
        <FlatList
          data={results}
          keyExtractor={p => p.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12, paddingHorizontal: space.lg }}
          contentContainerStyle={{ paddingTop: 16, gap: 12, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={6}
          maxToRenderPerBatch={8}
          windowSize={7}
          removeClippedSubviews
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingTop: 60 }}>
              {loading ? (
                <Text style={{ color: colors.inkMid, fontSize: 16 }}>Searching…</Text>
              ) : (
                <>
                  <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.inkBg, alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                    <Icon name="search" size={32} color={colors.inkSoft} />
                  </View>
                  <Text style={{ fontFamily: font.display, fontSize: 17, color: colors.ink }}>No results for "{query}"</Text>
                  <Text style={{ color: colors.inkMid, marginTop: 6 }}>Try a different search term</Text>
                </>
              )}
            </View>
          }
          renderItem={({ item, index }) => {
            const q = qtyOf(item.id);
            const off = Math.round(((item.mrp - item.price) / item.mrp) * 100);
            return (
              <FadeIn delay={index * 25} style={{ flex: 1 }}>
                <View style={styles.prodCard}>
                  {off > 0 && (
                    <View style={styles.offTag}>
                      <Text style={{ color: '#fff', fontSize: 10, fontFamily: 'Manrope_800ExtraBold' }}>{off}% {t.off}</Text>
                    </View>
                  )}
                  <Press onPress={() => nav.navigate('Product', { product: item, store: (item as any).store })} haptic="light">
                    <Img uri={item.imageUrl ?? item.image} width={320} style={styles.prodImg} />
                    <View style={{ paddingHorizontal: 10, paddingTop: 10, gap: 3 }}>
                      <Text numberOfLines={2} style={styles.prodName}>{item.name}</Text>
                    <Text style={{ color: colors.inkMid, fontSize: 11 }}>
                      {[(item as any).brand, (item as any).size || item.unit].filter(Boolean).join(' · ')}
                    </Text>
                    {(item as any).store && (
                      <Text numberOfLines={1} style={{ color: (item as any).store.isOpen ? colors.brand : colors.danger, fontSize: 10, fontFamily: 'Manrope_700Bold' }}>
                        🏪 {(item as any).store.name}
                        {(item as any).store.distanceKm != null ? ` · ${(item as any).store.distanceKm} km` : ''}
                        {(item as any).store.minOrder ? ` · min ₹${(item as any).store.minOrder}` : ''}
                        {!(item as any).store.isOpen ? ' · closed' : ''}
                      </Text>
                    )}
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                      <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 14, color: colors.ink }}>{inr(item.price)}</Text>
                      {item.mrp > item.price && (
                        <Text style={{ color: colors.inkSoft, fontSize: 11, textDecorationLine: 'line-through' }}>{inr(item.mrp)}</Text>
                      )}
                    </View>
                    </View>
                  </Press>
                  <View style={{ paddingHorizontal: 10, paddingBottom: 10, paddingTop: 6 }}>
                    {q === 0 ? (
                      <Press style={styles.addBtn} onPress={() => addToCart(item)} haptic="medium">
                        <Text style={{ color: colors.brand, fontFamily: 'Manrope_800ExtraBold', fontSize: 13 }}>{t.add}</Text>
                      </Press>
                    ) : (
                      <View style={styles.qtyRow}>
                        <Press style={styles.qtyBtn} onPress={() => setQty(item.id, q - 1)} haptic="light">
                          <Text style={styles.qtyTxt}>−</Text>
                        </Press>
                        <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: '#FAF7E8', minWidth: 20, textAlign: 'center' }}>{q}</Text>
                        <Press style={styles.qtyBtn} onPress={() => setQty(item.id, q + 1)} haptic="light">
                          <Text style={styles.qtyTxt}>+</Text>
                        </Press>
                      </View>
                    )}
                  </View>
                </View>
              </FadeIn>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 52,
    paddingHorizontal: space.lg,
    paddingBottom: 12,
    gap: 10,
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: colors.inkLine,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.inkBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardWarm,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.inkLine,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.ink,
    fontFamily: 'Manrope_500Medium',
  },
  sectionHead: {
    fontFamily: font.display,
    fontSize: 16,
    color: colors.ink,
    marginBottom: 12,
    },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.cardWarm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.inkLine,
  },
  recentTxt: { fontSize: 13, color: colors.inkMid },
  popularChip: {
    backgroundColor: colors.brandLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(30,91,63,0.2)',
  },
  popularTxt: { fontSize: 13, color: colors.brand, fontFamily: 'Manrope_600SemiBold' },

  prodCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.inkLine,
    position: 'relative',
    ...shadow.card,
  },
  offTag: {
    position: 'absolute',
    top: 8, left: 8,
    backgroundColor: colors.accent,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    zIndex: 1,
  },
  prodImg: { width: '100%', height: 120, backgroundColor: colors.inkBg },
  prodName: { fontFamily: 'Manrope_700Bold', fontSize: 13, color: colors.ink, lineHeight: 18 },
  addBtn: {
    marginTop: 6,
    height: 32,
    borderRadius: 9,
    backgroundColor: colors.brandLight,
    borderWidth: 1.5,
    borderColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    height: 32,
    backgroundColor: colors.brand,
    borderRadius: 9,
    paddingHorizontal: 4,
  },
  qtyBtn: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  qtyTxt: { color: '#FAF7E8', fontSize: 18, fontFamily: 'Manrope_800ExtraBold' },
});
