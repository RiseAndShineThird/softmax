import React from 'react';
import { Alert, Pressable, View } from 'react-native';
import { useStore } from '../src/store';
import { parseDate, round1, weeklyRows, weightSeries } from '../src/logic';
import { Card, Screen, T, useTheme } from '../src/ui';

const signed = (n: number | null) => (n == null ? '–' : `${n > 0 ? '+' : ''}${round1(n)}`);
const day = (d: string, o: Intl.DateTimeFormatOptions) => parseDate(d).toLocaleDateString(undefined, o);

/** The chevron on the weight card: week-by-week averages and every weigh-in. */
export default function WeightHistory() {
  const t = useTheme();
  const { state, update } = useStore();
  const u = state.goals.unit;
  const pts = weightSeries(state);
  const rows = weeklyRows(pts).slice(0, 12);

  const remove = (date: string) =>
    Alert.alert('Delete this weigh-in?', `${day(date, { weekday: 'long', month: 'short', day: 'numeric' })}: ${state.weights[date]} ${u}`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => update(s => { const w = { ...s.weights }; delete w[date]; return { ...s, weights: w }; }) },
    ]);

  const cell = (text: string, first = false, bold = false) => <T key={text + first} weight={bold ? '700' : '400'} style={{ flex: 1, textAlign: first ? 'left' : 'right' }}>{text}</T>;
  return (
    <Screen>
      <Card>
        <T size={17} weight="700">By week</T>
        <View style={{ flexDirection: 'row' }}>
          {['Week of', 'Average', 'Change'].map((h, i) => <T key={h} size={13} mute style={{ flex: 1, textAlign: i ? 'right' : 'left' }}>{h}</T>)}
        </View>
        {rows.length === 0 ? <T mute>No weigh-ins yet.</T> : rows.map(r => (
          <View key={r.week} style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: t.line, paddingTop: 8 }}>
            {cell(day(r.week, { month: 'short', day: 'numeric' }), true)}
            {cell(String(round1(r.average)), false, true)}
            <T weight="700" color={r.change == null ? t.mute : r.change > 0 ? t.protein : t.carbs} style={{ flex: 1, textAlign: 'right' }}>{signed(r.change)}</T>
          </View>
        ))}
      </Card>
      <Card>
        <T size={17} weight="700">Every weigh-in</T>
        <T size={13} mute>Tap one to delete it.</T>
        {[...pts].reverse().slice(0, 60).map(p => (
          <Pressable key={p.date} onPress={() => remove(p.date)} style={{ flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: t.line, paddingTop: 8 }}>
            <T>{day(p.date, { weekday: 'short', month: 'short', day: 'numeric' })}</T>
            <T weight="700">{round1(p.value)} {u}</T>
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}
