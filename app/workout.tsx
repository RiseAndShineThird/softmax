import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useStore } from '../src/store';
import { newId, removeWorkout, targetText } from '../src/logic';
import { Button, Card, Chip, Field, Row, Screen, T, useTheme } from '../src/ui';

/** Create or edit a workout: its name and the exercises in it. */
export default function WorkoutEditor() {
  const t = useTheme();
  const params = useLocalSearchParams<{ id?: string }>();
  const { state, update } = useStore();
  // A new workout gets its id once, so exercises can be added before it is named.
  const [id] = useState(() => params.id ?? newId());
  const w = state.workouts[id];
  const [name, setName] = useState(w?.name ?? '');
  const u = state.goals.unit;

  /** Save the name, creating the workout the first time. */
  const ensure = (nextName = name) => {
    const clean = nextName.trim() || 'New workout';
    update(s => ({ ...s, workouts: { ...s.workouts, [id]: { id, name: clean, liftIds: s.workouts[id]?.liftIds ?? [] } } }));
  };
  const toggleLift = (liftId: string) =>
    update(s => {
      const cur = s.workouts[id] ?? { id, name: name.trim() || 'New workout', liftIds: [] };
      const liftIds = cur.liftIds.includes(liftId) ? cur.liftIds.filter(x => x !== liftId) : [...cur.liftIds, liftId];
      return { ...s, workouts: { ...s.workouts, [id]: { ...cur, liftIds } } };
    });

  const inIt = (w?.liftIds ?? []).map(x => state.lifts[x]).filter(Boolean);
  const others = Object.values(state.lifts).filter(l => !(w?.liftIds ?? []).includes(l.id));

  const remove = () =>
    Alert.alert(`Delete ${w?.name ?? 'this workout'}?`, 'Days it was on become rest days. Your exercises and their history stay.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { update(s => removeWorkout(s, id)); router.back(); } },
    ]);

  return (
    <Screen>
      <Field label="Name" value={name} onChangeText={setName} onBlur={() => ensure()} placeholder="Push day" autoFocus={!w} />

      <Card style={{ paddingVertical: 8 }}>
        <T size={17} weight="700" style={{ paddingTop: 6 }}>Exercises</T>
        {inIt.length === 0 && <T mute style={{ paddingVertical: 8 }}>No exercises yet.</T>}
        {inIt.map((l, i) => (
          <View key={l.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
            <Pressable style={{ flex: 1 }} onPress={() => router.push({ pathname: '/lift', params: { id: l.id } })}>
              <T weight="600">{l.name}</T>
              <T size={13} mute>{targetText(l, u)}</T>
            </Pressable>
            <Pressable accessibilityLabel={`Remove ${l.name} from this workout`} hitSlop={10} onPress={() => toggleLift(l.id)}
              style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
              <T size={22} mute>×</T>
            </Pressable>
          </View>
        ))}
        <View style={{ paddingVertical: 10 }}>
          <Button kind="accent" title="New exercise" onPress={() => { ensure(); router.push({ pathname: '/lift', params: { workout: id } }); }} />
        </View>
      </Card>

      {others.length > 0 && (
        <Card>
          <T size={17} weight="700">Add an exercise you already have</T>
          <Row gap={8}>{others.map(l => <Chip key={l.id} label={`+ ${l.name}`} onPress={() => toggleLift(l.id)} />)}</Row>
        </Card>
      )}

      <Button title="Done" onPress={() => { ensure(); router.back(); }} />
      {w && <Button kind="ghost" title="Delete workout" onPress={remove} />}
    </Screen>
  );
}
