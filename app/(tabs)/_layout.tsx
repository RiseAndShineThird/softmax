import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { Logo, useTheme } from '../../src/ui';

// Simple text glyphs keep the app free of icon packages for now.
const icon = (glyph: string) => ({ color }: { color: string }) => <Text style={{ color, fontSize: 18, fontWeight: '800' }}>{glyph}</Text>;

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
        tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line },
        tabBarActiveTintColor: t.acc,
        tabBarInactiveTintColor: t.mute,
        tabBarLabelStyle: { fontWeight: '700' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: icon('◉') }} />
      <Tabs.Screen name="food" options={{ title: 'Food', tabBarIcon: icon('▤') }} />
      <Tabs.Screen name="lifts" options={{ title: 'Lifts', tabBarIcon: icon('▮') }} />
      <Tabs.Screen name="weight" options={{ title: 'Weight', tabBarIcon: icon('∿') }} />
      <Tabs.Screen name="goals" options={{ title: 'Goals', tabBarIcon: icon('◎') }} />
    </Tabs>
  );
}
