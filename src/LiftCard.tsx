import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from './store';
import { isStalled, logSet, nextTargetText, switchToWeight, targetText, today, type Lift } from './logic';
import { Button, Card, Chip, Field, Row, Spread, T, toNum, useTheme } from './ui';

export function LiftCard({ lift, showEdit }: { lift: Lift; showEdit?: boolean }) {
  const t = useTheme();
  const { state, update } = useStore();
  const u = state.goals.unit;
  const [w, setW] = useState('');
  const [r, setR] = useState('');

  // Pre-fill with this week's target.
  useEffect(() => {
    setW(String(lift.mode === 'reps' ? lift.weight : lift.target));
    setR(String(lift.mode === 'reps' ? lift.target : lift.reps));
  }, [lift.mode, lift.weight, lift.target, lift.reps]);

  const log = () => {
    const weight = toNum(w), reps = toNum(r);
    if (!(weight >= 0) || !(reps > 0)) return Alert.alert('Enter the weight and reps you did.');
    const res = logSet(lift, today(), weight, reps);
    update(s => ({ ...s, lifts: { ...s.lifts, [lift.id]: res.lift } }));
    if (res.hit) Alert.alert('Target hit', `Next week: ${nextTargetText(res.lift, u)}`);
  };

  const last = lift.sets.slice(-4);
  return (
    <Card>
      <Spread>
        <T size={19} weight="800" style={{ flex: 1 }}>{lift.name}</T>
        {lift.hitThisWeek ? <Chip label="Hit this week ✓" color={t.ok} /> : <Chip label={lift.group} />}
      </Spread>
      <View>
        <T size={13} mute>This week's target</T>
        <T size={34} weight="900">{targetText(lift, u)}</T>
        <T size={13} mute>
          {lift.hitThisWeek ? `Next week: ${nextTargetText(lift, u)}` : `+${lift.increment} ${lift.mode === 'reps' ? 'rep' : u} once you hit it`}
        </T>
      </View>
      <Row>
        <Field value={w} onChangeText={setW} keyboardType="decimal-pad" accessibilityLabel={`Weight in ${u}`} placeholder={u} />
        <Field value={r} onChangeText={setR} keyboardType="number-pad" accessibilityLabel="Reps" placeholder="reps" />
        <Button title="Log set" onPress={log} />
      </Row>
      {isStalled(lift) && (
        <View style={{ backgroundColor: t.warn, borderRadius: 12, padding: 12, gap: 8 }}>
          <T size={14}>
            <T size={14} weight="700">Reps have stalled for {lift.missedWeeks} weeks. </T>
            Try adding weight instead: {lift.weight + (u === 'lb' ? 5 : 2.5)} {u} × {lift.baseReps} ({u === 'lb' ? '2.5 lb' : '1.25 kg'} per side).
          </T>
          <View style={{ alignSelf: 'flex-start' }}>
            <Button title="Switch to weight" onPress={() => update(s => ({ ...s, lifts: { ...s.lifts, [lift.id]: switchToWeight(lift, u) } }))} />
          </View>
        </View>
      )}
      {last.length > 0 && (
        <Row gap={6}>
          {last.map((x, i) => (
            <View key={i} style={{ backgroundColor: t.line, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 }}>
              <T size={13}>{x.date.slice(5)}: {x.weight}×{x.reps}</T>
            </View>
          ))}
        </Row>
      )}
      {showEdit && (
        <View style={{ alignSelf: 'flex-start' }}>
          <Button kind="ghost" title="Edit" onPress={() => router.push({ pathname: '/lift', params: { id: lift.id } })} />
        </View>
      )}
    </Card>
  );
}
