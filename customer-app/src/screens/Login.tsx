import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../store';
import { api } from '../api/client';
import { colors, radius, space, font, type, shadow } from '../theme';
import { LANGUAGES } from '../i18n/translations';
import Logo from '../ui/Logo';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';

export default function Login() {
  const nav = useNavigation<any>();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const login = useApp(s => s.login);
  const language = useApp(s => s.language);
  const currentLang = LANGUAGES.find(l => l.code === language);

  useEffect(() => {
    if (step !== 'otp' || seconds <= 0) return;
    const t = setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [step, seconds]);

  const sendOtp = async () => {
    if (phone.length !== 10) return Alert.alert('Enter a 10-digit number');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/send-otp', { phone });
      setStep('otp');
      setSeconds(60);
      // When SMS isn't configured the backend returns the OTP for testing
      if (data?.devOtp) {
        setOtp(String(data.devOtp).trim());
        Alert.alert('Dev mode', 'OTP auto-filled — just press Verify.');
      }
    } catch (e: any) {
      Alert.alert('Could not send OTP', e?.response?.data?.message || e?.message || 'Check your connection');
    } finally { setLoading(false); }
  };

  const verify = async () => {
    if (otp.length !== 6) return Alert.alert('Enter the 6-digit OTP');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { phone, otp, role: 'customer' });
      const u = data.owner ?? data.user;
      await login(
        {
          id: u.id,
          phone: u.phone,
          name: name.trim() || u.name || 'Friend',
          role: 'customer' as const,
        },
        data.accessToken,
        data.refreshToken,
      );
    } catch (e: any) {
      Alert.alert('Wrong OTP', e?.response?.data?.message || 'Please check the code and try again.');
    } finally { setLoading(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {/* Editorial backdrop — flat cream with a deep-green band up top */}
      <View style={styles.band} />
      <View style={styles.bandDot} />

      {/* Language pill — top right */}
      <FadeIn delay={0}>
        <Press
          style={styles.langPill}
          onPress={() => nav.navigate('LanguagePicker')}
          haptic="light">
          <Text style={{ fontSize: 14 }}>{currentLang?.flag ?? '🌐'}</Text>
          <Text style={{ fontFamily: 'Manrope_700Bold', fontSize: 12, color: '#FAF7E8', marginLeft: 4 }}>
            {currentLang?.nativeName ?? 'EN'}
          </Text>
          <Text style={{ color: 'rgba(247,242,232,0.6)', marginLeft: 2, fontSize: 11 }}>›</Text>
        </Press>
      </FadeIn>

      <KeyboardAvoidingView style={styles.wrap} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FadeIn delay={50}>
          <View style={{ alignItems: 'flex-start' }}>
            <Logo size={56} showWord={false} />
            <Text style={styles.brandWord}>Instant Kirana</Text>
            <Text style={styles.brandTag}>FRESH FROM YOUR STREET · 30 MIN</Text>
          </View>
        </FadeIn>

        {step === 'phone' ? (
          <FadeIn delay={150}>
            <View style={styles.card}>
              <Text style={styles.h1}>Welcome in.</Text>
              <Text style={styles.sub}>Sign in to order from your local kirana — delivered in 30 minutes.</Text>

              <Text style={styles.label}>Mobile number</Text>
              <View style={styles.phoneRow}>
                <View style={styles.flag}><Text style={{ fontSize: 18 }}>🇮🇳</Text><Text style={{ fontFamily: 'Manrope_700Bold', marginLeft: 4, color: colors.ink }}>+91</Text></View>
                <TextInput style={[styles.input, { flex: 1 }]} value={phone}
                  onChangeText={t => setPhone(t.replace(/\D/g, '').slice(0, 10))}
                  keyboardType="phone-pad" placeholder="10-digit mobile"
                  placeholderTextColor={colors.inkSoft} />
              </View>

              <Press
                style={[styles.btnPrimary, phone.length !== 10 && { opacity: 0.45 }]}
                disabled={phone.length !== 10 || loading}
                onPress={sendOtp}
                haptic="medium">
                <Text style={styles.btnPrimaryTxt}>{loading ? 'Sending OTP…' : 'Continue'}</Text>
              </Press>

              <Text style={styles.fine}>By continuing you agree to our Terms & Privacy</Text>
            </View>
          </FadeIn>
        ) : (
          <FadeIn delay={50}>
            <View style={styles.card}>
              <Text style={styles.h1}>Verify number</Text>
              <Text style={styles.sub}>OTP sent to <Text style={{ fontFamily: 'Manrope_700Bold', color: colors.ink }}>+91 {phone}</Text></Text>

              <Text style={styles.label}>6-digit OTP</Text>
              <OtpBoxes value={otp} onChange={setOtp} />

              <Text style={styles.label}>Your name (optional)</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Priya Singh" placeholderTextColor={colors.inkSoft} />

              <Press style={[styles.btnPrimary, otp.length !== 6 && { opacity: 0.45 }]} disabled={otp.length !== 6 || loading}
                onPress={verify} haptic="success">
                <Text style={styles.btnPrimaryTxt}>{loading ? 'Verifying…' : 'Start shopping'}</Text>
              </Press>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
                <Press onPress={() => setStep('phone')} haptic="light"><Text style={{ color: colors.brand, fontFamily: 'Manrope_700Bold' }}>← Change number</Text></Press>
                <Press onPress={() => seconds === 0 && sendOtp()} disabled={seconds > 0}>
                  <Text style={{ color: seconds > 0 ? colors.inkSoft : colors.brand, fontFamily: 'Manrope_700Bold' }}>
                    {seconds > 0 ? `Resend in ${seconds}s` : 'Resend OTP'}
                  </Text>
                </Press>
              </View>
            </View>
          </FadeIn>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

function OtpBoxes({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<TextInput>(null);
  return (
    <Press onPress={() => ref.current?.focus()} haptic={false}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
        {[0, 1, 2, 3, 4, 5].map(i => (
          <View key={i} style={[styles.otpBox, value[i] !== undefined && styles.otpBoxFilled]}>
            <Text style={styles.otpDigit}>{value[i] ?? ''}</Text>
          </View>
        ))}
      </View>
      <TextInput ref={ref} value={value}
        onChangeText={t => onChange(t.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad" maxLength={6}
        style={{ position: 'absolute', opacity: 0, height: 1, width: 1 }} autoFocus />
    </Press>
  );
}

const styles = StyleSheet.create({
  band: { position: 'absolute', top: 0, left: 0, right: 0, height: 300, backgroundColor: colors.brand, borderBottomLeftRadius: 36, borderBottomRightRadius: 36 },
  bandDot: { position: 'absolute', top: 220, right: -40, width: 130, height: 130, borderRadius: 65, backgroundColor: colors.accent, opacity: 0.85 },

  langPill: {
    position: 'absolute', top: 56, right: space.xl,
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(247,242,232,0.14)', borderRadius: 999,
    paddingHorizontal: 12, paddingVertical: 7,
    borderWidth: 1, borderColor: 'rgba(247,242,232,0.3)',
    zIndex: 10,
  },
  wrap: { flex: 1, paddingHorizontal: space.xl, paddingTop: 96, justifyContent: 'flex-start' },
  brandWord: { fontFamily: font.display, fontSize: 30, color: '#FAF7E8', marginTop: 14 },
  brandTag: { fontSize: 10, fontFamily: 'Manrope_800ExtraBold', letterSpacing: 2, color: 'rgba(247,242,232,0.7)', marginTop: 4 },

  card: { marginTop: space.xl, backgroundColor: colors.cardWarm, borderRadius: 22, padding: 22, borderWidth: 1, borderColor: colors.inkLine, ...shadow.card },
  h1: { fontFamily: font.display, fontSize: 26, color: colors.ink },
  sub: { color: colors.inkMid, marginTop: 6, fontSize: 14, lineHeight: 20 },
  label: { fontSize: 10, fontFamily: 'Manrope_800ExtraBold', color: colors.inkSoft, marginTop: 18, marginBottom: 8, letterSpacing: 1.4, textTransform: 'uppercase' },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flag: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.inkBg, borderRadius: radius.md, paddingHorizontal: 10, paddingVertical: 12, borderWidth: 1, borderColor: colors.inkLine },
  input: { backgroundColor: colors.inkBg, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: colors.inkLine, fontSize: 15, color: colors.ink },
  otpBox: { flex: 1, marginHorizontal: 3, height: 58, borderRadius: 12, borderWidth: 1.5, borderColor: colors.inkLine, backgroundColor: colors.inkBg, alignItems: 'center', justifyContent: 'center' },
  otpBoxFilled: { borderColor: colors.brand, backgroundColor: colors.card },
  otpDigit: { fontSize: 28, fontFamily: font.display, color: colors.ink },
  btnPrimary: { backgroundColor: colors.brand, padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 20, ...shadow.float },
  btnPrimaryTxt: { color: '#FAF7E8', fontFamily: 'Manrope_800ExtraBold', fontSize: 15, letterSpacing: 0.2 },
  fine: { textAlign: 'center', color: colors.inkSoft, fontSize: 11, marginTop: 12 },
});
