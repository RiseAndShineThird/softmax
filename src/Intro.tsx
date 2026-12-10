import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo, useTheme } from './ui';
import { useStore } from './store';

/**
 * Opening animation and loading screen in one: the softmax logo sits centered on black and breathes
 * gently while your saved data loads, then pops slightly and snaps up
 * to exactly where the Food screen draws its logo. The black then fades away to reveal the screen.
 * It waits for both your saved data (so the screen behind it is already filled in) and the logo font
 * (so the wordmark never swaps fonts mid-animation).
 */
export function Intro({ fontReady }: { fontReady: boolean }) {
  const { ready: dataReady } = useStore();
  const ready = fontReady && dataReady;
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [done, setDone] = useState(false);
  const rise = useRef(new Animated.Value(0)).current; // 0 = centered, 1 = at the top
  const pop = useRef(new Animated.Value(0.9)).current;
  const veil = useRef(new Animated.Value(1)).current;

  // The Food screen's header row starts at insets.top + 20 and is 46 tall; the logo is centered in it.
  const LOGO_H = 56;
  const topY = insets.top + 20 + 23 - LOGO_H / 2;
  const centerY = height / 2 - LOGO_H / 2;

  // While loading: a slow breathe, so it reads as "working", not frozen.
  const breathe = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(breathe, { toValue: 0.55, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(breathe, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, []);

  useEffect(() => {
    if (!ready) return;
    Animated.timing(breathe, { toValue: 1, duration: 120, useNativeDriver: true }).start();
    Animated.sequence([
      Animated.spring(pop, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
      Animated.delay(250),
      Animated.spring(rise, { toValue: 1, friction: 8, tension: 140, useNativeDriver: true }),
      Animated.timing(veil, { toValue: 0, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start(() => setDone(true));
  }, [ready]);

  if (done) return null;
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: t.bg, opacity: veil }]}>
      <Animated.View style={{
        position: 'absolute', left: 0, right: 0, top: topY, height: LOGO_H, alignItems: 'center', justifyContent: 'center', opacity: breathe,
        transform: [
          { translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [centerY - topY, 0] }) },
          { scale: Animated.multiply(pop, rise.interpolate({ inputRange: [0, 1], outputRange: [1.25, 1] })) },
        ],
      }}>
        <Logo size={46} />
      </Animated.View>
    </Animated.View>
  );
}
