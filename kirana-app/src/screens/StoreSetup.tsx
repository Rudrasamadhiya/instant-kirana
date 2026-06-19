/**
 * StoreSetup.tsx — Government-style store registration (5 steps)
 *
 * Requires: npx expo install expo-location
 */
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, Alert,
  Image, ActivityIndicator, KeyboardAvoidingView, Platform,
  TouchableOpacity,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { storeApi, mediaApi } from '../api/client';
import { useApp } from '../store';
import { colors, radius, space } from '../theme';
import Press from '../ui/Press';

// ── Types ─────────────────────────────────────────────────────────────────────

interface StoreForm {
  // Step 1: Basic
  name: string;
  ownerName: string;
  phone: string;
  category: string;
  // Step 2: Location
  address: string;
  locality: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  lat: number | null;
  lng: number | null;
  // Step 3: Photos
  photoUrl: string;
  storePhotos: string[];
  // Step 4: Documents
  gstNumber: string;
  fssaiLicense: string;
  shopLicenseNo: string;
  panNumber: string;
}

const INITIAL: StoreForm = {
  name: '', ownerName: '', phone: '', category: '',
  address: '', locality: '', landmark: '', city: '', state: '', pincode: '',
  lat: null, lng: null,
  photoUrl: '', storePhotos: [],
  gstNumber: '', fssaiLicense: '', shopLicenseNo: '', panNumber: '',
};

const CATEGORIES = ['Kirana / General', 'Grocery', 'Medical / Pharmacy', 'Bakery', 'Dairy & Eggs', 'Snacks & Beverages', 'Organic', 'Other'];
const INDIA_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan',
  'Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
  'Delhi','Jammu & Kashmir','Ladakh',
];

const STEPS = [
  { num: 1, label: 'Basic Info',  icon: '🏪' },
  { num: 2, label: 'Location',   icon: '📍' },
  { num: 3, label: 'Photos',     icon: '📷' },
  { num: 4, label: 'Documents',  icon: '📋' },
  { num: 5, label: 'Review',     icon: '✅' },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function Field({
  label, value, onChange, placeholder, keyboard = 'default',
  required, hint, maxLength, autoCapitalize = 'sentences',
}: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; keyboard?: any; required?: boolean;
  hint?: string; maxLength?: number; autoCapitalize?: any;
}) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={s.label}>{label}{required ? <Text style={{ color: colors.danger }}> *</Text> : null}</Text>
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
      <TextInput
        style={s.input}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.inkSoft}
        keyboardType={keyboard}
        autoCapitalize={autoCapitalize}
        maxLength={maxLength}
      />
    </View>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[s.chip, selected && s.chipSelected]}
      activeOpacity={0.7}>
      <Text style={[s.chipTxt, selected && s.chipTxtSelected]}>{label}</Text>
    </TouchableOpacity>
  );
}

