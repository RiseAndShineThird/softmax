import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../../src/store';
import { usePhoneSteps } from '../../src/steps';
import { LiftCard } from '../../src/LiftCard';
import { DAY_NAMES, avgBetween, addDays, getDay, round1, stepsLine, today, totals, weekdayIndex, weeklyRate, weightSeries } from '../../src/logic';
import { Bar, Button, Card, Empty, Field, Row, Screen, Spread, T, fmt, toNum, useTheme } from '../../src/ui';

export default function Today() {
  const t = useTheme();
  const { state, update } = useStore();
  const stepStatus = usePhoneSteps();
  const g = state.goals;
  const d = today();
  const day = getDay(state, d);
  const tot = totals(day);
  const left = g.cal - tot.cal;

  const [stepInput, setStepInput] = useState('');
  const setSteps = (manual: boolean) => {
    const v = toNum(stepInput);
    if (manual && !(v >= 0)) return;
    update(s => {
      const cur = getDay(s, d);
      return { ...s, days: { ...s.days, [d]: { ...cur, steps: manual ? Math.round(v) : cur.steps, stepsManual: manual } } };
    });
    setStepInput('');
  };

  const wi = weekdayIndex(d);
  const groups = state.schedule[wi] ?? [];
  const lifts = Object.values(state.lifts).filter(l => groups.includes(l.group));

  const pts = weightSeries(state);
  const avg = avgBetween(pts, addDays(d, -6), d);
  const rate = weeklyRate(pts, d);
  const lastW = pts[pts.length - 1];

  return (
    <Screen>
      <Card style={{ padding: 20 }}>
        <Spread>
          <T mute>{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</T>
          <Button kind="ghost" title="Log food" onPress={() => router.navigate('/food')} />
        </Spread>
        <T size={96} weight="900" color={left < 0 ? t.protein : undefined} style={{ lineHeight: 100, letterSpacing: -2 }}>{fmt(Math.abs(left))}</T>
        <T mute>{left < 0 ? 'calories over' : 'calories left'} · {fmt(tot.cal)} eaten of {fmt(g.cal)}</T>
        <View style={{ gap: 12, marginTop: 10 }}>
          <Bar label="Protein" value={tot.protein} goal={g.protein} color={t.protein} />
          <Bar label="Carbs" value={tot.carbs} goal={g.carbs} color={t.carbs} />
          <Bar label="Fat" value={tot.fat} goal={g.fat} color={t.fat} />
        </View>
      </Card>

      <Card>
        <Spread>
          <T size={17} weight="700">Steps</T>
          <T size={13} mute>{fmt(day.steps * g.kcalPerStep)} kcal burned</T>
        </Spread>
        <Row style={{ alignItems: 'baseline' }}>
          <T size={52} weight="900">{fmt(day.steps)}</T>
          <T mute>/ {fmt(g.steps)}</T>
        </Row>
        <Bar value={day.steps} goal={g.steps} color={t.acc} />
        <T>{stepsLine(day.steps, g)}</T>
        <T size={13} mute>
          {day.stepsManual ? 'Typed in by you.' : stepStatus === 'live' ? 'Counting from your iPhone.' : stepStatus === 'denied' ? 'Motion access is off. Turn it on in iPhone Settings > Privacy > Motion & Fitness, or type steps below.' : stepStatus === 'unavailable' ? 'Step counting isn’t available here. Type steps below.' : 'Checking your iPhone’s step count…'}
        </T>
        <Row style={{ flexWrap: 'nowrap' }}>
          <Field value={stepInput} onChangeText={setStepInput} keyboardType="number-pad" placeholder="Type today's steps" accessibilityLabel="Today's steps" />
          <Button title="Set" onPress={() => setSteps(true)} />
        </Row>
        {day.stepsManual && stepStatus === 'live' && (
          <View style={{ alignSelf: 'flex-start' }}><Button kind="ghost" title="Use iPhone count again" onPress={() => setSteps(false)} /></View>
        )}
      </Card>

      <Card>
        <Spread>
          <T size={17} weight="700">Today's workout</T>
          <Button kind="ghost" title="All lifts" onPress={() => router.navigate('/lifts')} />
        </Spread>
        <T mute>{groups.length ? `${DAY_NAMES[wi]}: ${groups.join(', ')}` : 'Rest day. Nothing scheduled.'}</T>
      </Card>
      {lifts.map(l => <LiftCard key={l.id} lift={l} />)}
      {groups.length > 0 && lifts.length === 0 && <Empty>No lifts for these muscle groups yet. Add one on the Lifts tab.</Empty>}

      <Card>
        <Spread>
          <T size={17} weight="700">Weight</T>
          <Button kind="ghost" title="Trend" onPress={() => router.navigate('/weight')} />
        </Spread>
        <Row gap={24}>
          <View><T size={13} mute>7-day avg</T><T size={28} weight="900">{avg != null ? round1(avg) : '–'}</T></View>
          <View><T size={13} mute>Per week</T><T size={28} weight="900">{rate != null ? `${rate > 0 ? '+' : ''}${round1(rate)}` : '–'}</T></View>
          <View><T size={13} mute>Last</T><T size={28} weight="900">{lastW ? lastW.value : '–'}</T></View>
        </Row>
        <T size={13} mute>{lastW ? `Last weigh-in ${lastW.date}, in ${g.unit}` : 'No weigh-ins yet.'}</T>
      </Card>
    </Screen>
  );
}
