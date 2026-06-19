import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { orderApi, OrderData } from '../api/client';
import { useApp } from '../store';
import { colors, font, inr, minsAgo, radius, space, shadow } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import Icon from '../ui/Icon';
import { Empty } from '../ui/Kit';

type Filter = 'all' | 'today' | 'delivered' | 'cancelled';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all',       label: 'All' },
  { key: 'today',     label: 'Today' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

const isToday = (iso: string) => {
  const d = new Date(iso); const now = new Date();
  return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
};

const statusColor = (s: string) => {
  if (s === 'delivered') return { bg: colors.successBg, fg: colors.success };
  if (s === 'cancelled') return { bg: colors.dangerBg, fg: colors.danger };
  if (s === 'packed')    return { bg: colors.brandLight, fg: colors.brandDark };
  if (s === 'accepted')  return { bg: colors.brandTint, fg: colors.brand };
  return { bg: colors.accentLight, fg: colors.accentDark };
};

const statusLabel = (s: string) => (
  { pending: 'New', accepted: 'Accepted', packed: 'Ready', delivered: 'Delivered', cancelled: 'Cancelled' }[s] || s
);

const customerName = (o: OrderData) => o.deliveryAddress?.name || 'Customer';

export default function History() {
  const { user } = useApp();
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [r, setR] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setR(true);
    try {
      const { data } = await orderApi.get('/orders/history');
      setOrders(Array.isArray(data) ? data : []);
    } catch (e) {
      console.warn('history error:', e);
    } finally { setR(false); }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const filtered = orders.filter(o => {
    if (filter === 'today')     return isToday(o.createdAt);
    if (filter === 'delivered') return o.status === 'delivered';
    if (filter === 'cancelled') return o.status === 'cancelled';
    return true;
  });

  const totalRevenue   = orders.filter(o => o.status === 'delivered').reduce((a, o) => a + o.totalAmount * 0.85, 0);
  const todayRevenue   = orders.filter(o => o.status === 'delivered' && isToday(o.createdAt)).reduce((a, o) => a + o.totalAmount * 0.85, 0);
  const deliveredCount = orders.filter(o => o.status === 'delivered').length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* ── Earnings header ── */}
      <FadeIn>
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <Text style={styles.headerKicker}>Total earnings</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
            <Text style={styles.headerAmt}>{inr(Math.round(totalRevenue))}</Text>
            <Text style={styles.headerMeta}>from {deliveredCount} orders</Text>
          </View>
          <View style={styles.todayRow}>
            <View style={styles.todayBox}>
              <Text style={styles.todayLabel}>TODAY</Text>
              <Text style={styles.todayAmt}>{inr(Math.round(todayRevenue))}</Text>
            </View>
            <View style={styles.todayBox}>
              <Text style={styles.todayLabel}>TODAY'S ORDERS</Text>
              <Text style={styles.todayAmt}>{orders.filter(o => isToday(o.createdAt)).length}</Text>
            </View>
          </View>
        </View>
      </FadeIn>

      {/* ── Filters ── */}
      <View style={styles.filterBar}>
        {FILTERS.map(f => (
          <Press key={f.key} style={[styles.filterChip, filter === f.key && styles.filterChipOn]} onPress={() => setFilter(f.key)} haptic="light">
            <Text style={[styles.filterTxt, filter === f.key && styles.filterTxtOn]}>{f.label}</Text>
          </Press>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={o => o.id}
        contentContainerStyle={{ padding: space.lg, gap: 10, paddingBottom: 130 }}
        refreshControl={<RefreshControl refreshing={r} onRefresh={load} tintColor={colors.brand} />}
        ListEmptyComponent={
          <FadeIn>
            <Empty
              icon="receipt"
              title="No orders here"
              hint={filter !== 'all' ? 'Try a different filter.' : 'Orders will appear as customers place them.'}
            />
          </FadeIn>
        }
        renderItem={({ item: o, index }) => {
          const sc = statusColor(o.status);
          return (
            <FadeIn delay={index * 30}>
              <Press style={styles.row} onPress={() => nav.navigate('OrderDetail', { orderId: o.id })} haptic="light">
                <View style={[styles.icon, { backgroundColor: sc.bg }]}>
                  <Icon
                    name={o.status === 'delivered' ? 'check' : o.status === 'cancelled' ? 'close' : 'clock'}
                    size={19} color={sc.fg} strokeWidth={2.2}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={styles.orderId}>#{o.id.slice(-6).toUpperCase()}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
                      <Text style={{ color: sc.fg, fontSize: 9.5, fontFamily: font.heavy, letterSpacing: 0.4 }}>
                        {statusLabel(o.status).toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.orderSub}>{customerName(o)} · {minsAgo(o.createdAt)}</Text>
                  {o.status === 'delivered' && (
                    <Text style={styles.credited}>₹{Math.round(o.totalAmount * 0.85)} credited</Text>
                  )}
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Text style={styles.orderAmt}>{inr(o.totalAmount)}</Text>
                  <Icon name="chevron-right" size={16} color={colors.inkSoft} />
                </View>
              </Press>
            </FadeIn>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.brand,
    paddingHorizontal: space.lg, paddingBottom: 22,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  headerKicker: { fontFamily: font.bold, fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase', color: colors.onBrandSoft },
  headerAmt: { fontFamily: font.display, fontSize: 38, color: '#fff', marginTop: 4 },
  headerMeta: { fontFamily: font.regular, color: colors.onBrandSoft, fontSize: 12.5, marginBottom: 7 },
  todayRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  todayBox: { flex: 1, backgroundColor: colors.onBrandFaint, borderRadius: radius.lg, padding: 13, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  todayLabel: { fontFamily: font.heavy, color: colors.onBrandSoft, fontSize: 9, letterSpacing: 1 },
  todayAmt: { fontFamily: font.display, color: '#fff', fontSize: 20, marginTop: 3 },

  filterBar: { flexDirection: 'row', gap: 8, paddingHorizontal: space.lg, paddingVertical: 14 },
  filterChip: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.inkLine },
  filterChipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  filterTxt: { fontFamily: font.bold, fontSize: 12.5, color: colors.inkMid },
  filterTxtOn: { color: '#fff' },

  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.card, borderRadius: radius.lg, padding: 14,
    borderWidth: 1, borderColor: colors.inkLine, ...shadow.card,
  },
  icon: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  orderId: { fontFamily: font.heavy, fontSize: 13.5, color: colors.ink },
  orderSub: { fontFamily: font.regular, color: colors.inkMid, fontSize: 12, marginTop: 2 },
  credited: { fontFamily: font.bold, color: colors.success, fontSize: 11.5, marginTop: 2 },
  orderAmt: { fontFamily: font.display, fontSize: 16, color: colors.ink },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
});
