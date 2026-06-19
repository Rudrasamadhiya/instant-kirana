/**
 * SDUI renderers — turn the server's `sections[]` JSON into native UI.
 *
 * Each section is rendered in payload order. Unknown section types render
 * nothing, so an older app build never crashes on a newer server payload.
 * Feature flags (config.features.*) act as remote kill-switches for the
 * banner carousel and category rail.
 */
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Animated, Easing, Image, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { colors, font, pastel, radius, space, type, shadow, withAlpha, gradients, sheen } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import Loader from '../ui/Loader';
import Icon from '../ui/Icon';
import { thumb } from '../ui/Img';
import { useConfig, useFeature } from './useConfig';
import { AdReel } from './AdReel';
import { DEFAULT_AD_CLIPS } from './catalog';
import { POSTERS, POSTER_ASPECT } from './posters';
import { FEST_POSTERS } from './festivalPosters';
import { todaysFestivalBanner } from './occasions';

// Card width = screen minus the home horizontal padding; height keeps the
// poster art's native aspect so nothing important gets cropped.
const POSTER_W = Dimensions.get('window').width - space.lg * 2;
const POSTER_H = Math.round(POSTER_W / POSTER_ASPECT);
import type { SduiSection, GridItem, Banner } from './config';

/** All server-pushed sections, in payload order. */
export function SduiSections() {
  const sections = useConfig(s => s.config.sections);
  if (!sections?.length) return null;
  return (
    <View>
      {sections.map(sec => <RenderSection key={sec.id} section={sec} />)}
    </View>
  );
}

function RenderSection({ section }: { section: SduiSection }) {
  // Remote kill-switches / gradual rollout, evaluated per device.
  const bannersOn = useFeature('banners', true);
  const categoriesOn = useFeature('categories', true);
  switch (section.type) {
    case 'announcement':
      return <Announcement {...section} />;
    case 'bannerCarousel':
      if (!bannersOn) return null;
      return <BannerCarousel banners={section.banners} />;
    case 'categories':
      if (!categoriesOn) return null;
      return <CategoryRail title={section.title} />;
    case 'infoCard':
      return <InfoCard {...section} />;
    case 'countdown':
      return <Countdown {...section} />;
    case 'gridBanners':
      return <GridBanners title={section.title} items={section.items} />;
    case 'videoReel':
      return <AdReel title={section.title} clips={section.clips ?? DEFAULT_AD_CLIPS}
        startMuted={section.startMuted} height={section.height} />;
    case 'webview':
      return <WebSection url={section.url} height={section.height ?? 170} />;
    case 'spacer':
      return <View style={{ height: section.height ?? 12 }} />;
    case 'stores':
      // Stores render natively as the FlatList anchor in Home — no-op here.
      return null;
    default:
      return null;
  }
}

// ── Announcement strip (one-liner, server-coloured, optionally tappable) ─────
function Announcement({ text, emoji, bg, fg, searchQuery }: {
  text: string; emoji?: string; bg?: string; fg?: string; searchQuery?: string;
}) {
  const nav = useNavigation<any>();
  const body = (
    <View style={[styles.announce, { backgroundColor: bg || colors.accentLight }]}>
      {!!emoji && <Text style={{ fontSize: 15 }}>{emoji}</Text>}
      <Text style={[styles.announceTxt, { color: fg || colors.accentDark }]} numberOfLines={2}>{text}</Text>
      {searchQuery ? <Icon name="arrow-right" size={14} color={fg || colors.accentDark} strokeWidth={2.2} /> : null}
    </View>
  );
  if (!searchQuery) return body;
  return (
    <Press onPress={() => nav.navigate('Search', { initialQuery: searchQuery })} haptic="light">
      {body}
    </Press>
  );
}

