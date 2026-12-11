import React from 'react';
import { View } from 'react-native';
import { parseDate } from './logic';
import { T, fmt, useTheme } from './ui';

/** Seven rounded bars, one per day, filled up to that day's steps. Today has a dot under it. */
export function StepsChart({ days, goal, today }: { days: { date: string; steps: number }[]; goal: number; today: string }) {
  const t = useTheme();
  const H = 170;
  // round the top up to a tidy number so the labels read 0 / 3,000 / 6,000 ...
  const top = Math.ceil(Math.max(goal, ...days.map(d => d.steps)) / 2000) * 2000;
  const ticks = [1, 0.75, 0.5, 0.25, 0].map(f => f * top);
  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <View style={{ height: H, justifyContent: 'space-between', alignItems: 'flex-end', width: 44 }}>
        {ticks.map(v => <T key={v} size={11} mute style={{ lineHeight: 12 }}>{fmt(v)}</T>)}
      </View>
      <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between' }}>
        {days.map(d => {
          const on = d.date === today;
          const pct = Math.min(1, d.steps / top);
          return (
            <View key={d.date} style={{ alignItems: 'center', gap: 8 }} accessibilityLabel={`${fmt(d.steps)} steps`}>
              <View style={{ height: H, width: 12, borderRadius: 6, backgroundColor: t.line, justifyContent: 'flex-end', overflow: 'hidden' }}>
                <View style={{ height: `${pct * 100}%`, borderRadius: 6, backgroundColor: d.steps >= goal ? t.ok : t.acc }} />
              </View>
              <T size={13} weight={on ? '800' : '400'} mute={!on}>{parseDate(d.date).toLocaleDateString(undefined, { weekday: 'narrow' })}</T>
              <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: on ? t.ink : 'transparent', marginTop: -4 }} />
            </View>
          );
        })}
      </View>
    </View>
  );
}
