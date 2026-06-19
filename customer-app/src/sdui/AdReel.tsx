/**
 * AdReel — story-style video ad reel (server-driven, SDUI `videoReel` section).
 *
 * Plays a short sequence of 4–5 ad clips WITH SOUND, Instagram/Blinkit-story
 * style: segmented progress bars up top, tap-left / tap-right to skip, tap
 * centre to pause, a mute toggle, and a CTA that deep-links into Search.
 *
 * GRACEFUL FALLBACK: the native `expo-video` module is loaded with a guarded
 * require(). If the dev client hasn't been rebuilt with it yet, the section
 * degrades to a static poster card (still tappable) instead of crashing — so
 * the app keeps working before the next native build.
 */
import React, { useEffect, useRef, useState, useMemo } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { colors, font, radius, space, withAlpha, scrim, gradients } from '../theme';
import Press from '../ui/Press';
import Icon from '../ui/Icon';
import Img from '../ui/Img';
import Loader from '../ui/Loader';
import { useApp } from '../store';
import { getAdCopy, AD_HEADING } from '../i18n/ads';
import type { LangCode } from '../i18n/translations';
import type { AdClip } from './config';

/** Merge a clip's English fallback with localized copy for the active language. */
function localizeClip(clip: AdClip, lang: LangCode): AdClip {
  if (!clip.id) return clip;
  const c = getAdCopy(lang, clip.id);
  return { ...clip, brand: c.brand, tag: c.tag, title: c.title, sub: c.sub, cta: c.cta };
}

// Guarded native module load — never throws if the build lacks expo-video.
let ExpoVideo: any = null;
try { ExpoVideo = require('expo-video'); } catch { /* not in this build */ }

const REEL_H = 380;

export function AdReel({ title, clips, startMuted = false, height = REEL_H }: {
  title?: string; clips?: AdClip[]; startMuted?: boolean; height?: number;
}) {
  const lang = useApp(s => s.language) as LangCode;
  const localized = useMemo(() => (clips ?? []).map(c => localizeClip(c, lang)), [clips, lang]);
  if (!localized.length) return null;
  const hasVideo = !!(ExpoVideo?.useVideoPlayer && ExpoVideo?.VideoView);
  const heading = title || AD_HEADING[lang] || AD_HEADING.en;
  return (
    <View style={{ marginTop: 24 }}>
      {!!heading && (
        <View style={styles.head}>
          <Icon name="sparkle" size={15} color={colors.accent} />
          <Text style={styles.headTxt}>{heading}</Text>
        </View>
      )}
      {hasVideo
        ? <VideoReel clips={localized} startMuted={startMuted} height={height} />
        : <PosterFallback clip={localized[0]} height={height} />}
    </View>
  );
}

