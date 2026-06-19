/**
 * EditShop.tsx — edit existing shop details: basics, location (with GPS
 * re-detect), photos, timings and payments. Saves via PATCH /stores/me.
 *
 * Also used for "complete your profile": shops registered before location /
 * photos were required land here from the dashboard banner.
 */
import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, Alert, Image,
  ActivityIndicator, KeyboardAvoidingView, Platform, TouchableOpacity,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import { storeApi, mediaApi, StoreData } from '../api/client';
import { colors, radius, space } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';

const CATEGORIES = ['Kirana / General', 'Grocery', 'Medical / Pharmacy', 'Bakery', 'Dairy & Eggs', 'Snacks & Beverages', 'Organic', 'Other'];

export default function EditShop() {
  const nav = useNavigation<any>();
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: '', ownerName: '', phone: '', category: '',
    address: '', locality: '', landmark: '', city: '', state: '', pincode: '',
    lat: null as number | null, lng: null as number | null,
    photoUrl: '', storePhotos: [] as string[],
    openTime: '', closeTime: '', minOrder: '', upiId: '',
  });

  const set = (key: keyof typeof form) => (val: any) =>
    setForm(f => ({ ...f, [key]: val }));

  useEffect(() => {
    (async () => {
      try {
        const { data } = await storeApi.get<StoreData>('/stores/me');
        setForm({
          name: data.name ?? '', ownerName: data.ownerName ?? '', phone: data.phone ?? '',
          category: data.category ?? '',
          address: data.address ?? '', locality: data.locality ?? '', landmark: data.landmark ?? '',
          city: data.city ?? '', state: data.state ?? '', pincode: data.pincode ?? '',
          lat: data.lat != null ? Number(data.lat) : null,
          lng: data.lng != null ? Number(data.lng) : null,
          photoUrl: data.photoUrl ?? '',
          storePhotos: (data.storePhotos ?? []).filter(Boolean),
          openTime: data.openTime ?? '', closeTime: data.closeTime ?? '',
          minOrder: data.minOrder != null ? String(data.minOrder) : '',
          upiId: data.upiId ?? '',
        });
      } catch (e: any) {
        Alert.alert('Could not load shop', e?.response?.data?.message || String(e));
      } finally { setLoading(false); }
    })();
  }, []);

  // ── GPS ──────────────────────────────────────────────────────────────────
  const detectLocation = async () => {
    setDetecting(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Allow location access to set your shop position on the map.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = pos.coords;
      setForm(f => ({ ...f, lat: latitude, lng: longitude }));

      const [geo] = await Location.reverseGeocodeAsync({ latitude, longitude }).catch(() => [null as any]);
      if (geo) {
        setForm(f => ({
          ...f,
          address: f.address || [geo.streetNumber, geo.street].filter(Boolean).join(' '),
          locality: f.locality || (geo as any).sublocality || geo.district || '',
          city: f.city || geo.city || geo.subregion || '',
          state: f.state || geo.region || '',
          pincode: f.pincode || geo.postalCode || '',
        }));
      }
      Alert.alert('📍 Location saved', `Your shop is pinned at\n${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
    } catch (e: any) {
      Alert.alert('GPS error', e?.message || String(e));
    } finally { setDetecting(false); }
  };

  // ── Photos ───────────────────────────────────────────────────────────────
  const pickPhoto = async (slot: number) => {
    const res = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!res.granted) { Alert.alert('Permission needed', 'Allow photo library access.'); return; }

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], quality: 0.8, allowsEditing: true,
      aspect: slot === 0 ? [4, 3] : [1, 1],
    });
    if (picked.canceled) return;

    setUploading(slot);
    try {
      const asset = picked.assets[0];
      const fd = new FormData();
      fd.append('file', {
        uri: asset.uri, type: asset.mimeType || 'image/jpeg',
        name: `store_${slot}_${Date.now()}.jpg`,
      } as any);
      const { data } = await mediaApi.post('/media/upload/store', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url: string = data.url || '';
      if (!url) throw new Error('Upload failed');

      setForm(f => {
        const photos = [...f.storePhotos];
        photos[slot] = url;
        return { ...f, storePhotos: photos, photoUrl: slot === 0 ? url : f.photoUrl };
      });
    } catch (e: any) {
      Alert.alert('Upload failed', e?.response?.data?.message || e.message);
    } finally { setUploading(null); }
  };

  // ── Save ─────────────────────────────────────────────────────────────────
  const save = async () => {
    if (!form.name.trim()) return Alert.alert('Please fix', 'Shop name is required');
    if (form.pincode && form.pincode.length !== 6) return Alert.alert('Please fix', 'Pincode must be 6 digits');

    setSaving(true);
    try {
      const payload: Record<string, any> = {
        name: form.name.trim(),
        ownerName: form.ownerName.trim() || undefined,
        phone: form.phone.trim() || undefined,
        category: form.category || undefined,
        address: form.address.trim() || undefined,
        locality: form.locality.trim() || undefined,
        landmark: form.landmark.trim() || undefined,
        city: form.city.trim() || undefined,
        state: form.state || undefined,
        pincode: form.pincode.trim() || undefined,
        photoUrl: form.photoUrl || undefined,
        storePhotos: form.storePhotos.filter(Boolean),
        openTime: form.openTime.trim() || undefined,
        closeTime: form.closeTime.trim() || undefined,
        upiId: form.upiId.trim() || undefined,
      };
      if (form.lat !== null) payload.lat = form.lat;
      if (form.lng !== null) payload.lng = form.lng;
      if (form.minOrder) payload.minOrder = Number(form.minOrder) || undefined;

      await storeApi.patch('/stores/me', payload);
      Alert.alert('✅ Saved', 'Your shop details have been updated.', [
        { text: 'Done', onPress: () => nav.goBack() },
      ]);
    } catch (e: any) {
      Alert.alert('Could not save', e?.response?.data?.message || String(e));
    } finally { setSaving(false); }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  const missingLocation = form.lat === null || form.lng === null;
  const missingPhotos = !form.photoUrl;
  const slots = ['Front / exterior *', 'Inside the shop', 'Signboard'];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: space.lg, paddingTop: 60, paddingBottom: 120 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <Press onPress={() => nav.goBack()} style={st.back} haptic="light">
            <Text style={{ fontSize: 18 }}>←</Text>
          </Press>
          <Text style={st.title}>Edit Shop Details</Text>
        </View>

        {(missingLocation || missingPhotos) && (
          <FadeIn>
            <View style={st.warnCard}>
              <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: '#B97D10' }}>⚠️ Complete your shop profile</Text>
              <Text style={{ color: '#B97D10', fontSize: 12, marginTop: 4, lineHeight: 18 }}>
                {missingLocation ? '• Add your shop\'s GPS location so nearby customers can find you\n' : ''}
                {missingPhotos ? '• Add at least one shop photo so customers trust your store' : ''}
              </Text>
            </View>
          </FadeIn>
        )}

        {/* ── Basics ── */}
        <Text style={st.section}>🏪 Basic details</Text>
        <Field label="Shop name *" value={form.name} onChange={set('name')} />
        <Field label="Owner name" value={form.ownerName} onChange={set('ownerName')} />
        <Field label="Shop phone" value={form.phone} onChange={(v: string) => set('phone')(v.replace(/\D/g, '').slice(0, 10))} keyboard="phone-pad" />
        <Text style={st.label}>Category</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {CATEGORIES.map(c => (
            <TouchableOpacity key={c} onPress={() => set('category')(c)} style={[st.chip, form.category === c && st.chipOn]} activeOpacity={0.7}>
              <Text style={[st.chipTxt, form.category === c && st.chipTxtOn]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Location ── */}
        <Text style={st.section}>📍 Location</Text>
        <Press style={[st.gpsBtn, !missingLocation && st.gpsBtnDone]} onPress={detectLocation} haptic="medium">
          {detecting
            ? <ActivityIndicator color="#fff" />
            : <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold' }}>
                {missingLocation ? '📡 Detect my shop location (GPS)' : `✓ Location set — ${form.lat!.toFixed(4)}, ${form.lng!.toFixed(4)} (tap to re-detect)`}
              </Text>}
        </Press>
        <Field label="Street address" value={form.address} onChange={set('address')} />
        <Field label="Area / locality" value={form.locality} onChange={set('locality')} />
        <Field label="Landmark" value={form.landmark} onChange={set('landmark')} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Field label="City" value={form.city} onChange={set('city')} /></View>
          <View style={{ flex: 1 }}><Field label="Pincode" value={form.pincode} onChange={(v: string) => set('pincode')(v.replace(/\D/g, '').slice(0, 6))} keyboard="number-pad" /></View>
        </View>

        {/* ── Photos ── */}
        <Text style={st.section}>📷 Shop photos</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
          {slots.map((label, i) => (
            <TouchableOpacity key={i} style={st.photoSlot} onPress={() => pickPhoto(i)} activeOpacity={0.7}>
              {uploading === i ? (
                <ActivityIndicator color={colors.accent} />
              ) : form.storePhotos[i] ? (
                <Image source={{ uri: form.storePhotos[i] }} style={st.photoImg} />
              ) : (
                <>
                  <Text style={{ fontSize: 22 }}>＋</Text>
                  <Text style={st.photoLabel}>{label}</Text>
                </>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Timings & payments ── */}
        <Text style={st.section}>⏰ Timings & payments</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Field label="Opens at" value={form.openTime} onChange={set('openTime')} placeholder="e.g. 08:00" /></View>
          <View style={{ flex: 1 }}><Field label="Closes at" value={form.closeTime} onChange={set('closeTime')} placeholder="e.g. 21:30" /></View>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Field label="Min. order (₹)" value={form.minOrder} onChange={(v: string) => set('minOrder')(v.replace(/\D/g, ''))} keyboard="number-pad" /></View>
          <View style={{ flex: 1 }}><Field label="UPI ID" value={form.upiId} onChange={set('upiId')} placeholder="shop@upi" autoCapitalize="none" /></View>
        </View>

        <Press style={st.saveBtn} onPress={save} haptic="medium">
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 16 }}>Save changes</Text>}
        </Press>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, value, onChange, placeholder, keyboard = 'default', autoCapitalize = 'sentences' }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; keyboard?: any; autoCapitalize?: any;
}) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={st.label}>{label}</Text>
      <TextInput
        style={st.input} value={value} onChangeText={onChange}
        placeholder={placeholder} placeholderTextColor={colors.inkSoft}
        keyboardType={keyboard} autoCapitalize={autoCapitalize}
      />
    </View>
  );
}

const st = StyleSheet.create({
  back: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.inkLine, marginRight: 12 },
  title: { fontFamily: 'Manrope_800ExtraBold', fontSize: 20, color: colors.ink },
  warnCard: { backgroundColor: '#FBF1DC', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#D9A441', marginBottom: 16 },
  section: { fontFamily: 'Manrope_800ExtraBold', fontSize: 15, color: colors.ink, marginBottom: 10, marginTop: 10 },
  label: { fontFamily: 'Manrope_700Bold', fontSize: 12, color: colors.inkMid, marginBottom: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.inkLine, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.ink },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.inkLine },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipTxt: { fontSize: 12, fontFamily: 'Manrope_700Bold', color: colors.inkMid },
  chipTxtOn: { color: '#fff' },
  gpsBtn: { backgroundColor: colors.brand, padding: 14, borderRadius: 14, alignItems: 'center', marginBottom: 14 },
  gpsBtnDone: { backgroundColor: '#0C5D52' },
  photoSlot: { flex: 1, height: 96, borderRadius: 14, borderWidth: 1.5, borderColor: colors.inkLine, borderStyle: 'dashed', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  photoImg: { width: '100%', height: '100%' },
  photoLabel: { fontSize: 10, color: colors.inkMid, fontFamily: 'Manrope_700Bold', marginTop: 4, textAlign: 'center', paddingHorizontal: 4 },
  saveBtn: { marginTop: 20, backgroundColor: colors.accent, padding: 16, borderRadius: 16, alignItems: 'center' },
});
