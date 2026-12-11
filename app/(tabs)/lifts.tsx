import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../../src/store';
import { LiftCard } from '../../src/LiftCard';
import { DAY_NAMES, liftsOf, today, weekdayIndex, workoutOn } from '../../src/logic';
import { Button, Card, Empty, Row, Screen, Spread, T, useTheme } from '../../src/ui';

/** Lifts: today's workout to log, the workouts you've made, and which one goes on each day. */
export default function Lifts() {
  const t = useTheme();
  const { state, update } = useStore();
  const [openDay, setOpenDay] = useState<number | null>(null);
  const d = today();
  const todays = workoutOn(state, d);
  const workouts = Object.values(state.workouts);

  /** One workout per day; tapping the chosen one again makes it a rest day. */
  const choose = (day: number, workoutId: string) =>
    update(s => {
      const schedule = [...s.schedule];
      schedule[day] = schedule[day] === workoutId ? null : workoutId;
      return { ...s, schedule };
    });

  return (
    <Screen>
      {/* today */}
      <View style={{ gap: 2 }}>
        <T size={13} mute>{DAY_NAMES[weekdayIndex(d)]}</T>
        <T size={24} weight="800">{todays ? todays.name : 'Rest day'}</T>
      </View>
      {todays ? (
        liftsOf(state, todays).length
          ? liftsOf(state, todays).map(l => <LiftCard key={l.id} lift={l} />)
          : <Empty>No exercises in {todays.name} yet.</Empty>
      ) : null}

      {/* the user's own workouts */}
      <Spread>
        <T size={17} weight="700">Your workouts</T>
        <Button kind="accent" title="New workout" onPress={() => router.push('/workout')} />
      </Spread>
      {workouts.length === 0 ? (
        <Empty>Make a workout like "Push day" and add the exercises you do on it.</Empty>
      ) : (
        <Card style={{ paddingVertical: 4 }}>
          {workouts.map((w, i) => (
            <Pressable key={w.id} onPress={() => router.push({ pathname: '/workout', params: { id: w.id } })}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
              <View style={{ flex: 1 }}>
                <T weight="700">{w.name}</T>
                <T size={13} mute numberOfLines={1}>
                  {w.liftIds.length ? liftsOf(state, w).map(l => l.name).join(', ') : 'No exercises yet'}
                </T>
              </View>
              <T mute>›</T>
            </Pressable>
          ))}
        </Card>
      )}

      {/* weekly split: a day with no workout is a rest day */}
      <Card style={{ paddingVertical: 8 }}>
        <T size={17} weight="700" style={{ paddingTop: 6, paddingBottom: 4 }}>Weekly split</T>
        {DAY_NAMES.map((name, i) => {
          const w = state.schedule[i] ? state.workouts[state.schedule[i]!] : undefined;
          const open = openDay === i;
          return (
            <View key={name} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: t.line }}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpenDay(open ? null : i)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}>
                <T weight="700" style={{ width: 44 }}>{name}</T>
                <T mute={!w} style={{ flex: 1 }}>{w ? w.name : 'Rest'}</T>
                <T mute style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}>›</T>
              </Pressable>
              {open && (
                <Row gap={8} style={{ paddingLeft: 56, paddingBottom: 14 }}>
                  {workouts.length === 0 && <T size={14} mute>Make a workout first.</T>}
                  {workouts.map(x => {
                    const on = x.id === state.schedule[i];
                    return (
                      <Pressable key={x.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => choose(i, x.id)}
                        style={{ minHeight: 38, paddingHorizontal: 14, borderRadius: 999, justifyContent: 'center', borderWidth: 1, borderColor: on ? t.acc : t.line, backgroundColor: on ? t.acc : 'transparent' }}>
                        <T size={15} color={on ? '#fff' : t.ink}>{x.name}</T>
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
