import React, { useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Person } from './icons';
import { useTheme } from './ui';

/**
 * One top bar for Food, Lifts and Profile, so the round buttons land in exactly the same spot
 * on every screen. The X that closes Profile sits right where the profile button was.
 */
export const TOP = { gap: 20, size: 46, side: 16 };

export function TopBar({ left, center, right }: { left?: React.ReactNode; center?: React.ReactNode; right?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const slot = (n: React.ReactNode) => <View style={{ width: TOP.size, height: TOP.size }}>{n}</View>;
  return (
    <View style={{ paddingTop: insets.top + TOP.gap, paddingHorizontal: TOP.side, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      {slot(left)}
      <View style={{ flex: 1, alignItems: 'center' }}>{center}</View>
      {slot(right)}
    </View>
  );
}

/** A round button that squishes a little when pressed. */
export function CircleButton({ label, onPress, children }: { label: string; onPress: () => void; children: React.ReactNode }) {
  const t = useTheme();
  const press = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={{ transform: [{ scale: press }] }}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} onPress={onPress}
        onPressIn={() => Animated.spring(press, { toValue: 0.9, friction: 6, tension: 220, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(press, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start()}
        style={{ width: TOP.size, height: TOP.size, borderRadius: TOP.size / 2, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

export function ProfileButton() {
  const t = useTheme();
  return <CircleButton label="Profile" onPress={() => router.push('/profile')}><Person color={t.ink} /></CircleButton>;
}
