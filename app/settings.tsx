import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../src/store';
import { Button, Card, Chip, Field, Screen, T, toNum } from '../src/ui';

/** The gear on the Profile tab: units, step math, and your data. */
export default function Settings() {
  const { state, update, reset } = useStore();
  const g = state.goals;
  const [kps, setKps] = useState(String(g.kcalPerStep));
  const [spm, setSpm] = useState(String(g.stepsPerMile));

  const save = () => {
    const a = toNum(kps), b = toNum(spm);
    if (!(a > 0 && b > 0)) return Alert.alert('Every number needs to be more than 0.');
    update(s => ({ ...s, goals: { ...s.goals, kcalPerStep: a, stepsPerMile: b } }));
    router.back();
  };
  const setUnit = (unit: 'lb' | 'kg') => update(s => ({ ...s, goals: { ...s.goals, unit } }));
  const clearAll = () =>
    Alert.alert('Erase everything?', 'This deletes all food, lifts, weigh-ins and goals on this phone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Erase', style: 'destructive', onPress: () => { reset(); router.back(); } },
    ]);

  return (
    <Screen>
      <Card>
        <T size={17} weight="700">Weight unit</T>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="lb" on={g.unit !== 'kg'} onPress={() => setUnit('lb')} />
          <Chip label="kg" on={g.unit === 'kg'} onPress={() => setUnit('kg')} />
        </View>
        <T size={13} mute>Changing this doesn't convert weigh-ins you've already logged.</T>
      </Card>
      <Card>
        <T size={17} weight="700">Steps</T>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Field label="Calories per step" value={kps} onChangeText={setKps} keyboardType="decimal-pad" /></View>
          <View style={{ flex: 1 }}><Field label="Steps per mile" value={spm} onChangeText={setSpm} keyboardType="number-pad" /></View>
        </View>
        <Button kind="accent" title="Save" onPress={save} />
      </Card>
      <Card>
        <T size={17} weight="700">Your data</T>
        <T size={13} mute>Everything is saved on this phone. Built-in food values are typical estimates. Scanned foods come from USDA FoodData Central or Open Food Facts and can be wrong. Calories burned are estimated from your steps. softmax is not medical advice.</T>
        <Button kind="ghost" title="Erase all data" onPress={clearAll} />
      </Card>
    </Screen>
  );
}
