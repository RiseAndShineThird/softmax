import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from '@expo-google-fonts/archivo/useFonts';
import { Archivo_900Black } from '@expo-google-fonts/archivo/900Black';
import { StoreProvider } from '../src/store';
import { useTheme } from '../src/ui';
import { Intro } from '../src/Intro';
import { useEffect, useState } from 'react';

export default function RootLayout() {
  // The logo font loads in the background; until then the logo shows in the system font.
  const [fontsLoaded] = useFonts({ Archivo_900Black });
  // The loading screen waits for the logo font, or a second at most (it also waits for your saved data).
  const [waited, setWaited] = useState(false);
  useEffect(() => { const id = setTimeout(() => setWaited(true), 1000); return () => clearTimeout(id); }, []);
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <Nav />
      <Intro fontReady={fontsLoaded || waited} />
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
      <Stack.Screen name="entry" options={{ ...modal, title: 'Edit entry' }} />
      <Stack.Screen name="session" options={{ presentation: 'fullScreenModal', headerShown: false, gestureEnabled: false, contentStyle: { backgroundColor: t.bg } }} />
      <Stack.Screen name="weigh-in" options={{ ...modal, title: 'Log weigh-in' }} />
      <Stack.Screen name="profile" options={{ presentation: 'transparentModal', animation: 'none', headerShown: false }} />
      <Stack.Screen name="edit-goal" options={{ ...modal, title: 'Goal' }} />
      <Stack.Screen name="settings" options={{ ...modal, title: 'Settings' }} />
      <Stack.Screen name="weight-history" options={{ ...modal, title: 'Weight history' }} />
      <Stack.Screen name="exercise-pick" options={{ ...modal, title: 'Add exercise' }} />
      <Stack.Screen name="workout" options={{ ...modal, title: 'Workout' }} />
      <Stack.Screen name="lift" options={{ ...modal, title: 'Lift' }} />
    </Stack>
  );
}
