import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, Alert,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useApp } from '../store';
import { authApi, storeApi } from '../api/client';
import { colors, font, radius, space, shadow } from '../theme';
import Logo from '../ui/Logo';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';

export default function Login() {
  const [phone,   setPhone]   = useState('');
  const [otp,     setOtp]     = useState('');
  const [step,    setStep]    = useState<'phone' | 'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [timer,   setTimer]   = useState(0);

  const { login, setStoreId } = useApp();

  useEffect(() => {
    if (timer <= 0) return;
    const id = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(id);
  }, [timer]);

  const sendOtp = async () => {
    if (phone.length !== 10) { Alert.alert('Enter 10-digit phone number'); return; }
    setLoading(true);
    try {
      const { data } = await authApi.post('/auth/send-otp', { phone });
      setStep('otp');
      setTimer(60);
      if (data?.devOtp) {
        const code = String(data.devOtp).trim();
        setOtp(code);
        Alert.alert('Dev mode', 'OTP auto-filled: ' + code + '\n\nJust press Verify.');
      } else {
        Alert.alert('OTP sent', 'Enter the 6-digit OTP sent to your phone.');
      }
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Please try again';
      Alert.alert('Failed to send OTP', msg);
    } finally { setLoading(false); }
  };

  const verifyOtp = async (currentOtp: string) => {
    const otpVal = currentOtp.trim();
    if (otpVal.length !== 6) { Alert.alert('Enter the 6-digit OTP'); return; }
    setLoading(true);
    console.log('[verify-otp] sending phone=' + phone + ' otp=' + otpVal);
    try {
      const { data } = await authApi.post('/auth/verify-otp', { phone, otp: otpVal });
      const user = {
        id:    data.owner.id,
        phone: data.owner.phone,
        name:  data.owner.name ?? null,
        role:  'store_owner',
      };
      await login(user, data.accessToken, data.refreshToken, null);
      try {
        const { data: store } = await storeApi.get('/stores/me');
        setStoreId(store.id);
      } catch {
        // No store yet
      }
    } catch (e: any) {
      const status = e?.response?.status || '';
      const msg    = e?.response?.data?.message || e?.response?.data?.error || e?.message || 'Unknown error';
      console.log('[verify-otp error]', status, JSON.stringify(e?.response?.data));
      Alert.alert('Verification failed' + (status ? ' (' + status + ')' : ''), msg);
    } finally { setLoading(false); }
  };

  const handlePhoneChange = (t: string) => {
    setPhone(t.replace(/\D/g, '').slice(0, 10));
    if (step === 'otp') { setStep('phone'); setOtp(''); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.brandDeep }}>
      {/* decorative circles on deep teal */}
      <View style={[styles.blob, { top: -110, right: -70 }]} />
      <View style={[styles.blob, { top: 120, left: -120, width: 260, height: 260, opacity: 0.06 }]} />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: space.xl, paddingTop: 90, paddingBottom: 60 }}>
          <FadeIn delay={50}>
            <Logo size={58} tone="light" onDark />
          </FadeIn>

          <FadeIn delay={120}>
            <Text style={styles.tagline}>Run your dukaan{'\n'}from your pocket.</Text>
          </FadeIn>

          <FadeIn delay={200}>
            <View style={styles.card}>
              <Text style={styles.h1}>Welcome, partner</Text>
              <Text style={styles.sub}>Sign in to your shop dashboard</Text>

              <Text style={styles.label}>Shop registered phone</Text>
              <View style={[styles.inputWrap, step === 'otp' && styles.inputDone]}>
                <Text style={styles.prefix}>+91</Text>
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={handlePhoneChange}
                  keyboardType="phone-pad"
                  placeholder="10-digit number"
                  placeholderTextColor={colors.inkSoft}
                  maxLength={10}
                  editable={step === 'phone'}
                />
              </View>

              {step === 'phone' && (
                <Press
                  style={[styles.btnPrimary, (loading || phone.length !== 10) && { opacity: 0.5 }]}
                  disabled={loading || phone.length !== 10}
                  onPress={sendOtp}
                  haptic="medium">
                  <Text style={styles.btnPrimaryTxt}>
                    {loading ? 'Sending…' : 'Send OTP'}
                  </Text>
                </Press>
              )}

              {step === 'otp' && (
                <OtpSection
                  otp={otp}
                  timer={timer}
                  loading={loading}
                  onOtpChange={setOtp}
                  onVerify={verifyOtp}
                  onResend={sendOtp}
                  onChangeNumber={() => { setStep('phone'); setOtp(''); }}
                />
              )}

              <Text style={styles.fine}>
                Your phone number is your shop identity — no password needed.
              </Text>
            </View>
          </FadeIn>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

