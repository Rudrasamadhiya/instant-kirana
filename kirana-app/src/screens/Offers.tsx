/**
 * Offers.tsx — the shop's own discount coupons.
 *
 * Create offers like "MILK10 — 10% off all milk, first 10 customers only".
 * They appear on your shop page in the customer app instantly; customers
 * apply the code at checkout. First-N limits are counted server-side, so an
 * offer can never be over-used.
 */
import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, Alert, Modal,
  ActivityIndicator, RefreshControl, TouchableOpacity, Switch, Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { storeApi, productApi, ProductData } from '../api/client';
import { useApp } from '../store';
import { colors, inr, space } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';

type Offer = {
  id: string; title: string; code: string; description?: string;
  type: 'percent' | 'flat'; value: number; minOrder: number;
  maxDiscount: number | null; productIds: string[];
  usageLimit: number | null; usedCount: number; usesLeft: number | null;
  emoji: string; isActive: boolean; endsAt?: string | null;
};

const LIMITS = [
  { label: 'Everyone', value: null },
  { label: 'First 4', value: 4 },
  { label: 'First 10', value: 10 },
  { label: 'First 25', value: 25 },
  { label: 'First 50', value: 50 },
];

/** Suggest a name + code from the discount + chosen products. */
function suggest(type: string, value: string, products: ProductData[]) {
  const v = Number(value) || 10;
  const word = products.length === 1
    ? products[0].name.split(' ')[0]
    : products.length > 1
      ? (products[0].brand || products[0].category || 'COMBO')
      : 'SHOP';
  const clean = word.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 8) || 'SAVE';
  const code = `${clean}${v}`;
  const title = products.length
    ? `${type === 'flat' ? inr(v) : v + '%'} off on ${products.length === 1 ? products[0].name : `${products.length} selected items`}`
    : `${type === 'flat' ? inr(v) : v + '%'} off on everything`;
  return { code, title };
}

