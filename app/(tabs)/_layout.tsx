import React, { useEffect, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Animated, Easing, Modal, Pressable, Text, View } from 'react-native';
import { Tabs, router, usePathname } from 'expo-router';
import { Logo, useTheme } from '../../src/ui';
import { Barcode, Bookmark, Gear, Pencil, Person, Plus } from '../../src/icons';
import { today } from '../../src/logic';


/** Which meal you're most likely logging right now. */
const mealNow = () => {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  return h < 10.5 ? 'Breakfast' : h < 15 ? 'Lunch' : h < 21 ? 'Dinner' : 'Snacks';
};

/**
 * One + button, a different job on each tab:
 * Food: track food (fans out three choices) · Lifts: new workout · Profile: log a weigh-in.
 */
const plusLabel = (path: string) => (path.startsWith('/lifts') ? 'New workout' : path.startsWith('/profile') ? 'Log weigh-in' : 'Track food');
function plusAction(path: string, trackFood: () => void) {
  if (path.startsWith('/lifts')) router.push('/workout');
  else if (path.startsWith('/profile')) router.push('/weigh-in');
  else trackFood();
}

/**
 * The big round + in the middle of the tab bar. Tapping it dims the screen and fans out three choices:
 * type it in (left), scan a barcode (middle), or pick from saved and recent foods (right).
 * The choices spring up out of the + while the + turns into an ×; closing plays it backwards.
 * The meal is guessed from the time of day and can be changed on the next screen.
 */
function TrackButton() {
  const t = useTheme();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;

  const show = () => {
    setOpen(true);
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }).start();
  };
  const hide = (then?: () => void) => {
    Animated.timing(anim, { toValue: 0, duration: 170, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => {
      setOpen(false);
      then?.();
    });
  };
  const go = (pathname: '/add-food' | '/scan', mode?: 'quick' | 'search') =>
    hide(() => router.push({ pathname, params: { meal: mealNow(), date: today(), ...(mode ? { mode } : {}) } }));

  const big = (pressed: boolean) => ({
    width: 68, height: 68, borderRadius: 34, backgroundColor: t.ink, alignItems: 'center' as const, justifyContent: 'center' as const,
    borderWidth: 4, borderColor: t.bg, opacity: pressed ? 0.8 : 1,
    shadowColor: t.acc, shadowOpacity: 0.45, shadowRadius: 14, shadowOffset: { width: 0, height: 4 },
  });

  // Each choice starts tucked behind the + (offset dx, dy, shrunk) and springs into place, slightly staggered.
  const choice = (label: string, icon: React.ReactNode, onPress: () => void, lift: number, dx: number, delay: number) => {
    const p = anim.interpolate({ inputRange: [delay, 1], outputRange: [0, 1], extrapolateLeft: 'clamp' });
    return (
      <Animated.View style={{
        marginBottom: lift,
        opacity: anim.interpolate({ inputRange: [delay, delay + 0.4], outputRange: [0, 1], extrapolate: 'clamp' }),
        transform: [
          { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [dx, 0] }) },
          { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [110 + lift, 0] }) },
          { scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) },
        ],
      }}>
        <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
          style={({ pressed }) => ({ width: 72, height: 72, borderRadius: 36, backgroundColor: t.card, borderWidth: 1, borderColor: t.line,
            alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
          {icon}
        </Pressable>
      </Animated.View>
    );
  };
  // Where the + sits, measured from the bottom of the screen (tab bar is 88 tall; the + rises 26 above it).
  const plusBottom = 88 - 68 + 26 - 4;
  const spin = anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] });
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      {/* squishes on press and springs back, the same on every tab */}
      <Animated.View style={{ marginTop: -26, transform: [{ scale: press }] }}>
        <Pressable accessibilityRole="button" accessibilityLabel={plusLabel(path)} onPress={() => plusAction(path, show)}
          onPressIn={() => Animated.spring(press, { toValue: 0.88, friction: 6, tension: 220, useNativeDriver: true }).start()}
          onPressOut={() => Animated.spring(press, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start()}
          style={({ pressed }) => big(pressed)}>
          <Plus color={t.bg} size={32} />
        </Pressable>
      </Animated.View>

      <Modal visible={open} transparent animationType="none" onRequestClose={() => hide()}>
        <Animated.View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }) }}>
          <Pressable accessibilityLabel="Close" onPress={() => hide()} style={{ flex: 1 }} />
        </Animated.View>
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: plusBottom + 68 + 18, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 22 }}>
          {choice('Type it in', <Pencil color={t.ink} />, () => go('/add-food', 'quick'), 0, 94, 0)}
          {choice('Scan a barcode', <Barcode color={t.ink} />, () => go('/scan'), 28, 0, 0.08)}
          {choice('Saved and recent foods', <Bookmark color={t.ink} />, () => go('/add-food', 'search'), 0, -94, 0.16)}
        </View>
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: plusBottom, alignItems: 'center' }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => hide()} style={({ pressed }) => big(pressed)}>
            {/* the + turns a quarter-and-a-bit to become an × */}
            <Animated.View style={{ transform: [{ rotate: spin }] }}><Plus color={t.bg} size={32} /></Animated.View>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

