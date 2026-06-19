import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../store';
import { colors, radius, space, shadow } from '../theme';
import Press from '../ui/Press';

const labels = ['Home', 'Work', 'Other'];

export default function AddAddress() {
  const nav = useNavigation<any>();
  const addAddress = useApp(s => s.addAddress);
  const [label, setLabel] = useState('Home');
  const [line, setLine] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('Bhopal');
  const [pin, setPin] = useState('');

  const save = () => {
    if (!line.trim() || !area.trim() || pin.length !== 6) return Alert.alert('Fill all fields', 'Address line, area and a 6-digit PIN are required.');
    addAddress({ label, line, area, city, pin });
    if (nav.canGoBack()) nav.goBack();
    else nav.navigate('Tabs' as never);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: space.lg, gap: space.md }}>
      {/* Map placeholder */}
      <View style={styles.mapBox}>
        <Text style={{ fontSize: 36 }}>📍</Text>
        <Text style={{ fontFamily: 'Manrope_700Bold', marginTop: 6, color: colors.ink }}>Drag pin to your exact location</Text>
        <Text style={{ color: colors.inkMid, fontSize: 12 }}>Mocked for demo — uses your last address</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Save as</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {labels.map(l => (
            <Press key={l} style={[styles.chip, label === l && styles.chipOn]} onPress={() => setLabel(l)}>
              <Text style={[styles.chipTxt, label === l && styles.chipTxtOn]}>{l === 'Home' ? '🏠' : l === 'Work' ? '🏢' : '📍'}  {l}</Text>
            </Press>
          ))}
        </View>

        <Text style={styles.label}>Address line (flat, building, street)</Text>
        <TextInput style={styles.input} value={line} onChangeText={setLine} placeholder="e.g. Flat 302, Greenwood Apts" placeholderTextColor={colors.inkSoft} />

        <Text style={styles.label}>Area / locality</Text>
        <TextInput style={styles.input} value={area} onChangeText={setArea} placeholder="e.g. MP Nagar Zone 2" placeholderTextColor={colors.inkSoft} />

        <Text style={styles.label}>City</Text>
        <TextInput style={styles.input} value={city} onChangeText={setCity} />

        <Text style={styles.label}>PIN code</Text>
        <TextInput style={styles.input} value={pin} onChangeText={t => setPin(t.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" maxLength={6} placeholder="6-digit PIN" placeholderTextColor={colors.inkSoft} />
      </View>

      <Press style={styles.saveBtn} onPress={save} haptic="success">
        <Text style={styles.saveTxt}>Save address</Text>
      </Press>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  mapBox: { backgroundColor: colors.brandLight, borderRadius: 18, paddingVertical: 30, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(30,91,63,0.18)' },
  card: { backgroundColor: colors.cardWarm, padding: 16, borderRadius: 18, borderWidth: 1, borderColor: colors.inkLine, gap: 6 },
  label: { fontSize: 10, fontFamily: 'Manrope_800ExtraBold', color: colors.inkSoft, letterSpacing: 1.2, textTransform: 'uppercase', marginTop: 10 },
  input: { backgroundColor: colors.inkBg, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: colors.inkLine, fontSize: 14, color: colors.ink },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.inkBg, borderWidth: 1, borderColor: colors.inkLine },
  chipOn: { backgroundColor: colors.brandLight, borderColor: colors.brand },
  chipTxt: { color: colors.inkMid, fontFamily: 'Manrope_600SemiBold' },
  chipTxtOn: { color: colors.brand, fontFamily: 'Manrope_800ExtraBold' },
  saveBtn: { backgroundColor: colors.brand, padding: 16, borderRadius: 14, alignItems: 'center', ...shadow.float },
  saveTxt: { color: '#FAF7E8', fontFamily: 'Manrope_800ExtraBold', fontSize: 15 },
});
