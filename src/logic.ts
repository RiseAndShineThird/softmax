// Pure app logic: no React, no phone APIs. Everything here is tested in logic.test.ts.

export type Unit = 'lb' | 'kg';
export type Meal = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
export const MEALS: Meal[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
/** What a single lift works. */
export const GROUPS = ['chest', 'back', 'shoulders', 'arms', 'legs', 'accessory'] as const;
export type Group = (typeof GROUPS)[number];
/** What a day of the split can be: a lift group, a broader day type, or rest. */
export const DAY_OPTIONS = [...GROUPS, 'upper', 'lower', 'full body', 'rest'] as const;
export type DayOption = (typeof DAY_OPTIONS)[number];
const EXPANDS: Partial<Record<DayOption, Group[]>> = {
  upper: ['chest', 'back', 'shoulders', 'arms'],
  lower: ['legs'],
  'full body': ['chest', 'back', 'shoulders', 'arms', 'legs'],
};
/** Lift groups trained on a day: "upper" means chest, back, shoulders and arms, and so on. */
export function groupsForDay(day: DayOption[]): Group[] {
  const out = new Set<Group>();
  for (const o of day) {
    if (o === 'rest') continue;
    for (const g of EXPANDS[o] ?? [o as Group]) out.add(g);
  }
  return [...out];
}
/** Pick or unpick an option for a day. Rest is on its own: choosing it clears the rest, and choosing anything else clears rest. */
export function toggleDayOption(day: DayOption[], o: DayOption): DayOption[] {
  if (day.includes(o)) return day.filter(x => x !== o);
  if (o === 'rest') return ['rest'];
  return [...day.filter(x => x !== 'rest'), o];
}
export const isRestDay = (day: DayOption[]) => day.length === 0 || day.includes('rest');
/** Older saves used "core"; it is now "accessory". */
export const migrateGroup = (g: string) => (g === 'core' ? 'accessory' : g);
export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** A food as it appears in a list: values are for ONE serving. */
export interface Food {
  name: string;
  serving: string;
  cal: number;
  protein: number;
  carbs: number;
  fat: number;
  barcode?: string;
}
export interface Entry extends Food {
  id: string;
  meal: Meal;
  servings: number;
}
export interface Day {
  log: Entry[];
  steps: number;
  /** true when steps were typed in by hand, so the phone's count doesn't overwrite them */
  stepsManual?: boolean;
}
export interface LiftSet {
  date: string;
  weight: number;
  reps: number;
}
export interface Lift {
  id: string;
  name: string;
  group: Group;
  /** 'reps': weight stays, target reps climb. 'weight': reps stay, target weight climbs. */
  mode: 'reps' | 'weight';
  weight: number;
  reps: number;
  /** reps the lift started at; used when switching from reps to weight progression */
  baseReps: number;
  target: number;
  increment: number;
  week: string;
  hitThisWeek: boolean;
  triedThisWeek: boolean;
  missedWeeks: number;
  sets: LiftSet[];
}
export interface Goals {
  cal: number;
  protein: number;
  carbs: number;
  fat: number;
  steps: number;
  kcalPerStep: number;
  stepsPerMile: number;
  unit: Unit;
}
export interface State {
  version: 1;
  goals: Goals;
  /** index 0 = Monday */
  schedule: DayOption[][];
  myFoods: Food[];
  days: Record<string, Day>;
  lifts: Record<string, Lift>;
  weights: Record<string, number>;
}

export const blankState = (): State => ({
  version: 1,
  goals: {
    cal: 2600, protein: 180, carbs: 290, fat: 80,
    steps: 10000, kcalPerStep: 0.05, stepsPerMile: 1900,
    unit: 'lb',
  },
  schedule: [['chest', 'shoulders'], ['back', 'arms'], ['legs'], [], ['chest', 'shoulders'], ['back', 'arms'], ['legs']],
  myFoods: [],
  days: {},
  lifts: {},
  weights: {},
});

// ---------- dates (always local time, as YYYY-MM-DD) ----------
const pad = (n: number) => String(n).padStart(2, '0');
export const fmtDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDate = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const today = () => fmtDate(new Date());
export const addDays = (s: string, n: number) => {
  const d = parseDate(s);
  d.setDate(d.getDate() + n);
  return fmtDate(d);
};
/** Monday of the week containing s */
export const weekOf = (s: string) => {
  const d = parseDate(s);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return fmtDate(d);
};
/** 0 = Monday … 6 = Sunday */
export const weekdayIndex = (s: string) => (parseDate(s).getDay() + 6) % 7;

export const newId = () => Math.random().toString(36).slice(2, 10);
export const round1 = (n: number) => Math.round(n * 10) / 10;

// ---------- food ----------
export const getDay = (s: State, date: string): Day => s.days[date] ?? { log: [], steps: 0 };

export function totals(day: Day) {
  const t = { cal: 0, protein: 0, carbs: 0, fat: 0 };
  for (const e of day.log) {
    t.cal += e.cal * e.servings;
    t.protein += e.protein * e.servings;
    t.carbs += e.carbs * e.servings;
    t.fat += e.fat * e.servings;
  }
  return t;
}

// ---------- progressive overload ----------
/** What the user is aiming for this week, e.g. "135 lb × 8". */
export const targetText = (l: Lift, u: Unit) =>
  l.mode === 'reps' ? `${l.weight} ${u} × ${l.target}` : `${l.target} ${u} × ${l.reps}`;
export const nextTargetText = (l: Lift, u: Unit) =>
  l.mode === 'reps' ? `${l.weight} ${u} × ${l.target + l.increment}` : `${l.target + l.increment} ${u} × ${l.reps}`;

export function isHit(l: Lift, weight: number, reps: number) {
  return l.mode === 'reps' ? weight >= l.weight && reps >= l.target : weight >= l.target && reps >= l.reps;
}

/**
 * Move a lift into the week containing `date`.
 * The target only climbs if it was hit last week. No blind weekly increase.
 * Weeks where the lift was tried but not hit count toward a stall.
 */
export function rollLift(l: Lift, date: string): Lift {
  const wk = weekOf(date);
  if (l.week === wk) return l;
  const out = { ...l, week: wk, hitThisWeek: false, triedThisWeek: false };
  if (l.hitThisWeek) {
    out.target = l.target + l.increment;
    out.missedWeeks = 0;
  } else if (l.triedThisWeek) {
    out.missedWeeks = l.missedWeeks + 1;
  }
  return out;
}

/** Record a set. Beating the target mid-week raises this week's target to what was done. */
export function logSet(l: Lift, date: string, weight: number, reps: number): { lift: Lift; hit: boolean } {
  const out = rollLift(l, date);
  const hit = isHit(out, weight, reps);
  const lift: Lift = { ...out, triedThisWeek: true, sets: [...out.sets, { date, weight, reps }].slice(-200) };
  if (hit) {
    lift.hitThisWeek = true;
    if (lift.mode === 'reps' && reps > lift.target) lift.target = reps;
    if (lift.mode === 'weight' && weight > lift.target) lift.target = weight;
  }
  return { lift, hit };
}

export const STALL_WEEKS = 3;
export const isStalled = (l: Lift) => l.mode === 'reps' && l.missedWeeks >= STALL_WEEKS;

/** Stalled on reps: keep the starting reps, add 2.5 per side (5 lb total; 2.5 kg total in kg). */
export function switchToWeight(l: Lift, u: Unit): Lift {
  const jump = u === 'lb' ? 5 : 2.5;
  return { ...l, mode: 'weight', reps: l.baseReps, target: l.weight + jump, missedWeeks: 0, hitThisWeek: false };
}

export function newLift(p: { name: string; group: Group; mode: 'reps' | 'weight'; weight: number; reps: number; increment: number }, date: string): Lift {
  return {
    id: newId(), name: p.name, group: p.group, mode: p.mode,
    weight: p.weight, reps: p.reps, baseReps: p.reps,
    target: p.mode === 'reps' ? p.reps : p.weight,
    increment: p.increment, week: weekOf(date),
    hitThisWeek: false, triedThisWeek: false, missedWeeks: 0, sets: [],
  };
}

// ---------- body weight ----------
export type Point = { date: string; value: number };
export const weightSeries = (s: State): Point[] =>
  Object.keys(s.weights).sort().map(date => ({ date, value: s.weights[date] }));

export function avgBetween(pts: Point[], from: string, to: string): number | null {
  const x = pts.filter(p => p.date >= from && p.date <= to);
  return x.length ? x.reduce((a, p) => a + p.value, 0) / x.length : null;
}
/** 7-day average ending on each weigh-in */
export const rollingAverage = (pts: Point[]): Point[] =>
  pts.map(p => ({ date: p.date, value: avgBetween(pts, addDays(p.date, -6), p.date)! }));

/** Change per week: last 7 days' average minus the 7 days before. */
export function weeklyRate(pts: Point[], date: string): number | null {
  const a = avgBetween(pts, addDays(date, -6), date);
  const b = avgBetween(pts, addDays(date, -13), addDays(date, -7));
  return a != null && b != null ? a - b : null;
}

export interface WeekRow { week: string; average: number; raw: number; change: number | null }
/** Newest first. raw = the last weigh-in of that week. */
export function weeklyRows(pts: Point[]): WeekRow[] {
  const by: Record<string, Point[]> = {};
  for (const p of pts) (by[weekOf(p.date)] ??= []).push(p);
  const weeks = Object.keys(by).sort();
  const rows = weeks.map((week, i) => {
    const ps = by[week];
    const average = ps.reduce((a, p) => a + p.value, 0) / ps.length;
    const prev = i > 0 ? by[weeks[i - 1]] : null;
    const prevAvg = prev ? prev.reduce((a, p) => a + p.value, 0) / prev.length : null;
    return { week, average, raw: ps[ps.length - 1].value, change: prevAvg == null ? null : average - prevAvg };
  });
  return rows.reverse();
}

// ---------- steps ----------
export function stepsLine(steps: number, g: Goals): string {
  const left = g.steps - steps;
  if (left <= 0) return `Goal done. ${Math.round(-left).toLocaleString()} steps past it.`;
  // A real nearby landmark ("like walking to Best Buy and back") comes later, from location.
  return `${Math.round(left).toLocaleString()} steps to go: about ${round1(left / g.stepsPerMile)} mi.`;
}

// ---------- faster logging ----------
const foodKey = (f: Food) => `${f.name}|${f.serving}`;
const toFood = (e: Entry): Food => {
  const f: Food = { name: e.name, serving: e.serving, cal: e.cal, protein: e.protein, carbs: e.carbs, fat: e.fat };
  if (e.barcode) f.barcode = e.barcode;
  return f;
};

/** Foods logged most recently, newest first, no repeats. */
export function recentFoods(s: State, limit = 12): Food[] {
  const seen = new Set<string>();
  const out: Food[] = [];
  for (const d of Object.keys(s.days).sort().reverse()) {
    const log = s.days[d].log;
    for (let i = log.length - 1; i >= 0; i--) {
      const k = foodKey(log[i]);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(toFood(log[i]));
      if (out.length >= limit) return out;
    }
  }
  return out;
}

/** The closest earlier day that has something logged for this meal (looks back up to 14 days). */
export function lastMealDay(s: State, date: string, meal: Meal): string | null {
  for (let i = 1; i <= 14; i++) {
    const d = addDays(date, -i);
    if (s.days[d]?.log.some(e => e.meal === meal)) return d;
  }
  return null;
}

/** Copy every entry of one meal from one day onto another (new ids, same servings). */
export function copyMeal(s: State, from: string, to: string, meal: Meal): State {
  const src = getDay(s, from).log.filter(e => e.meal === meal);
  if (!src.length) return s;
  const day = getDay(s, to);
  const copies = src.map(e => ({ ...e, id: newId() }));
  return { ...s, days: { ...s.days, [to]: { ...day, log: [...day.log, ...copies] } } };
}

/** Change an entry's servings and/or meal. */
export function updateEntry(s: State, date: string, id: string, patch: { servings?: number; meal?: Meal }): State {
  const day = getDay(s, date);
  return { ...s, days: { ...s.days, [date]: { ...day, log: day.log.map(e => (e.id === id ? { ...e, ...patch } : e)) } } };
}

export function removeEntry(s: State, date: string, id: string): State {
  const day = getDay(s, date);
  return { ...s, days: { ...s.days, [date]: { ...day, log: day.log.filter(e => e.id !== id) } } };
}

/** Days in a row with at least one food logged, ending today (or yesterday, if today is still empty). */
export function foodStreak(s: State, date: string): number {
  const logged = (d: string) => (s.days[d]?.log.length ?? 0) > 0;
  let d = logged(date) ? date : addDays(date, -1);
  let n = 0;
  while (logged(d) && n < 3650) { n++; d = addDays(d, -1); }
  return n;
}

/** The 7 days (Sunday to Saturday) of the week containing `date`. */
export function sundayWeek(date: string): string[] {
  const start = addDays(date, -parseDate(date).getDay());
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}
