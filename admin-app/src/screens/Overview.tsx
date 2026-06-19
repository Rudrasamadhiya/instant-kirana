import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, RefreshControl, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api, Order, Partner, Store } from '../api/client';
import { getSocket, subscribe } from '../api/socket';
import { colors, inr, minsAgo, radius, space } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import PulseDot from '../ui/PulseDot';

type OverviewData = {
  ordersToday: number; gmv: number; active: number;
  storesOpen: number; stores: Store[]; partners: Partner[]; recent: Order[];
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const todayIdx = new Date().getDay();
const mockWeekBase = [14, 22, 19, 31, 28, 37, 11];

const statusMeta = (s: string): { bg: string; fg: string; label: string } => {
  switch (s) {
    case 'delivered': return { bg: '#dcfce7', fg: '#15803d', label: 'Delivered' };
    case 'cancelled': return { bg: '#fee2e2', fg: '#991b1b', label: 'Cancelled' };
    case 'placed':    return { bg: '#fef9c3', fg: '#854d0e', label: 'New' };
    case 'accepted':  return { bg: '#ffedd5', fg: '#9a3412', label: 'Accepted' };
    case 'packed':    return { bg: '#dbeafe', fg: '#1e40af', label: 'Ready' };
    case 'picked':    return { bg: '#ede9fe', fg: '#5b21b6', label: 'En route' };
    default:          return { bg: '#f3f4f6', fg: '#4b5563', label: s };
  }
};

export default function Overview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [r, setR] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const load = useCallback(async () => {
    setR(true);
    try { const { data: d } = await api.get('/admin/overview'); setData(d); }
    catch {} finally { setR(false); }
  }, []);

  useEffect(() => {
    load();
    subscribe('admin', 'admin');
    const s = getSocket();
    const h = () => load();
    ['order:new', 'order:updated', 'store:updated', 'partner:updated'].forEach(e => s.on(e, h));
    return () => ['order:new', 'order:updated', 'store:updated', 'partner:updated'].forEach(e => s.off(e, h));
  }, [load]);

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 1400, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1400, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  if (!data) return (
    <View style={styles.center}>
      <PulseDot size={14} color={colors.brand} />
      <Text style={{ color: colors.inkMid, marginTop: 14, fontWeight: '600' }}>Loading console…</Text>
    </View>
  );

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const onlinePartners = data.partners.filter(p => p.online);
  const offlineStores = data.stores.filter(s => !s.isOpen);

  const chartData = mockWeekBase.map((v, i) => i === todayIdx ? data.ordersToday : v);
  const chartMax = Math.max(...chartData, 1);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#f8fafc' }}
      contentContainerStyle={{ paddingBottom: 56 }}
      refreshControl={<RefreshControl refreshing={r} onRefresh={load} tintColor={colors.brand} />}>

      {/* Top bar */}
      <FadeIn>
        <LinearGradient colors={['#0f172a', '#1e293b']} style={styles.topBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.topBarMeta}>INSTANT KIRANA · OPS CONSOLE</Text>
            <Text style={styles.topBarDate}>{dateStr}</Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 3 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <PulseDot size={6} color="#22c55e" />
              <Text style={{ color: '#22c55e', fontSize: 11, fontWeight: '800', letterSpacing: 0.3 }}>LIVE</Text>
            </View>
            <Text style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11 }}>{timeStr}</Text>
          </View>
        </LinearGradient>
      </FadeIn>

      {/* GMV hero card */}
      <FadeIn delay={50}>
        <View style={{ paddingHorizontal: space.lg, marginTop: 14 }}>
          <LinearGradient
            colors={['#166534', '#15803d', '#16a34a']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.gmvCard}>

            <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.gmvLabel}>TODAY'S GMV</Text>
                <Text style={styles.gmvAmt}>{inr(data.gmv)}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 }}>
                  <View style={styles.trendPill}>
                    <Text style={{ color: '#166534', fontWeight: '800', fontSize: 11 }}>↑ 18%</Text>
                  </View>
                  <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>vs yesterday</Text>
                </View>
              </View>
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <View style={styles.orderBadge}>
                  <Text style={styles.orderBadgeNum}>{data.ordersToday}</Text>
                  <Text style={styles.orderBadgeLabel}>orders</Text>
                </View>
              </Animated.View>
            </View>

            {/* 7-day bar chart */}
            <View style={{ marginTop: 20 }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 44, gap: 4 }}>
                {chartData.map((v, i) => (
                  <View key={i} style={{ flex: 1, justifyContent: 'flex-end' }}>
                    <View style={[styles.bar, {
                      height: Math.max(4, Math.round((v / chartMax) * 40)),
                      backgroundColor: i === todayIdx ? '#fff' : 'rgba(255,255,255,0.28)',
                      borderRadius: 3,
                    }]} />
                  </View>
                ))}
              </View>
              <View style={{ flexDirection: 'row', gap: 4, marginTop: 5 }}>
                {DAYS.map((d, i) => (
                  <Text key={i} style={{
                    flex: 1, textAlign: 'center', fontSize: 9, fontWeight: i === todayIdx ? '900' : '400',
                    color: i === todayIdx ? '#fff' : 'rgba(255,255,255,0.38)',
                  }}>{d}</Text>
                ))}
              </View>
            </View>
          </LinearGradient>
        </View>
      </FadeIn>

      {/* Stat chips */}
      <FadeIn delay={90}>
        <View style={{ flexDirection: 'row', paddingHorizontal: space.lg, gap: 8, marginTop: 12 }}>
          <StatChip icon="🔥" label="Active" value={String(data.active)} bg="#fff7ed" fg="#c2410c" />
          <StatChip icon="🏪" label="Stores open" value={`${data.storesOpen}/${data.stores.length}`} bg="#f0fdf4" fg="#15803d" />
          <StatChip icon="🛵" label="Riders online" value={`${onlinePartners.length}/${data.partners.length}`} bg="#eff6ff" fg="#1d4ed8" />
        </View>
      </FadeIn>

      {/* Alert strip */}
      {offlineStores.length > 0 && (
        <FadeIn delay={110}>
          <View style={{ paddingHorizontal: space.lg, marginTop: 10 }}>
            <LinearGradient colors={['#fef9c3', '#fde68a']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.alertStrip}>
              <Text style={{ fontSize: 16 }}>⚠️</Text>
              <Text style={{ color: '#92400e', fontWeight: '700', fontSize: 13, flex: 1, marginLeft: 8 }}>
                {offlineStores.length === 1
                  ? `${offlineStores[0].name} is offline`
                  : `${offlineStores.length} stores offline: ${offlineStores.map(s => s.name.split(' ')[0]).join(', ')}`}
              </Text>
            </LinearGradient>
          </View>
        </FadeIn>
      )}

      {/* Live order feed */}
      <FadeIn delay={130}>
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Live order feed</Text>
            {data.active > 0 && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <PulseDot size={6} color={colors.accent} />
                <Text style={{ color: colors.accentDark, fontSize: 11, fontWeight: '800' }}>{data.active} in progress</Text>
              </View>
            )}
          </View>

          {data.recent.length === 0 ? (
            <View style={styles.empty}>
              <Text style={{ fontSize: 32 }}>📭</Text>
              <Text style={{ color: colors.inkMid, marginTop: 8, fontWeight: '600' }}>No orders yet today</Text>
            </View>
          ) : (
            data.recent.map((o, i) => {
              const meta = statusMeta(o.status);
              return (
                <FadeIn key={o.id} delay={i * 25}>
                  <View style={[styles.feedRow, i === data.recent.length - 1 && { borderBottomWidth: 0 }]}>
                    <View style={[styles.feedIcon, { backgroundColor: meta.bg }]}>
                      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: meta.fg }} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={styles.feedId}>{o.id}</Text>
                        <Text style={styles.feedCustomer}>· {o.customerName}</Text>
                      </View>
                      <Text style={styles.feedMeta}>{inr(o.total)} · {minsAgo(o.placedAt)}</Text>
                    </View>
                    <View style={[styles.statusPill, { backgroundColor: meta.bg }]}>
                      <Text style={{ color: meta.fg, fontSize: 10, fontWeight: '800' }}>{meta.label}</Text>
                    </View>
                  </View>
                </FadeIn>
              );
            })
          )}
        </View>
      </FadeIn>

      {/* Delivery partners */}
      <FadeIn delay={170}>
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Delivery partners</Text>
            <Text style={{ color: colors.inkMid, fontSize: 12, fontWeight: '600' }}>
              {onlinePartners.length} of {data.partners.length} online
            </Text>
          </View>
          {data.partners.map((p, i) => (
            <FadeIn key={p.id} delay={i * 20}>
              <View style={[styles.feedRow, i === data.partners.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={[styles.riderAvatar, p.online && { borderColor: '#22c55e', borderWidth: 2 }]}>
                  <Text style={{ fontSize: 18 }}>🛵</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.feedId}>{p.name}</Text>
                  <Text style={styles.feedMeta}>{p.vehicle} · {p.rating}★</Text>
                </View>
                <View style={[p.online ? styles.onlinePill : styles.offlinePill]}>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: p.online ? '#22c55e' : '#9ca3af', marginRight: 4 }} />
                  <Text style={{ color: p.online ? '#15803d' : colors.inkMid, fontSize: 10, fontWeight: '700' }}>
                    {p.online ? 'Online' : 'Offline'}
                  </Text>
                </View>
              </View>
            </FadeIn>
          ))}
        </View>
      </FadeIn>

      {/* Stores */}
      <FadeIn delay={200}>
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Stores</Text>
            <Text style={{ color: colors.inkMid, fontSize: 12, fontWeight: '600' }}>
              {data.storesOpen} open
            </Text>
          </View>
          {data.stores.map((s, i) => (
            <FadeIn key={s.id} delay={i * 20}>
              <View style={[styles.feedRow, i === data.stores.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={[styles.storeAvatar, { backgroundColor: s.isOpen ? '#f0fdf4' : '#f3f4f6' }]}>
                  <Text style={{ fontSize: 18 }}>🏪</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.feedId}>{s.name}</Text>
                  <Text style={styles.feedMeta}>{s.area}, {s.city} · {s.rating}★</Text>
                </View>
                <View style={[s.isOpen ? styles.onlinePill : styles.offlinePill]}>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: s.isOpen ? '#22c55e' : '#9ca3af', marginRight: 4 }} />
                  <Text style={{ color: s.isOpen ? '#15803d' : colors.inkMid, fontSize: 10, fontWeight: '700' }}>
                    {s.isOpen ? 'Open' : 'Closed'}
                  </Text>
                </View>
              </View>
            </FadeIn>
          ))}
        </View>
      </FadeIn>
    </ScrollView>
  );
}

