import React, { useState } from 'react';
import { Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useStore } from '../src/store';
import { newLift, removeLift, today } from '../src/logic';
import { Button, Card, Chip, Field, Row, Screen, T, toNum } from '../src/ui';

export default function LiftEditor() {
  // `workout`: when adding from a workout's screen, the new exercise goes straight into that workout.
  const { id, workout, name: preName } = useLocalSearchParams<{ id?: string; workout?: string; name?: string }>();
  const { state, update } = useStore();
  const u = state.goals.unit;
  const existing = id ? state.lifts[id] : undefined;

  const [name, setName] = useState(existing?.name ?? preName ?? '');
  const [mode, setMode] = useState<'reps' | 'weight'>(existing?.mode ?? 'reps');
  // "Working weight" and "reps" show this week's target where it applies.
  const [weight, setWeight] = useState(existing ? String(existing.mode === 'weight' ? existing.target : existing.weight) : '');
  const [reps, setReps] = useState(existing ? String(existing.mode === 'reps' ? existing.target : existing.reps) : '');
  const [inc, setInc] = useState(existing ? String(existing.increment) : '1');

  const save = () => {
    const w = toNum(weight), r = toNum(reps), i = toNum(inc);
    if (!name.trim() || !(w >= 0) || !(r > 0) || !(i > 0)) return Alert.alert('Fill in the name, weight, reps and weekly increase.');
    if (existing) {
      update(s => ({
        ...s,
        lifts: {
          ...s.lifts,
          [existing.id]: {
            ...existing, name: name.trim(), mode, increment: i,
            weight: mode === 'reps' ? w : existing.weight || w,
            reps: mode === 'weight' ? r : existing.reps || r,
            target: mode === 'reps' ? r : w,
          },
        },
      }));
    } else {
      const lift = newLift({ name: name.trim(), mode, weight: w, reps: r, increment: i }, today());
      update(s => {
        const next = { ...s, lifts: { ...s.lifts, [lift.id]: lift } };
        const wk = workout ? s.workouts[workout] : undefined;
        if (wk) next.workouts = { ...s.workouts, [wk.id]: { ...wk, liftIds: [...wk.liftIds, lift.id] } };
        return next;
      });
    }
    router.back();
  };

  const remove = () =>
    Alert.alert(`Delete ${existing?.name}?`, 'Its logged sets are deleted too, and it leaves every workout it was in.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => {
        update(s => removeLift(s, id!));
        router.back();
      } },
    ]);

  return (
    <Screen>
      <Card>
        <Field label="Exercise" value={name} onChangeText={setName} placeholder="Bench press" />
        <T size={14} weight="600">Progress by</T>
        <Row>
          <Chip label="Adding reps" on={mode === 'reps'} onPress={() => setMode('reps')} />
          <Chip label="Adding weight" on={mode === 'weight'} onPress={() => setMode('weight')} />
        </Row>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Field label={`Working weight (${u})`} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
          <Field label="Reps right now" value={reps} onChangeText={setReps} keyboardType="number-pad" />
        </Row>
        <Field label={`Increase per week (${mode === 'reps' ? 'reps' : u})`} value={inc} onChangeText={setInc} keyboardType="decimal-pad" />
        <T size={13} mute>
          {mode === 'reps'
            ? 'The weight stays the same. Each week you hit your target reps, next week’s target goes up by this many reps.'
            : `The reps stay the same. Each week you hit your target weight, next week’s target goes up by this many ${u}.`}
        </T>
        <Button kind="accent" title={existing ? 'Save' : 'Add lift'} onPress={save} />
        {existing && <Button kind="ghost" title="Delete lift" onPress={remove} />}
      </Card>
    </Screen>
  );
}
