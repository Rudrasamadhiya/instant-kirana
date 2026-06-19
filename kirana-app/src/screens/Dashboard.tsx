import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, Alert, Vibration, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../store';
import { storeApi, orderApi, StoreData, OrderData } from '../api/client';
import { connectSocket, disconnectSocket } from '../api/socket';
import { colors, font, type, inr, minsAgo, radius, space, shadow } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import PulseDot from '../ui/PulseDot';
import Icon, { IconName } from '../ui/Icon';
import { Badge, Button, Empty } from '../ui/Kit';

const customerName = (o: OrderData) => o.deliveryAddress?.name || 'Customer';
const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Suprabhat';
  if (h < 17) return 'Namaste';
  return 'Shubh sandhya';
};

export default function Dashboard() {
  const { user, storeId, accessToken, setStoreId } = useApp();
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [store,      setStore]      = useState<StoreData | null>(null);
  const [orders,     setOrders]     = useState<OrderData[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [noStore,    setNoStore]    = useState(false);
  const [tips,       setTips]       = useState<any[]>([]);
  const prevIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    storeApi.get('/campaigns', { params: { audience: 'store' } })
      .then(({ data }) => setTips(data.campaigns ?? []))
      .catch(() => setTips([]));
  }, []);

  const loadStore = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await storeApi.get('/stores/me');
      setStore(data);
      setNoStore(false);
      if (data.id && !storeId) setStoreId(data.id);
      if (data.status && data.status !== 'approved') {
        nav.reset({ index: 0, routes: [{ name: 'VerificationPending' }] });
      }
    } catch (e: any) {
      const status = e?.response?.status;
      if (status === 404 || String(e).includes('404')) setNoStore(true);
    }
  }, [user, storeId]);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setRefreshing(true);
    try {
      const [r1, r2, r3] = await Promise.all([
        orderApi.get('/orders?status=pending'),
        orderApi.get('/orders?status=accepted'),
        orderApi.get('/orders?status=packed'),
      ]);
      const map = new Map<string, OrderData>();
      [...r1.data, ...r2.data, ...r3.data].forEach((o: OrderData) => map.set(o.id, o));
      setOrders(Array.from(map.values()));
    } catch (e) {
      console.warn('orders error:', e);
    } finally { setRefreshing(false); }
  }, [user]);

  useEffect(() => { loadStore(); }, [loadStore]);
  useEffect(() => { loadOrders(); }, [loadOrders]);

  useEffect(() => {
    if (!accessToken || !storeId) return;
    const sock = connectSocket(accessToken, storeId);

    sock.on('order:new', (order: OrderData) => {
      if (prevIds.current.has(order.id)) return;
      prevIds.current.add(order.id);
      setOrders(prev => {
        const m = new Map(prev.map(o => [o.id, o]));
        m.set(order.id, order);
        return Array.from(m.values());
      });
      Vibration.vibrate([0, 400, 200, 400]);
      Alert.alert('🔔 New order!', `${inr(order.totalAmount)} · ${customerName(order)}`, [
        { text: 'Open', onPress: () => nav.navigate('OrderDetail', { orderId: order.id }) },
        { text: 'Dismiss', style: 'cancel' },
      ]);
    });

    sock.on('order:updated', ({ orderId, status }: { orderId: string; status: string }) => {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: status as any } : o));
    });

    return () => { disconnectSocket(); };
  }, [accessToken, storeId]);

  const toggleOpen = async () => {
    if (!store) return;
    const next = !store.isOpen;
    try {
      await storeApi.patch('/stores/me/status', { isOpen: next });
      setStore(s => s ? { ...s, isOpen: next } : s);
    } catch (e: any) {
      Alert.alert('Could not update status', String(e));
    }
  };

  const pending = orders.filter(o => o.status === 'pending');
  const active  = orders.filter(o => ['accepted', 'packed'].includes(o.status));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingBottom: 130 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => { loadStore(); loadOrders(); }}
          tintColor={colors.brand}
        />
      }>

      {/* ── Deep-teal header panel ── */}
      <View style={[styles.hero, { paddingTop: insets.top + 18 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroKicker}>{greeting()} 🙏</Text>
            <Text style={styles.heroName} numberOfLines={1}>{store?.name ?? 'Your dukaan'}</Text>
            {store?.city ? <Text style={styles.heroSub}>{store.city}</Text> : null}
          </View>
          {store?.isOpen && (
            <View style={styles.live}>
              <PulseDot size={6} color={colors.accent} />
              <Text style={styles.liveTxt}>LIVE</Text>
            </View>
          )}
        </View>

        {/* Shop photo — the dukaan front, proudly on the main page */}
        {store?.photoUrl ? (
          <View style={styles.heroPhotoWrap}>
            <Image source={{ uri: store.photoUrl }} style={styles.heroPhoto} />
            <View style={styles.heroPhotoTag}>
              <Icon name="store" size={13} color="#fff" strokeWidth={2.2} />
              <Text style={styles.heroPhotoTagTxt}>Your dukaan</Text>
            </View>
          </View>
        ) : null}

        {store && (
          <Press style={[styles.statusBtn, !store.isOpen && styles.statusBtnClosed]} onPress={toggleOpen} haptic="medium">
            <View style={[styles.indicator, { backgroundColor: store.isOpen ? colors.accent : colors.inkSoft }]} />
            <Text style={styles.statusBtnTxt}>
              {store.isOpen ? 'Shop open · accepting orders' : 'Shop closed · tap to open'}
            </Text>
            <Icon name={store.isOpen ? 'check' : 'clock'} size={16} color={colors.onBrandSoft} />
          </Press>
        )}

        {(store as any)?.verificationStatus === 'pending_review' && (
          <View style={{ marginTop: 10 }}><Badge label="Verification pending" tone="warn" /></View>
        )}
      </View>

      {/* ── No store — register prompt ── */}
      {noStore && (
        <FadeIn>
          <View style={styles.setupCard}>
            <View style={styles.setupGlyph}><Icon name="store" size={34} color={colors.brand} strokeWidth={1.6} /></View>
            <Text style={styles.setupTitle}>Register your dukaan</Text>
            <Text style={styles.setupSub}>
              Add photos, GPS location, GST and FSSAI details to start receiving orders from your neighbourhood.
            </Text>
            <View style={styles.featureRow}>
              {['GPS location', 'Store photos', 'GST & FSSAI', 'Verification'].map(f => (
                <View key={f} style={styles.featureChip}>
                  <Icon name="check" size={12} color={colors.success} strokeWidth={2.4} />
                  <Text style={styles.featureTxt}>{f}</Text>
                </View>
              ))}
            </View>
            <Button title="Register store" icon="arrow-right" onPress={() => nav.navigate('StoreSetup')} style={{ marginTop: 22, alignSelf: 'stretch' }} />
          </View>
        </FadeIn>
      )}

      {/* ── Stats — overlap the hero ── */}
      <View style={{ paddingHorizontal: space.lg, marginTop: store ? -30 : 16, flexDirection: 'row', gap: 10 }}>
        <FadeIn delay={50}  style={{ flex: 1 }}><StatTile label="New" value={String(pending.length)} hot={pending.length > 0} /></FadeIn>
        <FadeIn delay={100} style={{ flex: 1 }}><StatTile label="Active" value={String(active.length)} /></FadeIn>
        <FadeIn delay={150} style={{ flex: 1 }}><StatTile label="Today" value={String(orders.length)} /></FadeIn>
      </View>

      {/* ── Profile incomplete nudge ── */}
      {store && (store.lat == null || store.lng == null || !store.photoUrl) && (
        <FadeIn delay={120}>
          <Press style={styles.completeCard} onPress={() => nav.navigate('EditShop')} haptic="medium">
            <View style={styles.completeIcon}><Icon name="alert" size={18} color={colors.warn} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.completeTitle}>Complete your shop profile</Text>
              <Text style={styles.completeSub}>
                {[
                  (store.lat == null || store.lng == null) && 'Add location so customers find you',
                  !store.photoUrl && 'Add shop photos',
                ].filter(Boolean).join(' · ')}
              </Text>
            </View>
            <Icon name="chevron-right" size={18} color={colors.warn} />
          </Press>
        </FadeIn>
      )}

      {/* ── Quick actions ── */}
      {store && (
        <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: space.lg, marginTop: 14 }}>
          {([
            ['store', 'Shop', 'EditShop'],
            ['bike', 'Riders', 'DeliveryBoys'],
            ['coupon', 'Offers', 'Offers'],
            ['share', 'Posters', 'Marketing'],
          ] as [IconName, string, string][]).map(([icon, label, route], i) => (
            <FadeIn key={route} delay={120 + i * 30} style={{ flex: 1 }}>
              <Press style={styles.quickBtn} onPress={() => nav.navigate(route)} haptic="light">
                <View style={styles.quickIcon}><Icon name={icon} size={20} color={colors.brand} /></View>
                <Text style={styles.quickTxt}>{label}</Text>
              </Press>
            </FadeIn>
          ))}
        </View>
      )}

      {/* ── Tips & sponsored picks ── */}
      {store && tips.length > 0 && (
        <View style={{ paddingHorizontal: space.lg, marginTop: 18, gap: 10 }}>
          {tips.map((tip, i) => (
            <FadeIn key={tip.id ?? i} delay={i * 60}>
              <View style={[styles.tipCard, tip.type === 'sponsored' && styles.tipCardSponsored]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Text style={{ fontSize: 26 }}>{tip.emoji || '💡'}</Text>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                      {!!tip.tag && <Text style={styles.tipTag}>{tip.tag.toUpperCase()}</Text>}
                      {tip.type === 'sponsored' && <Badge label="Sponsored" tone="warn" />}
                    </View>
                    <Text style={styles.tipTitle}>{tip.title}</Text>
                    {!!tip.subtitle && <Text style={styles.tipSub}>{tip.subtitle}</Text>}
                  </View>
                </View>
                {!!tip.items && (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                    {String(tip.items).split(',').map((it: string) => (
                      <Press key={it} style={styles.tipChip} haptic="light" onPress={() => nav.navigate('AddProduct')}>
                        <Icon name="plus" size={11} color={colors.brand} strokeWidth={2.6} />
                        <Text style={styles.tipChipTxt}>{it.trim()}</Text>
                      </Press>
                    ))}
                  </View>
                )}
              </View>
            </FadeIn>
          ))}
        </View>
      )}

      {/* ── Live orders ── */}
      <View style={{ padding: space.lg, gap: 10 }}>
        <View style={styles.rowBetween}>
          <Text style={type.title}>Live orders</Text>
          {pending.length > 0 && (
            <View style={styles.alertPill}>
              <PulseDot size={6} color={colors.accent} />
              <Text style={styles.alertPillTxt}>{pending.length} new</Text>
            </View>
          )}
        </View>

        {[...pending, ...active].length === 0 && (
          <FadeIn delay={60}>
            <View style={styles.emptyCard}>
              <Empty icon="bell" title="You're all caught up" hint="New orders appear here instantly." />
            </View>
          </FadeIn>
        )}

        {[...pending, ...active].map((o, i) => (
          <FadeIn key={o.id} delay={i * 50}>
            <Press style={styles.orderRow} onPress={() => nav.navigate('OrderDetail', { orderId: o.id })} haptic="light">
              <View style={[styles.orderIcon, { backgroundColor: o.status === 'pending' ? colors.accentLight : colors.brandLight }]}>
                <Icon name={o.status === 'pending' ? 'clock' : 'check'} size={20} color={o.status === 'pending' ? colors.accentDark : colors.brand} strokeWidth={2.2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.orderTitle}>#{o.id.slice(-6).toUpperCase()} · {inr(o.totalAmount)}</Text>
                <Text style={styles.orderSub}>
                  {customerName(o)} · {(o.items || []).length} items · {minsAgo(o.createdAt)}
                </Text>
              </View>
              <Badge label={o.status === 'pending' ? 'New' : o.status} tone={o.status === 'pending' ? 'accent' : 'brand'} />
            </Press>
          </FadeIn>
        ))}

        <FadeIn delay={200}>
          <Press style={styles.viewAll} onPress={() => nav.navigate('Tabs', { screen: 'Orders' })} haptic="light">
            <Text style={styles.viewAllTxt}>View all orders</Text>
            <Icon name="arrow-right" size={16} color={colors.brand} strokeWidth={2.2} />
          </Press>
        </FadeIn>
      </View>
    </ScrollView>
  );
}

