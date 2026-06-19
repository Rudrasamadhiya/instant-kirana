import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Img from '../ui/Img';
import { saveLocal, loadLocal, prefetchTopStores } from '../api/prefetch';
import { useNavigation } from '@react-navigation/native';
import { api, Store } from '../api/client';
import { useApp } from '../store';
import { useT } from '../i18n/useT';
import { colors, space, type, font, shadow, radius } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import PulseDot from '../ui/PulseDot';
import Shimmer from '../ui/Shimmer';
import Icon from '../ui/Icon';
import { useConfig, useFeature } from '../sdui/useConfig';
import { SduiSections } from '../sdui/Sections';

export default function Home() {
  const nav = useNavigation<any>();
  const t = useT();
  const { user, selectedAddressId, addresses } = useApp();
  const config = useConfig(s => s.config);
  const reloadConfig = useConfig(s => s.load);
  // Voice-search mic is a server kill-switch; banner/category flags are
  // evaluated inside their SDUI sections.
  const showVoiceSearch = useFeature('voiceSearch');
  const [stores, setStores] = useState<Store[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locality, setLocality] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addr = addresses.find(a => a.id === selectedAddressId) ?? addresses[0];

  const load = useCallback(async (c?: { lat: number; lng: number } | null) => {
    setRefreshing(true);
    try {
      const pos = c ?? coords;
      const { data } = await api.get('/stores', {
        params: pos ? { lat: pos.lat, lng: pos.lng } : undefined,
      });
      const list = data?.stores ?? [];
      setStores(list);
      setError(null);
      saveLocal('stores', list);     // device cache → instant next cold start
      prefetchTopStores(list);       // warm the store pages they'll tap next
    } catch (e: any) {
      const url = `${e?.config?.baseURL ?? ''}${e?.config?.url ?? ''}`;
      const detail = [
        e?.code,
        e?.message || (typeof e === 'string' ? e : 'Unknown error'),
        e?.response?.status ? `HTTP ${e.response.status}` : null,
        url ? `→ ${url}` : null,
      ].filter(Boolean).join('\n');
      console.warn('[stores] load failed:', detail);
      setError(detail);
    } finally { setRefreshing(false); setLoaded(true); }
  }, [coords]);

  // ── GPS runs in the BACKGROUND — never blocks the store list ─────────────
  const detectLocation = useCallback(async () => {
    try {
      const Location = await import('expo-location').catch(() => null);
      if (!Location) return;
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      let pos = await Location.getLastKnownPositionAsync().catch(() => null);
      if (!pos) {
        pos = await Promise.race([
          Location.getCurrentPositionAsync({ accuracy: (Location as any).Accuracy?.Balanced ?? 3 }),
          new Promise<null>(res => setTimeout(() => res(null), 6000)),
        ]).catch(() => null) as any;
      }
      if (!pos) return;

      const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setCoords(c);
      load(c);

      const [geo] = await Location.reverseGeocodeAsync({
        latitude: c.lat, longitude: c.lng,
      }).catch(() => [null as any]);
      if (geo) setLocality((geo as any).sublocality || geo.district || geo.city || null);
    } catch { /* GPS optional */ }
  }, [load]);

  useEffect(() => {
    // 0. Last known stores from the device cache → UI paints instantly,
    //    even offline; network result replaces it silently below.
    loadLocal<Store[]>('stores').then(cached => {
      if (cached?.length) {
        setStores(prev => (prev.length ? prev : cached));
        setLoaded(true);
      }
    });
    load(null);
    detectLocation();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        ListHeaderComponent={
          <FadeIn>
            {/* Masthead */}
            <View style={styles.header}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <PulseDot size={6} color={colors.accent} />
                  <Text style={type.eyebrow()}>{config.strings.deliveryTo || t.deliveryTo}</Text>
                </View>
                <Text style={styles.addrLine} numberOfLines={1}>
                  {locality || `${addr?.label || 'Home'} · ${addr?.area || 'your area'}`}
                </Text>
                <Text style={styles.etaLine}>
                  arrives in{' '}
                  <Text style={{ color: colors.brand, fontFamily: font.sansHeavy }}>
                    {(stores.find(s => s.isOpen)?.eta ?? 22)} min
                  </Text>
                </Text>
              </View>
              <Press style={styles.avatarBtn} onPress={() => nav.navigate('Profile')}>
                <Text style={{ fontSize: 16, fontFamily: font.sansHeavy, color: colors.bg }}>
                  {(user?.name?.[0] || 'U').toUpperCase()}
                </Text>
              </Press>
            </View>

            {/* Search bar */}
            <Press style={styles.searchBar} onPress={() => nav.navigate('Search')} haptic="light">
              <View style={styles.searchIconWrap}><Icon name="search" size={18} color={colors.brand} /></View>
              <Text style={{ flex: 1, color: colors.inkSoft, fontFamily: font.sans, fontSize: 14 }}>
                {config.strings.searchPlaceholder || t.searchPlaceholder}
              </Text>
              {showVoiceSearch && (
                <View style={styles.voiceBtn}><Icon name="mic" size={16} color={colors.inkMid} /></View>
              )}
            </Press>

            {/* ── SDUI: the whole above-the-fold layout is server-driven ──
                banners, categories, announcements, countdowns, promo grids and
                web views all render here, in the order the server sends them.
                Feature flags inside each section act as kill-switches. ── */}
            <SduiSections />

            {/* Store list header (the store list itself is the FlatList anchor) */}
            <View style={[styles.sectionHead, { marginBottom: 4 }]}>
              <Text style={type.h2()}>{config.strings.storesNearYou || t.storesNearYou}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <PulseDot size={5} color={colors.brand} />
                <Text style={{ color: colors.inkMid, fontSize: 12, fontFamily: font.sans }}>{stores.length} open</Text>
              </View>
            </View>
          </FadeIn>
        }
        data={loaded ? stores : (Array.from({ length: 3 }) as any[])}
        keyExtractor={(s: any, i) => s?.id || String(i)}
        initialNumToRender={4}
        maxToRenderPerBatch={6}
        windowSize={7}
        removeClippedSubviews
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: 130 }}
        refreshControl={
          <RefreshControl refreshing={refreshing}
            onRefresh={() => { load(); reloadConfig(); }} tintColor={colors.brand} />
        }
        ListEmptyComponent={
          loaded ? (
            <View style={styles.emptyBox}>
              <Text style={{ fontSize: 40 }}>{error ? '📡' : '🏪'}</Text>
              <Text style={styles.emptyTitle}>{error ? 'Could not load shops' : 'No shops here yet'}</Text>
              <Text style={styles.emptySub}>
                {error
                  ? `${error}\nCheck your internet and try again.`
                  : 'Shops near you will appear here as soon as they join and get verified.'}
              </Text>
              <Press style={styles.retryBtn} onPress={() => load()} haptic="medium">
                <Text style={{ color: colors.bg, fontFamily: font.sansHeavy }}>↻ Try again</Text>
              </Press>
            </View>
          ) : null
        }
        renderItem={({ item, index }) => {
          if (!loaded) return <StoreSkeleton />;
          const s: Store = item;
          return (
            <FadeIn delay={index * 60}>
              <Press
                style={[styles.storeCard, !s.isOpen && { opacity: 0.55 }]}
                onPress={() => nav.navigate('Store', { storeId: s.id, distanceKm: s.distanceKm })}
                haptic="light">
                <View style={{ position: 'relative' }}>
                  <Img uri={s.banner} width={640} style={styles.storeBanner} />
                  <LinearGradient
                    colors={['rgba(20,28,22,0)', 'rgba(20,28,22,0.45)']}
                    style={styles.bannerScrim} pointerEvents="none" />
                  <View style={[styles.statusPill, !s.isOpen && styles.statusPillClosed]}>
                    {s.isOpen ? (
                      <>
                        <PulseDot size={5} color="#BCDDA9" />
                        <Text style={styles.statusPillTxt}>Open · {s.eta} min</Text>
                      </>
                    ) : (
                      <Text style={styles.statusPillTxt}>
                        Closed{(s as any).openTime ? ` · opens ${(s as any).openTime}` : ''}
                      </Text>
                    )}
                  </View>
                  {index === 0 && (
                    <View style={styles.topTag}>
                      <Text style={styles.topTagTxt}>★ TOP RATED</Text>
                    </View>
                  )}
                  <View style={styles.bannerFreeChip}>
                    <Icon name="bike" size={12} color="#FAF7E8" strokeWidth={2} />
                    <Text style={styles.bannerFreeTxt}>Free over ₹199</Text>
                  </View>
                </View>

                <View style={styles.storeBody}>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
                    <Text style={styles.storeName} numberOfLines={1}>{s.name}</Text>
                    <Text style={styles.storeRating}>{s.rating} ★</Text>
                  </View>
                  <Text style={styles.storeMeta} numberOfLines={1}>
                    {[s.area || s.city, s.distanceKm != null ? `${s.distanceKm} km` : null]
                      .filter(Boolean).join(' · ') || 'Location not set'}
                  </Text>
                  <View style={styles.storeDivider} />
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={styles.storeMeta}>Min ₹{s.minOrder}</Text>
                    <Text style={styles.freeTagTxt}>Free delivery over ₹199</Text>
                  </View>
                </View>
              </Press>
            </FadeIn>
          );
        }}
      />
    </View>
  );
}

