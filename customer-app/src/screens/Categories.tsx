import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, font, pastel, radius, space, type, shadow } from '../theme';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import Icon from '../ui/Icon';
import { CATEGORIES } from '../sdui/catalog';

export default function Categories() {
  const nav = useNavigation<any>();
  const cats = CATEGORIES;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: space.lg, paddingTop: 64, paddingBottom: 130 }}>
      <FadeIn>
        <Text style={type.eyebrow()}>The aisles</Text>
        <Text style={[type.display(30), { marginTop: 6 }]}>Browse by{'\n'}category</Text>
        <Text style={styles.sub}>Everything your neighbourhood kirana keeps in stock — {cats.length} aisles and counting.</Text>
      </FadeIn>

      <View style={styles.grid}>
        {cats.map((c, i) => {
          const tint = pastel[c.tint] ?? pastel.sage;
          return (
            <FadeIn key={c.k} delay={i * 30} style={{ width: '48%' }}>
              <Press
                style={[styles.card, { backgroundColor: tint.bg }]}
                onPress={() => nav.navigate('Search', { initialQuery: c.q })}
                haptic="light">
                <View style={styles.iconWrap}>
                  <Icon name={c.icon} size={26} color={tint.ink} strokeWidth={1.75} />
                </View>
                <Text style={styles.name}>{c.k}</Text>
                {!!c.hint && <Text style={styles.hint}>{c.hint}</Text>}
              </Press>
            </FadeIn>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sub: { color: colors.inkMid, fontFamily: font.sans, fontSize: 13, marginTop: 8, lineHeight: 19, maxWidth: 290 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12, marginTop: 24 },
  card: {
    borderRadius: radius.lg, padding: 16, minHeight: 128,
    borderWidth: 1, borderColor: 'rgba(38,48,42,0.05)',
    justifyContent: 'flex-end',
    ...shadow.card,
  },
  iconWrap: {
    position: 'absolute', top: 14, left: 14,
    width: 44, height: 44, borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.8)',
    alignItems: 'center', justifyContent: 'center',
  },
  name: { fontFamily: font.sansHeavy, fontSize: 13.5, color: colors.ink },
  hint: { color: colors.inkMid, fontFamily: font.sans, fontSize: 11, marginTop: 2 },
});
