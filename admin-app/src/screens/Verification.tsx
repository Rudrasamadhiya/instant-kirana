/**
 * Verification.tsx — review queue for new shop registrations.
 * Shows every detail the owner submitted (photos, address, GPS, documents)
 * with Approve / Reject actions. Approving makes the shop visible to
 * customers and unlocks the owner's dashboard instantly.
 */
import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, Alert, RefreshControl, Image,
  TextInput, Modal, ScrollView, Linking, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api, AdminStore } from '../api/client';
import { colors, space } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';

export default function Verification() {
  const [stores, setStores] = useState<AdminStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  // Reject modal
  const [rejecting, setRejecting] = useState<AdminStore | null>(null);
  const [reason, setReason] = useState('');

  const load = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const { data } = await api.get('/stores/admin/pending');
      setStores(data.stores ?? []);
    } catch (e: any) {
      Alert.alert('Could not load queue', e?.response?.data?.message || e?.message || '');
    } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const approve = (store: AdminStore) => {
    Alert.alert('Approve this shop?', `${store.name} will go live and start appearing to customers.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve ✓',
        onPress: async () => {
          setBusy(store.id);
          try {
            await api.patch(`/stores/admin/${store.id}/approve`);
            setStores(prev => prev.filter(s => s.id !== store.id));
          } catch (e: any) {
            Alert.alert('Failed', e?.response?.data?.message || e?.message || '');
          } finally { setBusy(null); }
        },
      },
    ]);
  };

  const submitReject = async () => {
    if (!rejecting) return;
    if (!reason.trim()) return Alert.alert('Give a reason', 'The owner sees this so they can fix it.');
    setBusy(rejecting.id);
    try {
      await api.patch(`/stores/admin/${rejecting.id}/reject`, { reason: reason.trim() });
      setStores(prev => prev.filter(s => s.id !== rejecting.id));
      setRejecting(null); setReason('');
    } catch (e: any) {
      Alert.alert('Failed', e?.response?.data?.message || e?.message || '');
    } finally { setBusy(null); }
  };

  const openMap = (s: AdminStore) => {
    if (s.lat == null || s.lng == null) return;
    Linking.openURL(`https://www.google.com/maps?q=${s.lat},${s.lng}`).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <FadeIn>
        <LinearGradient colors={['#0f172a', '#1e293b']} style={st.header}>
          <Text style={st.headerMeta}>VERIFICATION QUEUE</Text>
          <Text style={st.headerTitle}>
            {stores.length ? `${stores.length} shop${stores.length > 1 ? 's' : ''} waiting` : 'All caught up'}
          </Text>
        </LinearGradient>
      </FadeIn>

      {loading ? (
        <ActivityIndicator color={colors.brand} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={stores}
          keyExtractor={s => s.id}
          contentContainerStyle={{ padding: space.lg, paddingBottom: 80 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.brand} />}
          ListEmptyComponent={
            <View style={st.empty}>
              <Text style={{ fontSize: 36 }}>✅</Text>
              <Text style={{ fontWeight: '800', marginTop: 8 }}>No shops waiting for review</Text>
            </View>
          }
          renderItem={({ item: s, index }) => (
            <FadeIn delay={index * 40}>
              <View style={st.card}>
                {/* Photos strip */}
                {(s.storePhotos?.length || s.photoUrl) ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                    {(s.storePhotos?.length ? s.storePhotos : [s.photoUrl!]).filter(Boolean).map((p, i) => (
                      <Image key={i} source={{ uri: p! }} style={st.photo} />
                    ))}
                  </ScrollView>
                ) : (
                  <View style={st.noPhoto}><Text style={{ color: colors.inkMid, fontSize: 12 }}>⚠️ No photos submitted</Text></View>
                )}

                <Text style={st.name}>{s.name}</Text>
                <Text style={st.meta}>{s.category || 'kirana'} · since {new Date(s.createdAt).toLocaleDateString()}</Text>

                <Detail k="Owner" v={s.ownerName} />
                <Detail k="Phone" v={s.phone} />
                <Detail k="Address" v={[s.address, s.locality, s.landmark].filter(Boolean).join(', ')} />
                <Detail k="City" v={[s.city, s.state, s.pincode].filter(Boolean).join(', ')} />
                <Detail k="GST" v={s.gstNumber} />
                <Detail k="FSSAI" v={s.fssaiLicense} />
                <Detail k="PAN" v={s.panNumber} />

                {/* GPS */}
                {s.lat != null && s.lng != null ? (
                  <Press onPress={() => openMap(s)} haptic="light">
                    <Text style={{ color: colors.brand, fontWeight: '800', fontSize: 12, marginTop: 6 }}>
                      📍 {Number(s.lat).toFixed(4)}, {Number(s.lng).toFixed(4)} — open in Maps →
                    </Text>
                  </Press>
                ) : (
                  <Text style={{ color: '#d97706', fontWeight: '700', fontSize: 12, marginTop: 6 }}>⚠️ No GPS location submitted</Text>
                )}

                {/* Actions */}
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                  <Press
                    style={[st.btn, { backgroundColor: '#fee2e2' }]}
                    onPress={() => { setRejecting(s); setReason(''); }}
                    haptic="light">
                    <Text style={{ color: '#b91c1c', fontWeight: '900' }}>Reject</Text>
                  </Press>
                  <Press
                    style={[st.btn, { backgroundColor: '#16a34a', flex: 1 }]}
                    onPress={() => approve(s)}
                    haptic="medium">
                    {busy === s.id
                      ? <ActivityIndicator color="#fff" />
                      : <Text style={{ color: '#fff', fontWeight: '900' }}>Approve ✓</Text>}
                  </Press>
                </View>
              </View>
            </FadeIn>
          )}
        />
      )}

      {/* Reject reason modal */}
      <Modal visible={!!rejecting} transparent animationType="fade" onRequestClose={() => setRejecting(null)}>
        <View style={st.modalBg}>
          <View style={st.modalCard}>
            <Text style={{ fontWeight: '900', fontSize: 16 }}>Reject {rejecting?.name}?</Text>
            <Text style={{ color: colors.inkMid, fontSize: 12, marginTop: 4 }}>
              The owner will see this reason and can fix the details and resubmit.
            </Text>
            <TextInput
              style={st.reasonInput}
              value={reason}
              onChangeText={setReason}
              placeholder="e.g. Shop photo is unclear / GST number invalid"
              placeholderTextColor={colors.inkMid}
              multiline
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <Press style={[st.btn, { backgroundColor: '#e2e8f0' }]} onPress={() => setRejecting(null)} haptic="light">
                <Text style={{ fontWeight: '800', color: colors.inkMid }}>Cancel</Text>
              </Press>
              <Press style={[st.btn, { backgroundColor: '#dc2626', flex: 1 }]} onPress={submitReject} haptic="medium">
                <Text style={{ color: '#fff', fontWeight: '900' }}>Reject shop</Text>
              </Press>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Detail({ k, v }: { k: string; v?: string | null }) {
  if (!v) return null;
  return (
    <View style={{ flexDirection: 'row', marginTop: 4, gap: 8 }}>
      <Text style={{ color: colors.inkMid, fontSize: 12, width: 64 }}>{k}</Text>
      <Text style={{ fontWeight: '700', fontSize: 12, flex: 1 }}>{v}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  header: { padding: space.lg, paddingTop: 18, paddingBottom: 20 },
  headerMeta: { color: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  headerTitle: { color: '#fff', fontWeight: '900', fontSize: 20, marginTop: 2 },
  empty: { alignItems: 'center', padding: 40 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' },
  photo: { width: 110, height: 80, borderRadius: 10, marginRight: 8, backgroundColor: '#e2e8f0' },
  noPhoto: { backgroundColor: '#fef3c7', borderRadius: 10, padding: 10, marginBottom: 10 },
  name: { fontWeight: '900', fontSize: 17 },
  meta: { color: colors.inkMid, fontSize: 12, marginBottom: 8 },
  btn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  modalCard: { backgroundColor: '#fff', borderRadius: 18, padding: 18 },
  reasonInput: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 12, padding: 12, marginTop: 12, minHeight: 70, textAlignVertical: 'top', fontSize: 14 },
});
