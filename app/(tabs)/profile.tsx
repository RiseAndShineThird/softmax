import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useStore } from '../../src/store';
import { WeightChart } from '../../src/WeightChart';
import type { Goals as G } from '../../src/logic';
import { addDays, avgBetween, parseDate, round1, today, weeklyRate, weeklyRows, weightSeries } from '../../src/logic';
import { Button, Card, Chip, Field, Row, Screen, Spread, T, toNum, useTheme } from '../../src/ui';

const signed = (n: number | null) => (n == null ? '–' : `${n > 0 ? '+' : ''}${round1(n)}`);

const NUMS: [keyof G, string][] = [
  ['cal', 'Calories'], ['protein', 'Protein (g)'], ['carbs', 'Carbs (g)'], ['fat', 'Fat (g)'],
  ['steps', 'Step goal'], ['kcalPerStep', 'Kcal per step'], ['stepsPerMile', 'Steps per mile'],
];

/** Profile: your weight on top, scroll down for your goals and settings. */
export default function Profile() {
  const t = useTheme();
  const { state, update, reset } = useStore();
  const u = state.goals.unit;
  const d = today();
  const pts = weightSeries(state);
  const avg = avgBetween(pts, addDays(d, -6), d);
  const rows = weeklyRows(pts).slice(0, 12);

  const [value, setValue] = useState('');
  const [date, setDate] = useState(d);
  const save = () => {
    const v = toNum(value);
    if (!(v > 0)) return Alert.alert('Enter your weight.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Alert.alert('Use a date like 2026-12-09.');
    update(s => ({ ...s, weights: { ...s.weights, [date]: round1(v) } }));
    setValue('');
  };

  const [form, setForm] = useState<Record<string, string>>({});
  useEffect(() => {
    setForm(Object.fromEntries(Object.entries(state.goals).map(([k, v]) => [k, String(v)])));
  }, [state.goals]);

  const saveGoals = () => {
    const next = { ...state.goals, unit: form.unit === 'kg' ? 'kg' : 'lb' } as G;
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
        <Row gap={24}>
          <View><T size={13} mute>7-day avg ({u})</T><T size={30} weight="900">{avg != null ? round1(avg) : '–'}</T></View>
          <View><T size={13} mute>Rate per week</T><T size={30} weight="900">{signed(weeklyRate(pts, d))}</T></View>
          <View><T size={13} mute>Weigh-ins</T><T size={30} weight="900">{pts.length}</T></View>
        </Row>
        <WeightChart points={pts} end={d} />
        <T size={13} mute><T size={13} color={t.acc}>━</T> 7-day rolling average   ● daily weigh-ins</T>
      </Card>

      <Card>
        <T size={17} weight="700">Log a weigh-in</T>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Field value={value} onChangeText={setValue} keyboardType="decimal-pad" placeholder={`Weight (${u})`} accessibilityLabel="Weight" />
          <Field value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" accessibilityLabel="Date" autoCapitalize="none" />
          <Button title="Save" onPress={save} />
        </Row>
      </Card>

      <Card>
        <T size={17} weight="700">By week</T>
        <Row style={{ borderBottomWidth: 1, borderBottomColor: t.line, paddingBottom: 6 }}>
          {['Week of', 'Average', 'Raw', 'Change'].map((h, i) => <T key={h} size={13} mute style={{ flex: 1, textAlign: i ? 'right' : 'left' }}>{h}</T>)}
        </Row>
        {rows.length === 0 ? <T mute>No weigh-ins yet.</T> : rows.map(r => (
          <Spread key={r.week}>
            <T style={{ flex: 1 }}>{parseDate(r.week).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</T>
            <T style={{ flex: 1, textAlign: 'right' }}>{round1(r.average)}</T>
            <T style={{ flex: 1, textAlign: 'right' }}>{r.raw}</T>
            <T style={{ flex: 1, textAlign: 'right' }}>{signed(r.change)}</T>
          </Spread>
        ))}
        <T size={13} mute>Raw is your last weigh-in of that week.</T>
      </Card>

      <T size={26} weight="900" style={{ marginTop: 8 }}>Goals</T>
      <Card>
        <T size={17} weight="700">Nutrition</T>
        <Row style={{ flexWrap: 'nowrap' }}>{field('cal', 'Calories')}{field('protein', 'Protein (g)')}</Row>
        <Row style={{ flexWrap: 'nowrap' }}>{field('carbs', 'Carbs (g)')}{field('fat', 'Fat (g)')}</Row>
      </Card>
      <Card>
        <T size={17} weight="700">Steps</T>
        <Row style={{ flexWrap: 'nowrap' }}>{field('steps', 'Step goal')}{field('kcalPerStep', 'Kcal per step')}</Row>
        {field('stepsPerMile', 'Steps per mile')}
      </Card>
      <Card>
        <T size={17} weight="700">Weight unit</T>
        <Row>
          <Chip label="lb" on={form.unit !== 'kg'} onPress={() => setForm(f => ({ ...f, unit: 'lb' }))} />
          <Chip label="kg" on={form.unit === 'kg'} onPress={() => setForm(f => ({ ...f, unit: 'kg' }))} />
        </Row>
      </Card>
      <Button kind="accent" title="Save goals" onPress={saveGoals} />
      <Card>
        <T size={17} weight="700">Your data</T>
        <T size={13} mute>Everything is saved on this phone. Built-in food values are typical estimates, and scanned products come from Open Food Facts, a free database anyone can edit.</T>
        <Button kind="ghost" title="Erase all data" onPress={clearAll} />
      </Card>
    </Screen>
  );
}