function StatChip({ icon, label, value, bg, fg }: { icon: string; label: string; value: string; bg: string; fg: string }) {
  return (
    <View style={[styles.chip, { backgroundColor: bg }]}>
      <Text style={{ fontSize: 20 }}>{icon}</Text>
      <Text style={{ fontWeight: '900', fontSize: 20, color: fg, marginTop: 5 }}>{value}</Text>
      <Text style={{ color: fg, fontSize: 10, fontWeight: '600', opacity: 0.75, marginTop: 1 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc' },
  topBar: { padding: space.lg, paddingTop: 20, paddingBottom: 22, flexDirection: 'row', alignItems: 'center' },
  topBarMeta: { color: 'rgba(255,255,255,0.4)', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  topBarDate: { color: '#fff', fontWeight: '800', fontSize: 17, marginTop: 3, letterSpacing: -0.3 },
  gmvCard: { borderRadius: 22, padding: 20, shadowColor: '#14532d', shadowOpacity: 0.35, shadowRadius: 22, shadowOffset: { width: 0, height: 12 }, elevation: 8 },
  gmvLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  gmvAmt: { color: '#fff', fontSize: 40, fontWeight: '900', letterSpacing: -1.5, marginTop: 4 },
  trendPill: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  orderBadge: { width: 76, height: 76, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  orderBadgeNum: { color: '#fff', fontWeight: '900', fontSize: 26, letterSpacing: -1 },
  orderBadgeLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 10, fontWeight: '700', marginTop: -2 },
  bar: {},
  chip: { flex: 1, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: 'rgba(0,0,0,0.03)' },
  alertStrip: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, padding: 12 },
  section: {
    marginHorizontal: space.lg, marginTop: 14,
    backgroundColor: '#fff', borderRadius: 22, padding: 16,
    borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)',
    shadowColor: '#0f172a', shadowOpacity: 0.04, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 1,
  },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontWeight: '900', fontSize: 15, color: colors.ink },
  feedRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  feedIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  feedId: { fontWeight: '800', fontSize: 13, color: colors.ink },
  feedCustomer: { color: colors.inkMid, fontSize: 13, fontWeight: '500' },
  feedMeta: { color: colors.inkMid, fontSize: 11, marginTop: 1 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  empty: { alignItems: 'center', paddingVertical: 20 },
  riderAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.brandLight, alignItems: 'center', justifyContent: 'center', borderWidth: 0, borderColor: 'transparent' },
  storeAvatar: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  onlinePill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0fdf4', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  offlinePill: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f3f4f6', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
});
