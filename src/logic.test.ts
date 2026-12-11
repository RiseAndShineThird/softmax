// Run with: npm test   (uses Node's built-in test runner, nothing to install)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  newLift, logSet, rollLift, isStalled, switchToWeight, weekOf, addDays,
  totals, weeklyRate, weeklyRows, stepsLine, blankState, type Point,
} from './logic.ts';

const MON = '2026-12-07';
const bench = () => newLift({ name: 'Bench', group: 'chest', mode: 'reps', weight: 135, reps: 6, increment: 1 }, MON);

test('weeks start on Monday', () => {
  assert.equal(weekOf('2026-12-13'), MON); // Sunday
  assert.equal(weekOf(MON), MON);
  assert.equal(weekOf('2026-12-14'), '2026-12-14');
});

test('target goes up only after it is hit', () => {
  let l = bench();
  l = rollLift(l, addDays(MON, 7));
  assert.equal(l.target, 6, 'no blind increase on an untouched week');
  l = logSet(l, addDays(MON, 8), 135, 6).lift;
  assert.equal(l.hitThisWeek, true);
  l = rollLift(l, addDays(MON, 14));
  assert.equal(l.target, 7, 'hit last week, so +1 rep');
});

test('beating the target mid-week raises it to what was done', () => {
  const r = logSet(bench(), MON, 135, 9);
  assert.equal(r.hit, true);
  assert.equal(r.lift.target, 9);
  assert.equal(rollLift(r.lift, addDays(MON, 7)).target, 10);
});

test('a miss keeps the target and counts toward a stall', () => {
  let l = bench();
  for (let w = 0; w < 3; w++) {
    l = logSet(l, addDays(MON, w * 7), 135, 5).lift;
    assert.equal(l.target, 6);
  }
  l = rollLift(l, addDays(MON, 21));
  assert.equal(l.missedWeeks, 3);
  assert.equal(isStalled(l), true);
  const s = switchToWeight(l, 'lb');
  assert.equal(s.mode, 'weight');
  assert.equal(s.target, 140);
  assert.equal(s.reps, 6);
});

test('weight mode needs both weight and reps', () => {
  const l = newLift({ name: 'Squat', group: 'legs', mode: 'weight', weight: 185, reps: 5, increment: 5 }, MON);
  assert.equal(logSet(l, MON, 185, 4).hit, false);
  const r = logSet(l, MON, 190, 5);
  assert.equal(r.hit, true);
  assert.equal(r.lift.target, 190);
});

test('food totals scale by servings', () => {
  const t = totals({ steps: 0, log: [{ id: 'a', meal: 'Lunch', servings: 1.5, name: 'x', serving: '4 oz', cal: 200, protein: 30, carbs: 0, fat: 8 }] });
  assert.deepEqual(t, { cal: 300, protein: 45, carbs: 0, fat: 12 });
});

test('weekly rate and rows', () => {
  const pts: Point[] = [];
  for (let i = 13; i >= 0; i--) pts.push({ date: addDays(MON, -i), value: i >= 7 ? 200 : 199 });
  assert.equal(weeklyRate(pts, MON), -1);
  const rows = weeklyRows(pts);
  assert.equal(rows[0].week, MON);
  assert.equal(rows[0].raw, 199);
});

test('steps line', () => {
  const g = blankState().goals;
  assert.match(stepsLine(10000, g), /Goal done/);
  assert.equal(stepsLine(5440, g), '4,560 steps to go: about 2.4 mi.');
});

import { recentFoods, lastMealDay, copyMeal, updateEntry, removeEntry, type Entry } from './logic.ts';
const e = (name: string, meal: Entry['meal'] = 'Lunch', servings = 1): Entry =>
  ({ id: name + Math.random(), meal, servings, name, serving: '1', cal: 100, protein: 10, carbs: 10, fat: 1 });

test('recent foods: newest first, no repeats', () => {
  const s = blankState();
  s.days[addDays(MON, -1)] = { steps: 0, log: [e('Oats'), e('Rice')] };
  s.days[MON] = { steps: 0, log: [e('Rice'), e('Eggs')] };
  assert.deepEqual(recentFoods(s).map(f => f.name), ['Eggs', 'Rice', 'Oats']);
});

test('copy a meal from the last day it was logged', () => {
  let s = blankState();
  s.days[addDays(MON, -2)] = { steps: 0, log: [e('Oats', 'Breakfast'), e('Whey', 'Breakfast'), e('Rice', 'Lunch')] };
  const from = lastMealDay(s, MON, 'Breakfast');
  assert.equal(from, addDays(MON, -2));
  s = copyMeal(s, from!, MON, 'Breakfast');
  assert.deepEqual(s.days[MON].log.map(x => x.name), ['Oats', 'Whey']);
  assert.equal(lastMealDay(s, MON, 'Dinner'), null);
});

test('edit servings and meal, then remove', () => {
  let s = blankState();
  const x = e('Rice');
  s.days[MON] = { steps: 0, log: [x] };
  s = updateEntry(s, MON, x.id, { servings: 2, meal: 'Dinner' });
  assert.equal(s.days[MON].log[0].servings, 2);
  assert.equal(s.days[MON].log[0].meal, 'Dinner');
  s = removeEntry(s, MON, x.id);
  assert.equal(s.days[MON].log.length, 0);
});

import { foodStreak, sundayWeek } from './logic.ts';
test('streak counts back from today, or yesterday if today is empty', () => {
  const s = blankState();
  for (const i of [1, 2, 3, 5]) s.days[addDays(MON, -i)] = { steps: 0, log: [e('Oats')] };
  assert.equal(foodStreak(s, MON), 3);
  s.days[MON] = { steps: 0, log: [e('Rice')] };
  assert.equal(foodStreak(s, MON), 4);
  assert.equal(foodStreak(blankState(), MON), 0);
});
test('week strip runs Sunday to Saturday', () => {
  const w = sundayWeek('2026-12-09');
  assert.equal(w[0], '2026-12-06');
  assert.equal(w[6], '2026-12-12');
});

import { groupsForDay, toggleDayOption, isRestDay, migrateGroup } from './logic.ts';
test('split day options', () => {
  assert.deepEqual(groupsForDay(['upper']), ['chest', 'back', 'shoulders', 'arms']);
  assert.deepEqual(groupsForDay(['lower', 'accessory']), ['legs', 'accessory']);
  assert.equal(groupsForDay(['full body']).length, 5);
  assert.deepEqual(groupsForDay(['rest']), []);
  assert.deepEqual(toggleDayOption(['chest', 'back'], 'rest'), ['rest']);
  assert.deepEqual(toggleDayOption(['rest'], 'legs'), ['legs']);
  assert.deepEqual(toggleDayOption(['legs'], 'legs'), []);
  assert.equal(isRestDay([]), true);
  assert.equal(migrateGroup('core'), 'accessory');
});