// ── Live video reel ─────────────────────────────────────────────────────────
function VideoReel({ clips, startMuted, height }: { clips: AdClip[]; startMuted: boolean; height: number }) {
  const nav = useNavigation<any>();
  const { useVideoPlayer, VideoView } = ExpoVideo;
  const [idx, setIdx] = useState(0);
  const [muted, setMuted] = useState(startMuted);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1 for the active clip
  const [buffering, setBuffering] = useState(true);
  const clip = clips[idx];

  const player = useVideoPlayer(clip.uri, (p: any) => {
    p.loop = false;
    p.muted = startMuted;
    p.timeUpdateEventInterval = 0.2;
    p.play();
  });

  // Swap source when the active clip changes.
  useEffect(() => {
    if (!player) return;
    try {
      player.replace(clip.uri);
      player.currentTime = 0;
      player.muted = muted;
      if (!paused) player.play();
      setProgress(0);
      setBuffering(true);
    } catch { /* player released */ }
  }, [idx]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (player) try { player.muted = muted; } catch {} }, [muted]); // eslint-disable-line

  // Progress + auto-advance loop (polling keeps it version-agnostic).
  useEffect(() => {
    const t = setInterval(() => {
      try {
        const dur = player?.duration || 0;
        const cur = player?.currentTime || 0;
        if (dur > 0) {
          const r = Math.min(1, cur / dur);
          setProgress(r);
          if (cur > 0) setBuffering(false);
          if (r >= 0.995) advance();
        }
      } catch { /* released */ }
    }, 120);
    return () => clearInterval(t);
  }, [idx, paused]); // eslint-disable-line react-hooks/exhaustive-deps

  function advance() { setIdx(i => (i + 1) % clips.length); }
  function back() { setIdx(i => (i - 1 + clips.length) % clips.length); }
  function togglePlay() {
    setPaused(p => {
      const next = !p;
      try { next ? player.pause() : player.play(); } catch {}
      return next;
    });
  }

  const grad = clip.tint && gradients[clip.tint] ? gradients[clip.tint] : gradients.dawn;

  return (
    <View style={[styles.reel, { height }]}>
      <VideoView
        style={StyleSheet.absoluteFill}
        player={player}
        contentFit="cover"
        nativeControls={false}
        allowsPictureInPicture={false}
      />
      {/* warm brand scrim so white copy stays readable over any frame */}
      <LinearGradient colors={scrim} style={StyleSheet.absoluteFill} pointerEvents="none" />

      {/* buffering — branded dot loader over a soft veil */}
      {buffering && (
        <View style={styles.buffer} pointerEvents="none">
          <Loader size={9} color="#FAF7E8" />
        </View>
      )}

      {/* tap zones: left=prev, centre=play/pause, right=next */}
      <View style={StyleSheet.absoluteFill}>
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <Press style={styles.tapZone} haptic={false} onPress={back} />
          <Press style={[styles.tapZone, { flex: 1.4 }]} haptic="light" onPress={togglePlay} />
          <Press style={styles.tapZone} haptic={false} onPress={advance} />
        </View>
      </View>

      {/* segmented progress bars */}
      <View style={styles.bars}>
        {clips.map((_, i) => (
          <View key={i} style={styles.barTrack}>
            <View style={[styles.barFill, {
              width: i < idx ? '100%' : i === idx ? `${Math.round(progress * 100)}%` : '0%',
            }]} />
          </View>
        ))}
      </View>

      {/* sponsored chip + mute toggle */}
      <View style={styles.topRow} pointerEvents="box-none">
        <View style={styles.sponsorPill}>
          <Icon name="flame" size={11} color={colors.accent} />
          <Text style={styles.sponsorTxt}>{clip.brand || 'SPONSORED'}</Text>
        </View>
        <Press style={styles.muteBtn} haptic="light" onPress={() => setMuted(m => !m)}>
          <Icon name={muted ? 'volume-off' : 'volume-on'} size={16} color="#FAF7E8" strokeWidth={2} />
        </Press>
      </View>

      {/* paused affordance */}
      {paused && (
        <View style={styles.pausedBadge} pointerEvents="none">
          <Icon name="play-filled" size={26} color="#FAF7E8" />
        </View>
      )}

      {/* caption + CTA */}
      <View style={styles.caption} pointerEvents="box-none">
        {!!clip.tag && (
          <View style={[styles.tagPill, { backgroundColor: withAlpha(colors.accent, 0.95) }]}>
            <Text style={styles.tagTxt}>{clip.tag}</Text>
          </View>
        )}
        <Text style={styles.title} numberOfLines={2}>{clip.title}</Text>
        {!!clip.sub && <Text style={styles.sub} numberOfLines={2}>{clip.sub}</Text>}
        <Press
          style={styles.cta}
          haptic="medium"
          onPress={() => clip.searchQuery && nav.navigate('Search', { initialQuery: clip.searchQuery })}>
          <LinearGradient colors={grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.ctaGrad}>
            <Text style={styles.ctaTxt}>{clip.cta || 'Shop now'}</Text>
            <Icon name="arrow-right" size={15} color="#FFFDF3" strokeWidth={2.4} />
          </LinearGradient>
        </Press>
      </View>
    </View>
  );
}

