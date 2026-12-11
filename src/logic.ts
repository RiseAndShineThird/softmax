// Pure app logic: no React, no phone APIs. Everything here is tested in logic.test.ts.

export type Unit = 'lb' | 'kg';
export type Meal = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
export const MEALS: Meal[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
/**
 * A workout is something the user defines, like "Push day", made of their own exercises.
 * The weekly split puts one workout (or nothing, meaning rest) on each day.
 */
export interface SessionSet { weight: number; reps: number; done: boolean }
export interface SessionEntry { liftId: string; sets: SessionSet[] }
/** One time through a workout at the gym. */
export interface Session {
  id: string;
  workoutId: string;
  name: string;
  date: string;
  startedAt: number;
  endedAt?: number;
  entries: SessionEntry[];
}

export interface Workout {
  id: string;
  name: string;
  liftIds: string[];
}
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
  /** Older saves had a muscle group here; it is no longer used. */
  group?: string;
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
  /** Body goal and profile (optional until first-time setup asks for them) */
  goal?: 'lose' | 'maintain' | 'gain';
  /** in the user's unit */
  goalWeight?: number;
  /** target change per week, in the user's unit, always positive */
  rate?: number;
  /** always stored in inches */
  height?: number;
}
export interface State {
  version: 1;
  goals: Goals;
  workouts: Record<string, Workout>;
  /** Weekly split (on the back burner, not shown): index 0 = Monday; a workout id, or null for rest */
  schedule: (string | null)[];
  /** Finished workouts, newest last */
  sessions: Session[];
  /** The workout in progress, if any (kept when the app closes) */
  active: Session | null;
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
  workouts: {},
  schedule: [null, null, null, null, null, null, null],
  sessions: [],
  active: null,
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

export function newLift(p: { name: string; mode: 'reps' | 'weight'; weight: number; reps: number; increment: number }, date: string): Lift {
  return {
    id: newId(), name: p.name, mode: p.mode,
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

// ---------- profile ----------
/** The last 7 days ending on `end`, oldest first, with each day's steps. */
export const weekSteps = (s: State, end: string) =>
  Array.from({ length: 7 }, (_, i) => { const date = addDays(end, i - 6); return { date, steps: getDay(s, date).steps }; });

/** 80 → 6' 8"  (or 203 cm when the app is in kg) */
export function heightText(inches: number | undefined, unit: Unit): string {
  if (!(inches && inches > 0)) return 'Not set';
  if (unit === 'kg') return `${Math.round(inches * 2.54)} cm`;
  const ft = Math.floor(Math.round(inches) / 12);
  return `${ft}' ${Math.round(inches) - ft * 12}"`;
}

/** Latest weigh-in, or null */
export const latestWeight = (s: State): Point | null => { const p = weightSeries(s); return p.length ? p[p.length - 1] : null; };

/** "9.5 lb to goal" / "At your goal" / null when no goal weight is set */
export function toGoalText(s: State): string | null {
  const g = s.goals, w = latestWeight(s);
  if (!w || !g.goalWeight || g.goal === 'maintain') return null;
  const left = Math.abs(w.value - g.goalWeight);
  return left < 0.5 ? 'At your goal' : `${round1(left)} ${g.unit} to goal`;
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

// ---------- workouts and the weekly split ----------
export function workoutOn(s: State, date: string): Workout | null {
  const id = s.schedule[weekdayIndex(date)];
  return id ? s.workouts[id] ?? null : null;
}
export const liftsOf = (s: State, w: Workout | null): Lift[] =>
  w ? w.liftIds.map(id => s.lifts[id]).filter(Boolean) : [];

/** Delete a lift everywhere it appears. */
export function removeLift(s: State, id: string): State {
  const lifts = { ...s.lifts };
  delete lifts[id];
  const workouts = Object.fromEntries(Object.entries(s.workouts).map(([k, w]) => [k, { ...w, liftIds: w.liftIds.filter(x => x !== id) }]));
  return { ...s, lifts, workouts };
}
/** Delete a workout and clear it from the split (those days become rest). Its lifts stay. */
export function removeWorkout(s: State, id: string): State {
  const workouts = { ...s.workouts };
  delete workouts[id];
  return { ...s, workouts, schedule: s.schedule.map(x => (x === id ? null : x)) };
}

/**
 * Older saves planned days by muscle group (["chest","shoulders"]). Those labels had no exercises behind them,
 * so they are dropped rather than turned into workouts: people build their own.
 */
export function migrateSplit(saved: any): Pick<State, 'workouts' | 'schedule'> {
  const workouts = saved.workouts ?? {};
  const old = Array.isArray(saved.schedule) && saved.schedule.some((d: unknown) => Array.isArray(d));
  const schedule = old || !Array.isArray(saved.schedule) ? [null, null, null, null, null, null, null] : saved.schedule;
  return { workouts, schedule };
}

// ---------- live workouts (Strong-style) ----------
export const DEFAULT_SETS = 3;

/** The sets from the last finished workout that included this lift. */
export function previousSets(s: State, liftId: string): SessionSet[] {
  for (let i = s.sessions.length - 1; i >= 0; i--) {
    const e = s.sessions[i].entries.find(x => x.liftId === liftId);
    if (e) return e.sets.filter(x => x.done);
  }
  return [];
}

/** Each set starts filled with this week's target, the softmax twist on Strong's "last time" values. */
export function targetSet(l: Lift): SessionSet {
  return l.mode === 'reps' ? { weight: l.weight, reps: l.target, done: false } : { weight: l.target, reps: l.reps, done: false };
}

export function startSession(s: State, workoutId: string, now: number, date: string): State {
  const w = s.workouts[workoutId];
  if (!w) return s;
  const entries = liftsOf(s, w).map(l => {
    const prev = previousSets(s, l.id).length;
    const n = prev || DEFAULT_SETS;
    return { liftId: l.id, sets: Array.from({ length: n }, () => targetSet(rollLift(l, date))) };
  });
  return { ...s, active: { id: newId(), workoutId, name: w.name, date, startedAt: now, entries } };
}

export interface FinishResult { state: State; hits: { name: string; next: string }[]; doneSets: number }

/** Save the workout: every ticked set counts toward progressive overload, then it goes into history. */
export function finishSession(s: State, now: number): FinishResult {
  const a = s.active;
  if (!a) return { state: s, hits: [], doneSets: 0 };
  const lifts = { ...s.lifts };
  const hits: { name: string; next: string }[] = [];
  let doneSets = 0;
  for (const e of a.entries) {
    let l = lifts[e.liftId];
    if (!l) continue;
    const wasHit = rollLift(l, a.date).hitThisWeek;
    for (const set of e.sets) {
      if (!set.done) continue;
      doneSets++;
      l = logSet(l, a.date, set.weight, set.reps).lift;
    }
    lifts[l.id] = l;
    if (l.hitThisWeek && !wasHit) hits.push({ name: l.name, next: nextTargetText(l, s.goals.unit) });
  }
  const session: Session = { ...a, endedAt: now, entries: a.entries.map(e => ({ ...e, sets: e.sets.filter(x => x.done) })).filter(e => e.sets.length) };
  const sessions = doneSets ? [...s.sessions, session].slice(-500) : s.sessions;
  return { state: { ...s, lifts, sessions, active: null }, hits, doneSets };
}

/**
 * The workout you probably want today, learned from habit: the one you did on this weekday
 * in each of the last two weeks it was done on this weekday (or the only one, if it's all we have).
 */
export function suggestedWorkout(s: State, date: string): Workout | null {
  const wd = weekdayIndex(date);
  const recent = s.sessions.filter(x => weekdayIndex(x.date) === wd && x.date < date && x.date >= addDays(date, -28)).slice(-2);
  if (!recent.length) return null;
  const id = recent[recent.length - 1].workoutId;
  if (recent.length === 2 && recent[0].workoutId !== id) return null;
  return s.workouts[id] ?? null;
}

export const minutesOf = (x: Session) => Math.max(1, Math.round(((x.endedAt ?? Date.now()) - x.startedAt) / 60000));
