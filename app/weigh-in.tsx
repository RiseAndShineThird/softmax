import React, { useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../src/store';
import { round1, today } from '../src/logic';
import { Button, Card, Field, Screen, T, toNum } from '../src/ui';

/** Log a weigh-in: what the + does on the Profile tab. */
export default function WeighIn() {
  const { state, update } = useStore();
  const u = state.goals.unit;
  const [value, setValue] = useState('');
  const [date, setDate] = useState(today());

  const save = () => {
    const v = toNum(value);
    if (!(v > 0)) return Alert.alert('Enter your weight.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Alert.alert('Use a date like 2026-12-09.');
    update(s => ({ ...s, weights: { ...s.weights, [date]: round1(v) } }));
    router.back();
  };

  return (
    <Screen>
      <Card>
        <T size={17} weight="700">Weigh-in</T>
        <Field label={`Weight (${u})`} value={value} onChangeText={setValue} keyboardType="decimal-pad" autoFocus />
        <Field label="Date" value={date} onChangeText={setDate} autoCapitalize="none" />
        <Button kind="accent" title="Save" onPress={save} />
      </Card>
    </Screen>
  );
}
