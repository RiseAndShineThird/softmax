import React from 'react';
import { Alert, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { router } from 'expo-router';
import { useStore } from '../../src/store';
import { usePhoneSteps } from '../../src/steps';
import {
  MEALS, addDays, avgBetween, getDay, liftsOf, round1, stepsLine, suggestedWorkout,
  targetText, today, totals, weekdayIndex, weeklyRate, weightSeries,
} from '../../src/logic';
import { Logo, T, fmt, useTheme } from '../../src/ui';
import { ArrowDown, Bowl, Gauge, Gear, Info, Person } from '../../src/icons';

/** Home: tells you where you stand first. The only thing it asks for is the + below. */
export default function Home() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // The first screen fills exactly the space above the tab bar, so the Track arrow lands on the + button.
  const TAB_BAR = 88;
  const firstScreen = height - TAB_BAR;
  const { state, update } = useStore();
  const stepStatus = usePhoneSteps();
  const g = state.goals;
  const now = today();
  // Home always shows today. Past days live on the Food tab.
  const date = now;
  const day = getDay(state, date);
  const tot = totals(day);
  const left = g.cal - tot.cal;
  const burned = day.steps * g.kcalPerStep;

  const wi = weekdayIndex(date);
  // Today's workout: the one in progress, or the one habit suggests (same weekday as before).
  const workout = state.active ? state.workouts[state.active.workoutId] ?? null : suggestedWorkout(state, date);
  const lifts = liftsOf(state, workout);
  const pts = weightSeries(state);
  const avg = avgBetween(pts, addDays(now, -6), now);
  const rate = weeklyRate(pts, now);

  const editSteps = () =>
    Alert.prompt('Steps', 'Type your step count for this day.', [
      { text: 'Cancel', style: 'cancel' },
      ...(day.stepsManual && date === now && stepStatus === 'live'
        ? [{ text: 'Use iPhone count', onPress: () => update(s => ({ ...s, days: { ...s.days, [date]: { ...getDay(s, date), stepsManual: false } } })) }]
        : []),
      { text: 'Save', onPress: (v?: string) => {
        const n = Number(v);
        if (!(n >= 0)) return;
        update(s => ({ ...s, days: { ...s.days, [date]: { ...getDay(s, date), steps: Math.round(n), stepsManual: true } } }));
      } },
    ], 'plain-text', String(day.steps || ''), 'number-pad');

  const circle = { width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, alignItems: 'center' as const, justifyContent: 'center' as const };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {/* soft blue glow behind the top of the screen */}
      <Svg width={width} height={520} style={{ position: 'absolute', top: 0 }}>
        <Defs>
          <LinearGradient id="glow" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#25305c" stopOpacity="1" />
            <Stop offset="1" stopColor={t.bg} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width={width} height={520} fill="url(#glow)" />
      </Svg>

      {/* Until the first food is logged, the screen is just the first page: no scrolling, nothing below the arrow. */}
      <ScrollView scrollEnabled={day.log.length > 0} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: day.log.length ? 40 : 0, gap: 18 }}>
        {/* ---- first screen: logo, the number, macros, then Track pointing at the + ---- */}
        <View style={{ minHeight: firstScreen, paddingTop: insets.top + 20, paddingBottom: 30, gap: 28 }}>
        {/* header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable accessibilityLabel="About the data" style={circle} onPress={() => Alert.alert('About the numbers', 'Built-in foods are typical estimates. Scanned foods come from USDA FoodData Central or Open Food Facts and can be wrong, so check them against the label. Calories burned are estimated from your steps. softmax is not medical advice.')}>
            <Info color={t.ink} />
          </Pressable>
          <Logo size={46} />
          <Pressable accessibilityLabel="Profile" style={circle} onPress={() => router.navigate('/profile')}>
            <Person color={t.ink} />
          </Pressable>
        </View>

        {/* the number */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 24 }}>
          <Pressable onPress={editSteps} style={{ width: 82, alignItems: 'center', gap: 6 }} accessibilityLabel={`${fmt(burned)} calories burned from steps`}>
            <Gauge color={t.ink} />
            <T size={20} weight="700">{fmt(burned)}</T>
            <T size={13} mute style={{ textAlign: 'center' }}>Burned cal</T>
          </Pressable>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <T size={76} weight="800" color={left < 0 ? t.protein : t.ink} style={{ letterSpacing: -2, lineHeight: 84 }} numberOfLines={1}>{fmt(Math.abs(left))}</T>
            <T size={16} mute>{left < 0 ? 'Calories over' : 'Calories left'}</T>
          </View>
          <View style={{ width: 82, alignItems: 'center', gap: 6 }}>
            <Bowl color={t.ink} />
            <T size={20} weight="700">{fmt(tot.cal)}</T>
            <T size={13} mute>Eaten cal</T>
          </View>
        </View>

        {/* macros */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {([['Protein', tot.protein, g.protein, t.protein], ['Carbs', tot.carbs, g.carbs, t.carbs], ['Fats', tot.fat, g.fat, t.fat]] as const).map(([label, v, goal, color]) => {
            const rem = goal - v;
            return (
              <View key={label} style={{ flex: 1, backgroundColor: t.card, borderRadius: 20, padding: 14, gap: 4, borderWidth: 1, borderColor: t.line }}>
                <T size={16} weight="700">{label}</T>
                <T size={15}>{fmt(Math.abs(rem))}g <T size={13} mute>{rem < 0 ? 'over' : 'left'}</T></T>
                <View style={{ height: 5, borderRadius: 3, backgroundColor: t.line, marginTop: 10, overflow: 'hidden' }}>
                  <View style={{ width: `${Math.min(100, goal ? (v / goal) * 100 : 0)}%`, height: '100%', backgroundColor: color }} />
                </View>
              </View>
            );
          })}
        </View>

        {/* one prompt to track; once there's food, today's log takes its place */}
        {day.log.length === 0 ? (
          <View style={{ alignItems: 'center', gap: 6, marginTop: 36 }}>
            <T size={30} weight="800">Track Your Meal!</T>
            <T mute style={{ textAlign: 'center', maxWidth: 290 }}>Start tracking your progress by logging your first meal of the day.</T>
            {/* the arrow stops just above the raised + button (it sticks up about 30px into this screen) */}
            <View style={{ marginTop: 24 }}><ArrowDown color={t.mute} size={90} /></View>
          </View>
        ) : (
          <View style={{ backgroundColor: t.card, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6, borderWidth: 1, borderColor: t.line }}>
            {MEALS.filter(m => day.log.some(e => e.meal === m)).map((m, mi) => {
              const es = day.log.filter(e => e.meal === m);
              const cal = es.reduce((a, e) => a + e.cal * e.servings, 0);
              return (
                <View key={m} style={{ paddingVertical: 10, borderTopWidth: mi ? 1 : 0, borderTopColor: t.line, gap: 4 }}>
                  <T size={17} weight="700">{m}<T mute>  {fmt(cal)} kcal</T></T>
                  {es.map(e => (
                    <Pressable key={e.id} accessibilityHint="Edit servings or meal" onPress={() => router.push({ pathname: '/entry', params: { date, id: e.id } })}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 }}>
                      <View style={{ flex: 1 }}>
                        <T numberOfLines={1}>{e.name}</T>
                        <T size={12} mute>{e.servings} × {e.serving}</T>
                      </View>
                      <T weight="700">{fmt(e.cal * e.servings)}</T>
                    </Pressable>
                  ))}
                </View>
              );
            })}
          </View>
        )}

        </View>

        {day.log.length > 0 && (<>
        {/* ---- below the fold: the rest of the day ---- */}
        <View style={{ height: 24 }} />
        <Pressable onPress={editSteps} style={{ backgroundColor: t.card, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: t.line, gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <T size={17} weight="700">Steps</T>
            <T><T size={22} weight="800">{fmt(day.steps)}</T><T mute> / {fmt(g.steps)}</T></T>
          </View>
          <View style={{ height: 5, borderRadius: 3, backgroundColor: t.line, overflow: 'hidden' }}>
            <View style={{ width: `${Math.min(100, (day.steps / g.steps) * 100)}%`, height: '100%', backgroundColor: t.acc }} />
          </View>
          <T size={14} mute>{stepsLine(day.steps, g)}</T>
          {stepStatus === 'denied' && date === now && !day.stepsManual && <T size={13} color={t.protein}>Motion access is off. Turn it on in iPhone Settings, or tap here to type steps.</T>}
        </Pressable>

        <Pressable onPress={() => router.navigate('/lifts')} style={{ backgroundColor: t.card, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: t.line, gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <T size={17} weight="700">Workout</T>
            <T mute>{workout ? workout.name : 'Pick one on Lifts'}</T>
          </View>
          {lifts.length ? lifts.map(l => (
            <View key={l.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T>{l.name}</T>
              <T weight="700" color={l.hitThisWeek ? t.ok : t.ink}>{l.hitThisWeek ? 'Hit ✓' : targetText(l, g.unit)}</T>
            </View>
          )) : <T size={14} mute>{workout ? `No exercises in ${workout.name} yet.` : 'Start any of your workouts from the Lifts tab.'}</T>}
        </Pressable>

        <Pressable onPress={() => router.navigate('/profile')} style={{ backgroundColor: t.card, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: t.line, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <T size={17} weight="700">Weight</T>
          <T>
            <T size={22} weight="800">{avg != null ? round1(avg) : '–'}</T>
            <T mute> {g.unit} avg</T>
            {rate != null ? <T weight="700" color={rate > 0 ? t.protein : t.carbs}>  {rate > 0 ? '+' : ''}{round1(rate)}/wk</T> : null}
          </T>
        </Pressable>
        </>)}
      </ScrollView>
    </View>
  );
}
