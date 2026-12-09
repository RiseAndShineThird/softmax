import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../../src/store';
import { LiftCard } from '../../src/LiftCard';
import { DAY_NAMES, GROUPS, type Group } from '../../src/logic';
import { Button, Card, Chip, Empty, Row, Screen, Spread, T } from '../../src/ui';

export default function Lifts() {
  const { state, update } = useStore();
  const lifts = Object.values(state.lifts);

  const toggle = (day: number, g: Group) =>
    update(s => {
      const schedule = s.schedule.map(x => [...x]);
      schedule[day] = schedule[day].includes(g) ? schedule[day].filter(x => x !== g) : [...schedule[day], g];
      return { ...s, schedule };
    });

  return (
    <Screen>
      <Spread>
        <T size={13} mute style={{ flex: 1 }}>Targets only go up after you hit them. If you beat a target mid-week, it updates to what you did.</T>
        <Button kind="accent" title="Add lift" onPress={() => router.push('/lift')} />
      </Spread>
      {lifts.length === 0 ? <Empty>No lifts yet. Add your first one.</Empty> : lifts.map(l => <LiftCard key={l.id} lift={l} showEdit />)}

      <Card>
        <T size={17} weight="700">Weekly split</T>
        <T size={13} mute>Tap a muscle group to put it on that day. Lifts for today's groups show on the Today tab.</T>
        {DAY_NAMES.map((name, i) => (
          <View key={name} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', paddingTop: 6 }}>
            <T weight="700" style={{ width: 40, paddingTop: 6 }}>{name}</T>
            <Row gap={6} style={{ flex: 1 }}>
              {GROUPS.map(g => <Chip key={g} label={g} on={state.schedule[i]?.includes(g)} onPress={() => toggle(i, g)} />)}
            </Row>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
