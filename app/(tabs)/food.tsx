import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../../src/store';
import { MEALS, addDays, copyMeal, getDay, lastMealDay, parseDate, removeEntry, round1, today, totals } from '../../src/logic';
import { Bar, Button, Card, Row, Screen, Spread, T, fmt, useTheme } from '../../src/ui';

export default function Food() {
  const t = useTheme();
  const { state, update } = useStore();
  const [date, setDate] = useState(today());
  const g = state.goals;
  const day = getDay(state, date);
  const tot = totals(day);
  const label = date === today() ? 'Today' : parseDate(date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

  const remove = (id: string, name: string) =>
    Alert.alert(`Remove ${name}?`, undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => update(s => removeEntry(s, date, id)) },
    ]);

  return (
    <Screen>
      <Spread>
        <Button kind="ghost" title="‹" onPress={() => setDate(addDays(date, -1))} />
        <T size={22} weight="800">{label}</T>
        <Button kind="ghost" title="›" onPress={() => setDate(addDays(date, 1))} />
      </Spread>

      <Card>
        <Spread>
          <Row gap={6} style={{ alignItems: 'baseline' }}>
            <T size={40} weight="900">{fmt(tot.cal)}</T>
            <T mute>/ {fmt(g.cal)} kcal</T>
          </Row>
          <T mute>{fmt(g.cal - tot.cal)} left</T>
        </Spread>
        <Bar label="Protein" value={tot.protein} goal={g.protein} color={t.protein} />
        <Bar label="Carbs" value={tot.carbs} goal={g.carbs} color={t.carbs} />
        <Bar label="Fat" value={tot.fat} goal={g.fat} color={t.fat} />
      </Card>

      {MEALS.map(meal => {
        const entries = day.log.filter(e => e.meal === meal);
        const cal = entries.reduce((a, e) => a + e.cal * e.servings, 0);
        const from = lastMealDay(state, date, meal);
        const fromLabel = from === addDays(date, -1) ? 'yesterday' : from ? parseDate(from).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : '';
        return (
          <Card key={meal}>
            <Spread>
              <T size={17} weight="700">{meal} <T size={15} mute>{fmt(cal)} kcal</T></T>
              <Row gap={8}>
                <Button kind="ghost" title="Scan" onPress={() => router.push({ pathname: '/scan', params: { meal, date } })} />
                <Button kind="accent" title="Add" onPress={() => router.push({ pathname: '/add-food', params: { meal, date } })} />
              </Row>
            </Spread>
            {entries.length === 0 ? <T size={14} mute>Nothing logged.</T> : entries.map(e => (
              <Pressable key={e.id} accessibilityHint="Edit servings or meal" onPress={() => router.push({ pathname: '/entry', params: { date, id: e.id } })} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderTopWidth: 1, borderTopColor: t.line }}>
                <View style={{ flex: 1 }}>
                  <T weight="700">{e.name}</T>
                  <T size={13} mute>{e.servings} × {e.serving} · P {round1(e.protein * e.servings)} · C {round1(e.carbs * e.servings)} · F {round1(e.fat * e.servings)}</T>
                </View>
                <T size={18} weight="800">{fmt(e.cal * e.servings)}</T>
                <Pressable accessibilityLabel={`Remove ${e.name}`} hitSlop={10} onPress={() => remove(e.id, e.name)} style={{ minWidth: 36, minHeight: 44, justifyContent: 'center', alignItems: 'center' }}>
                  <T size={22} mute>×</T>
                </Pressable>
              </Pressable>
            ))}
            {from && (
              <View style={{ alignSelf: 'flex-start', marginTop: 4 }}>
                <Button kind="ghost" title={`Copy ${meal.toLowerCase()} from ${fromLabel}`} onPress={() => update(s => copyMeal(s, from, date, meal))} />
              </View>
            )}
          </Card>
        );
      })}
    </Screen>
  );
}
