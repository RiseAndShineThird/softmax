import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Tabs, router } from 'expo-router';
import { Logo, useTheme } from '../../src/ui';
import { Plus } from '../../src/icons';
import { today } from '../../src/logic';

// Simple text glyphs keep the app free of icon packages for now.
const icon = (glyph: string) => ({ color }: { color: string }) => <Text style={{ color, fontSize: 18, fontWeight: '800' }}>{glyph}</Text>;

/** Which meal you're most likely logging right now. */
const mealNow = () => {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  return h < 10.5 ? 'Breakfast' : h < 15 ? 'Lunch' : h < 21 ? 'Dinner' : 'Snacks';
};

/** The big round + in the middle of the tab bar: opens Add food for the meal that fits the time of day. */
function TrackButton() {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Track food"
        onPress={() => router.push({ pathname: '/add-food', params: { meal: mealNow(), date: today() } })}
        style={({ pressed }) => ({
          width: 68, height: 68, borderRadius: 34, marginTop: -26,
          backgroundColor: t.ink, alignItems: 'center', justifyContent: 'center',
          borderWidth: 4, borderColor: t.bg, opacity: pressed ? 0.8 : 1,
          shadowColor: t.acc, shadowOpacity: 0.45, shadowRadius: 14, shadowOffset: { width: 0, height: 4 },
        })}
      >
        <Plus color={t.bg} size={32} />
      </Pressable>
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
      <Tabs.Screen name="index" options={{ title: 'Home', headerShown: false, tabBarIcon: icon('◉') }} />
      <Tabs.Screen name="lifts" options={{ title: 'Lifts', tabBarIcon: icon('▮') }} />
      <Tabs.Screen name="track" options={{ title: '', tabBarButton: () => <TrackButton /> }} />
      <Tabs.Screen name="weight" options={{ title: 'Weight', tabBarIcon: icon('∿') }} />
      <Tabs.Screen name="goals" options={{ title: 'Goals', tabBarIcon: icon('◎') }} />
      {/* Food now lives on Home. Its old screen stays (hidden) for browsing past days, which will move into settings later. */}
      <Tabs.Screen name="food" options={{ title: 'Food log', href: null }} />
    </Tabs>
  );
}