function SectionHeader({ step, total }: { step: number; total: number }) {
  const info = STEPS[step - 1];
  return (
    <View style={s.sectionHeader}>
      <Text style={s.stepIcon}>{info.icon}</Text>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={s.stepLabel}>STEP {step} OF {total}</Text>
        <Text style={s.stepTitle}>{info.label}</Text>
      </View>
      <View style={s.progressRow}>
        {STEPS.map(st => (
          <View key={st.num} style={[s.progressDot, st.num <= step && s.progressDotActive, st.num === step && s.progressDotCurrent]} />
        ))}
      </View>
    </View>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function StoreSetup() {
  const nav = useNavigation<any>();
  const { user, setStoreId } = useApp();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState<StoreForm>(INITIAL);
  const [uploading, setUploading] = useState<string | null>(null); // which photo slot is uploading
  const [submitting, setSubmitting] = useState(false);
  const [detectingLoc, setDetectingLoc] = useState(false);

  const set = (key: keyof StoreForm) => (val: string) =>
    setForm(f => ({ ...f, [key]: val }));

  // ── GPS ───────────────────────────────────────────────────────────────────

  const detectLocation = async () => {
    setDetectingLoc(true);
    try {
      // Dynamically import to avoid crash if not installed
      const Location = await import('expo-location').catch(() => null);
      if (!Location) {
        Alert.alert('Not available', 'Run: npx expo install expo-location');
        return;
      }
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Allow location access so we can auto-fill your address.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: (Location as any).Accuracy?.Balanced ?? 3 });
      const { latitude, longitude } = pos.coords;
      setForm(f => ({ ...f, lat: latitude, lng: longitude }));

      const [geo] = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (geo) {
        setForm(f => ({
          ...f,
          address: [geo.streetNumber, geo.street].filter(Boolean).join(' ') || f.address,
          locality: (geo as any).sublocality || geo.district || f.locality,
          city: geo.city || geo.subregion || f.city,
          state: geo.region || f.state,
          pincode: geo.postalCode || f.pincode,
        }));
      }
      Alert.alert('Location detected!', `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}\n\nPlease verify the auto-filled address.`);
    } catch (e: any) {
      Alert.alert('GPS error', e?.message || String(e));
    } finally {
      setDetectingLoc(false);
    }
  };

  // ── Photo Upload ──────────────────────────────────────────────────────────

  const pickAndUpload = async (slot: 'exterior' | 'interior' | 'signboard') => {
    const res = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!res.granted) { Alert.alert('Permission needed', 'Allow photo library access.'); return; }

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
      aspect: slot === 'exterior' ? [4, 3] : [1, 1],
    });
    if (picked.canceled) return;

    const asset = picked.assets[0];
    setUploading(slot);
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: asset.uri,
        type: asset.mimeType || 'image/jpeg',
        name: `store_${slot}_${Date.now()}.jpg`,
      } as any);
      const { data } = await mediaApi.post('/media/upload/store', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url: string = data.url || data.imageUrl || data.secure_url || '';
      if (!url) throw new Error('No URL in response');

      if (slot === 'exterior') {
        setForm(f => ({ ...f, photoUrl: url, storePhotos: [url, ...f.storePhotos.slice(1)] }));
      } else if (slot === 'interior') {
        setForm(f => {
          const photos = [...f.storePhotos];
          photos[1] = url;
          return { ...f, storePhotos: photos };
        });
      } else {
        setForm(f => {
          const photos = [...f.storePhotos];
          photos[2] = url;
          return { ...f, storePhotos: photos };
        });
      }
    } catch (e: any) {
      Alert.alert('Upload failed', e?.response?.data?.message || e.message);
    } finally {
      setUploading(null);
    }
  };

  // ── Validation ────────────────────────────────────────────────────────────

  const validateStep = (): string | null => {
    if (step === 1) {
      if (!form.name.trim()) return 'Store name is required';
      if (!form.ownerName.trim()) return 'Owner name is required';
      if (!form.phone.trim() || form.phone.length < 10) return 'Valid 10-digit phone is required';
      if (!form.category) return 'Select a store category';
    }
    if (step === 2) {
      if (!form.address.trim()) return 'Street address is required';
      if (!form.city.trim()) return 'City is required';
      if (!form.state) return 'State is required';
      if (!form.pincode.trim() || form.pincode.length !== 6) return 'Valid 6-digit pincode required';
      if (form.lat === null || form.lng === null)
        return 'Please detect GPS location or it will be auto-geocoded from address';
    }
    if (step === 3) {
      if (!form.photoUrl) return 'At least one exterior photo is required';
    }
    if (step === 4) {
      // Documents are optional but validate format if provided
      if (form.gstNumber && form.gstNumber.length !== 15)
        return 'GST number must be exactly 15 characters';
      if (form.fssaiLicense && !/^[0-9]{14}$/.test(form.fssaiLicense))
        return 'FSSAI licence must be exactly 14 digits';
      if (form.panNumber && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(form.panNumber))
        return 'Invalid PAN format (e.g. ABCDE1234F)';
    }
    return null;
  };

  const next = () => {
    const err = validateStep();
    if (err) { Alert.alert('Please fix', err); return; }
    if (step < 5) setStep(s => s + 1);
  };

  // ── Submit ────────────────────────────────────────────────────────────────

  const submit = async () => {
    setSubmitting(true);
    try {
      const payload: Record<string, any> = {
        name:         form.name.trim(),
        ownerName:    form.ownerName.trim(),
        phone:        form.phone.trim(),
        category:     form.category,
        address:      form.address.trim(),
        locality:     form.locality.trim(),
        landmark:     form.landmark.trim(),
        city:         form.city.trim(),
        state:        form.state,
        pincode:      form.pincode.trim(),
        photoUrl:     form.photoUrl,
        storePhotos:  form.storePhotos.filter(Boolean),
      };
      if (form.lat !== null)      payload.lat          = form.lat;
      if (form.lng !== null)      payload.lng          = form.lng;
      if (form.gstNumber)         payload.gstNumber    = form.gstNumber.toUpperCase().trim();
      if (form.fssaiLicense)      payload.fssaiLicense = form.fssaiLicense.trim();
      if (form.shopLicenseNo)     payload.shopLicenseNo = form.shopLicenseNo.trim();
      if (form.panNumber)         payload.panNumber    = form.panNumber.toUpperCase().trim();

      const { data } = await storeApi.post('/stores', payload);
      setStoreId(data.id);

      Alert.alert(
        '🎉 Store registered!',
        `${data.name} is now under review.\n\nOur team will verify your documents within 24–48 hours. You'll be notified once approved.`,
        [{
          text: 'OK',
          onPress: () => nav.reset({ index: 0, routes: [{ name: 'VerificationPending' }] }),
        }],
      );
    } catch (e: any) {
      Alert.alert('Registration failed', e?.response?.data?.message || String(e));
    } finally {
      setSubmitting(false);
    }
  };

  // ── Render steps ──────────────────────────────────────────────────────────

  const renderStep1 = () => (
    <View>
      <Field label="Store Name" value={form.name} onChange={set('name')}
        placeholder="e.g. Sharma Kirana Store" required autoCapitalize="words" />
      <Field label="Owner / Proprietor Name" value={form.ownerName} onChange={set('ownerName')}
        placeholder="e.g. Rajesh Sharma" required autoCapitalize="words" />
      <Field label="Store Contact Number" value={form.phone} onChange={set('phone')}
        placeholder="10-digit mobile number" required keyboard="phone-pad" maxLength={10} autoCapitalize="none" />

      <Text style={s.label}>Store Category <Text style={{ color: colors.danger }}>*</Text></Text>
      <Text style={s.hint}>Select the type that best describes your store</Text>
      <View style={s.chipRow}>
        {CATEGORIES.map(c => (
          <Chip key={c} label={c} selected={form.category === c} onPress={() => setForm(f => ({ ...f, category: c }))} />
        ))}
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View>
      <Press
        style={[s.gpsBtn, detectingLoc && { opacity: 0.6 }]}
        onPress={detectLocation}
        haptic="medium"
        disabled={detectingLoc}>
        {detectingLoc
          ? <ActivityIndicator color={colors.accent} />
          : <Text style={{ fontSize: 18 }}>📍</Text>}
        <View style={{ marginLeft: 12 }}>
          <Text style={{ fontFamily: 'Manrope_800ExtraBold', color: form.lat ? colors.accent : colors.ink }}>
            {form.lat ? `Location Detected ✓` : 'Auto-detect GPS Location'}
          </Text>
          <Text style={{ fontSize: 12, color: colors.inkMid, marginTop: 2 }}>
            {form.lat
              ? `${form.lat.toFixed(5)}, ${form.lng?.toFixed(5)}`
              : 'Tap to fill address automatically'}
          </Text>
        </View>
      </Press>

      <Field label="House / Flat / Street Address" value={form.address} onChange={set('address')}
        placeholder="e.g. 12, Main Road, Shop No.3" required />
      <Field label="Locality / Area / Mohalla" value={form.locality} onChange={set('locality')}
        placeholder="e.g. Rajendra Nagar" />
      <Field label="Landmark (optional)" value={form.landmark} onChange={set('landmark')}
        placeholder="e.g. Near SBI ATM" />

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Field label="City" value={form.city} onChange={set('city')}
            placeholder="e.g. Bhopal" required autoCapitalize="words" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Pincode" value={form.pincode} onChange={set('pincode')}
            placeholder="6-digit pincode" required keyboard="number-pad" maxLength={6} autoCapitalize="none" />
        </View>
      </View>

      <Text style={s.label}>State <Text style={{ color: colors.danger }}>*</Text></Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
        <View style={s.chipRow}>
          {INDIA_STATES.map(st => (
            <Chip key={st} label={st} selected={form.state === st}
              onPress={() => setForm(f => ({ ...f, state: st }))} />
          ))}
        </View>
      </ScrollView>
    </View>
  );

  const renderStep3 = () => {
    const photoSlots: { key: 'exterior' | 'interior' | 'signboard'; label: string; hint: string; required?: boolean; index: number }[] = [
      { key: 'exterior', label: 'Exterior / Front View', hint: 'Clear photo of your shop entrance', required: true, index: 0 },
      { key: 'interior', label: 'Interior View', hint: 'Inside the shop showing shelves', index: 1 },
      { key: 'signboard', label: 'Store Sign / Name Board', hint: 'Board showing your shop name', index: 2 },
    ];

    return (
      <View>
        <View style={s.infoBanner}>
          <Text style={{ fontSize: 14 }}>📸</Text>
          <Text style={{ flex: 1, marginLeft: 10, fontSize: 12, color: '#0C5D52' }}>
            Clear photos help customers recognise your store and build trust. At least one exterior photo is required.
          </Text>
        </View>

        {photoSlots.map(slot => {
          const url = slot.index === 0 ? form.photoUrl : form.storePhotos[slot.index];
          const isLoading = uploading === slot.key;
          return (
            <View key={slot.key} style={s.photoCard}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text style={s.label}>
                  {slot.label}
                  {slot.required ? <Text style={{ color: colors.danger }}> *</Text> : null}
                </Text>
                {url ? <Text style={{ color: '#0C5D52', fontFamily: 'Manrope_700Bold', fontSize: 12 }}>✓ Uploaded</Text> : null}
              </View>
              <Text style={s.hint}>{slot.hint}</Text>

              {url ? (
                <View>
                  <Image source={{ uri: url }} style={s.photoPreview} resizeMode="cover" />
                  <Press style={s.reUploadBtn} onPress={() => pickAndUpload(slot.key)} haptic="light">
                    <Text style={{ color: colors.accent, fontFamily: 'Manrope_700Bold', fontSize: 13 }}>Re-upload</Text>
                  </Press>
                </View>
              ) : (
                <Press
                  style={[s.uploadBtn, isLoading && { opacity: 0.6 }]}
                  onPress={() => pickAndUpload(slot.key)}
                  disabled={isLoading}
                  haptic="light">
                  {isLoading
                    ? <ActivityIndicator color={colors.accent} />
                    : <Text style={{ fontSize: 28 }}>+</Text>}
                  <Text style={{ color: isLoading ? colors.inkMid : colors.accent, fontFamily: 'Manrope_700Bold', marginTop: 6, fontSize: 13 }}>
                    {isLoading ? 'Uploading…' : 'Select Photo'}
                  </Text>
                </Press>
              )}
            </View>
          );
        })}
      </View>
    );
  };

  const renderStep4 = () => (
    <View>
      <View style={s.infoBanner}>
        <Text style={{ fontSize: 14 }}>🔒</Text>
        <Text style={{ flex: 1, marginLeft: 10, fontSize: 12, color: '#0C5D52' }}>
          Documents are optional but help us verify your store faster. All information is stored securely.
        </Text>
      </View>

      <View style={s.docCard}>
        <Text style={s.docCardTitle}>GST Registration</Text>
        <Text style={s.docCardSub}>Required if your turnover exceeds ₹40L/year</Text>
        <Field label="GSTIN Number" value={form.gstNumber}
          onChange={v => setForm(f => ({ ...f, gstNumber: v.toUpperCase() }))}
          placeholder="22AAAAA0000A1Z5 (15 chars)"
          autoCapitalize="characters" maxLength={15} />
      </View>

      <View style={s.docCard}>
        <Text style={s.docCardTitle}>FSSAI Food Licence</Text>
        <Text style={s.docCardSub}>Mandatory for selling food items</Text>
        <Field label="FSSAI Licence Number" value={form.fssaiLicense}
          onChange={set('fssaiLicense')}
          placeholder="14-digit number" keyboard="number-pad" maxLength={14} autoCapitalize="none" />
      </View>

      <View style={s.docCard}>
        <Text style={s.docCardTitle}>Shop & Establishment</Text>
        <Text style={s.docCardSub}>Issued by your state's labour department</Text>
        <Field label="Licence Number" value={form.shopLicenseNo}
          onChange={set('shopLicenseNo')}
          placeholder="e.g. MH/12345/2023" autoCapitalize="characters" />
      </View>

      <View style={s.docCard}>
        <Text style={s.docCardTitle}>PAN Card</Text>
        <Text style={s.docCardSub}>Proprietor's or firm's PAN</Text>
        <Field label="PAN Number" value={form.panNumber}
          onChange={v => setForm(f => ({ ...f, panNumber: v.toUpperCase() }))}
          placeholder="ABCDE1234F" autoCapitalize="characters" maxLength={10} />
      </View>
    </View>
  );

  const renderStep5 = () => {
    const rows: [string, string][] = [
      ['Store',       form.name],
      ['Owner',       form.ownerName],
      ['Phone',       form.phone],
      ['Category',    form.category],
      ['Address',     [form.address, form.locality, form.landmark].filter(Boolean).join(', ')],
      ['City / State', `${form.city}, ${form.state} – ${form.pincode}`],
      ['GPS',         form.lat ? `${form.lat.toFixed(5)}, ${form.lng?.toFixed(5)}` : 'Not captured'],
      ['Photos',      `${form.storePhotos.filter(Boolean).length || (form.photoUrl ? 1 : 0)} uploaded`],
      ['GST',         form.gstNumber || '—'],
      ['FSSAI',       form.fssaiLicense || '—'],
      ['Shop Licence', form.shopLicenseNo || '—'],
      ['PAN',         form.panNumber || '—'],
    ];

    return (
      <View>
        <View style={s.reviewBanner}>
          <Text style={{ fontSize: 20 }}>🏪</Text>
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={{ fontFamily: 'Manrope_800ExtraBold', fontSize: 17, color: colors.ink }}>{form.name}</Text>
            <Text style={{ color: colors.inkMid, fontSize: 13 }}>{form.category}</Text>
          </View>
        </View>

        <Text style={[s.label, { marginBottom: 8 }]}>REVIEW YOUR DETAILS</Text>
        {rows.map(([k, v]) => (
          <View key={k} style={s.reviewRow}>
            <Text style={s.reviewKey}>{k}</Text>
            <Text style={s.reviewVal}>{v || '—'}</Text>
          </View>
        ))}

        <View style={s.infoBanner}>
          <Text style={{ fontSize: 14 }}>⏳</Text>
          <Text style={{ flex: 1, marginLeft: 10, fontSize: 12, color: '#0C5D52' }}>
            After submission, our team reviews your store within 24–48 hours. You'll receive an SMS once approved.
          </Text>
        </View>
      </View>
    );
  };

  // ── Layout ────────────────────────────────────────────────────────────────

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Header */}
      <View style={s.header}>
        <Press onPress={() => step > 1 ? setStep(s => s - 1) : nav.goBack()} haptic="light" style={s.backBtn}>
          <Text style={{ fontSize: 20 }}>←</Text>
        </Press>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={s.headerTitle}>Register Your Store</Text>
          <Text style={s.headerSub}>Step {step} of {STEPS.length}</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={s.progressBar}>
        <View style={[s.progressFill, { width: `${(step / STEPS.length) * 100}%` }]} />
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: colors.bg }}
        contentContainerStyle={{ padding: space.lg, paddingBottom: 100 }}
        keyboardShouldPersistTaps="handled">

        <SectionHeader step={step} total={STEPS.length} />

        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
        {step === 4 && renderStep4()}
        {step === 5 && renderStep5()}
      </ScrollView>

      {/* Bottom action */}
      <View style={s.footer}>
        {step < 5 ? (
          <Press style={s.btnNext} onPress={next} haptic="medium">
            <Text style={s.btnNextTxt}>Continue →</Text>
          </Press>
        ) : (
          <Press
            style={[s.btnSubmit, submitting && { opacity: 0.6 }]}
            onPress={submit}
            disabled={submitting}
            haptic="success">
            {submitting
              ? <ActivityIndicator color="#fff" />
              : <Text style={s.btnSubmitTxt}>Submit Registration</Text>}
          </Press>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: space.lg, paddingVertical: 14,
    backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: colors.inkLine,
  },
  backBtn: { padding: 6 },
  headerTitle: { fontFamily: 'Manrope_800ExtraBold', fontSize: 16, color: colors.ink },
  headerSub: { fontSize: 12, color: colors.inkMid, marginTop: 1 },

  progressBar: { height: 4, backgroundColor: '#F2EDE0' },
  progressFill: { height: 4, backgroundColor: colors.accent },

  sectionHeader: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: radius.lg,
    padding: 16, marginBottom: 20,
    borderWidth: 1, borderColor: colors.inkLine,
    shadowColor: '#062F2A', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  stepIcon: { fontSize: 28 },
  stepLabel: { fontSize: 10, fontFamily: 'Manrope_800ExtraBold', color: colors.inkMid, letterSpacing: 0.8 },
  stepTitle: { fontSize: 18, fontFamily: 'Manrope_800ExtraBold', color: colors.ink, marginTop: 2 },
  progressRow: { flexDirection: 'row', gap: 5 },
  progressDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E8E1D2' },
  progressDotActive: { backgroundColor: '#F0B879' },
  progressDotCurrent: { backgroundColor: colors.accent, width: 16 },

  label: {
    fontSize: 11, fontFamily: 'Manrope_800ExtraBold', color: colors.inkMid,
    letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6,
  },
  hint: { fontSize: 12, color: colors.inkSoft, marginBottom: 8, marginTop: -4 },
  input: {
    backgroundColor: '#fff', borderRadius: radius.md,
    paddingHorizontal: 14, paddingVertical: 13,
    borderWidth: 1.5, borderColor: colors.inkLine,
    fontSize: 15, color: colors.ink,
  },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 999, borderWidth: 1.5, borderColor: colors.inkLine,
    backgroundColor: '#fff',
  },
  chipSelected: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipTxt: { fontSize: 13, fontFamily: 'Manrope_700Bold', color: colors.ink },
  chipTxtSelected: { color: '#fff' },

  gpsBtn: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, borderRadius: radius.lg,
    backgroundColor: '#fff', borderWidth: 1.5, borderColor: colors.inkLine,
    marginBottom: 16,
    shadowColor: '#062F2A', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
  },

  photoCard: {
    backgroundColor: '#fff', borderRadius: radius.lg,
    padding: 16, marginBottom: 16,
    borderWidth: 1, borderColor: colors.inkLine,
  },
  uploadBtn: {
    height: 130, borderRadius: radius.md,
    borderWidth: 2, borderColor: colors.accent,
    borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FCEDD8',
  },
  reUploadBtn: {
    marginTop: 10, padding: 10, alignItems: 'center',
    borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.accent,
  },
  photoPreview: { width: '100%', height: 160, borderRadius: radius.md },

  docCard: {
    backgroundColor: '#fff', borderRadius: radius.lg,
    padding: 16, marginBottom: 14,
    borderWidth: 1, borderColor: colors.inkLine,
  },
  docCardTitle: { fontFamily: 'Manrope_800ExtraBold', fontSize: 14, color: colors.ink, marginBottom: 2 },
  docCardSub: { fontSize: 12, color: colors.inkMid, marginBottom: 10 },

  infoBanner: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: '#EDF5F1', borderRadius: radius.md,
    padding: 12, marginBottom: 16,
    borderWidth: 1, borderColor: '#BFE2D4',
  },

  reviewBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: radius.lg,
    padding: 16, marginBottom: 16,
    borderWidth: 1, borderColor: colors.inkLine,
  },
  reviewRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F2EDE0',
  },
  reviewKey: { fontSize: 12, fontFamily: 'Manrope_700Bold', color: colors.inkMid, flex: 1 },
  reviewVal: { fontSize: 13, color: colors.ink, flex: 2, textAlign: 'right' },

  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    padding: space.lg, paddingBottom: Platform.OS === 'ios' ? 34 : space.lg,
    backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: colors.inkLine,
  },
  btnNext: {
    backgroundColor: colors.accent, padding: 16, borderRadius: 16, alignItems: 'center',
    shadowColor: colors.accentDark, shadowOpacity: 0.35, shadowRadius: 12, elevation: 4,
  },
  btnNextTxt: { color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 15 },
  btnSubmit: {
    backgroundColor: '#0C5D52', padding: 16, borderRadius: 16, alignItems: 'center',
    shadowColor: '#0A4A41', shadowOpacity: 0.35, shadowRadius: 12, elevation: 4,
  },
  btnSubmitTxt: { color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 15 },
});