// ── Static fallback when expo-video isn't in the build ──────────────────────
function PosterFallback({ clip, height }: { clip: AdClip; height: number }) {
  const nav = useNavigation<any>();
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ])).start();
  }, [pulse]);
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  const grad = clip.tint && gradients[clip.tint] ? gradients[clip.tint] : gradients.dawn;

  return (
    <Press
      style={[styles.reel, { height }]}
      haptic="light"
      onPress={() => clip.searchQuery && nav.navigate('Search', { initialQuery: clip.searchQuery })}>
      {clip.poster
        ? <Img uri={clip.poster} width={720} style={StyleSheet.absoluteFill as any} />
        : <LinearGradient colors={grad} style={StyleSheet.absoluteFill} />}
      <LinearGradient colors={scrim} style={StyleSheet.absoluteFill} pointerEvents="none" />
      <Animated.View style={[styles.playOrb, { transform: [{ scale }] }]}>
        <Icon name="play-filled" size={28} color={colors.brandDeep} />
      </Animated.View>
      <View style={styles.caption}>
        {!!clip.tag && (
          <View style={[styles.tagPill, { backgroundColor: withAlpha(colors.accent, 0.95) }]}>
            <Text style={styles.tagTxt}>{clip.tag}</Text>
          </View>
        )}
        <Text style={styles.title} numberOfLines={2}>{clip.title}</Text>
        {!!clip.sub && <Text style={styles.sub} numberOfLines={2}>{clip.sub}</Text>}
      </View>
    </Press>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: space.lg, marginBottom: 12 },
  headTxt: { fontFamily: font.display, fontSize: 18, color: colors.ink },

  reel: {
    marginHorizontal: space.lg, borderRadius: radius.lg, overflow: 'hidden',
    backgroundColor: colors.brandDeep, justifyContent: 'flex-end',
  },
  tapZone: { flex: 1 },

  bars: { position: 'absolute', top: 12, left: 12, right: 12, flexDirection: 'row', gap: 5 },
  barTrack: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(250,247,232,0.32)', overflow: 'hidden' },
  barFill: { height: 3, borderRadius: 2, backgroundColor: '#FAF7E8' },

  topRow: { position: 'absolute', top: 26, left: 12, right: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sponsorPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(20,28,22,0.42)', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(250,247,232,0.2)' },
  sponsorTxt: { color: '#FAF7E8', fontFamily: font.sansHeavy, fontSize: 9, letterSpacing: 1 },
  muteBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(20,28,22,0.42)', borderWidth: 1, borderColor: 'rgba(250,247,232,0.2)' },

  buffer: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  pausedBadge: { position: 'absolute', top: '46%', alignSelf: 'center', width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(20,28,22,0.5)', alignItems: 'center', justifyContent: 'center' },
  playOrb: { position: 'absolute', top: '42%', alignSelf: 'center', width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(250,247,232,0.92)', alignItems: 'center', justifyContent: 'center' },

  caption: { padding: 18, paddingBottom: 20, gap: 7 },
  tagPill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  tagTxt: { color: colors.brandDeep, fontFamily: font.sansHeavy, fontSize: 10, letterSpacing: 1 },
  title: { color: '#FAF7E8', fontFamily: font.display, fontSize: 25, lineHeight: 29 },
  sub: { color: 'rgba(250,247,232,0.82)', fontFamily: font.sans, fontSize: 13 },
  cta: { alignSelf: 'flex-start', marginTop: 8, borderRadius: 999, overflow: 'hidden' },
  ctaGrad: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 18, paddingVertical: 11 },
  ctaTxt: { color: '#FFFDF3', fontFamily: font.sansHeavy, fontSize: 13.5 },
});