type OtpProps = {
  otp: string; timer: number; loading: boolean;
  onOtpChange: (v: string) => void;
  onVerify: (otp: string) => void;
  onResend: () => void;
  onChangeNumber: () => void;
};

function OtpSection({ otp, timer, loading, onOtpChange, onVerify, onResend, onChangeNumber }: OtpProps) {
  return (
    <>
      <View style={styles.otpHeader}>
        <Text style={styles.label}>Enter OTP</Text>
        {timer > 0 ? (
          <Text style={styles.timerTxt}>Resend in {timer}s</Text>
        ) : (
          <Press onPress={onChangeNumber} haptic="light">
            <Text style={styles.linkTxt}>Change number</Text>
          </Press>
        )}
      </View>
      <TextInput
        style={styles.otpInput}
        value={otp}
        onChangeText={t => onOtpChange(t.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        placeholder="••••••"
        placeholderTextColor={colors.inkSoft}
        maxLength={6}
        autoFocus
      />
      <Press
        style={[styles.btnPrimary, (loading || otp.length !== 6) && { opacity: 0.5 }]}
        disabled={loading || otp.length !== 6}
        onPress={() => onVerify(otp)}
        haptic="success">
        <Text style={styles.btnPrimaryTxt}>
          {loading ? 'Verifying…' : 'Verify & sign in'}
        </Text>
      </Press>
      {timer === 0 && (
        <Press style={styles.resendBtn} onPress={onResend} haptic="light">
          <Text style={styles.linkTxt}>Resend OTP</Text>
        </Press>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  blob: { position: 'absolute', width: 300, height: 300, borderRadius: 300, backgroundColor: '#fff', opacity: 0.05 },
  tagline: { fontFamily: font.display, fontSize: 30, lineHeight: 37, color: '#fff', marginTop: 28 },
  card: {
    marginTop: space.xl, backgroundColor: colors.card, borderRadius: radius.xl, padding: 24,
    ...shadow.card, borderWidth: 1, borderColor: colors.inkLine,
  },
  h1:  { fontFamily: font.display, fontSize: 23, color: colors.ink },
  sub: { fontFamily: font.regular, color: colors.inkMid, marginTop: 5, fontSize: 13.5 },
  label: {
    fontFamily: font.bold, fontSize: 11, color: colors.inkSoft,
    marginTop: 20, marginBottom: 8, letterSpacing: 0.8, textTransform: 'uppercase',
  },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.bg, borderRadius: radius.md,
    borderWidth: 1.5, borderColor: colors.inkLine, paddingHorizontal: 14,
  },
  prefix: { fontFamily: font.bold, fontSize: 16, color: colors.inkMid, marginRight: 8 },
  input: { flex: 1, paddingVertical: 14, fontFamily: font.bold, fontSize: 16, color: colors.ink, letterSpacing: 0.5 },
  inputDone:  { borderColor: colors.brandLight, backgroundColor: colors.brandTint },
  otpInput: {
    backgroundColor: colors.bg, borderRadius: radius.md,
    borderWidth: 1.5, borderColor: colors.inkLine,
    textAlign: 'center', letterSpacing: 12, fontFamily: font.heavy, fontSize: 24,
    color: colors.ink, paddingVertical: 13,
  },
  otpHeader:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  timerTxt:   { fontFamily: font.semibold, color: colors.inkMid, fontSize: 12 },
  linkTxt:    { fontFamily: font.heavy, color: colors.accent, fontSize: 12.5 },
  resendBtn:  { alignItems: 'center', marginTop: 14 },
  btnPrimary: {
    backgroundColor: colors.brand, padding: 16, borderRadius: radius.pill,
    alignItems: 'center', marginTop: 22, ...shadow.float,
  },
  btnPrimaryTxt: { color: '#fff', fontFamily: font.heavy, fontSize: 15, letterSpacing: 0.2 },
  fine: { fontFamily: font.regular, textAlign: 'center', color: colors.inkSoft, fontSize: 11.5, marginTop: 18, lineHeight: 16 },
});
