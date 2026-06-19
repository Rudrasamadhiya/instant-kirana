import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../store';
import { LANGUAGES, LangCode } from '../i18n/translations';
import { useT } from '../i18n/useT';
import { colors, space, font } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';

export default function LanguagePicker() {
  const nav = useNavigation<any>();
  const { language, setLanguage, user } = useApp();
  const t = useT();
  const [selected, setSelected] = useState<LangCode>(language as LangCode);

  const goBack = () => {
    if (nav.canGoBack()) {
      nav.goBack();
    } else {
      // Login only exists when user is null; Tabs only when user is set
      nav.navigate((user ? 'Tabs' : 'Login') as never);
    }
  };

  const save = () => {
    setLanguage(selected);
    goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar barStyle="light-content" />

      {/* Header — deep green band */}
      <View style={styles.header}>
        <Press onPress={goBack} style={styles.backBtn} haptic="light">
          <Text style={{ color: '#FAF7E8', fontSize: 20 }}>←</Text>
        </Press>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{t.language}</Text>
          <Text style={styles.headerSub}>Choose your preferred language · भाषा चुनें</Text>
        </View>
      </View>

      {/* Language grid */}
      <FlatList
        data={LANGUAGES}
        keyExtractor={l => l.code}
        numColumns={2}
        columnWrapperStyle={{ gap: 12, paddingHorizontal: space.lg }}
        contentContainerStyle={{ paddingVertical: space.lg, gap: 12, paddingBottom: 120 }}
        renderItem={({ item, index }) => {
          const isSelected = selected === item.code;
          return (
            <FadeIn delay={index * 30} style={{ flex: 1 }}>
              <Press
                style={[styles.langCard, isSelected && styles.langCardOn]}
                onPress={() => setSelected(item.code)}
                haptic="light">
                <Text style={styles.langFlag}>{item.flag}</Text>
                <Text style={[styles.langNative, isSelected && { color: '#FAF7E8' }]}>
                  {item.nativeName}
                </Text>
                <Text style={[styles.langName, isSelected && { color: 'rgba(247,242,232,0.75)' }]}>
                  {item.name}
                </Text>
                {isSelected && (
                  <View style={styles.checkBadge}>
                    <Text style={{ color: colors.brand, fontSize: 12, fontFamily: 'Manrope_800ExtraBold' }}>✓</Text>
                  </View>
                )}
              </Press>
            </FadeIn>
          );
        }}
      />

      {/* Save button */}
      <View style={styles.footer}>
        <Press style={styles.saveBtn} onPress={save} haptic="medium">
          <Text style={styles.saveTxt}>Save · सेव करें · சேமி</Text>
        </Press>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 52,
    paddingBottom: 20,
    paddingHorizontal: space.lg,
    gap: 14,
    backgroundColor: colors.brand,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(247,242,232,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: '#FAF7E8', fontFamily: font.display, fontSize: 22 },
  headerSub: { color: 'rgba(247,242,232,0.7)', fontSize: 12, marginTop: 2 },

  langCard: {
    flex: 1,
    borderRadius: 18,
    padding: 18,
    backgroundColor: colors.cardWarm,
    alignItems: 'center',
    gap: 6,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: colors.inkLine,
    minHeight: 110,
    position: 'relative',
  },
  langCardOn: {
    borderColor: colors.brandDark,
    backgroundColor: colors.brand,
  },
  langFlag: { fontSize: 28, marginBottom: 2 },
  langNative: { fontFamily: font.display, fontSize: 17, color: colors.ink, textAlign: 'center' },
  langName: { fontSize: 11, color: colors.inkMid, fontFamily: 'Manrope_600SemiBold' },
  checkBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FAF7E8',
    alignItems: 'center',
    justifyContent: 'center',
  },

  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: space.lg,
    paddingBottom: 34,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.inkLine,
  },
  saveBtn: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand,
  },
  saveTxt: { color: '#FAF7E8', fontFamily: 'Manrope_800ExtraBold', fontSize: 16, letterSpacing: 0.3 },
});
