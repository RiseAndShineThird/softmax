import React, { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Tabs, router } from 'expo-router';
import { Logo, useTheme } from '../../src/ui';
import { Barcode, Bookmark, Close, Pencil, Plus } from '../../src/icons';
import { today } from '../../src/logic';

// Simple text glyphs keep the app free of icon packages for now.
const icon = (glyph: string) => ({ color }: { color: string }) => <Text style={{ color, fontSize: 18, fontWeight: '800' }}>{glyph}</Text>;

/** Which meal you're most likely logging right now. */
const mealNow = () => {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  return h < 10.5 ? 'Breakfast' : h < 15 ? 'Lunch' : h < 21 ? 'Dinner' : 'Snacks';
};

/**
 * The big round + in the middle of the tab bar. Tapping it dims the screen and fans out three choices:
 * type it in (left), scan a barcode (middle), or pick from saved and recent foods (right).
 * The meal is guessed from the time of day and can be changed on the next screen.
 */
function TrackButton() {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const go = (pathname: '/add-food' | '/scan', mode?: 'quick' | 'search') => {
    setOpen(false);
    router.push({ pathname, params: { meal: mealNow(), date: today(), ...(mode ? { mode } : {}) } });
  };
  const big = (pressed: boolean) => ({
    width: 68, height: 68, borderRadius: 34, backgroundColor: t.ink, alignItems: 'center' as const, justifyContent: 'center' as const,
    borderWidth: 4, borderColor: t.bg, opacity: pressed ? 0.8 : 1,
    shadowColor: t.acc, shadowOpacity: 0.45, shadowRadius: 14, shadowOffset: { width: 0, height: 4 },
  });
  const choice = (label: string, icon: React.ReactNode, onPress: () => void, lift: number) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => ({ width: 72, height: 72, borderRadius: 36, backgroundColor: t.card, borderWidth: 1, borderColor: t.line,
        alignItems: 'center', justifyContent: 'center', marginBottom: lift, opacity: pressed ? 0.7 : 1 })}>
      {icon}
    </Pressable>
  );
  // Where the + sits, measured from the bottom of the screen (tab bar is 88 tall; the + rises 26 above it).
  const plusBottom = 88 - 68 + 26 - 4;
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Track food" onPress={() => setOpen(true)} style={({ pressed }) => [big(pressed), { marginTop: -26 }]}>
        <Plus color={t.bg} size={32} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable accessibilityLabel="Close" onPress={() => setOpen(false)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' }}>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: plusBottom + 68 + 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 22 }}>
            {choice('Type it in', <Pencil color={t.ink} />, () => go('/add-food', 'quick'), 0)}
            {choice('Scan a barcode', <Barcode color={t.ink} />, () => go('/scan'), 28)}
            {choice('Saved and recent foods', <Bookmark color={t.ink} />, () => go('/add-food', 'search'), 0)}
          </View>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: plusBottom, alignItems: 'center' }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => setOpen(false)} style={({ pressed }) => big(pressed)}>
              <Close color={t.bg} size={32} />
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: t.bg },
        headerShadowVisible: false,
        headerTintColor: t.ink,
        // Every tab shows the softmax wordmark at the top, like the first prototype.
        headerTitle: () => <Logo />,
        tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line, height: 88, paddingTop: 6 },
        tabBarActiveTintColor: t.ink,
        tabBarInactiveTintColor: t.mute,
        tabBarLabelStyle: { fontWeight: '700' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Food', headerShown: false, tabBarIcon: icon('◉') }} />
      <Tabs.Screen name="lifts" options={{ title: 'Lifts', tabBarIcon: icon('▮') }} />
      <Tabs.Screen name="track" options={{ title: '', tabBarButton: () => <TrackButton /> }} />
      <Tabs.Screen name="weight" options={{ title: 'Weight', tabBarIcon: icon('∿') }} />
      <Tabs.Screen name="goals" options={{ title: 'Goals', tabBarIcon: icon('◎') }} />
      {/* Food now lives on Home. Its old screen stays (hidden) for browsing past days, which will move into settings later. */}
      <Tabs.Screen name="food" options={{ title: 'Food log', href: null }} />
    </Tabs>
  );
}
