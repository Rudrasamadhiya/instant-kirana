import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../store';
import { api } from '../api/client';
import { colors, radius, space } from '../theme';
import Logo from '../ui/Logo';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';

export default function Login() {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const login = useApp(s => s.login);

  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const sendOtp = async () => {
    if (phone.length !== 10) return Alert.alert('Enter your 10-digit phone number');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/send-otp', { phone });
      setStep('otp');
      setTimer(60);
      if (data?.devOtp) {
        setOtp(String(data.devOtp).trim());
        Alert.alert('Dev mode', 'OTP auto-filled — just press Start shift.');
      }
    } catch (e: any) {
      Alert.alert('Could not send OTP', e?.response?.data?.message || e?.message || 'Check your connection');
    } finally { setLoading(false); }
  };

  const verify = async () => {
    if (otp.length !== 6) return Alert.alert('Enter the 6-digit OTP');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { phone, otp, role: 'delivery_boy' });
      const boy = data.deliveryBoy ?? data.owner;
      await login(
        {
          id: boy.id, phone: boy.phone, name: boy.name ?? 'Partner',
          role: 'delivery', vehicleType: boy.vehicle ?? 'bike', online: boy.isOnline ?? false,
        },
        data.accessToken,
      );
    } catch (e: any) {
      Alert.alert(
        'Login failed',
        e?.response?.data?.message ||
        'If you are new, ask your shop owner to add your number in their Kirana app first.',
      );
    } finally { setLoading(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <LinearGradient colors={['#D9ECE6', '#cffafe', '#fff']} style={StyleSheet.absoluteFill} />
      <View style={[styles.blob, { backgroundColor: '#A9D4B8', top: -80, left: -60 }]} />
      <View style={[styles.blob, { backgroundColor: '#67e8f9', top: 120, right: -80, width: 220, height: 220 }]} />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: space.xl, paddingTop: 80, paddingBottom: 60 }}>
          <FadeIn delay={50}><Logo size={56} /></FadeIn>

          <FadeIn delay={150}>
            <View style={styles.card}>
              <Text style={styles.h1}>Ready to roll 🛵</Text>
              <Text style={styles.sub}>
                Log in with the phone number your shop owner registered for you.
              </Text>

              <Text style={styles.label}>Phone</Text>
              <TextInput style={styles.input} value={phone}
                onChangeText={t => { setPhone(t.replace(/\D/g, '').slice(0, 10)); if (step === 'otp') { setStep('phone'); setOtp(''); } }}
                keyboardType="phone-pad" placeholder="10-digit phone" placeholderTextColor={colors.inkSoft} maxLength={10} />

              {step === 'otp' && (
                <>
                  <Text style={[styles.label, { marginTop: 18 }]}>6-digit OTP</Text>
                  <TextInput style={[styles.input, { textAlign: 'center', letterSpacing: 10, fontFamily: 'Manrope_800ExtraBold', fontSize: 20 }]}
                    value={otp} onChangeText={t => setOtp(t.replace(/\D/g, '').slice(0, 6))}
                    keyboardType="number-pad" placeholder="••••••" placeholderTextColor={colors.inkSoft} maxLength={6} />
                </>
              )}

              {step === 'phone' ? (
                <Press style={[styles.btnPrimary, loading && { opacity: 0.6 }]} disabled={loading} onPress={sendOtp} haptic="medium">
                  <Text style={styles.btnPrimaryTxt}>{loading ? 'Sending…' : 'Send OTP'}</Text>
                </Press>
              ) : (
                <>
                  <Press style={[styles.btnPrimary, (loading || otp.length !== 6) && { opacity: 0.6 }]}
                    disabled={loading || otp.length !== 6} onPress={verify} haptic="success">
                    <Text style={styles.btnPrimaryTxt}>{loading ? 'Signing in…' : 'Start shift'}</Text>
                  </Press>
                  <Press disabled={timer > 0 || loading} onPress={sendOtp} haptic="light" style={{ alignItems: 'center', marginTop: 12 }}>
                    <Text style={{ color: timer > 0 ? colors.inkMid : colors.brandDark, fontFamily: 'Manrope_700Bold', fontSize: 12 }}>
                      {timer > 0 ? `Resend OTP in ${timer}s` : 'Resend OTP'}
                    </Text>
                  </Press>
                </>
              )}

              <View style={styles.note}>
                <Text style={{ fontSize: 14 }}>ℹ️</Text>
                <Text style={{ color: colors.inkMid, fontSize: 11, flex: 1, lineHeight: 16 }}>
                  New here? Your shop owner adds you from their Kirana app
                  (Dashboard → Delivery Team). After that you can log in.
                </Text>
              </View>
            </View>
          </FadeIn>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  blob: { position: 'absolute', width: 260, height: 260, borderRadius: 200, opacity: 0.45 },
  card: { marginTop: space.xl, backgroundColor: '#fff', borderRadius: 24, padding: 22, shadowColor: '#0E2C1F', shadowOpacity: 0.08, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 6, borderWidth: 1, borderColor: 'rgba(0,0,0,0.04)' },
  h1: { fontSize: 24, fontFamily: 'Manrope_800ExtraBold', },
  sub: { color: colors.inkMid, marginTop: 6, lineHeight: 19 },
  label: { fontSize: 11, fontFamily: 'Manrope_800ExtraBold', color: colors.inkMid, marginTop: 14, marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' },
  input: { backgroundColor: colors.inkBg, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: colors.inkLine, fontSize: 15, color: colors.ink },
  btnPrimary: { backgroundColor: colors.brand, padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 20, shadowColor: colors.brandDark, shadowOpacity: 0.35, shadowRadius: 12, elevation: 4 },
  btnPrimaryTxt: { color: '#fff', fontFamily: 'Manrope_800ExtraBold', fontSize: 15 },
  note: { flexDirection: 'row', gap: 8, backgroundColor: '#EDF5F1', borderRadius: 12, padding: 12, marginTop: 16, borderWidth: 1, borderColor: '#BFE2D4' },
});
