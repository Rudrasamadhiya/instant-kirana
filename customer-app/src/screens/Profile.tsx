import React from 'react';
import { View, Text, ScrollView, StyleSheet, Linking, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../store';
import { colors, inr, space, font } from '../theme';
import { LANGUAGES } from '../i18n/translations';
import Press from '../ui/Press';
import FadeIn from '../ui/FadeIn';
import Icon, { IconName } from '../ui/Icon';

const initials = (n: string) => n.split(' ').map(s => s[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();

export default function Profile() {
  const nav = useNavigation<any>();
  const { user, addresses, selectedAddressId, walletBalance, loyaltyPoints, language, logout } = useApp();

  if (!user) return null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 130 }}>
      {/* Hero — deep green band, serif name */}
      <View style={styles.hero}>
        <FadeIn>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={styles.avatar}><Text style={styles.avatarTxt}>{initials(user.name)}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroName}>{user.name}</Text>
              <Text style={styles.heroSub}>+91 {user.phone}</Text>
            </View>
          </View>
        </FadeIn>

        <View style={styles.heroPills}>
          <PillStat icon="wallet"      label="Wallet" value={inr(walletBalance)} />
          <PillStat icon="star-filled" label="Points" value={String(loyaltyPoints)} />
          <PillStat icon="package"     label="Orders" value="14" />
        </View>
      </View>

      <View style={{ padding: space.lg, gap: space.md }}>
        <FadeIn delay={50}>
          <Section title="Saved addresses">
            {addresses.map(a => (
              <Press key={a.id} style={styles.row} onPress={() => useApp.getState().selectAddress(a.id)} haptic="light">
                <View style={[styles.addrIcon, { backgroundColor: a.id === selectedAddressId ? colors.brandLight : colors.inkBg }]}>
                  <Icon name={a.label === 'Work' ? 'work' : 'home'} size={18} color={a.id === selectedAddressId ? colors.brand : colors.inkMid} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.rowTitle}>{a.label}</Text>
                    {a.id === selectedAddressId && <View style={styles.defaultPill}><Text style={{ color: colors.brand, fontSize: 10, fontFamily: 'Manrope_800ExtraBold' }}>SELECTED</Text></View>}
                  </View>
                  <Text style={styles.rowSub} numberOfLines={1}>{a.line}</Text>
                  <Text style={styles.rowSub}>{a.area} · {a.city} {a.pin}</Text>
                </View>
              </Press>
            ))}
            <Press style={styles.addRow} onPress={() => nav.navigate('AddAddress')} haptic="light">
              <Icon name="plus" size={18} color={colors.brand} />
              <Text style={{ fontFamily: 'Manrope_700Bold', color: colors.brand }}>Add new address</Text>
            </Press>
          </Section>
        </FadeIn>

        <FadeIn delay={100}>
          <Section title="Payment & wallet">
            <Row icon="phone"  iconColor={colors.brand}      bg={colors.brandLight}  title="UPI"                   sub="GPay · PhonePe · Paytm · Pay on UPI" />
            <Row icon="cash"   iconColor={colors.accentDark} bg={colors.accentLight} title="Cash on delivery"      sub="Pay when your order arrives" />
            <Row icon="wallet" iconColor={colors.brand}      bg={colors.brandLight}  title="Instant Kirana Wallet" sub={`${inr(walletBalance)} available · auto-apply on next order`} />
          </Section>
        </FadeIn>

        <FadeIn delay={150}>
          <Section title="App preferences">
            <Row icon="globe"  iconColor={colors.brand}      bg={colors.brandLight}  title="Language"         sub={LANGUAGES.find(l => l.code === language)?.nativeName ?? 'English'} onPress={() => nav.navigate('LanguagePicker')} />
            <Row icon="coupon" iconColor={colors.accentDark} bg={colors.accentLight} title="Coupons & offers" sub="3 active offers · view all" />
            <Row icon="bell"   iconColor={colors.inkMid}     bg={colors.inkBg}       title="Notifications"    sub="Order updates, offers" />
          </Section>
        </FadeIn>

        <FadeIn delay={200}>
          <Section title="Help & policies">
            <Row icon="lifebuoy" iconColor={colors.brand}      bg={colors.brandLight}  title="Help & support"       sub="Chat with us anytime" onPress={() => Linking.openURL('tel:+919876500000').catch(() => {})} />
            <Row icon="document" iconColor={colors.inkMid}     bg={colors.inkBg}       title="Terms & privacy"      sub="Last updated June 2026" />
            <Row icon="info"     iconColor={colors.accentDark} bg={colors.accentLight} title="About Instant Kirana" sub="Version 0.2.0 · Bhopal" />
          </Section>
        </FadeIn>

        <FadeIn delay={250}>
          <Press
            style={styles.logoutBtn}
            onPress={() => Alert.alert('Log out?', 'You can sign back in anytime.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Log out', style: 'destructive', onPress: () => logout() },
            ])}
            haptic="medium">
            <Text style={{ color: colors.danger, fontFamily: 'Manrope_800ExtraBold' }}>Log out</Text>
          </Press>
          <Text style={{ textAlign: 'center', color: colors.inkSoft, fontSize: 11, marginTop: 12 }}>Made with ❤️ for Tier 2/3 India</Text>
        </FadeIn>
      </View>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function PillStat({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={styles.pill}>
      <Icon name={icon} size={18} color="rgba(247,242,232,0.9)" />
      <View style={{ marginLeft: 6 }}>
        <Text style={{ color: 'rgba(247,242,232,0.75)', fontSize: 10, fontFamily: 'Manrope_600SemiBold', letterSpacing: 0.4 }}>{label}</Text>
        <Text style={{ color: '#FAF7E8', fontFamily: 'Manrope_800ExtraBold', fontSize: 13 }}>{value}</Text>
      </View>
    </View>
  );
}

