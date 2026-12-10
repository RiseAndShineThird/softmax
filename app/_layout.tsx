import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from '@expo-google-fonts/archivo/useFonts';
import { Archivo_900Black } from '@expo-google-fonts/archivo/900Black';
import { StoreProvider } from '../src/store';
import { useTheme } from '../src/ui';

export default function RootLayout() {
  // The logo font loads in the background; until then the logo shows in the system font.
  useFonts({ Archivo_900Black });
  return (
    <StoreProvider>
      <StatusBar style="light" />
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
      <Stack.Screen name="goals" options={{ title: 'Goals', headerStyle: { backgroundColor: t.bg }, headerTintColor: t.ink, headerShadowVisible: false, contentStyle: { backgroundColor: t.bg } }} />
      <Stack.Screen name="add-food" options={{ ...modal, title: 'Add food' }} />
      <Stack.Screen name="scan" options={{ ...modal, title: 'Scan barcode' }} />
      <Stack.Screen name="entry" options={{ ...modal, title: 'Edit entry' }} />
      <Stack.Screen name="lift" options={{ ...modal, title: 'Lift' }} />
    </Stack>
  );
}
