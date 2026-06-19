import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api, Order } from '../api/client';
import { useApp } from '../store';
import { getSocket, subscribe } from '../api/socket';
import { colors, inr, minsAgo, space, font, type } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import PulseDot from '../ui/PulseDot';
import Icon, { IconName } from '../ui/Icon';

const STATUS_MAP: Record<string, { bg: string; fg: string; label: string; icon: IconName }> = {
  placed:    { bg: '#F8EDC2', fg: '#A57B14', label: 'New',       icon: 'bell'          },
  accepted:  { bg: '#DCE7D6', fg: '#4D6650', label: 'Accepted',  icon: 'thumbs-up'     },
  packed:    { bg: '#F1EEDA', fg: '#5C6A5E', label: 'Packing',   icon: 'package'       },
  picked:    { bg: '#DCE7D6', fg: '#39503C', label: 'On way',    icon: 'bike'          },
  delivered: { bg: '#DCE7D6', fg: '#4D6650', label: 'Done',      icon: 'check-circle'  },
  cancelled: { bg: '#F8E6E0', fg: '#C25542', label: 'Cancelled', icon: 'close'         },
};

const etaFor = (status: string, idx: number) => {
  const etaMap: Record<string, string> = {
    placed:   'Waiting for store',
    accepted: 'Packing your order',
    packed:   'Rider arriving soon',
    picked:   `~${Math.max(3, 20 - idx * 5)} min away`,
  };
  return etaMap[status] || '';
};