// ── Info card (tappable promo card) ─────────────────────────────────────────
function InfoCard({ title, sub, emoji, icon, bg, fg, searchQuery }: {
  title: string; sub?: string; emoji?: string; icon?: any; bg?: string; fg?: string; searchQuery?: string;
}) {
  const nav = useNavigation<any>();
  const fgc = fg || colors.brandDark;
  return (
    <Press
      style={[styles.infoCard, { backgroundColor: bg || colors.brandLight }]}
      onPress={() => searchQuery && nav.navigate('Search', { initialQuery: searchQuery })}
      haptic="light">
      {emoji ? <Text style={{ fontSize: 30 }}>{emoji}</Text>
        : icon ? <Icon name={icon} size={26} color={fgc} strokeWidth={1.8} /> : null}
      <View style={{ flex: 1 }}>
        <Text style={[styles.infoTitle, { color: fgc }]}>{title}</Text>
        {!!sub && <Text style={[styles.infoSub, { color: fgc }]}>{sub}</Text>}
      </View>
      {searchQuery ? <Icon name="arrow-right" size={16} color={fgc} strokeWidth={2.2} /> : null}
    </Press>
  );
}

// ── Countdown deal (live ticking timer, breathing accent) ───────────────────
function pad(n: number) { return n < 10 ? '0' + n : String(n); }
function Countdown({ title, sub, until, bg, fg, searchQuery }: {
  title: string; sub?: string; until: string; bg?: string; fg?: string; searchQuery?: string;
}) {
  const nav = useNavigation<any>();
  const target = new Date(until).getTime();
  const [left, setLeft] = useState(() => Math.max(0, target - Date.now()));
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const t = setInterval(() => setLeft(Math.max(0, target - Date.now())), 1000);
    return () => clearInterval(t);
  }, [target]);

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ])).start();
  }, [pulse]);

  if (left <= 0) return null; // deal ended → section disappears

  const totalSec = Math.floor(left / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const cells: [string, number][] = d > 0 ? [['d', d], ['h', h], ['m', m]] : [['h', h], ['m', m], ['s', s]];
  const cardBg = bg || colors.brandDeep;
  const fgc = fg || '#FAF7E8';
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });

  return (
    <Press
      style={[styles.countWrap, { backgroundColor: cardBg }]}
      onPress={() => searchQuery && nav.navigate('Search', { initialQuery: searchQuery })}
      haptic="medium">
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <Icon name="lightning" size={14} color={colors.accent} strokeWidth={2} />
          <Text style={[styles.countTitle, { color: fgc }]} numberOfLines={1}>{title}</Text>
        </View>
        {!!sub && <Text style={[styles.countSub, { color: withAlpha(fgc, 0.75) }]} numberOfLines={1}>{sub}</Text>}
      </View>
      <Animated.View style={{ flexDirection: 'row', gap: 6, transform: [{ scale }] }}>
        {cells.map(([label, val], i) => (
          <View key={i} style={styles.countCell}>
            <Text style={styles.countNum}>{pad(val)}</Text>
            <Text style={styles.countLbl}>{label}</Text>
          </View>
        ))}
      </Animated.View>
    </Press>
  );
}

// ── Grid banners (2-col tappable tiles, staggered fade-in) ──────────────────
function GridBanners({ title, items }: { title?: string; items: GridItem[] }) {
  const nav = useNavigation<any>();
  if (!items?.length) return null;
  return (
    <View style={{ marginTop: 8 }}>
      {!!title && (
        <View style={styles.sectionHead}>
          <Text style={type.h2()}>{title}</Text>
        </View>
      )}
      <View style={styles.grid}>
        {items.map((it, i) => {
          const tint = it.tint ? pastel[it.tint] : null;
          const bg = it.bg || tint?.bg || colors.brandLight;
          const fg = it.fg || tint?.ink || colors.brandDark;
          return (
            <FadeIn key={i} delay={i * 60} style={styles.gridCellWrap}>
              <Press
                style={[styles.gridCell, { backgroundColor: bg }]}
                onPress={() => it.searchQuery && nav.navigate('Search', { initialQuery: it.searchQuery })}
                haptic="light">
                {it.emoji ? <Text style={{ fontSize: 26 }}>{it.emoji}</Text>
                  : it.icon ? <Icon name={it.icon} size={24} color={fg} strokeWidth={1.8} /> : null}
                <Text style={[styles.gridTitle, { color: fg }]} numberOfLines={2}>{it.title}</Text>
                {!!it.sub && <Text style={[styles.gridSub, { color: withAlpha(fg, 0.8) }]} numberOfLines={1}>{it.sub}</Text>}
              </Press>
            </FadeIn>
          );
        })}
      </View>
    </View>
  );
}

