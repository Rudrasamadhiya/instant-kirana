/**
 * Bazaar UI Kit — shared primitives for Instant Kirana apps.
 */
import React from 'react';
import { View, Text, TextInput, StyleSheet, ViewStyle, TextStyle, StyleProp, ActivityIndicator, KeyboardTypeOptions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, type, radius, space, shadow } from '../theme';
import Icon, { IconName } from './Icon';
import Press from './Press';

// ── Card ────────────────────────────────────────────────────
export function Card({ children, style, warm = false }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; warm?: boolean }) {
  return (
    <View style={[{
      backgroundColor: warm ? colors.cardWarm : colors.card,
      borderRadius: radius.lg,
      borderWidth: 1, borderColor: colors.inkLine,
      padding: space.lg,
      ...shadow.card,
    }, style]}>
      {children}
    </View>
  );
}

// ── Button ──────────────────────────────────────────────────
type BtnVariant = 'primary' | 'accent' | 'ghost' | 'danger' | 'outline';
export function Button({ title, onPress, variant = 'primary', icon, loading, disabled, small, style }: {
  title: string; onPress?: () => void; variant?: BtnVariant; icon?: IconName;
  loading?: boolean; disabled?: boolean; small?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const bg = { primary: colors.brand, accent: colors.accent, ghost: colors.brandTint, danger: colors.dangerBg, outline: 'transparent' }[variant];
  const fg = { primary: '#fff', accent: '#fff', ghost: colors.brand, danger: colors.danger, outline: colors.brand }[variant];
  return (
    <Press onPress={disabled || loading ? undefined : onPress} style={StyleSheet.flatten([{
      backgroundColor: bg,
      borderRadius: radius.pill,
      paddingVertical: small ? 10 : 15,
      paddingHorizontal: small ? 16 : 24,
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
      opacity: disabled ? 0.45 : 1,
      borderWidth: variant === 'outline' ? 1.5 : 0,
      borderColor: colors.brand,
      ...(variant === 'primary' || variant === 'accent' ? shadow.float : null),
    }, style])}>
      {loading
        ? <ActivityIndicator color={fg} size="small" />
        : <>
            {icon && <Icon name={icon} size={small ? 16 : 18} color={fg} strokeWidth={2.2} />}
            <Text style={{ fontFamily: font.heavy, fontSize: small ? 13 : 15, color: fg, letterSpacing: 0.2 }}>{title}</Text>
          </>}
    </Press>
  );
}

// ── Chip ────────────────────────────────────────────────────
export function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress?: () => void; icon?: IconName }) {
  return (
    <Press onPress={onPress} style={{
      flexDirection: 'row', alignItems: 'center', gap: 6,
      paddingHorizontal: 14, paddingVertical: 8,
      borderRadius: radius.pill,
      backgroundColor: active ? colors.brand : colors.card,
      borderWidth: 1, borderColor: active ? colors.brand : colors.inkLine,
    }}>
      {icon && <Icon name={icon} size={14} color={active ? '#fff' : colors.inkMid} />}
      <Text style={{ fontFamily: font.bold, fontSize: 13, color: active ? '#fff' : colors.inkMid }}>{label}</Text>
    </Press>
  );
}

// ── Badge ───────────────────────────────────────────────────
export function Badge({ label, tone = 'brand' }: { label: string; tone?: 'brand' | 'accent' | 'danger' | 'success' | 'warn' | 'mute' }) {
  const map = {
    brand: [colors.brandLight, colors.brandDark],
    accent: [colors.accentLight, colors.accentDark],
    danger: [colors.dangerBg, colors.danger],
    success: [colors.successBg, colors.success],
    warn: [colors.warnBg, colors.warn],
    mute: [colors.inkBg, colors.inkMid],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' }}>
      <Text style={{ fontFamily: font.heavy, fontSize: 11, letterSpacing: 0.4, color: fg, textTransform: 'uppercase' }}>{label}</Text>
    </View>
  );
}

// ── Section title ───────────────────────────────────────────
export function SectionTitle({ title, action, onAction, style }: { title: string; action?: string; onAction?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: space.md }, style]}>
      <Text style={type.title as TextStyle}>{title}</Text>
      {action ? (
        <Press onPress={onAction}>
          <Text style={{ fontFamily: font.heavy, fontSize: 13, color: colors.accent }}>{action}</Text>
        </Press>
      ) : null}
    </View>
  );
}

