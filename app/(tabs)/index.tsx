import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { router } from 'expo-router';
import { useStore } from '../../src/store';
import { usePhoneSteps } from '../../src/steps';
import {
  DAY_NAMES, MEALS, addDays, avgBetween, foodStreak, getDay, parseDate, round1, stepsLine, sundayWeek,
  targetText, today, totals, weekdayIndex, weeklyRate, weightSeries,
} from '../../src/logic';
import { Logo, T, fmt, useTheme } from '../../src/ui';
import { ArrowDown, Flame, Gauge, Gear, Info } from '../../src/icons';

/** Home: tells you where you stand first. The only thing it asks for is the + below. */
export default function Home() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { state, update } = useStore();
  const stepStatus = usePhoneSteps();
  const g = state.goals;
  const now = today();
  const [date, setDate] = useState(now);
  const day = getDay(state, date);
  const tot = totals(day);
  const left = g.cal - tot.cal;
  const burned = day.steps * g.kcalPerStep;
  const streak = foodStreak(state, now);

  const wi = weekdayIndex(date);
  const groups = state.schedule[wi] ?? [];
  const lifts = Object.values(state.lifts).filter(l => groups.includes(l.group));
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

      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 40, gap: 18 }}>
        {/* header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable accessibilityLabel="About the data" style={circle} onPress={() => Alert.alert('About the numbers', 'Built-in foods are typical estimates. Scanned foods come from USDA FoodData Central or Open Food Facts and can be wrong, so check them against the label. Calories burned are estimated from your steps. softmax is not medical advice.')}>
            <Info color={t.ink} />
          </Pressable>
          <Logo size={34} />
          <Pressable accessibilityLabel="Goals and settings" style={circle} onPress={() => router.push('/goals')}>
            <Gear color={t.ink} />
          </Pressable>
        </View>

        {/* week strip */}
        <View style={{ flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', borderRadius: 22, padding: 6 }}>
          {sundayWeek(date).map(d => {
            const sel = d === date, future = d > now;
            return (
              <Pressable key={d} disabled={future} onPress={() => setDate(d)} accessibilityState={{ selected: sel }}
                style={{ flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 16, backgroundColor: sel ? 'rgba(255,255,255,0.12)' : 'transparent', opacity: future ? 0.4 : 1 }}>
                <T size={15} mute={!sel}>{DAY_NAMES[weekdayIndex(d)][0]}</T>
                <T size={18} weight="700" style={{ marginTop: 6 }}>{parseDate(d).getDate()}</T>
                {d === now && !sel ? <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: t.acc, marginTop: 4 }} /> : null}
              </Pressable>
            );
          })}
        </View>

        {/* the number */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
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
            <Flame color={streak ? t.protein : t.ink} />
            <T size={20} weight="700">{streak}</T>
            <T size={13} mute>Streak</T>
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

        {/* meals, or the nudge to track */}
        {day.log.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 18, gap: 8 }}>
            <T size={30} weight="800">Track</T>
            <T mute style={{ textAlign: 'center', maxWidth: 280 }}>{date === now ? 'Log your first meal of the day.' : 'Nothing was logged this day.'}</T>
            {date === now && <View style={{ marginTop: 10 }}><ArrowDown color={t.mute} size={90} /></View>}
          </View>
        ) : (
          <Pressable onPress={() => router.navigate('/food')} style={{ backgroundColor: t.card, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: t.line, gap: 10 }}>
            <T size={17} weight="700">{date === now ? "Today's food" : 'Food'}</T>
            {MEALS.map(m => {
              const es = day.log.filter(e => e.meal === m);
              if (!es.length) return null;
              const cal = es.reduce((a, e) => a + e.cal * e.servings, 0);
              return (
                <View key={m} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <T weight="600">{m}</T>
                    <T size={13} mute numberOfLines={1}>{es.map(e => e.name).join(', ')}</T>
                  </View>
                  <T weight="700">{fmt(cal)}</T>
                </View>
              );
            })}
          </Pressable>
        )}

        {/* the rest of the day, at a glance */}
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
            <T mute>{groups.length ? groups.join(', ') : 'Rest day'}</T>
          </View>
          {lifts.length ? lifts.map(l => (
            <View key={l.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T>{l.name}</T>
              <T weight="700" color={l.hitThisWeek ? t.ok : t.ink}>{l.hitThisWeek ? 'Hit ✓' : targetText(l, g.unit)}</T>
            </View>
          )) : <T size={14} mute>{groups.length ? 'No lifts for these muscle groups yet.' : 'Recover well.'}</T>}
        </Pressable>

        <Pressable onPress={() => router.navigate('/weight')} style={{ backgroundColor: t.card, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: t.line, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <T size={17} weight="700">Weight</T>
          <T>
            <T size={22} weight="800">{avg != null ? round1(avg) : '–'}</T>
            <T mute> {g.unit} avg</T>
            {rate != null ? <T weight="700" color={rate > 0 ? t.protein : t.carbs}>  {rate > 0 ? '+' : ''}{round1(rate)}/wk</T> : null}
          </T>
        </Pressable>
      </ScrollView>
    </View>
  );
}
