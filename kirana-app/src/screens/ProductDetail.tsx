import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Alert, TextInput,
  Image, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { productApi, mediaApi, ProductData } from '../api/client';
import { colors, inr, radius, space } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';

const PLACEHOLDER = 'https://via.placeholder.com/400x400.png?text=Product';

async function uploadImage(localUri: string): Promise<string | null> {
  try {
    const filename = localUri.split('/').pop() || 'product.jpg';
    const match    = /\.(\w+)$/.exec(filename);
    const type     = match ? `image/${match[1]}` : 'image/jpeg';
    const fd = new FormData();
    fd.append('file', { uri: localUri, name: filename, type } as any);
    const { data } = await mediaApi.post('/media/upload/product', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.url || data.imageUrl || null;
  } catch (e) {
    console.warn('Image upload failed:', e);
    return null;
  }
}

export default function ProductDetail() {
  const nav   = useNavigation<any>();
  const route = useRoute<any>();
  const { productId } = route.params as { productId: string };

  const [product,   setProduct]   = useState<ProductData | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [editing,   setEditing]   = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [stockInput, setStockInput] = useState('');
  const [newImage,  setNewImage]  = useState<string | null>(null);

  // Editable fields
  const [name,     setName]     = useState('');
  const [price,    setPrice]    = useState('');
  const [mrp,      setMrp]      = useState('');
  const [unit,     setUnit]     = useState('');
  const [category, setCategory] = useState('');

  /** Mongo serialises as _id — make sure we ALWAYS have a clean `id`. */
  const normalize = (d: any): ProductData =>
    ({ ...d, id: d?.id ?? (d?._id?.toString ? d._id.toString() : d?._id) ?? productId });

  const errMsg = (e: any) =>
    e?.response?.data?.message || e?.message || String(e);

  const load = useCallback(async () => {
    try {
      const { data } = await productApi.get(`/products/${productId}`);
      const p = normalize(data);
      setProduct(p);
      setName(p.name);
      setPrice(String(p.price));
      setMrp(String(p.mrp ?? p.price));
      setUnit((p as any).size ?? p.unit ?? '');
      setCategory(p.category ?? '');
      setStockInput(String(p.stockQty ?? 0));
    } catch (e: any) {
      Alert.alert('Failed to load product', errMsg(e));
      nav.goBack();
    } finally { setLoading(false); }
  }, [productId]);

  useEffect(() => { load(); }, [load]);

  const saveEdits = async () => {
    if (!product) return;
    if (!name.trim()) { Alert.alert('Product name is required'); return; }
    if (!price || isNaN(+price) || +price <= 0) { Alert.alert('Enter a valid price'); return; }
    setSaving(true);
    try {
      let imageUrl = product.imageUrl;
      if (newImage) {
        const url = await uploadImage(newImage);
        if (url) imageUrl = url;
      }
      const { data } = await productApi.patch(`/products/${product.id}`, {
        name:     name.trim(),
        price:    Number(price),
        mrp:      Number(mrp || price),
        size:     unit.trim() || undefined,
        unit:     unit.trim() || undefined,
        category: category.trim() || undefined,
        imageUrl,
      });
      setProduct(normalize(data));
      setNewImage(null);
      setEditing(false);
    } catch (e: any) {
      Alert.alert('Failed to update', errMsg(e));
    } finally { setSaving(false); }
  };

  const updateStock = async (qty: number) => {
    if (!product) return;
    try {
      const { data } = await productApi.patch(`/products/${product.id}/stock`, { stockQty: qty });
      const p = normalize(data);
      setProduct(p);
      setStockInput(String(p.stockQty ?? 0));
    } catch (e: any) {
      Alert.alert('Failed to update stock', errMsg(e));
    }
  };

  const toggleAvailability = async () => {
    if (!product) return;
    try {
      const { data } = await productApi.patch(`/products/${product.id}/toggle`, { inStock: !product.inStock });
      setProduct(normalize(data));
    } catch (e: any) {
      Alert.alert('Failed to toggle availability', errMsg(e));
    }
  };

  const deleteProduct = () => {
    if (!product) return;
    Alert.alert(
      'Delete product?',
      `"${product.name}" will be permanently removed from your inventory.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            try {
              await productApi.delete(`/products/${product.id}`);
              nav.goBack();
            } catch (e: any) {
              Alert.alert('Failed to delete', String(e));
            }
          },
        },
      ],
    );
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission needed', 'Allow access to photos.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.7,
    });
    if (!result.canceled) setNewImage(result.assets[0].uri);
  };

  const stockQty = product?.stockQty ?? 0;
  const stockColor = stockQty === 0 ? '#CE4A3C' : stockQty <= 5 ? '#EE8B1F' : '#1B7A4E';
  const imageSource = { uri: newImage || product?.imageUrl || PLACEHOLDER };

  if (loading || !product) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <Text style={{ color: colors.inkMid }}>Loading…</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#FAF6EE' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

      {/* Header */}
      <LinearGradient colors={['#EE8B1F', '#C26A05']} style={styles.header}>
        <Press onPress={() => nav.goBack()} style={styles.backBtn} haptic="light">
          <Text style={{ color: '#fff', fontSize: 20 }}>←</Text>
        </Press>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>{product.name}</Text>
          <Text style={styles.headerSub}>{product.category}</Text>
        </View>
        <Press onPress={deleteProduct} style={styles.deleteBtn} haptic="medium">
          <Text style={{ fontSize: 18 }}>🗑️</Text>
        </Press>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: space.lg, gap: 16, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}>

        {/* Product image */}
        <FadeIn>
          <View style={styles.imageCard}>
            <Press onPress={editing ? pickImage : undefined} haptic="light">
              <Image source={imageSource} style={styles.productImage} resizeMode="cover" />
              {editing && (
                <View style={styles.imageOverlay}>
                  <Text style={{ fontSize: 28 }}>📷</Text>
                  <Text style={{ color: '#fff', fontFamily: 'Manrope_700Bold', fontSize: 12, marginTop: 4 }}>Change photo</Text>
                </View>
              )}
            </Press>

            {/* Gallery — front / back / labels (tap to view) */}
            {!editing && (product.images?.length ?? 0) > 1 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, padding: 10 }}>
                {product.images!.map((img, i) => (
                  <Press key={img} haptic="light"
                    onPress={() => setProduct(p => p ? { ...p, imageUrl: img } : p)}>
                    <Image source={{ uri: img }}
                      style={{
                        width: 56, height: 56, borderRadius: 10, backgroundColor: '#F2EDE0',
                        borderWidth: 2, borderColor: product.imageUrl === img ? colors.accent : 'transparent',
                      }} />
                  </Press>
                ))}
              </ScrollView>
            )}

            {/* Quick availability toggle */}
            <Press
              style={[styles.availBadge, { backgroundColor: product.inStock ? '#D9ECE6' : '#FBEAE6' }]}
              onPress={toggleAvailability}
              haptic="medium">
              <Text style={{ fontSize: 14 }}>{product.inStock ? '✅' : '❌'}</Text>
              <Text style={[styles.availText, { color: product.inStock ? '#0A4A41' : '#A93A2E' }]}>
                {product.inStock ? 'In stock — tap to mark out of stock' : 'Out of stock — tap to restore'}
              </Text>
            </Press>
          </View>
        </FadeIn>

        {/* Stock management */}
        <FadeIn delay={40}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Stock level</Text>
            <View style={styles.stockRow}>
              <Press style={styles.stockBtn}
                onPress={() => { const n = Math.max(0, stockQty - 1); updateStock(n); setStockInput(String(n)); }}
                haptic="light">
                <Text style={{ fontSize: 22, color: colors.ink }}>−</Text>
              </Press>
              <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <TextInput
                  style={[styles.stockInput, { color: stockColor }]}
                  value={stockInput}
                  onChangeText={v => setStockInput(v.replace(/[^0-9]/g, ''))}
                  onEndEditing={() => {
                    const n = parseInt(stockInput, 10);
                    if (!isNaN(n) && n >= 0) updateStock(n);
                    else setStockInput(String(stockQty));
                  }}
                  keyboardType="number-pad"
                />
                <Text style={{ fontSize: 11, color: colors.inkMid, fontFamily: 'Manrope_600SemiBold' }}>
                  {stockQty === 0 ? 'OUT OF STOCK' : stockQty <= 5 ? 'LOW STOCK' : 'IN STOCK'}
                </Text>
              </View>
              <Press style={styles.stockBtn}
                onPress={() => { const n = stockQty + 1; updateStock(n); setStockInput(String(n)); }}
                haptic="light">
                <Text style={{ fontSize: 22, color: colors.ink }}>+</Text>
              </Press>
            </View>
            <View style={styles.stockBar}>
              <View style={[styles.stockFill, {
                width: `${Math.min(100, (stockQty / 50) * 100)}%`,
                backgroundColor: stockColor,
              }]} />
            </View>
          </View>
        </FadeIn>

        {/* Product details */}
        <FadeIn delay={60}>
          <View style={styles.section}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={styles.sectionTitle}>Product details</Text>
              {!editing ? (
                <Press style={styles.editBtn} onPress={() => setEditing(true)} haptic="light">
                  <Text style={{ fontSize: 12, color: colors.accent, fontFamily: 'Manrope_800ExtraBold' }}>✏️ Edit</Text>
                </Press>
              ) : (
                <Press style={[styles.editBtn, { borderColor: '#fca5a5', backgroundColor: '#fff5f5' }]}
                  onPress={() => {
                    setEditing(false);
                    setNewImage(null);
                    setName(product.name);
                    setPrice(String(product.price));
                    setMrp(String(product.mrp ?? product.price));
                    setUnit(product.unit ?? '');
                    setCategory(product.category ?? '');
                  }} haptic="light">
                  <Text style={{ fontSize: 12, color: '#CE4A3C', fontFamily: 'Manrope_800ExtraBold' }}>✕ Cancel</Text>
                </Press>
              )}
            </View>

            <Row label="Name">
              {editing ? (
                <TextInput style={styles.fieldInput} value={name} onChangeText={setName} placeholder="Product name" placeholderTextColor={colors.inkSoft} />
              ) : <Text style={styles.fieldValue}>{product.name}</Text>}
            </Row>

            <Row label="Category">
              {editing ? (
                <TextInput style={styles.fieldInput} value={category} onChangeText={setCategory} placeholder="e.g. Dairy" placeholderTextColor={colors.inkSoft} />
              ) : <Text style={styles.fieldValue}>{product.category}</Text>}
            </Row>

            <Row label="Unit">
              {editing ? (
                <TextInput style={styles.fieldInput} value={unit} onChangeText={setUnit} placeholder="e.g. 500g, 1 L" placeholderTextColor={colors.inkSoft} />
              ) : <Text style={styles.fieldValue}>{product.unit || '—'}</Text>}
            </Row>

            <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowLabel}>Selling price</Text>
                {editing ? (
                  <TextInput style={styles.fieldInput} value={price} onChangeText={v => setPrice(v.replace(/[^0-9.]/g, ''))}
                    placeholder="0" keyboardType="decimal-pad" placeholderTextColor={colors.inkSoft} />
                ) : (
                  <Text style={[styles.fieldValue, { color: colors.accent, fontFamily: 'Manrope_800ExtraBold', fontSize: 18 }]}>{inr(product.price)}</Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowLabel}>MRP</Text>
                {editing ? (
                  <TextInput style={styles.fieldInput} value={mrp} onChangeText={v => setMrp(v.replace(/[^0-9.]/g, ''))}
                    placeholder="0" keyboardType="decimal-pad" placeholderTextColor={colors.inkSoft} />
                ) : (
                  <Text style={[styles.fieldValue, product.mrp && product.mrp > product.price ? { textDecorationLine: 'line-through', color: colors.inkMid } : {}]}>
                    {product.mrp ? inr(product.mrp) : '—'}
                  </Text>
                )}
              </View>
            </View>

            {editing && (
              <Press style={[styles.saveEditsBtn, saving && { opacity: 0.6 }]} onPress={saveEdits} disabled={saving} haptic="success">
                <LinearGradient colors={['#EE8B1F', '#C26A05']} style={StyleSheet.absoluteFill} />
                <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 15 }}>{saving ? 'Saving…' : '✓ Save changes'}</Text>
              </Press>
            )}
          </View>
        </FadeIn>

        {/* Info chips */}
        <FadeIn delay={80}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Info</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              <Chip icon="🆔" label={`ID: ${product.id.slice(-8).toUpperCase()}`} />
              {product.barcode && <Chip icon="📊" label={`Barcode: ${product.barcode}`} />}
              <Chip icon="🕐" label={`Added: ${new Date(product.createdAt).toLocaleDateString('en-IN')}`} />
              {product.mrp && product.mrp > product.price && (
                <Chip
                  icon="🏷️"
                  label={`${Math.round(((product.mrp - product.price) / product.mrp) * 100)}% off`}
                  color="#D9ECE6"
                  textColor="#0A4A41"
                />
              )}
            </View>
          </View>
        </FadeIn>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 12 }}>
      <Text style={styles.rowLabel}>{label}</Text>
      {children}
    </View>
  );
}

function Chip({ icon, label, color = '#F2EDE0', textColor = colors.inkMid }: {
  icon: string; label: string; color?: string; textColor?: string;
}) {
  return (
    <View style={[styles.chip, { backgroundColor: color }]}>
      <Text style={{ fontSize: 12 }}>{icon}</Text>
      <Text style={[styles.chipTxt, { color: textColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 52, paddingBottom: 20, paddingHorizontal: space.lg, gap: 14 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 18 },
  headerSub: { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2 },
  deleteBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  section: { backgroundColor: '#fff', borderRadius: 20, padding: 18, shadowColor: '#062F2A', shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  sectionTitle: { fontFamily: 'Manrope_800ExtraBold', fontSize: 15, color: colors.ink, },
  imageCard: { backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden', shadowColor: '#062F2A', shadowOpacity: 0.06, shadowRadius: 12, elevation: 3 },
  productImage: { width: '100%', height: 260 },
  imageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  availBadge: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, margin: 0 },
  availText: { fontSize: 13, fontFamily: 'Manrope_700Bold', flex: 1 },
  stockRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 12 },
  stockBtn: { width: 48, height: 48, borderRadius: 16, backgroundColor: '#F2EDE0', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E8E1D2' },
  stockInput: { fontFamily: 'Manrope_800ExtraBold', fontSize: 36, textAlign: 'center', minWidth: 80 },
  stockBar: { height: 6, backgroundColor: '#F2EDE0', borderRadius: 3, marginTop: 14, overflow: 'hidden' },
  stockFill: { height: '100%', borderRadius: 3 },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, backgroundColor: '#FCEDD8', borderWidth: 1, borderColor: '#F2D9B8' },
  rowLabel: { fontSize: 11, fontFamily: 'Manrope_800ExtraBold', color: colors.inkMid, letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 6 },
  fieldValue: { fontSize: 15, fontFamily: 'Manrope_700Bold', color: colors.ink },
  fieldInput: { backgroundColor: '#FAF6EE', borderWidth: 1.5, borderColor: '#E8E1D2', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: colors.ink, fontFamily: 'Manrope_600SemiBold' },
  saveEditsBtn: { marginTop: 20, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  chipTxt: { fontSize: 12, fontFamily: 'Manrope_700Bold' },
});
