import React from 'react';
import { Alert, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { ProfileButton, TopBar } from '../../src/TopBar';
import { useStore } from '../../src/store';
import { liftsOf, minutesOf, parseDate, startSession, suggestedWorkout, today, type Workout } from '../../src/logic';
import { Button, Card, Logo, Screen, Spread, T, useTheme } from '../../src/ui';
import { ArrowDown } from '../../src/icons';

/**
 * Lifts, Strong-style: pick one of your workouts and start it.
 * If you did the same workout on this weekday recently, it's suggested at the top.
 */
export default function Lifts() {
  const t = useTheme();
  const { state, update } = useStore();
  const d = today();
  const workouts = Object.values(state.workouts);
  const suggested = suggestedWorkout(state, d);
  const recent = [...state.sessions].reverse().slice(0, 5);

  const start = (w: Workout) => {
    const go = () => { update(s => startSession(s, w.id, Date.now(), d)); router.push('/session'); };
    if (state.active) {
      Alert.alert('A workout is already going', `Finish or cancel ${state.active.name} first, or resume it.`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Resume', onPress: () => router.push('/session') },
      ]);
    } else go();
  };

  const top = <TopBar center={<Logo size={30} />} right={<ProfileButton />} />;

  const row = (w: Workout, i: number) => (
    <View key={w.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
      <Pressable style={{ flex: 1 }} onPress={() => router.push({ pathname: '/workout', params: { id: w.id } })} accessibilityHint="Edit this workout">
        <T weight="700">{w.name}</T>
        <T size={13} mute numberOfLines={1}>{w.liftIds.length ? liftsOf(state, w).map(l => l.name).join(', ') : 'No exercises yet'}</T>
      </Pressable>
      <Button title="Start" onPress={() => start(w)} />
    </View>
  );

  // No workouts yet: one prompt, with the arrow pointing at the + (which makes a workout on this tab).
  if (workouts.length === 0 && !state.active) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg }}>
      {top}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, gap: 6 }}>
        <T size={30} weight="800" style={{ textAlign: 'center' }}>Add Your First Workout!</T>
        <T mute style={{ textAlign: 'center', maxWidth: 300 }}>Build a workout like "Push day" from the exercises you do, then start it at the gym and tick off your sets.</T>
        <View style={{ marginTop: 24 }}><ArrowDown color={t.mute} size={90} /></View>
      </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
    {top}
    <Screen>
      {/* a workout already going */}
      {state.active && (
        <Pressable onPress={() => router.push('/session')} style={{ backgroundColor: t.acc, borderRadius: 18, padding: 16 }}>
          <T size={13} color="#fff">Workout in progress</T>
          <T size={20} weight="800" color="#fff">{state.active.name}  ·  Resume ›</T>
        </Pressable>
      )}

      {/* learned from habit: same weekday, same workout */}
      {!state.active && suggested && (
        <Card style={{ padding: 18 }}>
          <T size={13} mute>Today, like last {parseDate(d).toLocaleDateString(undefined, { weekday: 'long' })}</T>
          <Spread>
            <T size={24} weight="800" style={{ flex: 1 }}>{suggested.name}</T>
            {state.sessions.some(x => x.date === d && x.workoutId === suggested.id)
              ? <T weight="700" color={t.ok}>Done today ✓</T>
              : <Button kind="accent" title="Start" onPress={() => start(suggested)} />}
          </Spread>
        </Card>
      )}

      {workouts.length > 0 && (
        <>
          <T size={17} weight="700">Your workouts</T>
          <Card style={{ paddingVertical: 4 }}>{workouts.map(row)}</Card>
        </>
      )}

      {recent.length > 0 && (
        <>
          <T size={17} weight="700">History</T>
          <Card style={{ paddingVertical: 4 }}>
            {recent.map((x, i) => (
              <View key={x.id} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 52, gap: 10, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
                <View style={{ flex: 1 }}>
                  <T weight="600">{x.name}</T>
                  <T size={13} mute>{parseDate(x.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · {minutesOf(x)} min</T>
                </View>
                <T mute>{x.entries.reduce((n, e) => n + e.sets.length, 0)} sets</T>
              </View>
            ))}
          </Card>
        </>
      )}
    </Screen>
    </View>
  );
}
