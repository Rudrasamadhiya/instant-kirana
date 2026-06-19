/**
 * AddProduct.tsx — fast product onboarding for shops with 1000s of items.
 *
 * Two modes:
 *  1. SEARCH CATALOG (default) — shared master catalog: if any shop has ever
 *     added "Amul Taaza 500 ml", it shows up here with image and typical MRP.
 *     Tap a size → set your price & stock → added. No typing, no photos.
 *  2. CREATE NEW — full form for products not in the catalog yet, with
 *     suggested images (pick up to 4), gallery upload, or camera. What you
 *     create is added to the shared catalog so the next shop gets it free.
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView, FlatList,
  Alert, KeyboardAvoidingView, Platform, Image, ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { productApi, mediaApi, storeApi, CatalogGroup, CatalogVariant } from '../api/client';
import Img from '../ui/Img';
import { useApp } from '../store';
import { colors, inr, space } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';

const CATEGORIES = [
  { label: 'Vegetables', emoji: '🥕' }, { label: 'Fruits', emoji: '🍎' },
  { label: 'Dairy', emoji: '🥛' },      { label: 'Bakery', emoji: '🍞' },
  { label: 'Grocery', emoji: '🛒' },    { label: 'Snacks', emoji: '🍪' },
  { label: 'Beverages', emoji: '🥤' },  { label: 'Personal Care', emoji: '🧴' },
  { label: 'Home Care', emoji: '🧹' },  { label: 'Baby Care', emoji: '👶' },
  { label: 'Frozen', emoji: '🧊' },     { label: 'Medicines', emoji: '💊' },
];
const SIZES = ['100 ml', '200 ml', '500 ml', '1 L', '2 L', '100 g', '250 g', '500 g', '1 kg', '5 kg', '1 pc', '6 pcs'];

type SuggestedImage = { url: string; selected: boolean };
type LocalImage = { url: string }; // already uploaded to our storage

export default function AddProduct() {
  const nav = useNavigation<any>();
  const { storeId } = useApp();

  const [mode, setMode] = useState<'catalog' | 'new'>('catalog');
  // Shop's state → regional brands (Sanchi, Top N Town, Nandini…) rank first
  const [shopState, setShopState] = useState<string | undefined>(undefined);
  useEffect(() => {
    storeApi.get('/stores/me')
      .then(({ data }) => setShopState(data?.state || undefined))
      .catch(() => {});
  }, []);

  // ── Catalog search state ────────────────────────────────────────────────
  const [query, setQuery] = useState('');
  const [groups, setGroups] = useState<CatalogGroup[]>([]);
  const [searching, setSearching] = useState(false);
  const [picked, setPicked] = useState<{ group: CatalogGroup; variant: CatalogVariant } | null>(null);
  const [price, setPrice] = useState('');
  const [mrp, setMrp] = useState('');
  const [qty, setQty] = useState('10');
  const [adding, setAdding] = useState(false);
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Create-new state ────────────────────────────────────────────────────
  const [form, setForm] = useState({
    name: '', brand: '', category: 'Grocery', size: '',
    price: '', mrp: '', qty: '10', description: '',
  });
  // Live "did you mean" suggestions while typing the name
  const [nameSuggestions, setNameSuggestions] = useState<CatalogGroup[]>([]);
  const nameDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [suggested, setSuggested] = useState<SuggestedImage[]>([]);
  const [suggesting, setSuggesting] = useState(false);
  const [uploads, setUploads] = useState<LocalImage[]>([]);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStep, setSaveStep] = useState('');

  const set = (k: keyof typeof form) => (v: string) => setForm(f => ({ ...f, [k]: v }));

  /** Typing a name in Create-New checks the catalog live — if it already
   *  exists, one tap fills everything (or jumps to quick-add). */
  const onNameTyped = (v: string) => {
    set('name')(v);
    if (nameDebounce.current) clearTimeout(nameDebounce.current);
    if (v.trim().length < 3) { setNameSuggestions([]); return; }
    nameDebounce.current = setTimeout(() => {
      productApi.get('/products/catalog/search', { params: { q: v, state: shopState } })
        .then(({ data }) => setNameSuggestions((data.groups ?? []).slice(0, 3)))
        .catch(() => setNameSuggestions([]));
    }, 400);
  };

  const useSuggestion = (g: CatalogGroup) => {
    setNameSuggestions([]);
    if (g.variants.length) {
      // It exists in the catalog — go straight to one-tap add
      setMode('catalog');
      setQuery(`${g.brand} ${g.name}`.trim());
      setGroups([g]);
      openVariant(g, g.variants[0]);
    } else {
      setForm(f => ({ ...f, name: g.name, brand: g.brand || f.brand, category: g.category || f.category }));
    }
  };

  /** One-tap professional description from what's already filled in. */
  const autoDescription = () => {
    const name = form.name.trim();
    if (!name) return Alert.alert('Type the product name first');
    const brand = form.brand.trim();
    const size = form.size.trim();
    const full = [brand, name, size && `(${size})`].filter(Boolean).join(' ');
    const byCategory: Record<string, string> = {
      'Dairy': 'Fresh and pure — stored hygienically, perfect for daily use.',
      'Vegetables': 'Farm-fresh, hand-picked quality. Sold loose at honest weight.',
      'Fruits': 'Fresh, naturally ripened and hand-picked.',
      'Bakery': 'Baked fresh — soft and ready to eat.',
      'Snacks': 'Crispy, sealed-pack freshness. Great with chai!',
      'Beverages': 'Chilled and refreshing — served cold on request.',
      'Personal Care': 'Genuine branded product, sealed pack with full MRP billing.',
      'Home Care': 'Genuine branded product for a cleaner home.',
      'Grocery': 'Daily-essential quality at a fair price.',
      'Baby Care': 'Gentle, safe and genuine — sealed pack.',
      'Frozen': 'Kept frozen end-to-end for full freshness.',
      'Medicines': 'Genuine, within expiry — check pack before use.',
    };
    const line2 = byCategory[form.category] ?? 'Genuine quality at a fair price.';
    set('description')(`${full} — ${line2} Order now for quick doorstep delivery.`);
  };

  // ── Catalog search (debounced, region-aware) ───────────────────────────
  const runSearch = (q: string) => {
    setSearching(true);
    productApi.get('/products/catalog/search', { params: { q, state: shopState } })
      .then(({ data }) => setGroups(data.groups ?? []))
      .catch(() => setGroups([]))
      .finally(() => setSearching(false));
  };

  // popular items on open; refresh once we know the shop's state
  useEffect(() => { if (!query) runSearch(''); }, [shopState]); // eslint-disable-line react-hooks/exhaustive-deps

  const onQuery = (q: string) => {
    setQuery(q);
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => runSearch(q), 350);
  };

  const openVariant = (group: CatalogGroup, variant: CatalogVariant) => {
    setPicked({ group, variant });
    setPrice(variant.suggestedMrp ? String(variant.suggestedMrp) : '');
    setMrp(variant.suggestedMrp ? String(variant.suggestedMrp) : '');
    setQty('10');
  };

  const addFromCatalog = async () => {
    if (!picked || !storeId) return;
    const p = Number(price);
    if (!p) return Alert.alert('Enter your selling price');
    setAdding(true);
    try {
      // Copy the catalog image into OUR Firebase storage the first time a
      // shop stocks this product (external URLs stay only as a fallback).
      let imageUrl: string | undefined;
      const ext = picked.variant.imageUrl || picked.group.imageUrl || undefined;
      if (ext && !ext.includes('firebasestorage') && !ext.includes('storage.googleapis.com')) {
        try {
          const { data: imported } = await mediaApi.post('/media/import/product', { url: ext });
          if (imported?.url) imageUrl = imported.url;
        } catch { /* keep the external URL as fallback */ }
      }

      await productApi.post('/products', {
        storeId,
        catalogId: picked.variant.id,
        name: picked.group.name,
        brand: picked.group.brand,
        category: picked.group.category,
        size: picked.variant.size,
        unit: picked.variant.size,
        price: p,
        mrp: Number(mrp) || undefined,
        stockQty: Number(qty) || 0,
        ...(imageUrl ? { imageUrl, images: [imageUrl] } : {}),
      });
      setAddedIds(prev => new Set(prev).add(picked.variant.id));
      setPicked(null);
    } catch (e: any) {
      Alert.alert('Could not add', e?.response?.data?.message || String(e));
    } finally { setAdding(false); }
  };

  // ── Image suggestions (create-new) ──────────────────────────────────────
  const fetchSuggestions = async () => {
    const q = [form.brand, form.name, form.size].filter(Boolean).join(' ').trim();
    if (!q) return Alert.alert('Type the product name first', 'Then I can find matching images.');
    setSuggesting(true);
    try {
      const { data } = await productApi.get('/products/catalog/images', { params: { q } });
      const imgs: string[] = data.images ?? [];
      if (!imgs.length) {
        Alert.alert('No images found', 'Try a simpler name, or use Upload / Camera below.');
      }
      setSuggested(imgs.map(url => ({ url, selected: false })));
    } catch (e: any) {
      Alert.alert('Could not fetch images', e?.response?.data?.message || String(e));
    } finally { setSuggesting(false); }
  };

  const toggleSuggested = (i: number) => {
    setSuggested(prev => {
      const sel = prev.filter(s => s.selected).length;
      return prev.map((s, idx) => {
        if (idx !== i) return s;
        if (!s.selected && sel + uploads.length >= 4) {
          Alert.alert('Maximum 4 images');
          return s;
        }
        return { ...s, selected: !s.selected };
      });
    });
  };

  const pickFrom = async (source: 'gallery' | 'camera') => {
    const chosenCount = suggested.filter(s => s.selected).length + uploads.length;
    if (chosenCount >= 4) return Alert.alert('Maximum 4 images');

    const perm = source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return Alert.alert('Permission needed', `Allow ${source} access in settings.`);

    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ quality: 0.8, allowsEditing: true, aspect: [1, 1] })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: true, aspect: [1, 1] });
    if (result.canceled) return;

    setUploadBusy(true);
    try {
      const asset = result.assets[0];
      const fd = new FormData();
      fd.append('file', {
        uri: asset.uri, type: asset.mimeType || 'image/jpeg',
        name: `product_${Date.now()}.jpg`,
      } as any);
      const { data } = await mediaApi.post('/media/upload/product', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (!data.url) throw new Error('Upload failed');
      setUploads(prev => [...prev, { url: data.url }]);
    } catch (e: any) {
      Alert.alert('Upload failed', e?.response?.data?.message || e.message);
    } finally { setUploadBusy(false); }
  };

  // ── Save new product ─────────────────────────────────────────────────────
  const saveNew = async () => {
    if (!storeId) return;
    if (!form.name.trim()) return Alert.alert('Product name is required');
    const p = Number(form.price);
    if (!p) return Alert.alert('Enter the selling price');

    setSaving(true);
    try {
      // 1. Import the chosen suggested images into OUR storage
      const chosen = suggested.filter(s => s.selected);
      const finalImages: string[] = [...uploads.map(u => u.url)];
      for (let i = 0; i < chosen.length; i++) {
        setSaveStep(`Saving image ${i + 1} of ${chosen.length}…`);
        try {
          const { data } = await mediaApi.post('/media/import/product', { url: chosen[i].url });
          if (data.url) finalImages.push(data.url);
        } catch { /* skip images that fail to import */ }
      }

      // 2. Create the product (also grows the shared catalog)
      setSaveStep('Adding product…');
      await productApi.post('/products', {
        storeId,
        name: form.name.trim(),
        brand: form.brand.trim() || undefined,
        category: form.category,
        size: form.size || undefined,
        unit: form.size || undefined,
        price: p,
        mrp: Number(form.mrp) || undefined,
        stockQty: Number(form.qty) || 0,
        description: form.description.trim() || undefined,
        imageUrl: finalImages[0],
        images: finalImages,
        addToCatalog: !!form.brand.trim(), // branded items help every shop
      });

      Alert.alert('✅ Product added', `${form.name.trim()} is now in your inventory.`, [
        { text: 'Add another', onPress: () => { setForm({ name: '', brand: '', category: form.category, size: '', price: '', mrp: '', qty: '10', description: '' }); setSuggested([]); setUploads([]); setNameSuggestions([]); } },
        { text: 'Done', onPress: () => nav.goBack() },
      ]);
    } catch (e: any) {
      Alert.alert('Could not add product', e?.response?.data?.message || String(e));
    } finally { setSaving(false); setSaveStep(''); }
  };

  const chosenCount = suggested.filter(s => s.selected).length + uploads.length;

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1, backgroundColor: '#FAF6EE' }}>

        {/* Header */}
        <LinearGradient colors={['#07433B', '#062F2A']} style={s.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Press onPress={() => nav.goBack()} style={s.back} haptic="light">
              <Text style={{ color: '#fff', fontSize: 18 }}>←</Text>
            </Press>
            <View>
              <Text style={s.headerMeta}>INVENTORY</Text>
              <Text style={s.headerTitle}>Add Products</Text>
            </View>
          </View>

          {/* Mode switch */}
          <View style={s.segment}>
            {(['catalog', 'new'] as const).map(m => (
              <TouchableOpacity key={m} style={[s.segmentBtn, mode === m && s.segmentBtnOn]}
                onPress={() => setMode(m)} activeOpacity={0.8}>
                <Text style={[s.segmentTxt, mode === m && s.segmentTxtOn]}>
                  {m === 'catalog' ? '🔍 Search catalog' : '➕ Create new'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </LinearGradient>

        {mode === 'catalog' ? (
          /* ════════════════ CATALOG MODE ════════════════ */
          <View style={{ flex: 1 }}>
            <View style={s.searchWrap}>
              <Text style={{ fontSize: 15, marginRight: 8 }}>🔎</Text>
              <TextInput
                style={{ flex: 1, fontSize: 15, color: colors.ink, paddingVertical: 0 }}
                placeholder="Try: amul milk, parle, maggi…"
                placeholderTextColor={colors.inkSoft}
                value={query} onChangeText={onQuery} autoFocus
              />
              {searching && <ActivityIndicator size="small" color={colors.accent} />}
            </View>

            <FlatList
              data={groups}
              keyExtractor={(g, i) => `${g.brand}|${g.name}|${i}`}
              contentContainerStyle={{ padding: space.lg, paddingBottom: 120, gap: 10 }}
              keyboardShouldPersistTaps="handled"
              ListHeaderComponent={
                <Text style={s.hint}>
                  {query ? 'Tap a size to add it to your shop' : '⭐ Popular products — tap a size to add'}
                </Text>
              }
              ListEmptyComponent={!searching ? (
                <View style={s.emptyCat}>
                  <Text style={{ fontSize: 36 }}>🤷</Text>
                  <Text style={{ fontFamily: 'Manrope_800ExtraBold', marginTop: 8, color: colors.ink }}>"{query}" is not in the catalog yet</Text>
                  <Text style={{ color: colors.inkMid, fontSize: 12, marginTop: 4, textAlign: 'center' }}>
                    Be the first to add it — it takes a minute and every other shop will thank you.
                  </Text>
                  <Press style={s.createBtn} haptic="medium"
                    onPress={() => { setForm(f => ({ ...f, name: query })); setMode('new'); }}>
                    <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold' }}>➕ Create "{query}"</Text>
                  </Press>
                </View>
              ) : null}
              renderItem={({ item: g, index }) => (
                <FadeIn delay={index * 25}>
                  <View style={s.groupCard}>
                    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                      {g.imageUrl ? (
                        <Img uri={g.imageUrl} width={160} style={s.groupImg} />
                      ) : (
                        <View style={[s.groupImg, s.groupImgEmpty]}><Text style={{ fontSize: 24 }}>📦</Text></View>
                      )}
                      <View style={{ flex: 1 }}>
                        {!!g.brand && <Text style={s.groupBrand}>{g.brand}</Text>}
                        <Text style={s.groupName} numberOfLines={2}>{g.name}</Text>
                        <Text style={s.groupMeta}>{g.category}</Text>
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                      {g.variants.map(v => {
                        const done = addedIds.has(v.id);
                        return (
                          <TouchableOpacity key={v.id}
                            style={[s.sizeChip, done && s.sizeChipDone]}
                            disabled={done}
                            onPress={() => openVariant(g, v)} activeOpacity={0.7}>
                            <Text style={[s.sizeChipTxt, done && { color: '#0A4A41' }]}>
                              {done ? '✓ ' : ''}{v.size || 'Standard'}
                              {v.suggestedMrp ? `  ·  ~${inr(v.suggestedMrp)}` : ''}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                </FadeIn>
              )}
            />

            {/* Quick-add sheet for the picked variant */}
            {picked && (
              <View style={s.sheet}>
                <View style={s.sheetCard}>
                  <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 16, color: colors.ink }}>
                    {picked.group.brand ? picked.group.brand + ' ' : ''}{picked.group.name}
                    <Text style={{ color: colors.accentDark }}>  ·  {picked.variant.size}</Text>
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.label}>Your price (₹) *</Text>
                      <TextInput style={s.input} value={price} onChangeText={t => setPrice(t.replace(/[^\d.]/g, ''))}
                        keyboardType="decimal-pad" autoFocus placeholder="0" placeholderTextColor={colors.inkSoft} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.label}>MRP (₹)</Text>
                      <TextInput style={s.input} value={mrp} onChangeText={t => setMrp(t.replace(/[^\d.]/g, ''))}
                        keyboardType="decimal-pad" placeholder="0" placeholderTextColor={colors.inkSoft} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.label}>Stock</Text>
                      <TextInput style={s.input} value={qty} onChangeText={t => setQty(t.replace(/\D/g, ''))}
                        keyboardType="number-pad" placeholder="10" placeholderTextColor={colors.inkSoft} />
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                    <Press style={[s.sheetBtn, { backgroundColor: colors.inkLine }]} onPress={() => setPicked(null)} haptic="light">
                      <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: colors.inkMid }}>Cancel</Text>
                    </Press>
                    <Press style={[s.sheetBtn, { backgroundColor: colors.accent, flex: 1 }]} onPress={addFromCatalog} haptic="success">
                      {adding ? <ActivityIndicator color="#fff" /> :
                        <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold' }}>Add to my shop</Text>}
                    </Press>
                  </View>
                </View>
              </View>
            )}
          </View>
        ) : (
          /* ════════════════ CREATE-NEW MODE ════════════════ */
          <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: 140 }} keyboardShouldPersistTaps="handled">
            <Text style={s.label}>Product name *</Text>
            <TextInput style={s.input} value={form.name} onChangeText={onNameTyped}
              placeholder="e.g. Taaza Toned Milk" placeholderTextColor={colors.inkSoft} autoCapitalize="words" />

            {/* "Already in catalog" live suggestions */}
            {nameSuggestions.length > 0 && (
              <View style={s.suggestBox}>
                <Text style={{ fontSize: 11, fontFamily: 'Manrope_800ExtraBold', color: colors.brandDark, marginBottom: 6 }}>
                  ⚡ Already in the catalog — tap to add instantly:
                </Text>
                {nameSuggestions.map((g, i) => (
                  <TouchableOpacity key={i} style={s.suggestRow} onPress={() => useSuggestion(g)} activeOpacity={0.7}>
                    <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 13, color: colors.ink }} numberOfLines={1}>
                      {[g.brand, g.name].filter(Boolean).join(' ')}
                    </Text>
                    <Text style={{ color: colors.inkMid, fontSize: 11 }}>
                      {g.variants.map(v => v.size).filter(Boolean).join(' · ') || g.category}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Text style={s.label}>Brand / company</Text>
            <TextInput style={s.input} value={form.brand} onChangeText={set('brand')}
              placeholder="e.g. Amul (leave empty for loose items)" placeholderTextColor={colors.inkSoft} autoCapitalize="words" />

            <Text style={s.label}>Category</Text>
            <View style={s.chipRow}>
              {CATEGORIES.map(c => (
                <TouchableOpacity key={c.label} style={[s.chip, form.category === c.label && s.chipOn]}
                  onPress={() => set('category')(c.label)} activeOpacity={0.7}>
                  <Text style={[s.chipTxt, form.category === c.label && s.chipTxtOn]}>{c.emoji} {c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={s.label}>Pack size</Text>
            <View style={s.chipRow}>
              {SIZES.map(sz => (
                <TouchableOpacity key={sz} style={[s.chip, form.size === sz && s.chipOn]}
                  onPress={() => set('size')(form.size === sz ? '' : sz)} activeOpacity={0.7}>
                  <Text style={[s.chipTxt, form.size === sz && s.chipTxtOn]}>{sz}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput style={[s.input, { marginTop: 8 }]} value={form.size} onChangeText={set('size')}
              placeholder="or type a custom size, e.g. 330 ml" placeholderTextColor={colors.inkSoft} />

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
              <View style={{ flex: 1 }}>
                <Text style={s.label}>Your price (₹) *</Text>
                <TextInput style={s.input} value={form.price} onChangeText={t => set('price')(t.replace(/[^\d.]/g, ''))}
                  keyboardType="decimal-pad" placeholder="0" placeholderTextColor={colors.inkSoft} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.label}>MRP (₹)</Text>
                <TextInput style={s.input} value={form.mrp} onChangeText={t => set('mrp')(t.replace(/[^\d.]/g, ''))}
                  keyboardType="decimal-pad" placeholder="0" placeholderTextColor={colors.inkSoft} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.label}>Stock qty</Text>
                <TextInput style={s.input} value={form.qty} onChangeText={t => set('qty')(t.replace(/\D/g, ''))}
                  keyboardType="number-pad" placeholder="10" placeholderTextColor={colors.inkSoft} />
              </View>
            </View>

            {/* ── Description ────────────────────────────────────────── */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 }}>
              <Text style={[s.label, { marginTop: 0, marginBottom: 0 }]}>Description</Text>
              <Press onPress={autoDescription} haptic="light" style={s.autoBtn}>
                <Text style={{ color: colors.brandDark, fontFamily: 'Manrope_800ExtraBold', fontSize: 12 }}>✨ Write for me</Text>
              </Press>
            </View>
            <TextInput
              style={[s.input, { marginTop: 6, minHeight: 70, textAlignVertical: 'top' }]}
              value={form.description} onChangeText={set('description')}
              placeholder="What makes it good? Tap ✨ to auto-write."
              placeholderTextColor={colors.inkSoft} multiline
            />

            {/* ── Images ─────────────────────────────────────────────── */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 }}>
              <Text style={[s.label, { marginTop: 0, marginBottom: 0 }]}>Product images ({chosenCount}/4)</Text>
              <Press onPress={fetchSuggestions} haptic="medium" style={s.suggestBtn}>
                {suggesting ? <ActivityIndicator size="small" color="#fff" /> :
                  <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 12 }}>✨ Find images for me</Text>}
              </Press>
            </View>

            {suggested.length > 0 && (
              <>
                <Text style={s.hint}>Tap the ones that match your product (up to 4) — we save them to your shop</Text>
                <View style={s.imgGrid}>
                  {suggested.map((img, i) => (
                    <TouchableOpacity key={img.url} onPress={() => toggleSuggested(i)} activeOpacity={0.8}
                      style={[s.imgCell, img.selected && s.imgCellOn]}>
                      <Img uri={img.url} width={240} style={{ width: '100%', height: '100%' }} />
                      {img.selected && (
                        <View style={s.imgCheck}><Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold' }}>✓</Text></View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {uploads.length > 0 && (
              <View style={[s.imgGrid, { marginTop: 8 }]}>
                {uploads.map((u, i) => (
                  <View key={u.url} style={[s.imgCell, s.imgCellOn]}>
                    <Image source={{ uri: u.url }} style={{ width: '100%', height: '100%' }} />
                    <TouchableOpacity style={s.imgRemove} onPress={() => setUploads(prev => prev.filter((_, idx) => idx !== i))}>
                      <Text style={{ color: '#fff', fontSize: 11, fontFamily: 'Manrope_800ExtraBold' }}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <Press style={s.mediaBtn} onPress={() => pickFrom('gallery')} haptic="light">
                {uploadBusy ? <ActivityIndicator size="small" color={colors.ink} /> : (
                  <><Text style={{ fontSize: 16 }}>🖼️</Text><Text style={s.mediaBtnTxt}>Upload</Text></>
                )}
              </Press>
              <Press style={s.mediaBtn} onPress={() => pickFrom('camera')} haptic="light">
                <Text style={{ fontSize: 16 }}>📷</Text><Text style={s.mediaBtnTxt}>Camera</Text>
              </Press>
            </View>

            <Press style={[s.saveBtn, saving && { opacity: 0.7 }]} disabled={saving} onPress={saveNew} haptic="success">
              <LinearGradient colors={['#EE8B1F', '#C26A05']} style={StyleSheet.absoluteFill} />
              {saving ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <ActivityIndicator color="#fff" />
                  <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold' }}>{saveStep || 'Saving…'}</Text>
                </View>
              ) : (
                <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 16 }}>Add product</Text>
              )}
            </Press>
            {!!form.brand.trim() && (
              <Text style={[s.hint, { textAlign: 'center' }]}>
                Branded products are added to the shared catalog — other shops will find "{form.brand} {form.name}" instantly.
              </Text>
            )}
          </ScrollView>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  header: { padding: space.lg, paddingTop: 54, paddingBottom: 14 },
  back: { width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  headerMeta: { color: 'rgba(255,255,255,0.4)', fontSize: 9, fontFamily: 'Manrope_800ExtraBold', letterSpacing: 1.2 },
  headerTitle: { color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 22, marginTop: 2, },
  segment: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: 4, marginTop: 14, gap: 4 },
  segmentBtn: { flex: 1, paddingVertical: 10, borderRadius: 11, alignItems: 'center' },
  segmentBtnOn: { backgroundColor: '#fff' },
  segmentTxt: { color: 'rgba(255,255,255,0.7)', fontFamily: 'Manrope_800ExtraBold', fontSize: 13 },
  segmentTxtOn: { color: '#062F2A' },

  searchWrap: { flexDirection: 'row', alignItems: 'center', margin: space.lg, marginBottom: 4, backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 11, borderWidth: 1.5, borderColor: colors.inkLine },
  hint: { color: colors.inkMid, fontSize: 12, marginBottom: 8, marginTop: 6, lineHeight: 17 },

  groupCard: { backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
  groupImg: { width: 56, height: 56, borderRadius: 12, backgroundColor: '#FAF6EE' },
  groupImgEmpty: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#F2EDE0' },
  groupBrand: { color: colors.accentDark, fontFamily: 'Manrope_800ExtraBold', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.4 },
  groupName: { fontFamily: 'Manrope_800ExtraBold', fontSize: 15, color: colors.ink, marginTop: 1 },
  groupMeta: { color: colors.inkMid, fontSize: 11, marginTop: 2 },
  sizeChip: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 11, backgroundColor: '#FCEDD8', borderWidth: 1.5, borderColor: '#F2D9B8' },
  sizeChipDone: { backgroundColor: '#EDF5F1', borderColor: '#BFE2D4' },
  sizeChipTxt: { fontFamily: 'Manrope_800ExtraBold', fontSize: 12, color: colors.accentDark },
  emptyCat: { alignItems: 'center', padding: 28, backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
  createBtn: { marginTop: 14, backgroundColor: colors.accent, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 },

  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,23,42,0.45)', padding: space.lg, paddingBottom: 28, paddingTop: 60 },
  sheetCard: { backgroundColor: '#fff', borderRadius: 20, padding: 18 },
  sheetBtn: { paddingHorizontal: 18, paddingVertical: 13, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  label: { fontFamily: 'Manrope_800ExtraBold', fontSize: 12, color: colors.inkMid, marginTop: 14, marginBottom: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.inkLine, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 11, fontSize: 15, color: colors.ink },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.inkLine },
  chipOn: { backgroundColor: '#07433B', borderColor: '#07433B' },
  chipTxt: { fontSize: 12, fontFamily: 'Manrope_700Bold', color: colors.inkMid },
  chipTxtOn: { color: '#fff' },

  suggestBtn: { backgroundColor: colors.brand, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 11, minWidth: 130, alignItems: 'center' },
  suggestBox: { backgroundColor: '#EDF5F1', borderRadius: 12, padding: 12, marginTop: 8, borderWidth: 1.5, borderColor: '#BFE2D4' },
  suggestRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#D9ECE6' },
  autoBtn: { backgroundColor: colors.brandLight, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  imgGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  imgCell: { width: '23%', aspectRatio: 1, borderRadius: 12, overflow: 'hidden', borderWidth: 2.5, borderColor: 'transparent', backgroundColor: '#F2EDE0' },
  imgCellOn: { borderColor: colors.brand },
  imgCheck: { position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' },
  imgRemove: { position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center' },
  mediaBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#fff', borderRadius: 12, paddingVertical: 13, borderWidth: 1.5, borderColor: colors.inkLine },
  mediaBtnTxt: { fontFamily: 'Manrope_800ExtraBold', fontSize: 13, color: colors.ink },
  saveBtn: { marginTop: 22, borderRadius: 16, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
