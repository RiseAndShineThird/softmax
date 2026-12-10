import React, { useMemo, useState } from 'react';
import { Alert, Pressable, Switch, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useStore } from '../src/store';
import { FOOD_LIBRARY } from '../src/foods';
import { addEntry } from '../src/addEntry';
import { FoodConfirm } from '../src/FoodConfirm';
import { MEALS, recentFoods, today, type Food, type Meal } from '../src/logic';
import { Button, Card, Chip, Field, Row, Screen, Spread, T, fmt, toNum, useTheme } from '../src/ui';

export default function AddFood() {
  const t = useTheme();
  const params = useLocalSearchParams<{ meal?: string; date?: string; mode?: string }>();
  const [meal, setMeal] = useState<Meal>((params.meal ?? 'Snacks') as Meal);
  const date = params.date ?? today();
  const { state, update } = useStore();
  const [mode, setMode] = useState<'search' | 'quick'>(params.mode === 'quick' ? 'quick' : 'search');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<Food | null>(null);

  // With an empty search: recent foods first, then everything else. With a search: matches from all of them.
  type Row = Food & { mine?: boolean; header?: string };
  const results = useMemo((): Row[] => {
    const q = query.trim().toLowerCase();
    const key = (f: Food) => `${f.name}|${f.serving}`;
    const mine: Row[] = state.myFoods.map(f => ({ ...f, mine: true }));
    const all: Row[] = [...mine, ...FOOD_LIBRARY];
    if (q) {
      const seen = new Set<string>();
      return [...recentFoods(state, 50), ...all].filter(f => {
        if (seen.has(key(f)) || !f.name.toLowerCase().includes(q)) return false;
        seen.add(key(f));
        return true;
      }).slice(0, 40);
    }
    const recent = recentFoods(state, 8);
    const used = new Set(recent.map(key));
    const rest = all.filter(f => !used.has(key(f))).slice(0, 30);
    return [
      ...recent.map((f, i) => (i === 0 ? { ...f, header: 'Recent' } : f)),
      ...rest.map((f, i) => (i === 0 ? { ...f, header: recent.length ? 'All foods' : undefined } : f)),
    ];
  }, [query, state.days, state.myFoods]);

  const add = (food: Food, servings: number, remember: boolean) => {
    update(s => addEntry(s, date, meal, food, servings, remember));
    router.back();
  };

  // quick add form
  const [f, setF] = useState({ name: '', serving: '1 serving', cal: '', protein: '0', carbs: '0', fat: '0', servings: '1' });
  const [remember, setRemember] = useState(true);
  const set = (k: keyof typeof f) => (v: string) => setF(x => ({ ...x, [k]: v }));
  const quickAdd = () => {
    const cal = toNum(f.cal);
    if (!f.name.trim() || !(cal >= 0)) return Alert.alert('Add a name and calories.');
    const food: Food = { name: f.name.trim(), serving: f.serving.trim() || '1 serving', cal, protein: toNum(f.protein) || 0, carbs: toNum(f.carbs) || 0, fat: toNum(f.fat) || 0 };
    add(food, toNum(f.servings) > 0 ? toNum(f.servings) : 1, remember);
  };

  return (
    <Screen>
      <T size={20} weight="800">Track food</T>
      <Row gap={6}>{MEALS.map(m => <Chip key={m} label={m} on={meal === m} onPress={() => setMeal(m)} />)}</Row>
      <Row>
        <T size={13} mute style={{ width: '100%' }}>How do you want to add it?</T>
        <Chip label="Search foods" on={mode === 'search'} onPress={() => { setMode('search'); setPicked(null); }} />
        <Chip label="Quick add" on={mode === 'quick'} onPress={() => setMode('quick')} />
        <Chip label="Scan barcode" onPress={() => router.replace({ pathname: '/scan', params: { meal, date } })} />
      </Row>

      {mode === 'search' && (picked ? (
        <FoodConfirm food={picked} onBack={() => setPicked(null)} onAdd={q => add(picked, q, false)} />
      ) : (
        <>
          <Field value={query} onChangeText={setQuery} placeholder="Search chicken, oats, rice…" autoFocus autoCorrect={false} />
          <Card style={{ paddingVertical: 4 }}>
            {results.length === 0 ? <T mute style={{ paddingVertical: 12 }}>No match. Try Quick add.</T> : results.map((r, i) => (
              <Pressable key={`${r.name}-${r.serving}-${i}`} onPress={() => { const { mine, header, ...food } = r; setPicked(food); }} style={{ paddingVertical: 10, borderTopWidth: i && !r.header ? 1 : 0, borderTopColor: t.line, minHeight: 52 }}>
                {r.header ? <T size={13} weight="700" mute style={{ paddingBottom: 6, paddingTop: i ? 10 : 0 }}>{r.header}</T> : null}
                <Spread>
                  <View style={{ flex: 1 }}>
                    <T weight="700">{r.name}{r.mine ? <T size={12} color={t.acc}>  mine</T> : null}</T>
                    <T size={13} mute>{r.serving}</T>
                  </View>
                  <T size={18} weight="800">{fmt(r.cal)}</T>
                </Spread>
              </Pressable>
            ))}
          </Card>
          <T size={13} mute>Built-in values are typical estimates. Foods you quick-add show up here as “mine”.</T>
        </>
      ))}

      {mode === 'quick' && (
        <Card>
          <Field label="Name" value={f.name} onChangeText={set('name')} />
          <Row style={{ flexWrap: 'nowrap' }}>
            <Field label="Serving" value={f.serving} onChangeText={set('serving')} />
            <Field label="Calories" value={f.cal} onChangeText={set('cal')} keyboardType="decimal-pad" />
          </Row>
          <Row style={{ flexWrap: 'nowrap' }}>
            <Field label="Protein (g)" value={f.protein} onChangeText={set('protein')} keyboardType="decimal-pad" />
            <Field label="Carbs (g)" value={f.carbs} onChangeText={set('carbs')} keyboardType="decimal-pad" />
            <Field label="Fat (g)" value={f.fat} onChangeText={set('fat')} keyboardType="decimal-pad" />
          </Row>
          <Field label="Servings" value={f.servings} onChangeText={set('servings')} keyboardType="decimal-pad" />
          <Spread><T>Save to my foods</T><Switch value={remember} onValueChange={setRemember} /></Spread>
          <Button kind="accent" title="Add" onPress={quickAdd} />
        </Card>
      )}
    </Screen>
  );
}
