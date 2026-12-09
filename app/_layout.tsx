import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider } from '../src/store';
import { useTheme } from '../src/ui';

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="auto" />
      <Nav />
    </StoreProvider>
  );
}

function Nav() {
  const t = useTheme();
  const modal = { presentation: 'modal' as const, headerStyle: { backgroundColor: t.card }, headerTintColor: t.ink, contentStyle: { backgroundColor: t.bg } };
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="add-food" options={{ ...modal, title: 'Add food' }} />
      <Stack.Screen name="scan" options={{ ...modal, title: 'Scan barcode' }} />
      <Stack.Screen name="lift" options={{ ...modal, title: 'Lift' }} />
    </Stack>
  );
}