export default function Orders() {
  const { user } = useApp();
  const nav = useNavigation<any>();
  const [orders, setOrders] = useState<Order[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setRefreshing(true);
    try {
      const { data } = await api.get('/orders', { params: { customerId: user.id } });
      const raw: any[] = data.orders ?? data ?? [];
      // Normalise backend entities into the shape this screen renders
      setOrders(raw.map((o: any) => {
        const items = (o.items ?? []).map((i: any) => ({ ...i, qty: i.qty ?? i.quantity ?? 1 }));
        return {
          ...o,
          items,
          status: o.status === 'pending' ? 'placed' : o.status === 'auto_rejected' ? 'cancelled' : o.status,
          total: Number(o.totalAmount ?? o.total ?? 0),
          payment: o.paymentMethod ?? o.payment ?? 'COD',
          placedAt: o.createdAt ?? o.placedAt,
        };
      }));
    } catch {} finally { setRefreshing(false); }
  }, [user]);

  useEffect(() => {
    load();
    if (user) subscribe('customer', user.id);
    const s = getSocket();
    s.on('order:updated', load);
    return () => { s.off('order:updated', load); };
  }, [load, user]);

  const ongoing = orders.filter(o => !['delivered', 'cancelled'].includes(o.status));
  const past    = orders.filter(o =>  ['delivered', 'cancelled'].includes(o.status));
  const totalSpent = past.filter(o => o.status === 'delivered').reduce((a, o) => a + o.total, 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={[{ type: 'header' }, { type: 'ongoing', items: ongoing }, { type: 'past', items: past }] as any[]}
        keyExtractor={(s: any) => s.type}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} tintColor={colors.brand} />}
        contentContainerStyle={{ paddingBottom: 130 }}
        renderItem={({ item: section }: { item: any }) => {
          if (section.type === 'header') {
            return (
              <FadeIn>
                <View style={styles.header}>
                  <Text style={type.eyebrow()}>Your orders</Text>
                  <Text style={styles.headerTitle}>Order history</Text>
                  <View style={styles.headerStats}>
                    <StatBox icon="bag"       label="Total orders" value={String(orders.length)} />
                    <StatBox icon="money"     label="Total spent"  value={inr(totalSpent)} />
                    <StatBox icon="lightning" label="Live"         value={String(ongoing.length)} accent />
                  </View>
                </View>
              </FadeIn>
            );
          }

          if (section.type === 'ongoing') {
            return (
              <View style={{ paddingHorizontal: space.lg, paddingTop: 20 }}>
                <View style={styles.sectionHead}>
                  <Text style={styles.sectionTitle}>Live orders</Text>
                  {section.items.length > 0 && <PulseDot size={6} color={colors.accent} />}
                  <Text style={styles.sectionCount}>{section.items.length}</Text>
                </View>

                {section.items.length === 0 ? (
                  <FadeIn>
                    <View style={styles.emptyCard}>
                      <Icon name="inbox" size={36} color={colors.inkSoft} />
                      <Text style={styles.emptyTitle}>No live orders</Text>
                      <Text style={styles.emptySub}>Your active orders will appear here</Text>
                    </View>
                  </FadeIn>
                ) : (
                  section.items.map((o: Order, i: number) => (
                    <FadeIn key={o.id} delay={i * 50}>
                      <Press style={styles.liveCard} onPress={() => nav.navigate('Track', { orderId: o.id })} haptic="light">
                        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
                          <View style={styles.liveIconWrap}>
                            <Icon name={STATUS_MAP[o.status]?.icon ?? 'package'} size={22} color={STATUS_MAP[o.status]?.fg ?? colors.inkMid} />
                          </View>
                          <View style={{ flex: 1 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                              <Text style={styles.liveOrderId}>{o.id}</Text>
                              <View style={[styles.livePill, { backgroundColor: STATUS_MAP[o.status]?.bg }]}>
                                <PulseDot size={4} color={STATUS_MAP[o.status]?.fg} />
                                <Text style={[styles.livePillTxt, { color: STATUS_MAP[o.status]?.fg }]}>{STATUS_MAP[o.status]?.label}</Text>
                              </View>
                            </View>
                            <Text style={styles.liveEta}>{etaFor(o.status, i)}</Text>
                            <Text style={styles.liveMeta}>
                              {o.items.slice(0, 2).map(it => it.name).join(', ')}{o.items.length > 2 ? ` +${o.items.length - 2} more` : ''}
                            </Text>
                          </View>
                          <View style={{ alignItems: 'flex-end', gap: 4 }}>
                            <Text style={styles.liveTotal}>{inr(o.total)}</Text>
                            <Text style={{ color: colors.brand, fontFamily: 'Manrope_700Bold', fontSize: 12 }}>Track ›</Text>
                          </View>
                        </View>

                        {/* Delivery timeline mini */}
                        <View style={styles.miniTrack}>
                          {['placed', 'accepted', 'packed', 'picked', 'delivered'].map((step, idx) => {
                            const done = ['placed', 'accepted', 'packed', 'picked', 'delivered'].indexOf(o.status) >= idx;
                            return (
                              <React.Fragment key={step}>
                                <View style={[styles.miniDot, done && styles.miniDotOn]} />
                                {idx < 4 && <View style={[styles.miniLine, done && ['placed', 'accepted', 'packed', 'picked', 'delivered'].indexOf(o.status) > idx && styles.miniLineOn]} />}
                              </React.Fragment>
                            );
                          })}
                        </View>
                      </Press>
                    </FadeIn>
                  ))
                )}
              </View>
            );
          }

          // past
          return (
            <View style={{ paddingHorizontal: space.lg, paddingTop: 24 }}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>Past orders</Text>
                <Text style={styles.sectionCount}>{section.items.length}</Text>
              </View>

              {section.items.length === 0 ? (
                <FadeIn>
                  <View style={styles.emptyCard}>
                    <Icon name="receipt" size={36} color={colors.inkSoft} />
                    <Text style={styles.emptyTitle}>No past orders</Text>
                    <Text style={styles.emptySub}>Completed & cancelled orders appear here</Text>
                  </View>
                </FadeIn>
              ) : (
                section.items.map((o: Order, i: number) => {
                  const st = STATUS_MAP[o.status] ?? STATUS_MAP['placed'];
                  return (
                    <FadeIn key={o.id} delay={i * 30}>
                      <Press style={styles.pastRow} onPress={() => nav.navigate('Track', { orderId: o.id })} haptic="light">
                        <View style={[styles.pastIcon, { backgroundColor: st.bg }]}>
                          <Icon name={st.icon} size={18} color={st.fg} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.pastOrderId}>{o.id} · {inr(o.total)}</Text>
                          <Text style={styles.pastMeta}>
                            {o.items.length} item{o.items.length !== 1 ? 's' : ''} · {minsAgo(o.placedAt)} · {o.payment}
                          </Text>
                          <Text style={styles.pastItems} numberOfLines={1}>
                            {o.items.slice(0, 2).map(it => it.name).join(', ')}{o.items.length > 2 ? '…' : ''}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end', gap: 4 }}>
                          <View style={[styles.pastPill, { backgroundColor: st.bg }]}>
                            <Text style={{ color: st.fg, fontSize: 10, fontFamily: 'Manrope_800ExtraBold' }}>{st.label}</Text>
                          </View>
                          <Text style={{ color: colors.inkSoft, fontSize: 16 }}>›</Text>
                        </View>
                      </Press>
                    </FadeIn>
                  );
                })
              )}
            </View>
          );
        }}
      />
    </View>
  );
}

