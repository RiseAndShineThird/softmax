import React from 'react';
import {
  Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme,
  type TextInputProps, type ViewStyle, type StyleProp,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Bumper-plate colours: red protein, blue carbs, yellow fat. Cobalt accent.
const light = { bg: '#f3f1ec', card: '#ffffff', ink: '#121211', mute: '#66655f', line: '#e2dfd8', acc: '#1f3fff', protein: '#d1312a', carbs: '#1f5fc7', fat: '#d9a400', ok: '#127a3a', warn: '#fff3c4' };
// softmax is a black app: red and blue details on near-black. (The light palette is kept for later.)
const dark = { bg: '#0a0a0b', card: '#17171a', ink: '#f4f4f2', mute: '#9a9aa2', line: '#2a2a2f', acc: '#7088ff', protein: '#ff4f4a', carbs: '#4f7cff', fat: '#a9bcff', ok: '#4cc27a', warn: '#3a3214' };
export type Theme = typeof light;
export const useTheme = (): Theme => dark;
void useColorScheme; void light;

/**
 * The softmax wordmark, matching the first prototype: Archivo Black, squeezed to about 80% width,
 * "soft" in ink and "max" in the cobalt / light-blue accent.
 */
export function Logo({ size = 26 }: { size?: number }) {
  const t = useTheme();
  const base = { ...font('900'), fontSize: size, letterSpacing: -0.5, color: t.ink };
  return (
    <Text accessibilityRole="header" accessibilityLabel="softmax" style={[base, { transform: [{ scaleX: 0.82 }] }]}>
      soft<Text style={{ color: t.acc }}>max</Text>
    </Text>
  );
}

export const fmt = (n: number) => Math.round(n).toLocaleString();

// ---------- type ----------
// Archivo everywhere, like the web preview. Each weight is its own font file, so we pick the file
// instead of setting fontWeight (iOS can't make a custom font bolder by itself).
export type Weight = '400' | '500' | '600' | '700' | '800' | '900';
const FAMILY: Record<Weight, string> = {
  '400': 'Archivo_400Regular', '500': 'Archivo_500Medium', '600': 'Archivo_600SemiBold',
  '700': 'Archivo_700Bold', '800': 'Archivo_800ExtraBold', '900': 'Archivo_900Black',
};
let fontsReady = false;
/** Called by the root layout once Archivo has loaded. */
export const setFontsReady = (on: boolean) => { fontsReady = on; };
/** Style for a weight: the Archivo file once loaded, or the phone's own font at that weight until then. */
export const font = (w: Weight = '400') => (fontsReady ? { fontFamily: FAMILY[w] } : { fontWeight: w });

export function Screen({ children, scroll = true }: { children: React.ReactNode; scroll?: boolean }) {
  const t = useTheme();
  const inner = <View style={{ padding: 16, gap: 16, paddingBottom: 40 }}>{children}</View>;
  return (
    <SafeAreaView edges={['left', 'right']} style={{ flex: 1, backgroundColor: t.bg }}>
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled">{inner}</ScrollView> : inner}
    </SafeAreaView>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: 18, padding: 16, gap: 8 }, style]}>{children}</View>;
}

export function T({ children, size = 16, weight = '400', color, mute, style, numberOfLines }: {
  children: React.ReactNode; size?: number; weight?: Weight; color?: string; mute?: boolean; style?: any; numberOfLines?: number;
}) {
  const t = useTheme();
  return (
    <Text numberOfLines={numberOfLines} style={[{ fontSize: size, ...font(weight), color: color ?? (mute ? t.mute : t.ink), fontVariant: ['tabular-nums'] }, style]}>
      {children}
    </Text>
  );
}

export function Button({ title, onPress, kind = 'solid', disabled }: { title: string; onPress: () => void; kind?: 'solid' | 'accent' | 'ghost'; disabled?: boolean }) {
  const t = useTheme();
  const bg = kind === 'accent' ? t.acc : kind === 'solid' ? t.ink : 'transparent';
  const fg = kind === 'accent' ? '#fff' : kind === 'solid' ? t.bg : t.ink;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        minHeight: 44, paddingHorizontal: 18, borderRadius: 999, justifyContent: 'center', alignItems: 'center',
        backgroundColor: bg, borderWidth: kind === 'ghost' ? 1.5 : 0, borderColor: t.line, opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      <Text style={{ color: fg, ...font('700'), fontSize: 16 }}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, on, onPress, color }: { label: string; on?: boolean; onPress?: () => void; color?: string }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ selected: !!on }}
      style={{ minHeight: 34, paddingHorizontal: 12, borderRadius: 999, justifyContent: 'center', borderWidth: 1.5, borderColor: on ? t.ink : color ?? t.line, backgroundColor: on ? t.ink : 'transparent' }}
    >
      <Text style={{ color: on ? t.bg : color ?? t.ink, ...font('600'), fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export function Bar({ label, value, goal, color, unit = 'g' }: { label?: string; value: number; goal: number; color: string; unit?: string }) {
  const t = useTheme();
  const pct = Math.max(0, Math.min(100, goal ? (value / goal) * 100 : 0));
  return (
    <View style={{ gap: 5 }}>
      {label ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <T weight="700" size={14}>{label}</T>
          <T size={14} mute>{fmt(value)} / {fmt(goal)} {unit}</T>
        </View>
      ) : null}
      <View style={{ height: 14, borderRadius: 5, backgroundColor: t.line, overflow: 'hidden' }}>
        <View style={{ width: `${pct}%`, height: '100%', borderRadius: 5, backgroundColor: color }} />
      </View>
    </View>
  );
}

export function Field({ label, ...props }: TextInputProps & { label?: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 4, flex: 1 }}>
      {label ? <T size={14} weight="600">{label}</T> : null}
      <TextInput
        placeholderTextColor={t.mute}
        {...props}
        style={[{ minHeight: 44, borderWidth: 1.5, borderColor: t.line, borderRadius: 10, paddingHorizontal: 12, fontSize: 16, ...font('500'), color: t.ink, backgroundColor: t.bg }, props.style]}
      />
    </View>
  );
}

export const Row = ({ children, gap = 10, style }: { children: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center', gap, flexWrap: 'wrap' }, style]}>{children}</View>
);
export const Spread = ({ children }: { children: React.ReactNode }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>{children}</View>
);

export function Empty({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ padding: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.line, borderRadius: 12 }}>
      <T mute style={{ textAlign: 'center' }}>{children}</T>
    </View>
  );
}

export const s = StyleSheet.create({ flex1: { flex: 1 } });
/** Parse a number typed by the user; returns NaN for blank. */
export const toNum = (v: string) => (v.trim() === '' ? NaN : Number(v.replace(',', '.')));
