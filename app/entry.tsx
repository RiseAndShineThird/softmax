import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useStore } from '../src/store';
import { MEALS, getDay, removeEntry, round1, updateEntry, type Meal } from '../src/logic';
import { Button, Card, Chip, Empty, Field, Row, Screen, T, fmt, toNum } from '../src/ui';

/** Edit one logged food: servings and which meal it's in. */
export default function EditEntry() {
  const { date, id } = useLocalSearchParams<{ date: string; id: string }>();
  const { state, update } = useStore();
  const entry = getDay(state, date).log.find(e => e.id === id);
  const [q, setQ] = useState(entry ? String(entry.servings) : '1');
  const [meal, setMeal] = useState<Meal>(entry?.meal ?? 'Snacks');

  if (!entry) return <Screen><Empty>This entry was removed.</Empty></Screen>;

  const n = toNum(q);
  const k = n > 0 ? n : entry.servings;
  // Steps of a quarter serving, never below a quarter.
  const bump = (d: number) => setQ(String(Math.max(0.25, Math.round(((n > 0 ? n : entry.servings) + d) * 4) / 4)));

  const save = () => {
    if (!(n > 0)) return Alert.alert('Servings must be more than 0.');
    update(s => updateEntry(s, date, id, { servings: n, meal }));
    router.back();
  };
  const remove = () => {
    update(s => removeEntry(s, date, id));
    router.back();
  };

  return (
    <Screen>
      <Card>
        <T size={19} weight="800">{entry.name}</T>
        <T size={14} mute>Per {entry.serving}: {fmt(entry.cal)} kcal · P {entry.protein} · C {entry.carbs} · F {entry.fat}</T>
        <T size={14} weight="600">Servings</T>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Button kind="ghost" title="−" onPress={() => bump(-0.25)} />
          <Field value={q} onChangeText={setQ} keyboardType="decimal-pad" accessibilityLabel="Servings" style={{ textAlign: 'center' }} />
          <Button kind="ghost" title="+" onPress={() => bump(0.25)} />
        </Row>
        <T>{fmt(entry.cal * k)} kcal · P {round1(entry.protein * k)} · C {round1(entry.carbs * k)} · F {round1(entry.fat * k)}</T>
        <T size={14} weight="600">Meal</T>
        <Row gap={6}>{MEALS.map(m => <Chip key={m} label={m} on={meal === m} onPress={() => setMeal(m)} />)}</Row>
        <View style={{ gap: 10, marginTop: 6 }}>
          <Button kind="accent" title="Save" onPress={save} />
          <Button kind="ghost" title="Remove from log" onPress={remove} />
        </View>
      </Card>
    </Screen>
  );
}
