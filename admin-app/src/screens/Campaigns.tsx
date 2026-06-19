/**
 * Campaigns.tsx — the no-code control panel for everything seasonal:
 *
 *  • Customer banners  → festive offers on the customer Home carousel
 *                        (Holi colours, summer ice cream, Diwali sweets…)
 *  • Stock tips        → "Navratri next week — stock sabudana, kuttu atta"
 *                        cards on every kirana dashboard
 *  • Sponsored picks   → paid product recommendations to shops
 *                        (bill the product company, mark it ★ Sponsored)
 *
 * Create here → appears in the apps instantly. No code changes, no redeploys.
 */
import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, Alert, RefreshControl, TextInput,
  Modal, ScrollView, Switch, ActivityIndicator, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../api/client';
import { colors, space } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';

type Campaign = {
  id: string; type: string; audience: string; tag: string; title: string;
  subtitle: string | null; emoji: string; colors: string[] | null;
  searchQuery: string | null; items: string | null; isActive: boolean;
  startsAt: string | null; endsAt: string | null; sortOrder: number;
};

const TYPES = [
  { id: 'banner',    label: '🎉 Customer banner', audience: 'customer' },
  { id: 'stock_tip', label: '💡 Stock tip',        audience: 'store' },
  { id: 'sponsored', label: '★ Sponsored pick',    audience: 'store' },
];

const GRADIENTS: [string, string][] = [
  ['#16a34a', '#15803d'], ['#f97316', '#dc2626'], ['#7c3aed', '#4f46e5'],
  ['#0891b2', '#2563eb'], ['#db2777', '#9d174d'], ['#f59e0b', '#b45309'],
];

const EMPTY = {
  type: 'banner', tag: '', title: '', subtitle: '', emoji: '🎉',
  colors: GRADIENTS[0] as string[], searchQuery: '', items: '',
  startsAt: '', endsAt: '',
};

