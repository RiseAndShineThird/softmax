import React, { useEffect, useRef } from 'react';
import { Animated, BackHandler, Easing, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, type Href } from 'expo-router';
import { useStore } from '../src/store';
import { usePhoneSteps } from '../src/steps';
import { WeightChart } from '../src/WeightChart';
import { StepsChart } from '../src/StepsChart';
import { getDay, heightText, latestWeight, round1, toGoalText, today, weekSteps, weeklyRate, weightSeries } from '../src/logic';
import { Bread, Chevron, XMark, Gear, Drop, Drumstick, Flag, Flame, Pencil, Ruler, Scale, Shoe, Target, Trend } from '../src/icons';
import { Screen, T, fmt, useTheme } from '../src/ui';

const GOAL_NAMES = { lose: 'Lose weight', maintain: 'Stay the same', gain: 'Gain weight' } as const;

/**
 * Profile opens OVER whatever screen you're on (the round button top right of Food and Lifts).
 * It grows in from that corner and the button becomes an X; the X shrinks it back.
 *
 * Profile: your body on top (weight trend, this week's steps), your goals below.
 * Tapping any number opens a small screen to change just that one thing.
 */
export default function Profile() {
  const t = useTheme();
  const { state } = useStore();
  usePhoneSteps();
  const g = state.goals;
  const u = g.unit;
  const d = today();
  const pts = weightSeries(state);
  const now = latestWeight(state);
  const rate = weeklyRate(pts, d);
  const toGoal = toGoalText(state);
  const steps = getDay(state, d).steps;

  const card = { backgroundColor: t.card, borderRadius: 24, borderWidth: 1, borderColor: t.line, padding: 18 };
  const edit = (key: string) => router.push({ pathname: '/edit-goal', params: { key } } as Href);

  const macro = (key: string, value: number, label: string, icon: React.ReactNode) => (
    <Pressable key={key} onPress={() => edit(key)} accessibilityLabel={`Change ${label} goal`}
      style={({ pressed }) => ({ ...card, flex: 1, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, opacity: pressed ? 0.7 : 1 })}>
      {icon}
      <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: t.line }} />
      <View style={{ flex: 1 }}>
        <T size={20} weight="800">{fmt(value)}</T>
        <T size={13} mute>{label}</T>
      </View>
      <View style={{ position: 'absolute', top: 10, right: 10 }}><Pencil size={15} color={t.mute} /></View>
    </Pressable>
  );

  const row = (key: string, icon: React.ReactNode, label: string, value: string, onPress = () => edit(key)) => (
    <Pressable key={key} onPress={onPress} accessibilityLabel={`${label}: ${value}`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 15, borderTopWidth: key === 'weight' ? 0 : 1, borderTopColor: t.line, opacity: pressed ? 0.6 : 1 })}>
      {icon}
      <T weight="700" style={{ flex: 1 }}>{label}</T>
      <T mute={value === 'Not set'}>{value}</T>
    </Pressable>
  );

  const goal = g.goal ?? 'lose';

  // open: grow in from the top-right corner. close: play it backwards, then leave.
  const insets = useSafeAreaInsets();
  const anim = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, friction: 9, tension: 70, useNativeDriver: true }).start();
  }, [anim]);
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    Animated.timing(anim, { toValue: 0, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => router.back());
  };
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; });
    return () => sub.remove();
  });
  const circleBtn = { width: 42, height: 42, borderRadius: 21, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, alignItems: 'center' as const, justifyContent: 'center' as const };

  return (
    <Animated.View style={{
      flex: 1, backgroundColor: t.bg, paddingTop: insets.top,
      opacity: anim.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
      transformOrigin: 'top right',
      transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }],
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 }}>
        <Pressable accessibilityLabel="Settings" onPress={() => router.push('/settings')} style={circleBtn}><Gear color={t.ink} /></Pressable>
        <T size={22} weight="900">Profile</T>
        {/* the X sits where the profile button was, and twists in */}
        <Animated.View style={{ transform: [{ rotate: anim.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] }) }] }}>
          <Pressable accessibilityLabel="Close profile" onPress={close} hitSlop={8} style={circleBtn}><XMark color={t.ink} /></Pressable>
        </Animated.View>
      </View>
    <Screen>
      {/* ---- weight ---- */}
      <View style={{ ...card, gap: 14 }}>
        <Pressable onPress={() => router.push('/weight-history' as Href)} accessibilityLabel="Weight history"
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <T size={30} weight="900">{now ? `${round1(now.value)} ${u}` : `– ${u}`}</T>
            <T size={14} mute>
              {rate != null ? <T size={14} weight="700" color={rate > 0 ? t.protein : t.carbs}>{rate > 0 ? '+' : ''}{round1(rate)} {u} this week</T> : 'Your weight'}
              {toGoal ? `  ·  ${toGoal}` : ''}
            </T>
          </View>
          <Chevron color={t.mute} />
        </Pressable>
        <WeightChart points={pts} end={d} />
        <Pressable onPress={() => router.push('/weigh-in')} accessibilityRole="button"
          style={({ pressed }) => ({ borderWidth: 1, borderColor: t.line, borderRadius: 999, paddingVertical: 15, alignItems: 'center', backgroundColor: pressed ? t.line : 'transparent' })}>
          <T size={17} weight="800">Update today's weight</T>
        </Pressable>
      </View>

      {/* ---- steps ---- */}
      <View style={{ ...card, gap: 20 }}>
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Shoe color={t.ink} />
            <View style={{ width: 1, height: 32, backgroundColor: t.line }} />
            <View><T size={20} weight="800">{fmt(steps)}</T><T size={13} mute>Steps today</T></View>
          </View>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Flame color={t.protein} />
            <View style={{ width: 1, height: 32, backgroundColor: t.line }} />
            <View><T size={20} weight="800">{fmt(steps * g.kcalPerStep)}</T><T size={13} mute>Calories burned</T></View>
          </View>
        </View>
        <StepsChart days={weekSteps(state, d)} goal={g.steps} today={d} />
      </View>

      {/* ---- goals ---- */}
      <T size={24} weight="900" style={{ marginTop: 14 }}>Daily goals</T>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {macro('cal', g.cal, 'Calories', <Flame color={t.ink} />)}
        {macro('protein', g.protein, 'Protein (g)', <Drumstick color={t.protein} />)}
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {macro('carbs', g.carbs, 'Carbs (g)', <Bread color={t.carbs} />)}
        {macro('fat', g.fat, 'Fat (g)', <Drop color={t.fat} />)}
      </View>

      <T size={24} weight="900" style={{ marginTop: 14 }}>Your body</T>
      <View style={{ ...card, paddingVertical: 4 }}>
        {row('weight', <Scale color={t.mute} />, 'Weight', now ? `${round1(now.value)} ${u}` : 'Not set', () => router.push('/weigh-in'))}
        {row('goal', <Target color={t.mute} />, 'Goal', GOAL_NAMES[goal])}
        {goal !== 'maintain' && row('goalWeight', <Flag color={t.mute} />, 'Goal weight', g.goalWeight ? `${round1(g.goalWeight)} ${u}` : 'Not set')}
        {goal !== 'maintain' && row('rate', <Trend color={t.mute} />, 'Change per week', g.rate ? `${round1(g.rate)} ${u}` : 'Not set')}
        {row('height', <Ruler color={t.mute} />, 'Height', heightText(g.height, u))}
        {row('steps', <Shoe size={24} color={t.mute} />, 'Step goal', fmt(g.steps))}
      </View>
    </Screen>
    </Animated.View>
  );
}