// ── Banner carousel (auto-advance, spring slide+fade; server-driven) ────────
export function BannerCarousel({ banners }: { banners?: Banner[] }) {
  const nav = useNavigation<any>();
  const fallback = useConfig(s => s.config.banners);
  const base = banners && banners.length ? banners : fallback;
  // Today's festival poster (from the occasion calendar) leads the carousel.
  const fest = todaysFestivalBanner();
  const list = fest ? [fest as Banner, ...base] : base;
  const v = useRef(new Animated.Value(0)).current;
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (list.length < 2) return;
    const t = setInterval(() => setIdx(i => (i + 1) % list.length), 4000);
    return () => clearInterval(t);
  }, [list.length]);

  useEffect(() => {
    Animated.spring(v, { toValue: idx, friction: 9, tension: 50, useNativeDriver: true }).start();
  }, [idx]);

  if (!list.length) return null;

  return (
    <View style={{ paddingHorizontal: space.lg, marginTop: 16 }}>
      <View style={{ height: POSTER_H, borderRadius: radius.lg, overflow: 'hidden', ...shadow.card }}>
        {list.map((b, i) => {
          const opacity = v.interpolate({ inputRange: [i - 1, i, i + 1], outputRange: [0, 1, 0], extrapolate: 'clamp' });
          const translateX = v.interpolate({ inputRange: [i - 1, i, i + 1], outputRange: [36, 0, -36], extrapolate: 'clamp' });
          const pair = (b.colors && b.colors.length === 2 ? b.colors : gradients.forest) as [string, string];
          const posterSrc = b.image ? { uri: thumb(b.image, POSTER_W * 2) }
            : b.festId ? FEST_POSTERS[b.festId]
            : b.poster ? POSTERS[b.poster] : null;

          // ── Full-bleed designed poster image ──
          if (posterSrc) {
            return (
              <Animated.View key={i} style={[StyleSheet.absoluteFillObject, { opacity, transform: [{ translateX }] }]}>
                <Press style={{ flex: 1 }} haptic="light"
                  onPress={() => b.searchQuery && nav.navigate('Search', { initialQuery: b.searchQuery })}>
                  <Image source={posterSrc} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
                </Press>
              </Animated.View>
            );
          }

          // ── Gradient text card (server text banners / fallback) ──
          return (
            <Animated.View key={i} style={[StyleSheet.absoluteFillObject, { opacity, transform: [{ translateX }] }]}>
              <Press style={{ flex: 1 }} haptic="light"
                onPress={() => b.searchQuery && nav.navigate('Search', { initialQuery: b.searchQuery })}>
                <LinearGradient colors={pair} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.bannerCard}>
                  {/* decorative glow rings */}
                  <View style={styles.bannerRingLg} pointerEvents="none" />
                  <View style={styles.bannerRingSm} pointerEvents="none" />
                  {/* gloss sheen sweep, synced to the active slide */}
                  {i === idx && <Sheen />}

                  <View style={{ flex: 1, zIndex: 1 }}>
                    <View style={styles.bannerTagPill}><Text style={styles.bannerTagTxt}>{b.tag}</Text></View>
                    <Text style={styles.bannerTitle}>{b.title}</Text>
                    {!!b.sub && <Text style={styles.bannerSub}>{b.sub}</Text>}
                    <View style={styles.bannerChips}>
                      <View style={styles.bannerChip}>
                        <Icon name="star-filled" size={10} color={colors.accent} />
                        <Text style={styles.bannerChipTxt}>4.8 · 12k+ orders</Text>
                      </View>
                      {!!b.searchQuery && (
                        <View style={styles.bannerCta}>
                          <Text style={styles.bannerCtaTxt}>Order now</Text>
                          <Icon name="arrow-right" size={12} color={colors.brandDeep} strokeWidth={2.6} />
                        </View>
                      )}
                    </View>
                  </View>
                  <View style={styles.bannerIconWrap}>
                    {b.emoji
                      ? <Text style={{ fontSize: 38 }}>{b.emoji}</Text>
                      : <Icon name={b.icon || 'gift'} size={38} color="rgba(250,247,232,0.92)" strokeWidth={1.5} />}
                  </View>
                </LinearGradient>
              </Press>
            </Animated.View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 }}>
        {list.map((_, i) => (
          <View key={i} style={{
            width: i === idx ? 20 : 6, height: 6, borderRadius: 3,
            backgroundColor: i === idx ? colors.accent : colors.inkLine,
          }} />
        ))}
      </View>
    </View>
  );
}

