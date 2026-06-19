import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api, setAdminKey } from '../api/client';
import { colors, radius, space } from '../theme';
import Logo from '../ui/Logo';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';

export default function Login({ onLogin }: { onLogin: (u: any, t: string) => void }) {
  const [name, setName] = useState('Admin');
  const [adminKey, setKey] = useState('');
  const [loading, setLoading] = useState(false);

  const sign = async () => {
    if (!adminKey.trim()) return Alert.alert('Enter the admin key');
    setLoading(true);
    try {
      // Validate the key against a protected admin endpoint
      setAdminKey(adminKey.trim());
      await api.get('/stores/admin/pending');
      onLogin({ id: 'admin', name: name.trim() || 'Admin', role: 'admin' }, adminKey.trim());
    } catch (e: any) {
      setAdminKey(null);
      const status = e?.response?.status;
      Alert.alert(
        'Login failed',
        status === 401
          ? 'Wrong admin key (or ADMIN_KEY is not set on the store service).'
          : e?.response?.data?.message || e?.message || 'Could not reach the server',
      );
    } finally { setLoading(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.ink }}>
      <LinearGradient colors={['#0f172a', '#1e293b', '#0f1115']} style={StyleSheet.absoluteFill} />
      <View style={[styles.blob, { backgroundColor: '#16a34a', top: -80, left: -60 }]} />
      <View style={[styles.blob, { backgroundColor: '#f97316', top: 120, right: -80, width: 220, height: 220 }]} />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: space.xl, paddingTop: 90, paddingBottom: 60 }}>
          <FadeIn><Logo size={56} tone="mono" /></FadeIn>

          <FadeIn delay={150}>
            <View style={styles.card}>
              <View style={styles.badge}>
                <Text style={{ color: colors.brandDark, fontWeight: '800', fontSize: 11, letterSpacing: 0.5 }}>OPS CONSOLE</Text>
              </View>
              <Text style={styles.h1}>Admin sign in</Text>
              <Text style={styles.sub}>Manage stores, orders, and payouts</Text>

              <Text style={styles.label}>Your name</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} autoCapitalize="words" placeholderTextColor={colors.inkSoft} />

              <Text style={styles.label}>Admin key</Text>
              <TextInput style={styles.input}
                value={adminKey} onChangeText={setKey}
                placeholder="Paste the ADMIN_KEY" placeholderTextColor={colors.inkSoft}
                autoCapitalize="none" autoCorrect={false} secureTextEntry />

              <Press style={[styles.btnPrimary, loading && { opacity: 0.6 }]} disabled={loading} onPress={sign} haptic="success">
                <Text style={styles.btnPrimaryTxt}>{loading ? 'Signing in…' : 'Open console →'}</Text>
              </Press>
            </View>
          </FadeIn>

          <FadeIn delay={250}>
            <Text style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', marginTop: 18, fontSize: 11 }}>
              Internal use only · Instant Kirana ops team
            </Text>
          </FadeIn>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  blob: { position: 'absolute', width: 280, height: 280, borderRadius: 200, opacity: 0.25 },
  card: { marginTop: space.xl, backgroundColor: '#fff', borderRadius: 24, padding: 22, shadowColor: '#0f172a', shadowOpacity: 0.4, shadowRadius: 30, elevation: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  badge: { alignSelf: 'flex-start', backgroundColor: colors.brandLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  h1: { fontSize: 24, fontWeight: '900', marginTop: 12, letterSpacing: -0.5 },
  sub: { color: colors.inkMid, marginTop: 6 },
  label: { fontSize: 11, fontWeight: '800', color: colors.inkMid, marginTop: 18, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' },
  input: { backgroundColor: colors.inkBg, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: colors.inkLine, fontSize: 15, color: colors.ink },
  btnPrimary: { backgroundColor: colors.ink, padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 20 },
  btnPrimaryTxt: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
