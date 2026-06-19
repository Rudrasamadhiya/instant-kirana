import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api, Order, normalizeOrder } from '../api/client';
import { useApp } from '../store';
import { colors, inr, minsAgo, radius, space } from '../theme';
import FadeIn from '../ui/FadeIn';
import PulseDot from '../ui/PulseDot';

const PER_DELIVERY = 35;
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const todayIdx = new Date().getDay();

// Mock 7-day earning history; today will be real
const mockWeek = [245, 280, 315, 175, 350, 420, 0];

export default function Earnings() {
  const { user } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [r, setR] = useState(false);

  const load = async () => {
    if (!user) return;
    setR(true);
    try {
      const { data } = await api.get('/orders/delivery/history');
      const raw: any[] = data.orders ?? data ?? [];
      const today = new Date().toDateString();
      setOrders(
        raw
          .map(normalizeOrder)
          .filter((o: any) => o.deliveredAt && new Date(o.deliveredAt).toDateString() === today),
      );
    } catch {} finally { setR(false); }
  };

  useEffect(() => { load(); }, [user]);

  const todayEarnings  = orders.length * PER_DELIVERY;
  const weekData       = mockWeek.map((v, i) => i === todayIdx ? todayEarnings : v);
  const weekTotal      = weekData.reduce((a, b) => a + b, 0);
  const monthEstimate  = Math.round((weekTotal / 7) * 30);
  const chartMax       = Math.max(...weekData, 1);

  const bonusTarget = 10;
  const bonusProgress = Math.min(orders.length, bonusTarget);
  const bonusPct = bonusProgress / bonusTarget;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#FAF6EE' }}
      contentContainerStyle={{ paddingBottom: 120 }}
      refreshControl={<RefreshControl refreshing={r} onRefresh={load} tintColor={colors.brand} />}>

      {/* Hero earnings card */}
      <FadeIn>
        <LinearGradient colors={['#143F2B', '#1E5B3F', '#1B7A4E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <View>
              <Text style={styles.heroLabel}>TODAY'S EARNINGS</Text>
              <Text style={styles.heroAmt}>{inr(todayEarnings)}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 5 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>{orders.length} deliveries</Text>
                </View>
                <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>·</Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>₹{PER_DELIVERY}/delivery</Text>
              </View>
            </View>
            <View style={styles.deliveryBadge}>
              <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 28 }}>{orders.length}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 10, fontFamily: 'Manrope_700Bold' }}>drops</Text>
            </View>
          </View>

          {/* 7-day bar chart */}
          <View style={{ marginTop: 22 }}>
            <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, fontFamily: 'Manrope_700Bold', letterSpacing: 0.5, marginBottom: 8 }}>7-DAY TREND</Text>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 48, gap: 6 }}>
              {weekData.map((v, i) => (
                <View key={i} style={{ flex: 1, justifyContent: 'flex-end' }}>
                  <View style={[styles.bar, {
                    height: Math.max(4, Math.round((v / chartMax) * 44)),
                    backgroundColor: i === todayIdx ? '#fff' : 'rgba(255,255,255,0.3)',
                    borderTopLeftRadius: 3, borderTopRightRadius: 3,
                  }]} />
                </View>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 5 }}>
              {DAYS.map((d, i) => (
                <Text key={i} style={{
                  flex: 1, textAlign: 'center', fontSize: 9,
                  color: i === todayIdx ? '#fff' : 'rgba(255,255,255,0.38)',
                  fontWeight: i === todayIdx ? '900' : '400',
                }}>{d}</Text>
              ))}
            </View>
          </View>
        </LinearGradient>
      </FadeIn>

      {/* Summary stats */}
      <FadeIn delay={60}>
        <View style={{ flexDirection: 'row', paddingHorizontal: space.lg, gap: 8, marginTop: 14 }}>
          <StatCard label="This week" value={inr(weekTotal)} sub={`${weekData.reduce((a, b) => a + (b > 0 ? 1 : 0), 0)} active days`} accent />
          <StatCard label="Month est." value={inr(monthEstimate)} sub="based on this week" />
        </View>
      </FadeIn>

      {/* Bonus incentive */}
      <FadeIn delay={90}>
        <View style={{ paddingHorizontal: space.lg, marginTop: 12 }}>
          <View style={styles.bonusCard}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 }}>
              <View style={styles.bonusIcon}><Text style={{ fontSize: 22 }}>🎯</Text></View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 15, color: colors.ink }}>Daily bonus goal</Text>
                <Text style={{ color: colors.inkMid, fontSize: 12, marginTop: 2 }}>
                  {bonusProgress < bonusTarget
                    ? `Complete ${bonusTarget - bonusProgress} more deliveries to earn ₹100 bonus`
                    : '🎉 Bonus unlocked! ₹100 added to your wallet'}
                </Text>
              </View>
            </View>
            {/* Progress bar */}
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${bonusPct * 100}%` }]} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
              <Text style={{ color: colors.brandDark, fontFamily: 'Manrope_800ExtraBold', fontSize: 12 }}>{bonusProgress}/{bonusTarget} deliveries</Text>
              <Text style={{ color: colors.inkMid, fontSize: 12 }}>+₹100 bonus</Text>
            </View>
          </View>
        </View>
      </FadeIn>

      {/* Today's deliveries */}
      <FadeIn delay={120}>
        <View style={styles.section}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={styles.sectionTitle}>Today's deliveries</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              {orders.length > 0 && <PulseDot size={6} color={colors.brand} />}
              <Text style={{ color: colors.inkMid, fontSize: 12, fontFamily: 'Manrope_600SemiBold' }}>{orders.length} completed</Text>
            </View>
          </View>

          {orders.length === 0 ? (
            <View style={styles.empty}>
              <Text style={{ fontSize: 36 }}>🛵</Text>
              <Text style={{ fontFamily: 'Manrope_800ExtraBold', marginTop: 10, color: colors.ink }}>No deliveries yet today</Text>
              <Text style={{ color: colors.inkMid, fontSize: 13, marginTop: 4, textAlign: 'center' }}>
                Accept your first pickup to start earning
              </Text>
            </View>
          ) : (
            orders.map((o, i) => (
              <View key={o.id} style={[styles.delivRow, i === orders.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={styles.delivIcon}>
                  <Text style={{ fontSize: 16 }}>📦</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: 'Manrope_700Bold', fontSize: 13, color: colors.ink }}>{o.id}</Text>
                  <Text style={{ color: colors.inkMid, fontSize: 12, marginTop: 1 }}>
                    {o.customerArea.split(' ·')[0]} · {minsAgo(o.placedAt)}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: colors.brandDark, fontSize: 15 }}>₹{PER_DELIVERY}</Text>
                  <View style={styles.delivBadge}>
                    <Text style={{ color: '#143F2B', fontSize: 10, fontFamily: 'Manrope_800ExtraBold' }}>Paid</Text>
                  </View>
                </View>
              </View>
            ))
          )}

          {orders.length > 0 && (
            <View style={styles.totalRow}>
              <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: colors.ink }}>Total earned</Text>
              <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 18, color: colors.brandDark }}>{inr(todayEarnings)}</Text>
            </View>
          )}
        </View>
      </FadeIn>

      {/* Payout info */}
      <FadeIn delay={150}>
        <View style={{ paddingHorizontal: space.lg, marginTop: 12 }}>
          <View style={styles.payoutCard}>
            <Text style={{ fontSize: 18, marginRight: 10 }}>🏦</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 13, color: colors.ink }}>Weekly payout</Text>
              <Text style={{ color: colors.inkMid, fontSize: 12, marginTop: 2 }}>
                Earnings are settled every Monday to your UPI
              </Text>
            </View>
          </View>
        </View>
      </FadeIn>
    </ScrollView>
  );
}

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub: string; accent?: boolean }) {
  return (
    <View style={[styles.statCard, accent && { borderColor: colors.brand, borderWidth: 1.5 }]}>
      <Text style={{ color: colors.inkMid, fontSize: 11, fontFamily: 'Manrope_700Bold' }}>{label}</Text>
      <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 22, color: accent ? colors.brandDark : colors.ink, marginTop: 3, }}>{value}</Text>
      <Text style={{ color: colors.inkSoft, fontSize: 11, marginTop: 2 }}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { padding: space.lg, paddingTop: 64, paddingBottom: 24, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  heroLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 10, fontFamily: 'Manrope_800ExtraBold', letterSpacing: 0.8 },
  heroAmt: { color: '#fff', fontSize: 42, fontFamily: 'Manrope_800ExtraBold', marginTop: 3 },
  deliveryBadge: { width: 72, height: 72, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  bar: { width: '100%' },
  statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 18, padding: 14, borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)', shadowColor: '#0E2C1F', shadowOpacity: 0.04, shadowRadius: 8, elevation: 1 },
  bonusCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)', shadowColor: '#0E2C1F', shadowOpacity: 0.04, shadowRadius: 8, elevation: 1 },
  bonusIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#EDF5F1', alignItems: 'center', justifyContent: 'center' },
  progressTrack: { height: 8, backgroundColor: '#F2EDE0', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: colors.brand, borderRadius: 4 },
  section: { marginHorizontal: space.lg, marginTop: 12, backgroundColor: '#fff', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)', shadowColor: '#0E2C1F', shadowOpacity: 0.04, shadowRadius: 8, elevation: 1 },
  sectionTitle: { fontFamily: 'Manrope_800ExtraBold', fontSize: 15, color: colors.ink },
  delivRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#F2EDE0' },
  delivIcon: { width: 38, height: 38, borderRadius: 11, backgroundColor: '#EDF5F1', alignItems: 'center', justifyContent: 'center' },
  delivBadge: { backgroundColor: '#D9ECE6', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5, marginTop: 4 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F2EDE0' },
  empty: { paddingVertical: 32, alignItems: 'center' },
  payoutCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
});
