/**
 * VerificationPending.tsx — shown after store registration until the admin
 * approves the shop. Displays everything the owner submitted (read-only),
 * a live "waiting for verification" indicator, and auto-advances to the
 * normal dashboard the moment the admin approves.
 *
 * If the admin rejects, the reason is shown with an "Edit & Resubmit" button.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, RefreshControl, Animated, Easing,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { storeApi, StoreData } from '../api/client';
import { useApp } from '../store';
import { colors, font, radius, space, shadow } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import PulseDot from '../ui/PulseDot';

const POLL_MS = 15000;

export default function VerificationPending() {
  const nav = useNavigation<any>();
  const { logout, setStoreId } = useApp();
  const [store, setStore] = useState<StoreData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const spin = useRef(new Animated.Value(0)).current;

  // Slow rotating dial animation for the waiting card
  useEffect(() => {
    Animated.loop(
      Animated.timing(spin, {
        toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: true,
      }),
    ).start();
  }, [spin]);

  const load = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const { data } = await storeApi.get('/stores/me');
      setStore(data);
      if (data?.id) setStoreId(data.id);
      if (data?.status === 'approved') {
        nav.reset({ index: 0, routes: [{ name: 'Tabs' }] });
      }
    } catch { /* keep showing last known state */ }
    finally { if (manual) setRefreshing(false); }
  }, [nav, setStoreId]);

  useEffect(() => {
    load();
    const id = setInterval(() => load(), POLL_MS);
    return () => clearInterval(id);
  }, [load]);

  const rejected = store?.status === 'rejected';
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingBottom: 60 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.brand} />
      }>

      {/* ── Status banner ── */}
      <View style={[s.hero, { backgroundColor: rejected ? colors.danger : colors.brand }]}>
        {!rejected ? (
          <>
            <Animated.View style={[s.dial, { transform: [{ rotate }] }]}>
              <View style={s.dialDot} />
            </Animated.View>
            <Text style={s.heroTitle}>Waiting for verification</Text>
            <Text style={s.heroSub}>
              Our team is reviewing your shop details. This usually takes 24–48 hours.
              You'll get full access to your dashboard the moment it's approved.
            </Text>
            <View style={s.liveRow}>
              <PulseDot size={8} color="#fff" />
              <Text style={s.liveTxt}>Checking automatically — no need to do anything</Text>
            </View>
          </>
        ) : (
          <>
            <Text style={{ fontSize: 40 }}>❌</Text>
            <Text style={s.heroTitle}>Verification rejected</Text>
            <Text style={s.heroSub}>
              {store?.rejectReason || 'Some details need to be corrected.'}
            </Text>
            <Press style={s.fixBtn} onPress={() => nav.navigate('EditShop')} haptic="medium">
              <Text style={{ color: colors.danger, fontFamily: font.heavy }}>Fix details & resubmit →</Text>
            </Press>
          </>
        )}
      </View>

      {/* ── Submitted details (read-only) ── */}
      {store && (
        <View style={{ padding: space.lg, gap: 14 }}>
          <FadeIn>
            <Text style={s.h2}>Your submitted details</Text>
          </FadeIn>

          {store.photoUrl ? (
            <FadeIn delay={40}>
              <Image source={{ uri: store.photoUrl }} style={s.banner} />
            </FadeIn>
          ) : null}

          <FadeIn delay={80}>
            <Card title="🏪 Shop">
              <Row k="Shop name" v={store.name} />
              <Row k="Owner" v={store.ownerName} />
              <Row k="Phone" v={store.phone} />
              <Row k="Category" v={store.category} />
            </Card>
          </FadeIn>

          <FadeIn delay={120}>
            <Card title="📍 Location">
              <Row k="Address" v={store.address} />
              <Row k="Area" v={store.locality} />
              <Row k="Landmark" v={store.landmark} />
              <Row k="City" v={[store.city, store.state].filter(Boolean).join(', ')} />
              <Row k="Pincode" v={store.pincode} />
              <Row k="GPS" v={store.lat != null && store.lng != null
                ? `${Number(store.lat).toFixed(4)}, ${Number(store.lng).toFixed(4)} ✓`
                : 'Not set'} />
            </Card>
          </FadeIn>

          <FadeIn delay={160}>
            <Card title="📷 Photos">
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                {(store.storePhotos?.length ? store.storePhotos : [store.photoUrl]).filter(Boolean).map((p, i) => (
                  <Image key={i} source={{ uri: p! }} style={s.thumb} />
                ))}
                {!store.photoUrl && !store.storePhotos?.length && (
                  <Text style={s.muted}>No photos uploaded</Text>
                )}
              </View>
            </Card>
          </FadeIn>

          <FadeIn delay={200}>
            <Card title="📋 Documents">
              <Row k="GST" v={store.gstNumber || 'Not provided'} />
              <Row k="FSSAI" v={store.fssaiLicense || 'Not provided'} />
            </Card>
          </FadeIn>

          <FadeIn delay={240}>
            <Press style={s.editBtn} onPress={() => nav.navigate('EditShop')} haptic="light">
              <Text style={{ fontFamily: font.heavy, color: colors.brand }}>Edit shop details</Text>
            </Press>
          </FadeIn>

          <Press style={s.logoutBtn} onPress={logout} haptic="light">
            <Text style={{ color: colors.danger, fontFamily: font.bold }}>Logout</Text>
          </Press>
        </View>
      )}
    </ScrollView>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={s.card}>
      <Text style={s.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ k, v }: { k: string; v?: string | null }) {
  if (!v) return null;
  return (
    <View style={s.row}>
      <Text style={s.rowK}>{k}</Text>
      <Text style={s.rowV} numberOfLines={2}>{v}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { padding: 28, paddingTop: 70, alignItems: 'center' },
  dial: {
    width: 56, height: 56, borderRadius: 28, borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.35)', borderTopColor: '#fff',
    alignItems: 'center', justifyContent: 'flex-start', marginBottom: 16,
  },
  dialDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff', marginTop: -4 },
  heroTitle: { color: '#fff', fontFamily: font.display, fontSize: 24, textAlign: 'center' },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontFamily: font.regular, marginTop: 10, textAlign: 'center', lineHeight: 20, fontSize: 13.5 },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18, backgroundColor: 'rgba(0,0,0,0.18)', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999 },
  liveTxt: { color: '#fff', fontSize: 12, fontFamily: font.bold },
  fixBtn: { marginTop: 18, backgroundColor: '#fff', paddingHorizontal: 22, paddingVertical: 13, borderRadius: 999 },

  h2: { fontFamily: font.display, fontSize: 20, color: colors.ink },
  banner: { width: '100%', height: 150, borderRadius: radius.lg, backgroundColor: colors.inkLine },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, borderWidth: 1, borderColor: colors.inkLine, ...shadow.card },
  cardTitle: { fontFamily: font.heavy, fontSize: 14, marginBottom: 8, color: colors.ink },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, gap: 12 },
  rowK: { fontFamily: font.regular, color: colors.inkMid, fontSize: 13 },
  rowV: { fontFamily: font.bold, fontSize: 13, color: colors.ink, flexShrink: 1, textAlign: 'right' },
  thumb: { width: 72, height: 72, borderRadius: radius.md, backgroundColor: colors.inkLine },
  muted: { fontFamily: font.regular, color: colors.inkMid, fontSize: 13 },
  editBtn: { padding: 14, alignItems: 'center', backgroundColor: colors.card, borderRadius: 999, borderWidth: 1.5, borderColor: colors.brand },
  logoutBtn: { padding: 12, alignItems: 'center', marginTop: 6 },
});