/** The round profile button in the top-right corner of Food and Lifts. */
function ProfileButton({ style }: { style?: object }) {
  const t = useTheme();
  const press = useRef(new Animated.Value(1)).current;
  return (
    <Animated.View style={[{ transform: [{ scale: press }] }, style]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Profile" hitSlop={8} onPress={() => router.navigate('/profile')}
        onPressIn={() => Animated.spring(press, { toValue: 0.9, friction: 6, tension: 220, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(press, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start()}
        style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}>
        <Person color={t.ink} />
      </Pressable>
    </Animated.View>
  );
}

/**
 * Bottom bar: Food | + | Lifts. Profile isn't down here; it's the round button top right.
 * The screen you're on is brighter, with a short blue bar above it that springs in.
 */
function SoftTabBar({ current, go }: { current: string; go: (name: string) => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const here = current === 'food' ? 'index' : current;
  const tab = (name: string, label: string) => <TabItem key={name} label={label} on={here === name} onPress={() => go(name)} />;
  return (
    <View style={{ flexDirection: 'row', backgroundColor: t.card, borderTopWidth: 1, borderTopColor: t.line, height: 88, paddingBottom: insets.bottom /* 88 tall like before, so the + and the Food screen's arrow line up the same */ }}>
      {tab('index', 'Food')}
      <View style={{ width: 96 }}><TrackButton /></View>
      {tab('lifts', 'Lifts')}
    </View>
  );
}

function TabItem({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const t = useTheme();
  const bar = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(bar, { toValue: on ? 1 : 0, friction: 6, tension: 140, useNativeDriver: true }).start();
  }, [on, bar]);
  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={label} onPress={onPress} style={{ flex: 1, alignItems: 'center' }}>
      <Animated.View style={{ width: 44, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3, backgroundColor: t.acc, transform: [{ scaleX: bar }] }} />
      <Text style={{ color: on ? t.ink : t.mute, fontWeight: '700', fontSize: 15, marginTop: 15 }}>{label}</Text>
    </Pressable>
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
      }}
      tabBar={({ state, navigation }) => <SoftTabBar current={state.routes[state.index].name} go={name => navigation.navigate(name)} />}
    >
      <Tabs.Screen name="index" options={{ title: 'Food', headerShown: false }} />
      <Tabs.Screen name="lifts" options={{ title: 'Lifts', headerRight: () => <ProfileButton style={{ marginRight: 16 }} /> }} />
      <Tabs.Screen name="track" options={{ title: '', tabBarButton: () => <TrackButton /> }} />
      <Tabs.Screen name="profile" options={{
        title: 'Profile',
        headerRight: () => (
          <Pressable accessibilityLabel="Settings" onPress={() => router.push('/settings')} hitSlop={10}
            style={{ marginRight: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}>
            <Gear color={t.ink} />
          </Pressable>
        ),
      }} />
      {/* Food now lives on Home. Its old screen stays (hidden) for browsing past days, which will move into settings later. */}
      <Tabs.Screen name="food" options={{ title: 'Food log', href: null }} />
    </Tabs>
  );
}
