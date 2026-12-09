import React, { useState } from 'react';
import type { Food } from './logic';
import { round1 } from './logic';
import { Button, Card, Field, Row, T, fmt, toNum } from './ui';

/** Shows one food's values and asks how many servings. */
export function FoodConfirm({ food, onAdd, onBack }: { food: Food; onAdd: (servings: number) => void; onBack: () => void }) {
  const [q, setQ] = useState('1');
  const n = toNum(q);
  const k = n > 0 ? n : 1;
  return (
    <Card>
      <T size={19} weight="800">{food.name}</T>
      <T mute size={14}>Per {food.serving}: {fmt(food.cal)} kcal · P {food.protein} · C {food.carbs} · F {food.fat}</T>
      <Field label="Servings" value={q} onChangeText={setQ} keyboardType="decimal-pad" />
      <T>Adds {fmt(food.cal * k)} kcal · P {round1(food.protein * k)} · C {round1(food.carbs * k)} · F {round1(food.fat * k)}</T>
      <Row>
        <Button kind="accent" title="Add" disabled={!(n > 0)} onPress={() => onAdd(n)} />
        <Button kind="ghost" title="Back" onPress={onBack} />
      </Row>
    </Card>
  );
}
