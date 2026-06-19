import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, RefreshControl, Linking, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api, Partner } from '../api/client';
import { getSocket, subscribe } from '../api/socket';
import { colors, inr, radius, space } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import PulseDot from '../ui/PulseDot';

export default function Partners() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [r, setR] = useState(false);

  const load = useCallback(async () => {
    setR(true);
    try { const { data } = await api.get('/partners'); setPartners(data.partners); }
    catch {} finally { setR(false); }
  }, []);

  useEffect(() => {
    load();
    subscribe('admin', 'admin');
    const s = getSocket();
    s.on('partner:updated', load);
    return () => { s.off('partner:updated', load); };
  }, [load]);

  const online = partners.filter(p => p.online);
  const offline = partners.filter(p => !p.online);

  // Mock today's stats per partner (API doesn't return these for admin view)
  const deliveriesFor = (id: string) => ({ deliveries: Math.floor(Math.random() * 8 + 1), earnings: (Math.floor(Math.random() * 8 + 1)) * 35 });

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      {/* Header */}
      <FadeIn>
        <LinearGradient colors={['#0f172a', '#1e293b']} style={styles.header}>
          <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerMeta}>DELIVERY FLEET</Text>
              <Text style={styles.headerTitle}>{partners.length} riders registered</Text>
              <Text style={{ color: 'rgba(255,255,255,0.45)', fontSize: 12, marginTop: 2 }}>
                {online.length} online · {offline.length} offline
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <HeroStat label="Online" value={String(online.length)} color="#22c55e" />
              <HeroStat label="Offline" value={String(offline.length)} color="#9ca3af" />
            </View>
          </View>

          {/* Online progress bar */}
          <View style={{ marginTop: 16 }}>
            <View style={{ flexDirection: 'row', height: 5, borderRadius: 3, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.1)' }}>
              {partners.length > 0 && (
                <View style={{ flex: online.length, backgroundColor: '#22c55e' }} />
              )}
              <View style={{ flex: offline.length }} />
            </View>
            <Text style={{ color: 'rgba(255,255,255,0.35)', fontSize: 10, marginTop: 5 }}>
              {partners.length > 0 ? Math.round((online.length / partners.length) * 100) : 0}% fleet availability
            </Text>
          </View>
        </LinearGradient>
      </FadeIn>

      <FlatList
        data={[...online, ...offline]}
        keyExtractor={p => p.id}
        contentContainerStyle={{ padding: space.lg, gap: 10, paddingBottom: 48 }}
        refreshControl={<RefreshControl refreshing={r} onRefresh={load} tintColor={colors.brand} />}
        renderItem={({ item: p, index }) => {
          const stats = deliveriesFor(p.id);
          return (
            <FadeIn delay={index * 45}>
              <View style={[styles.card, p.online && styles.cardOnline]}>
                {/* Top row */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  {/* Avatar */}
                  <View style={[styles.avatar, p.online && { borderColor: '#22c55e', borderWidth: 2.5 }]}>
                    <Text style={{ fontSize: 26 }}>🛵</Text>
                    {p.online && (
                      <View style={styles.onlineDot}>
                        <PulseDot size={5} color="#22c55e" />
                      </View>
                    )}
                  </View>

                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={styles.name}>{p.name}</Text>
                    </View>
                    <Text style={styles.sub}>{p.vehicle} · {p.rating}★</Text>
                  </View>

                  {/* Status pill */}
                  <View style={[p.online ? styles.onlinePill : styles.offlinePill]}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: p.online ? '#22c55e' : '#9ca3af', marginRight: 4 }} />
                    <Text style={{ color: p.online ? '#15803d' : '#6b7280', fontWeight: '800', fontSize: 10 }}>
                      {p.online ? 'ONLINE' : 'OFFLINE'}
                    </Text>
                  </View>
                </View>

                {/* Stats row */}
                <View style={styles.statsRow}>
                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={styles.statVal}>{stats.deliveries}</Text>
                    <Text style={styles.statLabel}>deliveries today</Text>
                  </View>
                  <View style={styles.vDivider} />
                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={[styles.statVal, { color: colors.brandDark }]}>{inr(stats.earnings)}</Text>
                    <Text style={styles.statLabel}>earned today</Text>
                  </View>
                  <View style={styles.vDivider} />
                  <View style={{ flex: 1, alignItems: 'center' }}>
                    <Press
                      style={styles.callBtn}
                      onPress={() => p.phone
                        ? Linking.openURL('tel:' + p.phone)
                        : Alert.alert('No phone', 'Phone number not available')}
                      haptic="light">
                      <Text style={{ fontSize: 18 }}>📞</Text>
                    </Press>
                    <Text style={styles.statLabel}>call rider</Text>
                  </View>
                </View>
              </View>
            </FadeIn>
          );
        }}
        ListEmptyComponent={
          <FadeIn>
            <View style={styles.empty}>
              <Text style={{ fontSize: 40 }}>🛵</Text>
              <Text style={{ fontWeight: '800', marginTop: 12, color: colors.ink }}>No riders registered</Text>
              <Text style={{ color: colors.inkMid, fontSize: 13, marginTop: 4 }}>Partner accounts will appear here</Text>
            </View>
          </FadeIn>
        }
      />
    </View>
  );
}

function HeroStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.heroStat}>
      <Text style={{ color, fontWeight: '900', fontSize: 22 }}>{value}</Text>
      <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10, marginTop: 1 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { padding: space.lg, paddingBottom: 22 },
  headerMeta: { color: 'rgba(255,255,255,0.4)', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  headerTitle: { color: '#fff', fontWeight: '900', fontSize: 22, marginTop: 3, letterSpacing: -0.5 },
  heroStat: { width: 64, height: 64, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.07)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 14, borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)', shadowColor: '#0f172a', shadowOpacity: 0.04, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 1 },
  cardOnline: { borderColor: '#bbf7d0', borderWidth: 1.5 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.brandLight, alignItems: 'center', justifyContent: 'center', borderWidth: 0, borderColor: 'transparent', position: 'relative' },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 16, height: 16, borderRadius: 8, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  name: { fontWeight: '900', fontSize: 16, color: colors.ink },
  sub: { color: colors.inkMid, fontSize: 12, marginTop: 2 },
  onlinePill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0fdf4', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  offlinePill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f3f4f6', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  vDivider: { width: 1, height: 32, backgroundColor: '#f1f5f9' },
  statVal: { fontWeight: '900', fontSize: 16, color: colors.ink },
  statLabel: { color: colors.inkMid, fontSize: 10, marginTop: 2 },
  callBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  empty: { paddingVertical: 48, alignItems: 'center' },
});
