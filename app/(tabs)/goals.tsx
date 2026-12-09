import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useStore } from '../../src/store';
import type { Goals as G } from '../../src/logic';
import { Button, Card, Chip, Field, Row, Screen, T, toNum } from '../../src/ui';

const NUMS: [keyof G, string][] = [
  ['cal', 'Calories'], ['protein', 'Protein (g)'], ['carbs', 'Carbs (g)'], ['fat', 'Fat (g)'],
  ['steps', 'Step goal'], ['kcalPerStep', 'Kcal per step'], ['stepsPerMile', 'Steps per mile'], ['landmarkMiles', 'Landmark miles away'],
];

export default function Goals() {
  const { state, update, reset } = useStore();
  const [form, setForm] = useState<Record<string, string>>({});
  useEffect(() => {
    setForm(Object.fromEntries(Object.entries(state.goals).map(([k, v]) => [k, String(v)])));
  }, [state.goals]);

  const save = () => {
    const next = { ...state.goals, landmark: form.landmark?.trim() || 'Best Buy', unit: form.unit === 'kg' ? 'kg' : 'lb' } as G;
    for (const [k] of NUMS) {
      const v = toNum(form[k] ?? '');
      if (!(v > 0)) return Alert.alert('Check your goals', 'Every number needs to be more than 0.');
      (next as any)[k] = v;
    }
    update(s => ({ ...s, goals: next }));
    Alert.alert('Goals saved');
  };

  const clearAll = () =>
    Alert.alert('Erase everything?', 'This deletes all food, lifts, weigh-ins and goals on this phone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Erase', style: 'destructive', onPress: reset },
    ]);

  const field = (k: keyof G, label: string) => (
    <Field key={k} label={label} value={form[k] ?? ''} onChangeText={v => setForm(f => ({ ...f, [k]: v }))} keyboardType="decimal-pad" />
  );

  return (
    <Screen>
      <Card>
        <T size={17} weight="700">Nutrition</T>
        <Row style={{ flexWrap: 'nowrap' }}>{field('cal', 'Calories')}{field('protein', 'Protein (g)')}</Row>
        <Row style={{ flexWrap: 'nowrap' }}>{field('carbs', 'Carbs (g)')}{field('fat', 'Fat (g)')}</Row>
      </Card>
      <Card>
        <T size={17} weight="700">Steps</T>
        <Row style={{ flexWrap: 'nowrap' }}>{field('steps', 'Step goal')}{field('kcalPerStep', 'Kcal per step')}</Row>
        {field('stepsPerMile', 'Steps per mile')}
        <T size={13} mute>A place you know, used to picture how far your remaining steps are.</T>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Field label="Landmark" value={form.landmark ?? ''} onChangeText={v => setForm(f => ({ ...f, landmark: v }))} />
          {field('landmarkMiles', 'Miles away')}
        </Row>
      </Card>
      <Card>
        <T size={17} weight="700">Weight unit</T>
        <Row>
          <Chip label="lb" on={form.unit !== 'kg'} onPress={() => setForm(f => ({ ...f, unit: 'lb' }))} />
          <Chip label="kg" on={form.unit === 'kg'} onPress={() => setForm(f => ({ ...f, unit: 'kg' }))} />
        </Row>
      </Card>
      <Button kind="accent" title="Save goals" onPress={save} />
      <Card>
        <T size={17} weight="700">Your data</T>
        <T size={13} mute>Everything is saved on this phone. Built-in food values are typical estimates, and scanned products come from Open Food Facts, a free database anyone can edit.</T>
        <Button kind="ghost" title="Erase all data" onPress={clearAll} />
      </Card>
    </Screen>
  );
}
