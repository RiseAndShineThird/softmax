import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../../src/store';
import { LiftCard } from '../../src/LiftCard';
import { DAY_NAMES, DAY_OPTIONS, isRestDay, toggleDayOption, type DayOption } from '../../src/logic';
import { Button, Card, Empty, Row, Screen, Spread, T, useTheme } from '../../src/ui';

export default function Lifts() {
  const t = useTheme();
  const { state, update } = useStore();
  const [openDay, setOpenDay] = useState<number | null>(null);
  const lifts = Object.values(state.lifts);

  const toggle = (day: number, o: DayOption) =>
    update(s => {
      const schedule = s.schedule.map(x => [...x]);
      schedule[day] = toggleDayOption(schedule[day] ?? [], o);
      return { ...s, schedule };
    });

  return (
    <Screen>
      <Spread>
        <T size={22} weight="800">Lifts</T>
        <Button kind="accent" title="Add lift" onPress={() => router.push('/lift')} />
      </Spread>
      {lifts.length === 0 ? <Empty>No lifts yet. Add your first one.</Empty> : lifts.map(l => <LiftCard key={l.id} lift={l} showEdit />)}

      {/* Weekly split: one calm row per day; tap a day to choose its muscle groups. */}
      <Card style={{ paddingVertical: 8 }}>
        <T size={17} weight="700" style={{ paddingTop: 6, paddingBottom: 4 }}>Weekly split</T>
        {DAY_NAMES.map((name, i) => {
          const groups = state.schedule[i] ?? [];
          const open = openDay === i;
          return (
            <View key={name} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpenDay(open ? null : i)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}>
                <T weight="700" style={{ width: 44 }}>{name}</T>
                <T mute={isRestDay(groups)} style={{ flex: 1, textTransform: 'capitalize' }}>{isRestDay(groups) ? 'Rest' : groups.join(' · ')}</T>
                <T mute style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}>›</T>
              </Pressable>
              {open && (
                <Row gap={8} style={{ paddingLeft: 56, paddingBottom: 14 }}>
                  {DAY_OPTIONS.map(g => {
                    const on = groups.includes(g);
                    return (
                      <Pressable key={g} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => toggle(i, g)}
                        style={{ minHeight: 38, paddingHorizontal: 14, borderRadius: 999, justifyContent: 'center', borderWidth: 1, borderColor: on ? t.acc : t.line, backgroundColor: on ? t.acc : 'transparent' }}>
                        <T size={15} color={on ? '#fff' : t.ink} style={{ textTransform: 'capitalize' }}>{g}</T>
                      </Pressable>
                    );
                  })}
                </Row>
              )}
            </View>
          );
        })}
      </Card>
    </Screen>
  );
}