export default function Campaigns() {
  const [list, setList] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState<Campaign | null>(null); // null = closed, id '' = new
  const [form, setForm] = useState<any>(EMPTY);
  const [saving, setSaving] = useState(false);

  const set = (k: string) => (v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const load = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const { data } = await api.get('/campaigns/admin/all');
      setList(data.campaigns ?? []);
    } catch (e: any) {
      Alert.alert('Could not load', e?.response?.data?.message || e?.message || '');
    } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openNew = () => { setForm(EMPTY); setEditing({ id: '' } as Campaign); };
  const openEdit = (c: Campaign) => {
    setForm({
      type: c.type, tag: c.tag ?? '', title: c.title, subtitle: c.subtitle ?? '',
      emoji: c.emoji ?? '🎉', colors: c.colors?.length === 2 ? c.colors : GRADIENTS[0],
      searchQuery: c.searchQuery ?? '', items: c.items ?? '',
      startsAt: c.startsAt ? c.startsAt.slice(0, 10) : '',
      endsAt: c.endsAt ? c.endsAt.slice(0, 10) : '',
    });
    setEditing(c);
  };

  const save = async () => {
    if (!form.title.trim()) return Alert.alert('Title is required');
    const audience = TYPES.find(t => t.id === form.type)?.audience ?? 'customer';
    const payload: any = {
      type: form.type, audience, tag: form.tag.trim(), title: form.title.trim(),
      subtitle: form.subtitle.trim() || null, emoji: form.emoji || '🎉',
      colors: form.colors, searchQuery: form.searchQuery.trim() || null,
      items: form.items.trim() || null,
      startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
      endsAt: form.endsAt ? new Date(form.endsAt + 'T23:59:59').toISOString() : null,
    };
    setSaving(true);
    try {
      if (editing?.id) await api.patch(`/campaigns/admin/${editing.id}`, payload);
      else await api.post('/campaigns/admin', payload);
      setEditing(null);
      load();
    } catch (e: any) {
      Alert.alert('Could not save', e?.response?.data?.message || e?.message || '');
    } finally { setSaving(false); }
  };

  const toggleActive = async (c: Campaign) => {
    try {
      await api.patch(`/campaigns/admin/${c.id}`, { isActive: !c.isActive });
      setList(prev => prev.map(x => x.id === c.id ? { ...x, isActive: !c.isActive } : x));
    } catch (e: any) { Alert.alert('Failed', e?.message || ''); }
  };

  const remove = (c: Campaign) => {
    Alert.alert('Delete campaign?', c.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/campaigns/admin/${c.id}`);
            setList(prev => prev.filter(x => x.id !== c.id));
          } catch (e: any) { Alert.alert('Failed', e?.message || ''); }
        },
      },
    ]);
  };

  const typeLabel = (t: string) => TYPES.find(x => x.id === t)?.label ?? t;

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <FadeIn>
        <LinearGradient colors={['#0f172a', '#1e293b']} style={st.header}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={st.headerMeta}>OFFERS · FESTIVALS · TIPS</Text>
              <Text style={st.headerTitle}>Campaigns</Text>
            </View>
            <Press style={st.addBtn} onPress={openNew} haptic="medium">
              <Text style={{ color: '#fff', fontWeight: '900', fontSize: 13 }}>＋ New</Text>
            </Press>
          </View>
          <Text style={{ color: 'rgba(255,255,255,0.45)', fontSize: 11, marginTop: 8, lineHeight: 16 }}>
            Banners show on the customer app · stock tips & sponsored picks show on shop dashboards. Live instantly.
          </Text>
        </LinearGradient>
      </FadeIn>

      {loading ? <ActivityIndicator color={colors.brand} style={{ marginTop: 40 }} /> : (
        <FlatList
          data={list}
          keyExtractor={c => c.id}
          contentContainerStyle={{ padding: space.lg, paddingBottom: 80, gap: 10 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.brand} />}
          ListEmptyComponent={
            <View style={st.empty}>
              <Text style={{ fontSize: 36 }}>📣</Text>
              <Text style={{ fontWeight: '800', marginTop: 8 }}>No campaigns yet</Text>
              <Text style={{ color: colors.inkMid, fontSize: 12, marginTop: 4, textAlign: 'center', lineHeight: 18 }}>
                Try: "🍨 Summer special — ice cream offers" for customers,{'\n'}or "🪔 Navratri — stock sabudana & kuttu atta" for shops.
              </Text>
            </View>
          }
          renderItem={({ item: c, index }) => (
            <FadeIn delay={index * 40}>
              <View style={[st.card, !c.isActive && { opacity: 0.55 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <LinearGradient
                    colors={(c.colors?.length === 2 ? c.colors : GRADIENTS[0]) as [string, string]}
                    style={st.cardEmoji}>
                    <Text style={{ fontSize: 20 }}>{c.emoji}</Text>
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 10, fontWeight: '800', color: colors.inkMid }}>
                      {typeLabel(c.type)}{c.tag ? ` · ${c.tag}` : ''}
                    </Text>
                    <Text style={{ fontWeight: '900', fontSize: 15 }}>{c.title}</Text>
                    {!!c.subtitle && <Text style={{ color: colors.inkMid, fontSize: 12 }} numberOfLines={1}>{c.subtitle}</Text>}
                    {(c.startsAt || c.endsAt) && (
                      <Text style={{ color: colors.inkMid, fontSize: 10, marginTop: 2 }}>
                        {c.startsAt ? c.startsAt.slice(0, 10) : '…'} → {c.endsAt ? c.endsAt.slice(0, 10) : '…'}
                      </Text>
                    )}
                  </View>
                  <Switch value={c.isActive} onValueChange={() => toggleActive(c)}
                    trackColor={{ true: '#86efac' }} thumbColor={c.isActive ? '#16a34a' : '#cbd5e1'} />
                </View>
                <View style={{ flexDirection: 'row', gap: 14, marginTop: 10 }}>
                  <TouchableOpacity onPress={() => openEdit(c)} activeOpacity={0.7}>
                    <Text style={{ color: colors.brand, fontWeight: '800', fontSize: 12 }}>✏️ Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => remove(c)} activeOpacity={0.7}>
                    <Text style={{ color: '#dc2626', fontWeight: '800', fontSize: 12 }}>🗑 Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </FadeIn>
          )}
        />
      )}

      {/* ── Create / edit modal ── */}
      <Modal visible={!!editing} animationType="slide" onRequestClose={() => setEditing(null)}>
        <ScrollView style={{ flex: 1, backgroundColor: '#f8fafc' }} contentContainerStyle={{ padding: space.lg, paddingTop: 60, paddingBottom: 60 }}>
          <Text style={{ fontWeight: '900', fontSize: 20 }}>{editing?.id ? 'Edit campaign' : 'New campaign'}</Text>

          <Text style={st.label}>Type</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {TYPES.map(t => (
              <TouchableOpacity key={t.id} style={[st.chip, form.type === t.id && st.chipOn]}
                onPress={() => set('type')(t.id)} activeOpacity={0.7}>
                <Text style={[st.chipTxt, form.type === t.id && st.chipTxtOn]}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={st.label}>Tag (small caps label)</Text>
          <TextInput style={st.input} value={form.tag} onChangeText={set('tag')}
            placeholder='e.g. HOLI SPECIAL / NAVRATRI / SUMMER' placeholderTextColor={colors.inkMid} />

          <Text style={st.label}>Title *</Text>
          <TextInput style={st.input} value={form.title} onChangeText={set('title')}
            placeholder='e.g. Free delivery on colours' placeholderTextColor={colors.inkMid} />

          <Text style={st.label}>Subtitle</Text>
          <TextInput style={st.input} value={form.subtitle} onChangeText={set('subtitle')}
            placeholder='e.g. On Holi orders above ₹199' placeholderTextColor={colors.inkMid} />

          <Text style={st.label}>Emoji</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {['🎉', '🍨', '🎨', '🪔', '🌞', '❄️', '🛍️', '💧', '🥭', '🧨', '💡', '★'].map(e => (
              <TouchableOpacity key={e} style={[st.emojiBtn, form.emoji === e && st.chipOn]}
                onPress={() => set('emoji')(e)} activeOpacity={0.7}>
                <Text style={{ fontSize: 20 }}>{e}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {form.type === 'banner' && (
            <>
              <Text style={st.label}>Banner colours</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {GRADIENTS.map((g, i) => (
                  <TouchableOpacity key={i} onPress={() => set('colors')(g)} activeOpacity={0.8}>
                    <LinearGradient colors={g} style={[st.swatch, form.colors?.[0] === g[0] && st.swatchOn]} />
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={st.label}>On tap, search for (optional)</Text>
              <TextInput style={st.input} value={form.searchQuery} onChangeText={set('searchQuery')}
                placeholder='e.g. ice cream' placeholderTextColor={colors.inkMid} autoCapitalize="none" />
            </>
          )}

          {(form.type === 'stock_tip' || form.type === 'sponsored') && (
            <>
              <Text style={st.label}>Items to suggest (comma separated)</Text>
              <TextInput style={st.input} value={form.items} onChangeText={set('items')}
                placeholder='e.g. Sabudana, Kuttu atta, Makhana, Sendha namak' placeholderTextColor={colors.inkMid} />
            </>
          )}

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={st.label}>Show from (YYYY-MM-DD)</Text>
              <TextInput style={st.input} value={form.startsAt} onChangeText={set('startsAt')}
                placeholder='blank = now' placeholderTextColor={colors.inkMid} autoCapitalize="none" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={st.label}>Until (YYYY-MM-DD)</Text>
              <TextInput style={st.input} value={form.endsAt} onChangeText={set('endsAt')}
                placeholder='blank = forever' placeholderTextColor={colors.inkMid} autoCapitalize="none" />
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
            <Press style={[st.btn, { backgroundColor: '#e2e8f0' }]} onPress={() => setEditing(null)} haptic="light">
              <Text style={{ fontWeight: '800', color: colors.inkMid }}>Cancel</Text>
            </Press>
            <Press style={[st.btn, { backgroundColor: colors.brand, flex: 1 }]} onPress={save} haptic="medium">
              {saving ? <ActivityIndicator color="#fff" /> : (
                <Text style={{ color: '#fff', fontWeight: '900' }}>
                  {editing?.id ? 'Save changes' : 'Publish — goes live now'}
                </Text>
              )}
            </Press>
          </View>
        </ScrollView>
      </Modal>
    </View>
  );
}

const st = StyleSheet.create({
  header: { padding: space.lg, paddingTop: 18, paddingBottom: 18 },
  headerMeta: { color: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  headerTitle: { color: '#fff', fontWeight: '900', fontSize: 20, marginTop: 2 },
  addBtn: { backgroundColor: colors.brand, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  empty: { alignItems: 'center', padding: 36, backgroundColor: '#fff', borderRadius: 16 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' },
  cardEmoji: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  label: { fontWeight: '800', fontSize: 12, color: colors.inkMid, marginTop: 16, marginBottom: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 12, paddingHorizontal: 13, paddingVertical: 11, fontSize: 14 },
  chip: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#e2e8f0' },
  chipOn: { backgroundColor: '#0f172a', borderColor: '#0f172a' },
  chipTxt: { fontSize: 12, fontWeight: '700', color: colors.inkMid },
  chipTxtOn: { color: '#fff' },
  emojiBtn: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 48, height: 32, borderRadius: 9, borderWidth: 2.5, borderColor: 'transparent' },
  swatchOn: { borderColor: '#0f172a' },
  btn: { paddingHorizontal: 18, paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
