import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, Alert, RefreshControl, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api, Store } from '../api/client';
import { getSocket, subscribe } from '../api/socket';
import { colors, inr, radius, space } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import PulseDot from '../ui/PulseDot';

export default function Stores() {
  const [stores, setStores] = useState<Store[]>([]);
  const [r, setR] = useState(false);

  const load = useCallback(async () => {
    setR(true);
    try { const { data } = await api.get('/stores'); setStores(data.stores); }
    catch {} finally { setR(false); }
  }, []);

  useEffect(() => {
    load();
    subscribe('admin', 'admin');
    const s = getSocket();
    s.on('store:updated', load);
    return () => { s.off('store:updated', load); };
  }, [load]);

  const toggle = (store: Store) => {
    Alert.alert(
      store.isOpen ? 'Close store?' : 'Open store?',
      `${store.name} will ${store.isOpen ? 'stop accepting' : 'start accepting'} orders.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          style: store.isOpen ? 'destructive' : 'default',
          onPress: async () => {
            try {
              await api.post(`/stores/${store.id}/status`, { isOpen: !store.isOpen });
              load();
            } catch (e: any) { Alert.alert('Error', e?.message || ''); }
          },
        },
      ]
    );
  };

  const openCount = stores.filter(s => s.isOpen).length;

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      {/* Header summary */}
      <FadeIn>
        <LinearGradient colors={['#0f172a', '#1e293b']} style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View>
              <Text style={styles.headerMeta}>STORE NETWORK</Text>
              <Text style={styles.headerTitle}>{openCount} of {stores.length} online</Text>
            </View>
            <View style={{ gap: 6 }}>
              <View style={styles.statsBlock}>
                <Text style={{ color: '#86efac', fontWeight: '900', fontSize: 18 }}>{openCount}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, marginTop: 1 }}>Live</Text>
              </View>
            </View>
          </View>

          {/* Stores open/closed bar */}
          <View style={{ marginTop: 14 }}>
            <View style={{ flexDirection: 'row', height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.12)' }}>
              <View style={{ flex: openCount, backgroundColor: '#22c55e' }} />
              <View style={{ flex: stores.length - openCount }} />
            </View>
            <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10, marginTop: 5 }}>
              {stores.length - openCount} store{stores.length - openCount !== 1 ? 's' : ''} offline
            </Text>
          </View>
        </LinearGradient>
      </FadeIn>

      <FlatList
        data={stores.sort((a, b) => (b.isOpen ? 1 : 0) - (a.isOpen ? 1 : 0))}
        keyExtractor={s => s.id}
        contentContainerStyle={{ padding: space.lg, gap: 12, paddingBottom: 48 }}
        refreshControl={<RefreshControl refreshing={r} onRefresh={load} tintColor={colors.brand} />}
        renderItem={({ item: s, index }) => (
          <FadeIn delay={index * 50}>
            <View style={[styles.card, !s.isOpen && styles.cardDim]}>
              {/* Banner placeholder */}
              <LinearGradient
                colors={s.isOpen ? ['#16a34a', '#15803d'] : ['#4b5563', '#374151']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.bannerGrad}>
                <View style={styles.bannerOverlay}>
                  <Text style={{ fontSize: 36 }}>🏪</Text>
                </View>
                {/* Status badge on banner */}
                <View style={[styles.statusBadge, { backgroundColor: s.isOpen ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.5)' }]}>
                  {s.isOpen && <PulseDot size={5} color="#22c55e" />}
                  <Text style={{ color: '#fff', fontWeight: '800', fontSize: 11, marginLeft: s.isOpen ? 5 : 0 }}>
                    {s.isOpen ? 'OPEN' : 'CLOSED'}
                  </Text>
                </View>
              </LinearGradient>

              <View style={{ padding: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.storeName}>{s.name}</Text>
                    <Text style={styles.storeSub}>{s.area}, {s.city}</Text>
                  </View>
                  <View style={styles.ratingBadge}>
                    <Text style={{ color: '#fff', fontWeight: '900', fontSize: 12 }}>{s.rating} ★</Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', gap: 6, marginTop: 12 }}>
                  <Chip icon="📍" label={`${(s as any).distanceKm || '—'} km`} />
                  <Chip icon="⚡" label={`${(s as any).eta || '—'} min`} />
                  <Chip icon="📦" label={`Min ${inr((s as any).minOrder || 0)}`} />
                </View>

                <Press
                  style={[styles.toggleBtn, { backgroundColor: s.isOpen ? '#fee2e2' : '#f0fdf4' }]}
                  onPress={() => toggle(s)}
                  haptic="medium">
                  <Text style={{ color: s.isOpen ? '#991b1b' : '#15803d', fontWeight: '800', fontSize: 13 }}>
                    {s.isOpen ? '⏸  Close store' : '▶  Open store'}
                  </Text>
                </Press>
              </View>
            </View>
          </FadeIn>
        )}
      />
    </View>
  );
}

function Chip({ icon, label }: { icon: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#f1f5f9', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999 }}>
      <Text style={{ fontSize: 11 }}>{icon}</Text>
      <Text style={{ fontSize: 11, fontWeight: '600', color: colors.ink }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { padding: space.lg, paddingBottom: 22 },
  headerMeta: { color: 'rgba(255,255,255,0.4)', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  headerTitle: { color: '#fff', fontWeight: '900', fontSize: 22, marginTop: 3, letterSpacing: -0.5 },
  statsBlock: { width: 60, height: 60, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  card: { backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)', shadowColor: '#0f172a', shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 2 },
  cardDim: { opacity: 0.75 },
  bannerGrad: { height: 120, justifyContent: 'center', alignItems: 'center' },
  bannerOverlay: { alignItems: 'center', justifyContent: 'center' },
  statusBadge: { position: 'absolute', top: 10, right: 10, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  storeName: { fontWeight: '900', fontSize: 17, color: colors.ink, letterSpacing: -0.3 },
  storeSub: { color: colors.inkMid, fontSize: 12, marginTop: 2 },
  ratingBadge: { backgroundColor: colors.brand, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10 },
  toggleBtn: { marginTop: 12, borderRadius: 14, padding: 12, alignItems: 'center' },
});