function StatTile({ label, value, hot }: { label: string; value: string; hot?: boolean }) {
  return (
    <View style={[styles.stat, hot && styles.statHot]}>
      <Text style={[styles.statValue, hot && { color: '#fff' }]}>{value}</Text>
      <Text style={[styles.statLabel, hot && { color: 'rgba(255,255,255,0.8)' }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.brand,
    paddingHorizontal: space.lg, paddingBottom: 56,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  heroKicker: { fontFamily: font.bold, fontSize: 13, color: colors.onBrandSoft, letterSpacing: 0.3 },
  heroName: { fontFamily: font.display, fontSize: 26, color: '#fff', marginTop: 3 },
  heroSub: { fontFamily: font.regular, fontSize: 13, color: colors.onBrandSoft, marginTop: 2 },
  live: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.onBrandFaint, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill },
  liveTxt: { fontFamily: font.heavy, fontSize: 11, letterSpacing: 1, color: '#fff', marginLeft: 6 },
  statusBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18,
    backgroundColor: colors.brandDark, paddingHorizontal: 16, paddingVertical: 13,
    borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  statusBtnClosed: { backgroundColor: 'rgba(0,0,0,0.25)' },
  heroPhotoWrap: { marginTop: 14, borderRadius: 20, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(255,255,255,0.25)' },
  heroPhoto: { width: '100%', height: 120, backgroundColor: 'rgba(255,255,255,0.15)' },
  heroPhotoTag: { position: 'absolute', left: 10, bottom: 10, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(15,84,53,0.75)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  heroPhotoTagTxt: { fontFamily: font.heavy, fontSize: 10.5, color: '#fff', letterSpacing: 0.5 },
  indicator: { width: 10, height: 10, borderRadius: 5 },
  statusBtnTxt: { flex: 1, fontFamily: font.bold, fontSize: 14, color: '#fff' },

  setupCard: {
    margin: space.lg, backgroundColor: colors.card,
    borderRadius: radius.xl, padding: 26, alignItems: 'center',
    borderWidth: 1, borderColor: colors.inkLine, ...shadow.card,
  },
  setupGlyph: { width: 72, height: 72, borderRadius: 24, backgroundColor: colors.brandTint, alignItems: 'center', justifyContent: 'center', marginBottom: 14, transform: [{ rotate: '-4deg' }] },
  setupTitle: { fontFamily: font.display, fontSize: 22, color: colors.ink, textAlign: 'center' },
  setupSub: { fontFamily: font.regular, color: colors.inkMid, marginTop: 8, fontSize: 13.5, textAlign: 'center', lineHeight: 20 },
  featureRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16, justifyContent: 'center' },
  featureChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.successBg, paddingHorizontal: 11, paddingVertical: 6, borderRadius: radius.pill },
  featureTxt: { fontFamily: font.bold, fontSize: 12, color: colors.success },

  stat: { backgroundColor: colors.card, padding: 16, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.inkLine, ...shadow.card },
  statHot: { backgroundColor: colors.accent, borderColor: colors.accent },
  statValue: { fontFamily: font.display, fontSize: 26, color: colors.ink },
  statLabel: { fontFamily: font.bold, fontSize: 12, color: colors.inkSoft, marginTop: 2 },

  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  alertPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.accentLight, paddingHorizontal: 11, paddingVertical: 6, borderRadius: radius.pill },
  alertPillTxt: { fontFamily: font.heavy, fontSize: 12, color: colors.accentDark, marginLeft: 6 },

  emptyCard: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.inkLine },

  orderRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14,
    backgroundColor: colors.card, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.inkLine, ...shadow.card,
  },
  orderIcon: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  orderTitle: { fontFamily: font.heavy, fontSize: 14.5, color: colors.ink },
  orderSub: { fontFamily: font.regular, color: colors.inkMid, fontSize: 12.5, marginTop: 2 },

  viewAll: { flexDirection: 'row', gap: 8, padding: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.brandTint, borderRadius: radius.lg },
  viewAllTxt: { fontFamily: font.heavy, fontSize: 14, color: colors.brand },

  completeCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    marginHorizontal: space.lg, marginTop: 14,
    backgroundColor: colors.warnBg, borderRadius: radius.lg, padding: 14,
    borderWidth: 1, borderColor: '#EBD9AE',
  },
  completeIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.65)', alignItems: 'center', justifyContent: 'center' },
  completeTitle: { fontFamily: font.heavy, color: colors.warn, fontSize: 13.5 },
  completeSub: { fontFamily: font.regular, color: colors.warn, fontSize: 12, marginTop: 2, lineHeight: 16 },

  quickBtn: { backgroundColor: colors.card, borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center', gap: 7, borderWidth: 1, borderColor: colors.inkLine },
  quickIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.brandTint, alignItems: 'center', justifyContent: 'center' },
  quickTxt: { fontFamily: font.bold, fontSize: 12, color: colors.ink },

  tipCard: { backgroundColor: colors.cardWarm, borderRadius: radius.lg, padding: 16, borderWidth: 1, borderColor: colors.inkLine },
  tipCardSponsored: { backgroundColor: colors.warnBg, borderColor: '#EBD9AE' },
  tipTag: { fontFamily: font.heavy, fontSize: 9.5, color: colors.brand, letterSpacing: 0.8 },
  tipTitle: { fontFamily: font.heavy, fontSize: 14.5, color: colors.ink },
  tipSub: { fontFamily: font.regular, color: colors.inkMid, fontSize: 12.5, marginTop: 2, lineHeight: 17 },
  tipChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.card, paddingHorizontal: 11, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1.5, borderColor: colors.brandLight },
  tipChipTxt: { fontFamily: font.bold, fontSize: 11.5, color: colors.brandDark },
});
