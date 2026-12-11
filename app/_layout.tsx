import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from '@expo-google-fonts/archivo/useFonts';
import { Archivo_400Regular } from '@expo-google-fonts/archivo/400Regular';
import { Archivo_500Medium } from '@expo-google-fonts/archivo/500Medium';
import { Archivo_600SemiBold } from '@expo-google-fonts/archivo/600SemiBold';
import { Archivo_700Bold } from '@expo-google-fonts/archivo/700Bold';
import { Archivo_800ExtraBold } from '@expo-google-fonts/archivo/800ExtraBold';
import { Archivo_900Black } from '@expo-google-fonts/archivo/900Black';
import { StoreProvider } from '../src/store';
import { setFontsReady, useTheme } from '../src/ui';
import { Intro } from '../src/Intro';
import { useEffect, useState } from 'react';

export default function RootLayout() {
  // Archivo (the web preview's font) in every weight the app uses.
  const [fontsLoaded] = useFonts({ Archivo_400Regular, Archivo_500Medium, Archivo_600SemiBold, Archivo_700Bold, Archivo_800ExtraBold, Archivo_900Black });
  setFontsReady(fontsLoaded);
  // The loading screen waits for the fonts, up to 4 seconds (Expo Go can be slow to send them).
  const [waited, setWaited] = useState(false);
  useEffect(() => { const id = setTimeout(() => setWaited(true), 4000); return () => clearTimeout(id); }, []);
  return (
    <StoreProvider>
      <StatusBar style="light" />
      {/* If the fonts arrive after the wait, the app redraws once so every screen switches to Archivo. */}
      {(fontsLoaded || waited) && <Nav key={fontsLoaded ? 'archivo' : 'system'} />}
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