function StatBox({ icon, label, value, accent }: { icon: IconName; label: string; value: string; accent?: boolean }) {
  return (
    <View style={[styles.statBox, accent && styles.statBoxAccent]}>
      <Icon name={icon} size={20} color={accent ? colors.accent : colors.inkMid} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space.lg, paddingTop: 64, paddingBottom: 4 },
  headerTitle: { fontFamily: font.display, color: colors.ink, fontSize: 30, marginTop: 6 },
  headerStats: { flexDirection: 'row', gap: 8, marginTop: 18 },
  statBox: { flex: 1, backgroundColor: colors.cardWarm, borderRadius: 14, padding: 12, alignItems: 'center', gap: 4, borderWidth: 1, borderColor: colors.inkLine },
  statBoxAccent: { backgroundColor: colors.accentLight, borderColor: 'rgba(232,135,14,0.3)' },
  statValue: { color: colors.ink, fontFamily: font.display, fontSize: 17, marginTop: 2 },
  statLabel: { color: colors.inkSoft, fontSize: 9, fontFamily: 'Manrope_800ExtraBold', letterSpacing: 0.8, textTransform: 'uppercase', textAlign: 'center' },

  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontFamily: font.display, fontSize: 18, color: colors.ink, flex: 1, },
  sectionCount: { color: colors.inkMid, fontSize: 13, fontFamily: 'Manrope_700Bold' },

  liveCard: { borderRadius: 18, padding: 14, marginBottom: 10, backgroundColor: colors.brandLight, borderWidth: 1, borderColor: 'rgba(30,91,63,0.18)' },
  liveIconWrap: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.inkLine },
  liveOrderId: { fontFamily: 'Manrope_800ExtraBold', fontSize: 14, color: colors.ink },
  livePill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, gap: 4 },
  livePillTxt: { fontFamily: 'Manrope_800ExtraBold', fontSize: 10 },
  liveEta: { color: colors.brand, fontFamily: 'Manrope_800ExtraBold', fontSize: 13, marginTop: 2 },
  liveMeta: { color: colors.inkMid, fontSize: 12, marginTop: 1 },
  liveTotal: { fontFamily: 'Manrope_800ExtraBold', fontSize: 15, color: colors.ink },
  miniTrack: { flexDirection: 'row', alignItems: 'center', marginTop: 14, paddingHorizontal: 4 },
  miniDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.inkLine },
  miniDotOn: { backgroundColor: colors.brand },
  miniLine: { flex: 1, height: 2, backgroundColor: colors.inkLine, marginHorizontal: 2 },
  miniLineOn: { backgroundColor: colors.brand },

  pastRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, backgroundColor: colors.card, borderRadius: 16, marginBottom: 8, borderWidth: 1, borderColor: colors.inkLine },
  pastIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  pastOrderId: { fontFamily: 'Manrope_800ExtraBold', fontSize: 13, color: colors.ink },
  pastMeta: { color: colors.inkMid, fontSize: 11, marginTop: 2 },
  pastItems: { color: colors.inkSoft, fontSize: 11, marginTop: 1 },
  pastPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },

  emptyCard: { backgroundColor: colors.cardWarm, borderRadius: 18, padding: 28, alignItems: 'center', borderWidth: 1, borderColor: colors.inkLine, marginBottom: 12 },
  emptyTitle: { fontFamily: font.display, fontSize: 16, color: colors.ink, marginTop: 10 },
  emptySub: { color: colors.inkMid, fontSize: 12, marginTop: 4, textAlign: 'center' },
});