// Shimmer skeleton while stores load
function StoreSkeleton() {
  return (
    <View style={[styles.storeCard, { padding: 0 }]}>
      <Shimmer style={{ width: '100%', height: 150 }} radius={0} />
      <View style={{ padding: 16, gap: 10 }}>
        <Shimmer style={{ width: '62%', height: 18 }} radius={6} />
        <Shimmer style={{ width: '40%', height: 12 }} radius={6} />
        <View style={{ height: 1, backgroundColor: colors.inkLine, marginVertical: 2 }} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Shimmer style={{ width: 88, height: 22 }} radius={11} />
          <Shimmer style={{ width: 120, height: 22 }} radius={11} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, paddingTop: 56, paddingBottom: 4, gap: 12 },
  addrLine: { fontFamily: font.display, fontSize: 22, color: colors.ink, marginTop: 4 },
  etaLine: { color: colors.inkMid, fontFamily: font.sans, fontSize: 12, marginTop: 2 },
  avatarBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.brand },

  searchBar: { marginHorizontal: space.lg, marginTop: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.cardWarm, borderRadius: radius.md, paddingHorizontal: 4, paddingVertical: 4, borderWidth: 1, borderColor: colors.inkLine, ...shadow.card },
  searchIconWrap: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.brandLight, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  voiceBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.inkBg, alignItems: 'center', justifyContent: 'center' },

  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.lg, marginTop: 24, marginBottom: 12 },

  storeCard: { backgroundColor: colors.card, borderRadius: radius.lg, marginBottom: 14, overflow: 'hidden', borderWidth: 1, borderColor: colors.inkLine, ...shadow.card },
  storeBanner: { width: '100%', height: 150, backgroundColor: colors.inkBg },
  bannerScrim: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 70 },
  bannerFreeChip: { position: 'absolute', bottom: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(20,28,22,0.5)', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999 },
  bannerFreeTxt: { color: '#FAF7E8', fontFamily: font.sansHeavy, fontSize: 10 },
  statusPill: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(42,61,46,0.88)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, gap: 5 },
  statusPillClosed: { backgroundColor: 'rgba(194,85,66,0.9)' },
  statusPillTxt: { color: '#FAF7E8', fontFamily: font.sansHeavy, fontSize: 11, letterSpacing: 0.2 },
  topTag: { position: 'absolute', top: 12, right: 12, backgroundColor: colors.accent, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 8 },
  topTagTxt: { color: '#fff', fontFamily: font.sansHeavy, fontSize: 9, letterSpacing: 0.6 },

  storeBody: { paddingHorizontal: 16, paddingVertical: 14 },
  storeName: { flex: 1, fontFamily: font.display, fontSize: 19, color: colors.ink },
  storeRating: { color: colors.accentDark, fontFamily: font.sansHeavy, fontSize: 13 },
  storeMeta: { color: colors.inkMid, fontFamily: font.sans, fontSize: 12, marginTop: 3 },
  storeDivider: { height: 1, backgroundColor: colors.inkLine, marginVertical: 10 },
  freeTagTxt: { color: colors.brand, fontSize: 11, fontFamily: font.sansHeavy },

  emptyBox: { alignItems: 'center', backgroundColor: colors.cardWarm, borderRadius: radius.lg, padding: 28, marginTop: 8, borderWidth: 1, borderColor: colors.inkLine },
  emptyTitle: { fontFamily: font.display, fontSize: 18, color: colors.ink, marginTop: 10 },
  emptySub: { color: colors.inkMid, fontFamily: font.sans, fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 19 },
  retryBtn: { marginTop: 16, backgroundColor: colors.brand, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
});