// Diagonal gloss sweep that travels across a card on a slow loop.
function Sheen() {
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(900),
      Animated.timing(x, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [x]);
  const translateX = x.interpolate({ inputRange: [0, 1], outputRange: [-220, 420] });
  return (
    <Animated.View pointerEvents="none"
      style={[StyleSheet.absoluteFillObject, { transform: [{ translateX }, { rotate: '18deg' }] }]}>
      <LinearGradient colors={sheen.colors as any} start={sheen.start} end={sheen.end}
        style={{ width: 90, height: '220%', marginTop: -40 }} />
    </Animated.View>
  );
}

// ── Category rail (2-row staggered, pastel sage/haldi tiles; server-driven) ─
export function CategoryRail({ title }: { title?: string }) {
  const nav = useNavigation<any>();
  const cats = useConfig(s => s.config.categories);
  if (!cats?.length) return null;
  const half = Math.ceil(cats.length / 2);
  const lanes = [cats.slice(0, half), cats.slice(half)];

  return (
    <View>
      <View style={styles.sectionHead}>
        <Text style={type.h2()}>{title || 'Shop by category'}</Text>
        <Press onPress={() => nav.navigate('Aisles')} haptic="light">
          <Text style={styles.seeAll}>See all →</Text>
        </Press>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: 4 }}>
        <View style={{ gap: 12 }}>
          {lanes.map((lane, li) => (
            <View key={li} style={{ flexDirection: 'row', gap: 10 }}>
              {lane.map((c, i) => {
                const tint = pastel[c.tint] ?? pastel.sage;
                return (
                  <FadeIn key={c.k} delay={(li * half + i) * 22}>
                    <Press style={styles.catCard}
                      onPress={() => nav.navigate('Search', { initialQuery: c.q })} haptic="light">
                      <View style={[styles.catIconWrap, { backgroundColor: tint.bg }]}>
                        <Icon name={c.icon} size={26} color={tint.ink} strokeWidth={1.75} />
                      </View>
                      <Text style={styles.catName} numberOfLines={1}>{c.k.split(' ')[0]}</Text>
                    </Press>
                  </FadeIn>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// ── Dynamic web view (promo / support pages served from the web) ────────────
function WebSection({ url, height }: { url: string; height: number }) {
  const [Web, setWeb] = useState<any>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    import('react-native-webview')
      .then(m => setWeb(() => m.WebView))
      .catch(() => setFailed(true)); // dep missing → section silently hidden
  }, []);

  if (failed) return null;
  return (
    <View style={[styles.webWrap, { height }]}>
      {Web && (
        <Web
          source={{ uri: url }}
          style={{ backgroundColor: 'transparent' }}
          javaScriptEnabled
          domStorageEnabled
          onLoadEnd={() => setLoading(false)}
          onError={() => setFailed(true)}
        />
      )}
      {loading && (
        <View style={styles.webLoading}>
          <Loader size={9} color={colors.brand} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  announce: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginHorizontal: space.lg, marginTop: 16,
    paddingHorizontal: 14, paddingVertical: 11, borderRadius: radius.pill,
  },
  announceTxt: { flex: 1, fontFamily: font.sansBold, fontSize: 12.5 },

  infoCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    marginHorizontal: space.lg, marginTop: 16,
    padding: 16, borderRadius: radius.lg, ...shadow.card,
  },
  infoTitle: { fontFamily: font.sansHeavy, fontSize: 14.5 },
  infoSub: { fontFamily: font.sans, fontSize: 12, marginTop: 2, opacity: 0.85 },

  countWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    marginHorizontal: space.lg, marginTop: 16,
    padding: 16, borderRadius: radius.lg, ...shadow.card,
  },
  countTitle: { fontFamily: font.sansHeavy, fontSize: 14 },
  countSub: { fontFamily: font.sans, fontSize: 11.5, marginTop: 1 },
  countCell: { minWidth: 40, alignItems: 'center', backgroundColor: 'rgba(250,247,232,0.12)', borderRadius: 12, paddingVertical: 6, paddingHorizontal: 6, borderWidth: 1, borderColor: 'rgba(250,247,232,0.18)' },
  countNum: { color: '#FAF7E8', fontFamily: font.sansHeavy, fontSize: 18, fontVariant: ['tabular-nums'] },
  countLbl: { color: 'rgba(250,247,232,0.6)', fontFamily: font.sansHeavy, fontSize: 8, letterSpacing: 1, textTransform: 'uppercase' },

  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: space.lg - 6, marginTop: 8 },
  gridCellWrap: { width: '50%', padding: 6 },
  gridCell: { borderRadius: radius.lg, padding: 16, minHeight: 104, justifyContent: 'flex-end', gap: 6, ...shadow.card },
  gridTitle: { fontFamily: font.sansHeavy, fontSize: 14 },
  gridSub: { fontFamily: font.sans, fontSize: 11.5 },

  bannerCard: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: radius.lg, overflow: 'hidden' },
  bannerIconWrap: { width: 74, height: 74, borderRadius: 22, backgroundColor: 'rgba(250,247,232,0.16)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(250,247,232,0.24)' },
  bannerTagPill: { alignSelf: 'flex-start', backgroundColor: 'rgba(250,247,232,0.16)', borderWidth: 1, borderColor: 'rgba(250,247,232,0.4)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, marginBottom: 7 },
  bannerTagTxt: { color: 'rgba(250,247,232,0.95)', fontSize: 9, fontFamily: 'Manrope_800ExtraBold', letterSpacing: 1.2 },
  bannerTitle: { color: '#FAF7E8', fontFamily: font.display, fontSize: 25 },
  bannerSub: { color: 'rgba(250,247,232,0.78)', fontFamily: 'Manrope_600SemiBold', fontSize: 12, marginTop: 3 },
  bannerChips: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 11 },
  bannerChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(20,28,22,0.28)', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  bannerChipTxt: { color: '#FAF7E8', fontFamily: font.sansHeavy, fontSize: 10 },
  bannerCta: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.accentLight, paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999 },
  bannerCtaTxt: { color: colors.brandDeep, fontFamily: font.sansHeavy, fontSize: 11 },
  bannerRingLg: { position: 'absolute', right: -34, top: -34, width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(250,247,232,0.08)' },
  bannerRingSm: { position: 'absolute', right: 36, bottom: -30, width: 84, height: 84, borderRadius: 42, backgroundColor: 'rgba(250,247,232,0.06)' },

  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: space.lg, marginTop: 24, marginBottom: 12 },
  seeAll: { color: colors.accentDark, fontFamily: 'Manrope_700Bold', fontSize: 12 },

  catCard: { alignItems: 'center', gap: 6, width: 72 },
  catIconWrap: { width: 62, height: 62, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(38,48,42,0.05)' },
  catName: { fontSize: 11, fontFamily: 'Manrope_700Bold', color: colors.ink, textAlign: 'center' },

  webWrap: { marginHorizontal: space.lg, marginTop: 16, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.inkLine, ...shadow.card },
  webLoading: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cardWarm },
});
