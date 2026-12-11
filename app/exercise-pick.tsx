import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useStore } from '../src/store';
import { EXERCISES, searchExercises } from '../src/exercises';
import { Card, Field, Screen, T, useTheme } from '../src/ui';

/**
 * Add an exercise to a workout: search your own exercises and the built-in library,
 * or create a custom one with the name you typed.
 */
export default function ExercisePicker() {
  const t = useTheme();
  const { workout } = useLocalSearchParams<{ workout: string }>();
  const { state, update } = useStore();
  const [q, setQ] = useState('');
  const w = state.workouts[workout];

  const yours = Object.values(state.lifts).filter(l => !w?.liftIds.includes(l.id) && (!q.trim() || l.name.toLowerCase().includes(q.trim().toLowerCase())));
  const owned = new Set(Object.values(state.lifts).map(l => l.name.toLowerCase()));
  const library = useMemo(() => searchExercises(q).filter(e => !owned.has(e.name.toLowerCase())).slice(0, 60), [q, state.lifts]);

  const addExisting = (id: string) => {
    update(s => {
      const cur = s.workouts[workout];
      return cur ? { ...s, workouts: { ...s.workouts, [workout]: { ...cur, liftIds: [...cur.liftIds, id] } } } : s;
    });
    router.back();
  };
  // A library or custom exercise still needs your working weight and reps, so it goes to the exercise form, prefilled.
  const create = (name: string) => router.replace({ pathname: '/lift', params: { workout, name } });

  const row = (key: string, title: string, sub: string, onPress: () => void, i: number) => (
    <Pressable key={key} onPress={onPress} style={{ minHeight: 54, justifyContent: 'center', borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
      <T weight="600">{title}</T>
      <T size={13} mute style={{ textTransform: 'capitalize' }}>{sub}</T>
    </Pressable>
  );

  return (
    <Screen>
      <Field value={q} onChangeText={setQ} placeholder={`Search ${EXERCISES.length} exercises`} autoFocus autoCorrect={false} />

      {q.trim().length > 0 && (
        <Pressable onPress={() => create(q.trim())} style={{ backgroundColor: t.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: t.line }}>
          <T weight="700" color={t.acc}>+ Create “{q.trim()}”</T>
        </Pressable>
      )}

      {yours.length > 0 && (
        <View style={{ gap: 6 }}>
          <T size={13} weight="700" mute>YOUR EXERCISES</T>
          <Card style={{ paddingVertical: 2 }}>{yours.map((l, i) => row(l.id, l.name, 'Already in your exercises', () => addExisting(l.id), i))}</Card>
        </View>
      )}

      <View style={{ gap: 6 }}>
        <T size={13} weight="700" mute>LIBRARY</T>
        {library.length === 0
          ? <T mute>No match. Use Create above to add it as your own.</T>
          : <Card style={{ paddingVertical: 2 }}>{library.map((e, i) => row(e.name, e.name, `${e.muscle} · ${e.equipment}`, () => create(e.name), i))}</Card>}
      </View>
    </Screen>
  );
}