function Row({ icon, iconColor, bg, title, sub, onPress }: { icon: IconName; iconColor: string; bg: string; title: string; sub: string; onPress?: () => void }) {
  return (
    <Press style={styles.row} onPress={onPress} haptic="light">
      <View style={[styles.addrIcon, { backgroundColor: bg }]}>
        <Icon name={icon} size={18} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSub}>{sub}</Text>
      </View>
      <Icon name="chevron-right" size={16} color={colors.inkSoft} />
    </Press>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: space.lg, paddingTop: 64, paddingBottom: 26, backgroundColor: colors.brand, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(247,242,232,0.16)', borderWidth: 2, borderColor: 'rgba(247,242,232,0.4)', alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { color: '#FAF7E8', fontSize: 22, fontFamily: 'Manrope_700Bold' },
  heroName: { color: '#FAF7E8', fontSize: 24, fontFamily: font.display, },
  heroSub: { color: 'rgba(247,242,232,0.8)', marginTop: 2 },
  heroPills: { flexDirection: 'row', gap: 8, marginTop: 18 },
  pill: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(247,242,232,0.12)', padding: 10, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(247,242,232,0.2)' },

  sectionTitle: { color: colors.inkSoft, fontSize: 10, fontFamily: 'Manrope_800ExtraBold', letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 8, marginLeft: 4 },
  card: { backgroundColor: colors.cardWarm, borderRadius: 18, borderWidth: 1, borderColor: colors.inkLine, overflow: 'hidden' },

  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderBottomWidth: 1, borderBottomColor: colors.inkLine },
  addRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, padding: 14, backgroundColor: colors.brandLight },
  addrIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontFamily: 'Manrope_700Bold', fontSize: 14, color: colors.ink },
  rowSub: { color: colors.inkMid, fontSize: 12, marginTop: 1 },
  defaultPill: { backgroundColor: colors.brandLight, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },

  logoutBtn: { backgroundColor: colors.cardWarm, borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.inkLine, marginTop: 8 },
});