export default function Offers() {
  const nav = useNavigation<any>();
  const { storeId } = useApp();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // create form
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '', code: '', type: 'percent' as 'percent' | 'flat',
    value: '10', minOrder: '', maxDiscount: '', usageLimit: null as number | null,
    endsAt: '', emoji: '🎁',
  });
  const set = (k: keyof typeof form) => (v: any) => setForm(f => ({ ...f, [k]: v }));

  // product picker
  const [products, setProducts] = useState<ProductData[]>([]);
  const [pickedIds, setPickedIds] = useState<Set<string>>(new Set());
  const [showPicker, setShowPicker] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');

  const load = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const { data } = await storeApi.get('/offers/me');
      setOffers(data.offers ?? []);
    } catch { /* show empty */ }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!storeId) return;
    productApi.get(`/products?storeId=${storeId}`)
      .then(({ data }) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [storeId]);

  const pickedProducts = products.filter(p => pickedIds.has(p.id));

  const autoFill = () => {
    const s = suggest(form.type, form.value, pickedProducts);
    setForm(f => ({ ...f, title: f.title || s.title, code: f.code || s.code }));
    if (form.title && form.code) setForm(f => ({ ...f, title: s.title, code: s.code }));
  };

  const create = async () => {
    if (!form.title.trim()) return Alert.alert('Give the offer a name', 'Tip: tap ✨ to auto-write it.');
    if (!form.code.trim()) return Alert.alert('Set a coupon code', 'Tip: tap ✨ to auto-generate one.');
    if (!Number(form.value)) return Alert.alert('Enter the discount value');
    setSaving(true);
    try {
      await storeApi.post('/offers/me', {
        title: form.title.trim(),
        code: form.code.trim().toUpperCase(),
        type: form.type,
        value: Number(form.value),
        minOrder: Number(form.minOrder) || 0,
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
        usageLimit: form.usageLimit,
        productIds: pickedIds.size ? Array.from(pickedIds) : null,
        endsAt: form.endsAt ? new Date(form.endsAt + 'T23:59:59') : null,
        emoji: form.emoji,
      });
      setShow(false);
      setForm({ title: '', code: '', type: 'percent', value: '10', minOrder: '', maxDiscount: '', usageLimit: null, endsAt: '', emoji: '🎁' });
      setPickedIds(new Set());
      load();
      Alert.alert('🎉 Offer is live!', 'Customers can already see it on your shop page.');
    } catch (e: any) {
      Alert.alert('Could not create', e?.response?.data?.message || String(e));
    } finally { setSaving(false); }
  };

  const toggle = async (o: Offer) => {
    try {
      await storeApi.patch(`/offers/me/${o.id}/toggle`, { isActive: !o.isActive });
      setOffers(prev => prev.map(x => x.id === o.id ? { ...x, isActive: !o.isActive } : x));
    } catch (e: any) { Alert.alert('Failed', e?.response?.data?.message || ''); }
  };

  const remove = (o: Offer) => {
    Alert.alert('Delete offer?', `${o.code} — ${o.title}`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await storeApi.delete(`/offers/me/${o.id}`);
            setOffers(prev => prev.filter(x => x.id !== o.id));
          } catch (e: any) { Alert.alert('Failed', e?.response?.data?.message || ''); }
        },
      },
    ]);
  };

  const filteredPickerProducts = products.filter(p =>
    !pickerSearch || p.name.toLowerCase().includes(pickerSearch.toLowerCase()));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView
        contentContainerStyle={{ padding: space.lg, paddingTop: 60, paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.accent} />}>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
          <Press onPress={() => nav.goBack()} style={s.back} haptic="light">
            <Text style={{ fontSize: 18 }}>←</Text>
          </Press>
          <Text style={s.title}>My Offers</Text>
        </View>
        <Text style={s.sub}>
          Coupons bring customers back. "First 10 only" offers create urgency —
          they vanish automatically once used up.
        </Text>

        <Press style={s.addBtn} onPress={() => setShow(true)} haptic="medium">
          <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 15 }}>＋ Create offer</Text>
        </Press>

        {loading ? <ActivityIndicator color={colors.accent} style={{ marginTop: 30 }} /> :
          offers.length === 0 ? (
            <View style={s.empty}>
              <Text style={{ fontSize: 36 }}>🎟️</Text>
              <Text style={{ fontFamily: 'Manrope_800ExtraBold', marginTop: 8 }}>No offers yet</Text>
              <Text style={{ color: colors.inkMid, fontSize: 12, marginTop: 4, textAlign: 'center', lineHeight: 18 }}>
                Try "MILK10 — 10% off milk for the first 10 customers" and watch orders come in.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10, marginTop: 4 }}>
              {offers.map((o, i) => (
                <FadeIn key={o.id} delay={i * 40}>
                  <View style={[s.offerCard, !o.isActive && { opacity: 0.55 }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Text style={{ fontSize: 26 }}>{o.emoji}</Text>
                      <View style={{ flex: 1 }}>
                        <View style={s.codePill}><Text style={s.codeTxt}>{o.code}</Text></View>
                        <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 14, marginTop: 4 }}>{o.title}</Text>
                        <Text style={{ color: colors.inkMid, fontSize: 11, marginTop: 2 }}>
                          {o.type === 'percent' ? `${o.value}% off` : `${inr(o.value)} off`}
                          {o.maxDiscount ? ` · max ${inr(o.maxDiscount)}` : ''}
                          {o.minOrder ? ` · min ${inr(o.minOrder)}` : ''}
                          {o.productIds?.length ? ` · ${o.productIds.length} products` : ' · whole shop'}
                        </Text>
                        {o.usageLimit != null && (
                          <Text style={{ color: o.usesLeft ? colors.accentDark : colors.danger, fontSize: 11, fontFamily: 'Manrope_800ExtraBold', marginTop: 2 }}>
                            {o.usesLeft ? `🔥 ${o.usesLeft} of ${o.usageLimit} uses left` : '✕ Fully used'}
                          </Text>
                        )}
                      </View>
                      <Switch value={o.isActive} onValueChange={() => toggle(o)}
                        trackColor={{ true: '#F2D9B8' }} thumbColor={o.isActive ? colors.accent : '#cbd5e1'} />
                    </View>
                    <TouchableOpacity onPress={() => remove(o)} style={{ marginTop: 8 }} activeOpacity={0.7}>
                      <Text style={{ color: colors.danger, fontFamily: 'Manrope_800ExtraBold', fontSize: 12 }}>🗑 Delete</Text>
                    </TouchableOpacity>
                  </View>
                </FadeIn>
              ))}
            </View>
          )}
      </ScrollView>

      {/* ── Create modal ── */}
      <Modal visible={show} animationType="slide" onRequestClose={() => setShow(false)}>
        <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: space.lg, paddingTop: 60, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 20 }}>New offer</Text>

          <Text style={s.label}>Discount</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['percent', 'flat'] as const).map(t => (
              <TouchableOpacity key={t} style={[s.chip, form.type === t && s.chipOn]} onPress={() => set('type')(t)} activeOpacity={0.7}>
                <Text style={[s.chipTxt, form.type === t && s.chipTxtOn]}>{t === 'percent' ? '% percent off' : '₹ flat off'}</Text>
              </TouchableOpacity>
            ))}
            <TextInput style={[s.input, { flex: 1, marginTop: 0 }]} value={form.value}
              onChangeText={t => set('value')(t.replace(/\D/g, ''))} keyboardType="number-pad"
              placeholder={form.type === 'percent' ? '10' : '50'} placeholderTextColor={colors.inkSoft} />
          </View>

          <Text style={s.label}>Apply to</Text>
          <Press style={s.pickBtn} onPress={() => setShowPicker(true)} haptic="light">
            <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: colors.ink, fontSize: 13 }}>
              {pickedIds.size ? `🛒 ${pickedIds.size} product${pickedIds.size > 1 ? 's' : ''} selected — tap to change` : '🏪 Whole shop — tap to pick specific products'}
            </Text>
          </Press>
          {pickedProducts.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {pickedProducts.slice(0, 6).map(p => (
                <View key={p.id} style={s.prodChip}><Text style={{ fontSize: 11, fontFamily: 'Manrope_700Bold', color: colors.accentDark }}>{p.name}</Text></View>
              ))}
              {pickedProducts.length > 6 && <Text style={{ color: colors.inkMid, fontSize: 11 }}>+{pickedProducts.length - 6} more</Text>}
            </View>
          )}

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
            <Text style={[s.label, { marginTop: 0, marginBottom: 0 }]}>Offer name & code</Text>
            <Press onPress={autoFill} haptic="light" style={s.autoBtn}>
              <Text style={{ color: colors.brandDark, fontFamily: 'Manrope_800ExtraBold', fontSize: 12 }}>✨ Suggest for me</Text>
            </Press>
          </View>
          <TextInput style={[s.input, { marginTop: 8 }]} value={form.title} onChangeText={set('title')}
            placeholder='e.g. 10% off on all Amul milk' placeholderTextColor={colors.inkSoft} />
          <TextInput style={[s.input, { marginTop: 8, fontFamily: 'Manrope_800ExtraBold', letterSpacing: 2 }]} value={form.code}
            onChangeText={t => set('code')(t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16))}
            placeholder='COUPON CODE e.g. MILK10' placeholderTextColor={colors.inkSoft} autoCapitalize="characters" />

          <Text style={s.label}>Who can use it?</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {LIMITS.map(l => (
              <TouchableOpacity key={l.label} style={[s.chip, form.usageLimit === l.value && s.chipOn]}
                onPress={() => set('usageLimit')(l.value)} activeOpacity={0.7}>
                <Text style={[s.chipTxt, form.usageLimit === l.value && s.chipTxtOn]}>{l.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {form.usageLimit != null && (
            <Text style={{ color: colors.accentDark, fontSize: 11, fontFamily: 'Manrope_700Bold', marginTop: 6 }}>
              🔥 Only the first {form.usageLimit} customers can use it — then it disappears automatically.
            </Text>
          )}

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={s.label}>Min order (₹)</Text>
              <TextInput style={s.input} value={form.minOrder} onChangeText={t => set('minOrder')(t.replace(/\D/g, ''))}
                keyboardType="number-pad" placeholder="0" placeholderTextColor={colors.inkSoft} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.label}>Max discount (₹)</Text>
              <TextInput style={s.input} value={form.maxDiscount} onChangeText={t => set('maxDiscount')(t.replace(/\D/g, ''))}
                keyboardType="number-pad" placeholder="no cap" placeholderTextColor={colors.inkSoft} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.label}>Ends (YYYY-MM-DD)</Text>
              <TextInput style={s.input} value={form.endsAt} onChangeText={set('endsAt')}
                placeholder="never" placeholderTextColor={colors.inkSoft} autoCapitalize="none" />
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
            <Press style={[s.btn, { backgroundColor: colors.inkLine }]} onPress={() => setShow(false)} haptic="light">
              <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: colors.inkMid }}>Cancel</Text>
            </Press>
            <Press style={[s.btn, { backgroundColor: colors.accent, flex: 1 }]} onPress={create} haptic="success">
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold' }}>Publish offer</Text>}
            </Press>
          </View>
        </ScrollView>

        {/* ── Product picker (nested modal) ── */}
        <Modal visible={showPicker} animationType="slide" onRequestClose={() => setShowPicker(false)}>
          <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: 56 }}>
            <View style={{ paddingHorizontal: space.lg }}>
              <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 18 }}>Pick products</Text>
              <Text style={{ color: colors.inkMid, fontSize: 12, marginTop: 2 }}>Leave empty to apply to the whole shop</Text>
              <TextInput style={[s.input, { marginTop: 10 }]} value={pickerSearch} onChangeText={setPickerSearch}
                placeholder="Search your inventory…" placeholderTextColor={colors.inkSoft} />
            </View>
            <ScrollView contentContainerStyle={{ padding: space.lg, gap: 8 }}>
              {filteredPickerProducts.map(p => {
                const on = pickedIds.has(p.id);
                return (
                  <TouchableOpacity key={p.id} activeOpacity={0.7}
                    style={[s.pickRow, on && { borderColor: colors.accent, backgroundColor: '#FCEDD8' }]}
                    onPress={() => setPickedIds(prev => {
                      const next = new Set(prev);
                      on ? next.delete(p.id) : next.add(p.id);
                      return next;
                    })}>
                    {p.imageUrl
                      ? <Image source={{ uri: p.imageUrl }} style={s.pickImg} />
                      : <View style={[s.pickImg, { alignItems: 'center', justifyContent: 'center' }]}><Text>📦</Text></View>}
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: 'Manrope_700Bold', fontSize: 13 }} numberOfLines={1}>{p.name}</Text>
                      <Text style={{ color: colors.inkMid, fontSize: 11 }}>{[(p as any).brand, (p as any).size || p.unit].filter(Boolean).join(' · ')} · {inr(p.price)}</Text>
                    </View>
                    <Text style={{ fontSize: 18 }}>{on ? '✅' : '⬜'}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <View style={{ padding: space.lg }}>
              <Press style={[s.btn, { backgroundColor: colors.accent }]} onPress={() => setShowPicker(false)} haptic="medium">
                <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold' }}>Done ({pickedIds.size} selected)</Text>
              </Press>
            </View>
          </View>
        </Modal>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  back: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.inkLine, marginRight: 12 },
  title: { fontFamily: 'Manrope_800ExtraBold', fontSize: 20, color: colors.ink },
  sub: { color: colors.inkMid, fontSize: 13, lineHeight: 19, marginBottom: 14 },
  addBtn: { backgroundColor: colors.accent, padding: 15, borderRadius: 14, alignItems: 'center', marginBottom: 14 },
  empty: { backgroundColor: '#fff', padding: 24, borderRadius: 18, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
  offerCard: { backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' },
  codePill: { alignSelf: 'flex-start', backgroundColor: '#FCEDD8', borderWidth: 1.5, borderColor: '#F2D9B8', borderStyle: 'dashed', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3 },
  codeTxt: { fontFamily: 'Manrope_800ExtraBold', fontSize: 13, color: colors.accentDark, letterSpacing: 1.5 },
  label: { fontFamily: 'Manrope_800ExtraBold', fontSize: 12, color: colors.inkMid, marginTop: 16, marginBottom: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.inkLine, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 11, fontSize: 14, color: colors.ink },
  chip: { paddingHorizontal: 12, paddingVertical: 11, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.inkLine },
  chipOn: { backgroundColor: colors.accentLight, borderColor: colors.accent },
  chipTxt: { fontSize: 12, fontFamily: 'Manrope_700Bold', color: colors.inkMid },
  chipTxtOn: { color: colors.accentDark },
  pickBtn: { backgroundColor: '#fff', borderRadius: 12, padding: 14, borderWidth: 1.5, borderColor: colors.inkLine, borderStyle: 'dashed' },
  prodChip: { backgroundColor: '#FCEDD8', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: '#F2D9B8' },
  autoBtn: { backgroundColor: colors.brandLight, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  btn: { paddingHorizontal: 18, paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  pickRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 14, padding: 10, borderWidth: 1.5, borderColor: 'rgba(0,0,0,0.05)' },
  pickImg: { width: 44, height: 44, borderRadius: 10, backgroundColor: colors.inkBg },
});
