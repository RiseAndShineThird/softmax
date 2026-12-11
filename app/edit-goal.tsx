import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { useStore } from '../src/store';
import type { Goals } from '../src/logic';
import { Button, Chip, Field, Screen, T, toNum } from '../src/ui';

type NumKey = 'cal' | 'protein' | 'carbs' | 'fat' | 'steps' | 'goalWeight' | 'rate';
const NUM: Record<NumKey, { title: string; label: (u: string) => string; hint?: string }> = {
  cal: { title: 'Calories', label: () => 'Calories per day' },
  protein: { title: 'Protein', label: () => 'Grams per day', hint: 'A common target is about 0.7–1 g per lb of body weight.' },
  carbs: { title: 'Carbs', label: () => 'Grams per day' },
  fat: { title: 'Fat', label: () => 'Grams per day' },
  steps: { title: 'Step goal', label: () => 'Steps per day' },
  goalWeight: { title: 'Goal weight', label: u => `Goal weight (${u})` },
  rate: { title: 'Change per week', label: u => `${u} per week`, hint: 'Slower is easier to stick to. Most people aim for 0.5–1% of their weight a week.' },
};

/** Change one goal: opened by tapping any number on the Profile tab. */
export default function EditGoal() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const { state, update } = useStore();
  const g = state.goals;
  const u = g.unit;
  const set = (patch: Partial<Goals>) => { update(s => ({ ...s, goals: { ...s.goals, ...patch } })); router.back(); };

  // number fields
  const num = NUM[key as NumKey];
  const [value, setValue] = useState(num && g[key as NumKey] ? String(g[key as NumKey]) : '');
  // height: feet + inches, or cm in kg mode
  const h = g.height ?? 0;
  const [ft, setFt] = useState(h ? String(Math.floor(Math.round(h) / 12)) : '');
  const [inch, setInch] = useState(h ? String(Math.round(h) % 12) : '');
  const [cm, setCm] = useState(h ? String(Math.round(h * 2.54)) : '');

  if (key === 'goal') {
    const pick = (goal: Goals['goal']) => set({ goal });
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Goal' }} />
        <T size={15} mute>What are you working toward?</T>
        <View style={{ gap: 10 }}>
          <Button kind={g.goal === 'lose' || !g.goal ? 'accent' : 'ghost'} title="Lose weight" onPress={() => pick('lose')} />
          <Button kind={g.goal === 'maintain' ? 'accent' : 'ghost'} title="Stay the same" onPress={() => pick('maintain')} />
          <Button kind={g.goal === 'gain' ? 'accent' : 'ghost'} title="Gain weight" onPress={() => pick('gain')} />
        </View>
      </Screen>
    );
  }

  if (key === 'height') {
    const save = () => {
      const inches = u === 'kg' ? toNum(cm) / 2.54 : toNum(ft || '0') * 12 + toNum(inch || '0');
      if (!(inches > 36 && inches < 108)) return Alert.alert('Check your height.');
      set({ height: Math.round(inches * 10) / 10 });
    };
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Height' }} />
        {u === 'kg'
          ? <Field label="Centimeters" value={cm} onChangeText={setCm} keyboardType="number-pad" autoFocus />
          : <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><Field label="Feet" value={ft} onChangeText={setFt} keyboardType="number-pad" autoFocus /></View>
              <View style={{ flex: 1 }}><Field label="Inches" value={inch} onChangeText={setInch} keyboardType="number-pad" /></View>
            </View>}
        <Button kind="accent" title="Save" onPress={save} />
      </Screen>
    );
  }

  if (!num) return <Screen><T mute>Nothing to change here.</T></Screen>;
  const save = () => {
    const v = toNum(value);
    if (!(v > 0)) return Alert.alert('Enter a number above 0.');
    set({ [key as NumKey]: key === 'goalWeight' || key === 'rate' ? Math.round(v * 10) / 10 : Math.round(v) } as Partial<Goals>);
  };
  const quick = key === 'rate' ? (u === 'kg' ? [0.25, 0.5, 0.75, 1] : [0.5, 1, 1.5, 2]) : [];
  return (
    <Screen>
      <Stack.Screen options={{ title: num.title }} />
      <Field label={num.label(u)} value={value} onChangeText={setValue} keyboardType="decimal-pad" autoFocus selectTextOnFocus />
      {quick.length > 0 && <View style={{ flexDirection: 'row', gap: 8 }}>{quick.map(q => <Chip key={q} label={`${q} ${u}`} on={toNum(value) === q} onPress={() => setValue(String(q))} />)}</View>}
      {num.hint && <T size={13} mute>{num.hint}</T>}
      <Button kind="accent" title="Save" onPress={save} />
    </Screen>
  );
}
