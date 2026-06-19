/**
 * Marketing.tsx — the poster & video studio for every shop.
 *
 * Canva-style: pick a premade template (posters + animated videos), swap the
 * colour palette, switch language (English / हिंदी), edit every line of text,
 * pick a size — the design auto-fills the shop's name, photo, area & phone —
 * then share straight to WhatsApp.
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, Alert, TextInput, Animated,
  ActivityIndicator, TouchableOpacity, useWindowDimensions, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { storeApi, StoreData } from '../api/client';
import { colors, font, space } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import {
  Lang, LANGS, TplText, TPL_TEXT, getTplText, festivalText,
  FESTIVALS, FEST_PALETTES, occasionToday,
} from '../i18n/posterLocale';

// ─── Palettes — every template can wear any of these ────────────────────────
type Palette = { id: string; name: string; c1: string; c2: string; tone: 'light' | 'dark'; accent: string };
const PALETTES: Palette[] = [
  { id: 'mint',     name: 'Mint',     c1: '#DCF3E5', c2: '#BFE7D0', tone: 'dark',  accent: '#0F5435' },
  { id: 'peach',    name: 'Peach',    c1: '#FFE8D9', c2: '#FFD2B3', tone: 'dark',  accent: '#8A3D10' },
  { id: 'butter',   name: 'Butter',   c1: '#FDF3D1', c2: '#F9E4A4', tone: 'dark',  accent: '#7A5A05' },
  { id: 'lilac',    name: 'Lilac',    c1: '#EDE7FB', c2: '#D8CBF4', tone: 'dark',  accent: '#4A2F86' },
  { id: 'sky',      name: 'Sky',      c1: '#DFF1FA', c2: '#BCE2F4', tone: 'dark',  accent: '#0E4D6E' },
  { id: 'rose',     name: 'Rose',     c1: '#FBE5EC', c2: '#F4C5D4', tone: 'dark',  accent: '#8C2B49' },
  { id: 'forest',   name: 'Forest',   c1: '#1C7A4D', c2: '#0F5435', tone: 'light', accent: '#F4A340' },
  { id: 'saffron',  name: 'Saffron',  c1: '#F4A340', c2: '#D87F12', tone: 'light', accent: '#0F5435' },
  { id: 'midnight', name: 'Midnight', c1: '#22312B', c2: '#101B16', tone: 'light', accent: '#F4A340' },
  ...FEST_PALETTES, // Diwali, Holi, Eid festive skins
];

// ─── Templates ───────────────────────────────────────────────────────────────
// (Lang, TplText now come from ../i18n/posterLocale — all 11 languages.)
// Built-in template copy lives in TPL_TEXT; only remote/admin templates carry
// inline `text`. Festival templates (fest: true) resolve via festivalText().
type Template = {
  id: string; name: string; emoji: string;
  layout: 'classic' | 'stamp' | 'split' | 'minimal';
  palette: string; // default palette id
  text?: Partial<Record<Lang, TplText>>;
  fest?: boolean;
};

const TEMPLATES: Template[] = [
  {
    id: 'announce', name: 'Now Online', emoji: '📣', layout: 'stamp', palette: 'forest',
    text: {
      en: { badge: 'WE ARE NOW ONLINE', headline: '{shop} is now ONLINE!', subline: 'Order from home — delivered in 30 minutes' },
      hi: { badge: 'अब ऑनलाइन', headline: '{shop} अब ऑनलाइन है!', subline: 'घर बैठे ऑर्डर करें — 30 मिनट में डिलीवरी' },
    },
  },
  {
    id: 'offer', name: 'Big Offer', emoji: '🏷️', layout: 'split', palette: 'peach',
    text: {
      en: { badge: 'THIS WEEK ONLY', headline: 'FLAT 20% OFF', subline: 'Big savings on groceries at {shop}' },
      hi: { badge: 'सिर्फ़ इस हफ़्ते', headline: '20% की छूट', subline: '{shop} पर किराने में बड़ी बचत' },
    },
  },
  {
    id: 'festive', name: 'Festive', emoji: '🪔', layout: 'classic', palette: 'saffron',
    text: {
      en: { badge: 'FESTIVE SPECIAL', headline: 'Festive offers at {shop}!', subline: 'Fresh stock · best prices · free delivery' },
      hi: { badge: 'त्योहार स्पेशल', headline: '{shop} पर त्योहार के ऑफ़र!', subline: 'ताज़ा स्टॉक · सही दाम · फ्री डिलीवरी' },
    },
  },
  {
    id: 'delivery', name: 'Free Delivery', emoji: '🛵', layout: 'minimal', palette: 'mint',
    text: {
      en: { badge: 'FREE DELIVERY', headline: 'Free home delivery!', subline: 'On orders above ₹199 from {shop}' },
      hi: { badge: 'फ्री डिलीवरी', headline: 'घर तक मुफ़्त डिलीवरी!', subline: '{shop} से ₹199 से ऊपर के ऑर्डर पर' },
    },
  },
  {
    id: 'fresh', name: 'Fresh Today', emoji: '🥬', layout: 'classic', palette: 'sky',
    text: {
      en: { badge: 'FRESH TODAY', headline: 'Fresh stock has arrived!', subline: 'Vegetables · fruits · dairy at {shop}' },
      hi: { badge: 'आज ताज़ा', headline: 'ताज़ा स्टॉक आ गया है!', subline: '{shop} पर सब्ज़ियाँ · फल · डेयरी' },
    },
  },
  {
    id: 'timing', name: 'Open Hours', emoji: '🕘', layout: 'minimal', palette: 'lilac',
    text: {
      en: { badge: 'OPEN DAILY', headline: 'Open 7 AM – 11 PM', subline: '{shop} · order anytime on Instant Kirana' },
      hi: { badge: 'रोज़ खुला', headline: 'सुबह 7 – रात 11 खुला', subline: '{shop} · कभी भी ऑर्डर करें' },
    },
  },
];

const VIDEO_TEMPLATES: Template[] = [
  {
    id: 'v-announce', name: 'Online! (video)', emoji: '📣', layout: 'classic', palette: 'forest',
    text: {
      en: { badge: 'WE ARE NOW ONLINE', headline: '{shop} is now ONLINE!', subline: 'Order on Instant Kirana — 30 min delivery' },
      hi: { badge: 'अब ऑनलाइन', headline: '{shop} अब ऑनलाइन है!', subline: 'Instant Kirana पर ऑर्डर करें — 30 मिनट डिलीवरी' },
    },
  },
  {
    id: 'v-offer', name: 'Offer (video)', emoji: '🎉', layout: 'classic', palette: 'saffron',
    text: {
      en: { badge: 'TODAY ONLY', headline: 'FLAT 20% OFF', subline: 'At {shop} — order before midnight!' },
      hi: { badge: 'सिर्फ़ आज', headline: '20% की छूट', subline: '{shop} पर — रात 12 बजे से पहले ऑर्डर करें!' },
    },
  },
  {
    id: 'v-festive', name: 'Festive (video)', emoji: '✨', layout: 'classic', palette: 'midnight',
    text: {
      en: { badge: 'FESTIVE SPECIAL', headline: 'Celebrate with {shop}', subline: 'Festive offers live now · free delivery' },
      hi: { badge: 'त्योहार स्पेशल', headline: '{shop} के साथ मनाएँ त्योहार', subline: 'फेस्टिव ऑफ़र शुरू · फ्री डिलीवरी' },
    },
  },
];

const SIZES = [
  { id: '1:1',  label: 'Post · 1:1',   ratio: 1 },
  { id: '4:5',  label: 'Feed · 4:5',   ratio: 4 / 5 },
  { id: '9:16', label: 'Story · 9:16', ratio: 9 / 16 },
];

// LANGS (all 11) now imported from ../i18n/posterLocale.

// Festival templates for the "Festivals" tab (text via festivalText()).
const FEST_GALLERY: Template[] = FESTIVALS.map(f => ({
  id: f.id, name: f.name, emoji: f.emoji, layout: 'classic', palette: f.palette, fest: true,
}));

// ─── Screen ──────────────────────────────────────────────────────────────────
export default function Marketing() {
  const nav = useNavigation<any>();
  const { width } = useWindowDimensions();
  const shotRef = useRef<ViewShot>(null);

  const [store, setStore] = useState<StoreData | null>(null);
  const [mode, setMode] = useState<'poster' | 'video' | 'festival'>('poster');
  const [remote, setRemote] = useState<Template[]>([]);
  const [tplId, setTplId] = useState('announce');
  const [paletteId, setPaletteId] = useState<string | null>(null); // null → template default
  const [lang, setLang] = useState<Lang>('en');
  const [sizeIdx, setSizeIdx] = useState(0);
  const [editing, setEditing] = useState(false);
  const [custom, setCustom] = useState<Record<string, Partial<TplText>>>({});
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    storeApi.get('/stores/me').then(({ data }) => setStore(data)).catch(() => {});
    // Admin-managed templates still appear (mapped onto the classic layout)
    storeApi.get('/poster-templates').then(({ data }) => {
      const mapped: Template[] = (data.templates ?? []).map((t: any) => ({
        id: 'remote-' + t.id, name: t.name, emoji: t.emoji || '🎉', layout: 'classic',
        palette: 'forest',
        text: {
          en: { badge: 'SPECIAL', headline: t.headline || '{shop}', subline: t.subline || '' },
          hi: { badge: 'स्पेशल', headline: t.headline || '{shop}', subline: t.subline || '' },
        },
      }));
      setRemote(mapped);
    }).catch(() => {});
  }, []);

  const todayFest = occasionToday();

  const gallery = mode === 'poster' ? [...TEMPLATES, ...remote]
    : mode === 'video' ? VIDEO_TEMPLATES
    : FEST_GALLERY;
  const tpl = gallery.find(t => t.id === tplId) ?? gallery[0];
  const pal = PALETTES.find(p => p.id === (paletteId ?? tpl.palette)) ?? PALETTES[6];
  const size = SIZES[sizeIdx];
  const posterW = width - space.lg * 2;
  const posterH = posterW / size.ratio;

  const shopName = store?.name ?? 'Your Shop';
  const fill = (s: string) => (s || '').replace('{shop}', shopName);
  const key = `${tpl.id}-${lang}`;

  // Resolve a template's text for the current language (festival / built-in / remote).
  const resolveText = (t: Template, l: Lang): TplText =>
    t.fest ? festivalText(t.id, l)
    : t.id in TPL_TEXT ? getTplText(t.id, l)
    : (t.text?.[l] ?? t.text?.en ?? { badge: '', headline: '{shop}', subline: '' });

  const base = resolveText(tpl, lang);
  const text: TplText = {
    badge: custom[key]?.badge ?? base.badge,
    headline: custom[key]?.headline ?? base.headline,
    subline: custom[key]?.subline ?? base.subline,
  };
  const setText = (k: keyof TplText, v: string) =>
    setCustom(c => ({ ...c, [key]: { ...c[key], [k]: v } }));

  const switchMode = (m: 'poster' | 'video' | 'festival') => {
    setMode(m);
    setTplId(m === 'poster' ? 'announce' : m === 'video' ? 'v-announce' : (todayFest ?? FESTIVALS[0].id));
    setPaletteId(null);
    setEditing(false);
  };

  const openTodayFestival = () => {
    if (!todayFest) return;
    setMode('festival'); setTplId(todayFest); setPaletteId(null); setEditing(false);
  };
  const todayFestName = FESTIVALS.find(f => f.id === todayFest)?.name;

  const share = async () => {
    if (!shotRef.current?.capture) return;
    setSharing(true);
    try {
      const uri = await shotRef.current.capture();
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('Sharing not available on this device');
        return;
      }
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share your shop poster' });
    } catch (e: any) {
      Alert.alert('Could not share', e?.message || String(e));
    } finally { setSharing(false); }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: space.lg, paddingTop: 60, paddingBottom: 80 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
        <Press onPress={() => nav.goBack()} style={s.back} haptic="light">
          <Text style={{ fontSize: 18 }}>←</Text>
        </Press>
        <Text style={s.title}>Poster Studio</Text>
      </View>
      <Text style={s.sub}>
        Premade designs that fill in your shop's name, photo & number. Change colours,
        language and every line of text — then share to WhatsApp. 100% free.
      </Text>

      {/* Today's festival suggestion */}
      {!!todayFest && (
        <FadeIn>
          <TouchableOpacity style={s.festBanner} onPress={openTodayFestival} activeOpacity={0.9}>
            <Text style={{ fontSize: 22 }}>{FESTIVALS.find(f => f.id === todayFest)?.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.festBannerTitle}>It's {todayFestName} season 🎉</Text>
              <Text style={s.festBannerSub}>Tap to make a {todayFestName} poster for your shop</Text>
            </View>
            <Text style={{ color: '#fff', fontFamily: font.heavy, fontSize: 18 }}>→</Text>
          </TouchableOpacity>
        </FadeIn>
      )}

      {/* Poster / Video / Festival mode */}
      <View style={s.modeRow}>
        {(['poster', 'video', 'festival'] as const).map(m => (
          <TouchableOpacity key={m} style={[s.modeBtn, mode === m && s.modeBtnOn]} onPress={() => switchMode(m)} activeOpacity={0.8}>
            <Text style={[s.modeTxt, mode === m && s.modeTxtOn]}>
              {m === 'poster' ? '🖼️ Posters' : m === 'video' ? '🎬 Videos' : '🎉 Festivals'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Template gallery */}
      <Text style={s.label}>Template</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 8 }}>
        {gallery.map(t => {
          const tp = PALETTES.find(p => p.id === t.palette) ?? PALETTES[6];
          const on = t.id === tpl.id;
          return (
            <TouchableOpacity key={t.id} onPress={() => { setTplId(t.id); setPaletteId(null); }} activeOpacity={0.85}>
              <LinearGradient colors={[tp.c1, tp.c2]} style={[s.tplCard, on && s.tplCardOn]}>
                <Text style={{ fontSize: 26 }}>{t.emoji}</Text>
                <Text style={[s.tplCardTxt, { color: tp.tone === 'light' ? '#fff' : tp.accent }]} numberOfLines={2}>
                  {fill(resolveText(t, lang).headline)}
                </Text>
              </LinearGradient>
              <Text style={[s.tplName, on && { color: colors.ink, fontFamily: font.heavy }]} numberOfLines={1}>{t.name}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Colour palette swatches */}
      <Text style={s.label}>Colours</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 6 }}>
        {PALETTES.map(p => {
          const on = p.id === pal.id;
          return (
            <TouchableOpacity key={p.id} onPress={() => setPaletteId(p.id)} activeOpacity={0.8} style={{ alignItems: 'center' }}>
              <LinearGradient colors={[p.c1, p.c2]} style={[s.palSwatch, on && s.palSwatchOn]}>
                {on && <Text style={{ color: p.tone === 'light' ? '#fff' : p.accent, fontFamily: font.heavy, fontSize: 13 }}>✓</Text>}
              </LinearGradient>
              <Text style={s.palName}>{p.name}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Language + size + edit-text controls */}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
        {LANGS.map(l => (
          <TouchableOpacity key={l.id} style={[s.chip, lang === l.id && s.chipOn]} onPress={() => setLang(l.id)} activeOpacity={0.7}>
            <Text style={[s.chipTxt, lang === l.id && { color: '#fff' }]}>{l.label}</Text>
          </TouchableOpacity>
        ))}
        <View style={{ width: 1, backgroundColor: colors.inkLine, marginVertical: 4 }} />
        {SIZES.map((sz, i) => (
          <TouchableOpacity key={sz.id} style={[s.chip, i === sizeIdx && s.chipOn]} onPress={() => setSizeIdx(i)} activeOpacity={0.7}>
            <Text style={[s.chipTxt, i === sizeIdx && { color: '#fff' }]}>{sz.label}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={[s.chip, editing && s.chipAccent]} onPress={() => setEditing(e => !e)} activeOpacity={0.7}>
          <Text style={[s.chipTxt, editing && { color: '#fff' }]}>✏️ Edit text</Text>
        </TouchableOpacity>
      </View>

      {/* Inline text editor */}
      {editing && (
        <FadeIn>
          <View style={s.editCard}>
            <Text style={s.editLabel}>Badge</Text>
            <TextInput style={s.editInput} value={text.badge} onChangeText={v => setText('badge', v)} />
            <Text style={s.editLabel}>Headline  ({'{shop}'} = your shop name)</Text>
            <TextInput style={s.editInput} value={text.headline} onChangeText={v => setText('headline', v)} />
            <Text style={s.editLabel}>Subline</Text>
            <TextInput style={s.editInput} value={text.subline} onChangeText={v => setText('subline', v)} multiline />
          </View>
        </FadeIn>
      )}

      {/* ── The canvas (captured as an image) ── */}
      <View style={{ marginTop: 14 }}>
        <ViewShot ref={shotRef} options={{ format: 'png', quality: 1 }}>
          {mode === 'poster' ? (
            <Poster tpl={tpl} pal={pal} text={text} fill={fill} store={store} w={posterW} h={posterH} />
          ) : (
            <VideoPoster tpl={tpl} pal={pal} text={text} fill={fill} store={store} w={posterW} h={posterH} />
          )}
        </ViewShot>
      </View>

      <Press style={[s.shareBtn, sharing && { opacity: 0.7 }]} disabled={sharing} onPress={share} haptic="success">
        <LinearGradient colors={[colors.brandDark, colors.brandDeep]} style={StyleSheet.absoluteFill} />
        {sharing
          ? <ActivityIndicator color="#fff" />
          : <Text style={{ color: '#fff', fontFamily: font.heavy, fontSize: 16 }}>📤 Share on WhatsApp & more</Text>}
      </Press>

      <FadeIn delay={100}>
        <Text style={s.tip}>
          {mode === 'video'
            ? 'Tip: to share this as a VIDEO, start your phone\'s screen recorder, watch the animation for 5–10 seconds, then post the recording as your WhatsApp status.'
            : 'Tip: share a fresh poster every festival — new admin templates appear here automatically.'}
        </Text>
      </FadeIn>
    </ScrollView>
  );
}

// ─── Static poster layouts ───────────────────────────────────────────────────
type PosterProps = {
  tpl: Template; pal: Palette; text: TplText;
  fill: (s: string) => string; store: StoreData | null; w: number; h: number;
};

function ShopPhoto({ store, size, ring }: { store: StoreData | null; size: number; ring: string }) {
  return store?.photoUrl ? (
    <Image source={{ uri: store.photoUrl }} style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 4, borderColor: ring }} />
  ) : (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 4, borderColor: ring, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.25)' }}>
      <Text style={{ fontSize: size * 0.45 }}>🏪</Text>
    </View>
  );
}

function Details({ store, ink, inkSoft }: { store: StoreData | null; ink: string; inkSoft: string }) {
  return (
    <View style={{ alignItems: 'center', marginTop: 12 }}>
      <Text style={{ fontFamily: font.display, fontSize: 18, color: ink }} numberOfLines={1}>{store?.name ?? 'Your Shop'}</Text>
      <Text style={{ fontSize: 12, color: inkSoft, marginTop: 2 }} numberOfLines={1}>
        {[store?.locality || store?.address, store?.city].filter(Boolean).join(', ') || 'Your area'}
      </Text>
      {!!store?.phone && <Text style={{ fontSize: 12, color: ink, fontFamily: font.heavy, marginTop: 2 }}>📞 {store.phone}</Text>}
    </View>
  );
}

function BrandBar({ dark }: { dark?: boolean }) {
  return (
    <View style={[s.brandBar, dark && { backgroundColor: 'rgba(255,255,255,0.85)' }]}>
      <Text style={{ fontSize: 13 }}>🛒</Text>
      <Text style={[s.brandTxt, dark && { color: '#0F5435' }]}>  Order online on  INSTANT KIRANA</Text>
    </View>
  );
}

function Poster({ tpl, pal, text, fill, store, w, h }: PosterProps) {
  const light = pal.tone === 'light';
  const ink = light ? '#FFFFFF' : pal.accent;
  const inkSoft = light ? 'rgba(255,255,255,0.85)' : pal.accent + 'CC';
  const tall = h > w;

  if (tpl.layout === 'split') {
    return (
      <View style={{ width: w, height: h, borderRadius: 18, overflow: 'hidden', backgroundColor: '#fff' }}>
        <LinearGradient colors={[pal.c1, pal.c2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ flex: 1.4, alignItems: 'center', justifyContent: 'center', padding: 18 }}>
          <View style={[s.badge, { borderColor: ink }]}><Text style={[s.badgeTxt, { color: ink }]}>{text.badge}</Text></View>
          <Text style={{ fontFamily: font.display, fontSize: tall ? 42 : 34, color: ink, textAlign: 'center', marginTop: 10 }} numberOfLines={2}>
            {fill(text.headline)}
          </Text>
          <Text style={{ fontSize: 13, color: inkSoft, textAlign: 'center', marginTop: 6 }} numberOfLines={2}>{fill(text.subline)}</Text>
        </LinearGradient>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 38 }}>
          <View style={{ marginTop: -34 }}><ShopPhoto store={store} size={68} ring="#fff" /></View>
          <Details store={store} ink="#1F2B26" inkSoft="#56675E" />
        </View>
        <BrandBar dark />
      </View>
    );
  }

  if (tpl.layout === 'stamp') {
    return (
      <LinearGradient colors={[pal.c1, pal.c2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ width: w, height: h, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', padding: 22 }}>
        <View style={[s.stamp, { borderColor: ink, transform: [{ rotate: '-4deg' }] }]}>
          <Text style={[s.stampTxt, { color: ink }]}>{text.badge}</Text>
        </View>
        <Text style={{ fontSize: tall ? 46 : 38, marginTop: 14 }}>{tpl.emoji}</Text>
        <Text style={{ fontFamily: font.display, fontSize: tall ? 30 : 24, color: ink, textAlign: 'center', marginTop: 8 }} numberOfLines={3}>
          {fill(text.headline)}
        </Text>
        <Text style={{ fontSize: 13, color: inkSoft, textAlign: 'center', marginTop: 8 }} numberOfLines={2}>{fill(text.subline)}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 }}>
          <ShopPhoto store={store} size={56} ring={light ? 'rgba(255,255,255,0.5)' : pal.accent + '55'} />
          <View>
            <Text style={{ fontFamily: font.display, fontSize: 17, color: ink }} numberOfLines={1}>{store?.name ?? 'Your Shop'}</Text>
            <Text style={{ fontSize: 11.5, color: inkSoft }} numberOfLines={1}>
              {[store?.locality || store?.address, store?.city].filter(Boolean).join(', ') || 'Your area'}
            </Text>
            {!!store?.phone && <Text style={{ fontSize: 11.5, color: ink, fontFamily: font.heavy }}>📞 {store.phone}</Text>}
          </View>
        </View>
        <BrandBar dark={!light} />
      </LinearGradient>
    );
  }

  if (tpl.layout === 'minimal') {
    return (
      <LinearGradient colors={[pal.c1, pal.c2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ width: w, height: h, borderRadius: 18, overflow: 'hidden', padding: 26, justifyContent: 'center' }}>
        <Text style={{ position: 'absolute', right: -14, top: h * 0.06, fontSize: h * 0.3, opacity: 0.25 }}>{tpl.emoji}</Text>
        <View style={[s.badge, { borderColor: ink, alignSelf: 'flex-start' }]}>
          <Text style={[s.badgeTxt, { color: ink }]}>{text.badge}</Text>
        </View>
        <Text style={{ fontFamily: font.display, fontSize: tall ? 34 : 28, color: ink, marginTop: 12 }} numberOfLines={3}>
          {fill(text.headline)}
        </Text>
        <Text style={{ fontSize: 13, color: inkSoft, marginTop: 8, maxWidth: '85%' }} numberOfLines={2}>{fill(text.subline)}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18, marginBottom: 26 }}>
          <ShopPhoto store={store} size={48} ring={light ? 'rgba(255,255,255,0.5)' : '#ffffff'} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: font.heavy, fontSize: 14, color: ink }} numberOfLines={1}>{store?.name ?? 'Your Shop'}</Text>
            <Text style={{ fontSize: 11, color: inkSoft }} numberOfLines={1}>
              {[store?.locality || store?.address, store?.city].filter(Boolean).join(', ') || 'Your area'}{store?.phone ? ` · 📞 ${store.phone}` : ''}
            </Text>
          </View>
        </View>
        <BrandBar dark={!light} />
      </LinearGradient>
    );
  }

  // classic
  return (
    <LinearGradient colors={[pal.c1, pal.c2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={{ width: w, height: h, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <ShopPhoto store={store} size={92} ring={light ? 'rgba(255,255,255,0.5)' : '#ffffff'} />
      <Text style={{ fontSize: tall ? 40 : 32, marginTop: 10 }}>{tpl.emoji}</Text>
      <View style={[s.badge, { borderColor: ink, marginTop: 6 }]}><Text style={[s.badgeTxt, { color: ink }]}>{text.badge}</Text></View>
      <Text style={{ fontFamily: font.display, fontSize: tall ? 27 : 22, color: ink, textAlign: 'center', marginTop: 8 }} numberOfLines={3}>
        {fill(text.headline)}
      </Text>
      <Text style={{ fontSize: 13, color: inkSoft, textAlign: 'center', marginTop: 6 }} numberOfLines={2}>{fill(text.subline)}</Text>
      <Details store={store} ink={ink} inkSoft={inkSoft} />
      <BrandBar dark={!light} />
    </LinearGradient>
  );
}

// ─── Animated "video" poster — loops; screen-record to share as video ───────
function VideoPoster(props: PosterProps) {
  const { tpl, pal, text, fill, store, w, h } = props;
  const light = pal.tone === 'light';
  const ink = light ? '#FFFFFF' : pal.accent;
  const inkSoft = light ? 'rgba(255,255,255,0.85)' : pal.accent + 'CC';
  const tall = h > w;

  const pulse = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const a1 = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]));
    const a2 = Animated.loop(Animated.sequence([
      Animated.timing(slide, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 0, useNativeDriver: true }),
      Animated.delay(400),
    ]));
    const a3 = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(float, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    a1.start(); a2.start(); a3.start();
    return () => { a1.stop(); a2.stop(); a3.stop(); };
  }, [pulse, slide, float]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.16] });
  const headUp = slide.interpolate({ inputRange: [0, 0.18, 1], outputRange: [26, 0, 0] });
  const headOp = slide.interpolate({ inputRange: [0, 0.18, 0.9, 1], outputRange: [0, 1, 1, 0] });
  const drift = float.interpolate({ inputRange: [0, 1], outputRange: [-7, 7] });

  return (
    <View>
      <LinearGradient colors={[pal.c1, pal.c2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ width: w, height: h, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Animated.Text style={{ position: 'absolute', right: 14, top: 14, fontSize: 30, transform: [{ translateY: drift }] }}>✨</Animated.Text>
        <Animated.Text style={{ position: 'absolute', left: 14, bottom: 60, fontSize: 26, transform: [{ translateY: Animated.multiply(drift, -1) }] }}>✨</Animated.Text>

        <ShopPhoto store={store} size={84} ring={light ? 'rgba(255,255,255,0.5)' : '#ffffff'} />
        <Animated.Text style={{ fontSize: tall ? 44 : 36, marginTop: 8, transform: [{ scale }] }}>{tpl.emoji}</Animated.Text>
        <View style={[s.badge, { borderColor: ink, marginTop: 6 }]}><Text style={[s.badgeTxt, { color: ink }]}>{text.badge}</Text></View>
        <Animated.Text
          style={{ fontFamily: font.display, fontSize: tall ? 28 : 23, color: ink, textAlign: 'center', marginTop: 8, opacity: headOp, transform: [{ translateY: headUp }] }}
          numberOfLines={3}>
          {fill(text.headline)}
        </Animated.Text>
        <Text style={{ fontSize: 13, color: inkSoft, textAlign: 'center', marginTop: 6 }} numberOfLines={2}>{fill(text.subline)}</Text>
        <Details store={store} ink={ink} inkSoft={inkSoft} />
        <BrandBar dark={!light} />
      </LinearGradient>
      <View style={s.recHint}>
        <View style={s.recDot} />
        <Text style={s.recTxt}>LIVE PREVIEW — screen-record to share as a video</Text>
      </View>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  back: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.inkLine, marginRight: 12 },
  title: { fontFamily: font.display, fontSize: 22, color: colors.ink },
  sub: { color: colors.inkMid, fontSize: 13, lineHeight: 19, marginBottom: 10 },

  festBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.brandDark, borderRadius: 16, padding: 14, marginBottom: 10 },
  festBannerTitle: { color: '#fff', fontFamily: font.heavy, fontSize: 14.5 },
  festBannerSub: { color: 'rgba(255,255,255,0.82)', fontFamily: font.semibold, fontSize: 11.5, marginTop: 1 },

  modeRow: { flexDirection: 'row', backgroundColor: colors.inkBg, borderRadius: 999, padding: 4, marginBottom: 8 },
  modeBtn: { flex: 1, paddingVertical: 9, borderRadius: 999, alignItems: 'center' },
  modeBtnOn: { backgroundColor: colors.brandDark },
  modeTxt: { fontFamily: font.heavy, fontSize: 13, color: colors.inkMid },
  modeTxtOn: { color: '#fff' },

  label: { fontFamily: font.bold, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: colors.inkSoft, marginTop: 8 },

  tplCard: { width: 116, height: 88, borderRadius: 14, padding: 10, justifyContent: 'space-between', borderWidth: 2.5, borderColor: 'transparent' },
  tplCardOn: { borderColor: colors.ink },
  tplCardTxt: { fontFamily: font.heavy, fontSize: 10.5, lineHeight: 13 },
  tplName: { fontSize: 10.5, color: colors.inkMid, textAlign: 'center', marginTop: 4, maxWidth: 116, fontFamily: font.bold },

  palSwatch: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2.5, borderColor: 'transparent' },
  palSwatchOn: { borderColor: colors.ink },
  palName: { fontSize: 9.5, color: colors.inkMid, marginTop: 3, fontFamily: font.bold },

  chip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.inkLine },
  chipOn: { backgroundColor: colors.brandDark, borderColor: colors.brandDark },
  chipAccent: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipTxt: { fontSize: 12, fontFamily: font.heavy, color: colors.inkMid },

  editCard: { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginTop: 12, borderWidth: 1, borderColor: colors.inkLine, gap: 4 },
  editLabel: { fontFamily: font.bold, fontSize: 10.5, letterSpacing: 0.6, textTransform: 'uppercase', color: colors.inkSoft, marginTop: 8 },
  editInput: { backgroundColor: colors.inkBg, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, borderWidth: 1, borderColor: colors.inkLine, fontFamily: font.semibold, fontSize: 14, color: colors.ink },

  badge: { borderWidth: 1.5, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  badgeTxt: { fontFamily: font.heavy, fontSize: 11, letterSpacing: 1.2 },
  stamp: { borderWidth: 2.5, borderStyle: 'dashed', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8 },
  stampTxt: { fontFamily: font.heavy, fontSize: 14, letterSpacing: 2 },

  brandBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)', paddingVertical: 9,
  },
  brandTxt: { color: '#fff', fontFamily: font.heavy, fontSize: 11.5, letterSpacing: 1 },

  shareBtn: { marginTop: 16, borderRadius: 16, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  tip: { color: colors.inkMid, fontSize: 11, textAlign: 'center', marginTop: 10, lineHeight: 16 },

  recHint: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 8 },
  recDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E25141' },
  recTxt: { fontSize: 10.5, fontFamily: font.heavy, color: colors.inkMid, letterSpacing: 0.5 },
});