// ── Field (labelled input) ──────────────────────────────────
export function Field({ label, value, onChangeText, placeholder, keyboardType, multiline, editable = true, style }: {
  label?: string; value: string; onChangeText: (t: string) => void; placeholder?: string;
  keyboardType?: KeyboardTypeOptions; multiline?: boolean; editable?: boolean; style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ marginBottom: space.lg }, style]}>
      {label ? <Text style={[type.label as TextStyle, { marginBottom: 8 }]}>{label}</Text> : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.inkSoft}
        keyboardType={keyboardType}
        multiline={multiline}
        editable={editable}
        style={{
          backgroundColor: editable ? colors.card : colors.inkBg,
          borderWidth: 1.5, borderColor: colors.inkLine,
          borderRadius: radius.md,
          paddingHorizontal: 16, paddingVertical: multiline ? 14 : 13,
          fontFamily: font.semibold, fontSize: 15, color: colors.ink,
          minHeight: multiline ? 90 : undefined,
          textAlignVertical: multiline ? 'top' : 'center',
        }}
      />
    </View>
  );
}

// ── Stat tile ───────────────────────────────────────────────
export function Stat({ label, value, tone = 'plain', icon }: { label: string; value: string; tone?: 'plain' | 'brand' | 'accent'; icon?: IconName }) {
  const onDark = tone === 'brand';
  return (
    <View style={{
      flex: 1, borderRadius: radius.lg, padding: space.lg,
      backgroundColor: tone === 'brand' ? colors.brand : tone === 'accent' ? colors.accentLight : colors.card,
      borderWidth: tone === 'plain' ? 1 : 0, borderColor: colors.inkLine,
      ...shadow.card,
    }}>
      {icon && <Icon name={icon} size={18} color={onDark ? colors.onBrandSoft : tone === 'accent' ? colors.accentDark : colors.inkSoft} />}
      <Text style={{ fontFamily: font.display, fontSize: 24, marginTop: icon ? 10 : 0, color: onDark ? '#fff' : colors.ink }}>{value}</Text>
      <Text style={{ fontFamily: font.bold, fontSize: 12, marginTop: 3, color: onDark ? colors.onBrandSoft : colors.inkSoft }}>{label}</Text>
    </View>
  );
}

// ── Empty state ─────────────────────────────────────────────
export function Empty({ icon = 'package', title, hint }: { icon?: IconName; title: string; hint?: string }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 56, paddingHorizontal: 32 }}>
      <View style={{ width: 72, height: 72, borderRadius: 24, backgroundColor: colors.inkBg, alignItems: 'center', justifyContent: 'center', marginBottom: 16, transform: [{ rotate: '-4deg' }] }}>
        <Icon name={icon} size={32} color={colors.inkSoft} />
      </View>
      <Text style={[type.h2 as TextStyle, { textAlign: 'center' }]}>{title}</Text>
      {hint ? <Text style={[type.body as TextStyle, { textAlign: 'center', marginTop: 6 }]}>{hint}</Text> : null}
    </View>
  );
}

// ── Screen header (replaces native header) ──────────────────
export function Header({ title, subtitle, back = true, right }: { title: string; subtitle?: string; back?: boolean; right?: React.ReactNode }) {
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  return (
    <View style={{
      paddingTop: insets.top + 8, paddingBottom: 14, paddingHorizontal: space.lg,
      backgroundColor: colors.bg,
      flexDirection: 'row', alignItems: 'center', gap: 12,
    }}>
      {back && (
        <Press onPress={() => nav.goBack()} style={{
          width: 40, height: 40, borderRadius: 14, backgroundColor: colors.card,
          borderWidth: 1, borderColor: colors.inkLine, alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon name="arrow-left" size={19} color={colors.ink} strokeWidth={2} />
        </Press>
      )}
      <View style={{ flex: 1 }}>
        <Text style={type.title as TextStyle} numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={[type.small as TextStyle, { marginTop: 1 }]} numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

// ── Row (settings/list row) ─────────────────────────────────
export function Row({ icon, title, sub, onPress, danger, right }: {
  icon: IconName; title: string; sub?: string; onPress?: () => void; danger?: boolean; right?: React.ReactNode;
}) {
  return (
    <Press onPress={onPress} style={{
      flexDirection: 'row', alignItems: 'center', gap: 14,
      paddingVertical: 14, paddingHorizontal: space.lg,
    }}>
      <View style={{
        width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
        backgroundColor: danger ? colors.dangerBg : colors.brandTint,
      }}>
        <Icon name={icon} size={20} color={danger ? colors.danger : colors.brand} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: font.bold, fontSize: 15, color: danger ? colors.danger : colors.ink }}>{title}</Text>
        {sub ? <Text style={[type.small as TextStyle, { marginTop: 1 }]}>{sub}</Text> : null}
      </View>
      {right ?? <Icon name="chevron-right" size={18} color={colors.inkSoft} />}
    </Press>
  );
}

// ── Divider ─────────────────────────────────────────────────
export function Divider({ inset = 0 }: { inset?: number }) {
  return <View style={{ height: 1, backgroundColor: colors.inkLine, marginLeft: inset }} />;
}
