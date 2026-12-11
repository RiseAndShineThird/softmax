import React, { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, TextInput, Vibration, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useStore } from '../src/store';
import { finishSession, previousSets, targetSet, targetText, type Session, type SessionSet } from '../src/logic';
import { Button, T, toNum, useTheme } from '../src/ui';

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.max(0, sec) % 60).padStart(2, '0')}`;
const REST_DEFAULT = 120;

/**
 * The live workout, Strong-style: each exercise is a small table of sets you tick off.
 * Sets start filled with this week's target; "Previous" shows what you did last time.
 * Ticking a set starts the rest timer.
 */
export default function LiveWorkout() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { state, update } = useStore();
  const a = state.active;
  const u = state.goals.unit;

  // elapsed clock
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);

  // rest timer: counts down after each ticked set
  const [restEnd, setRestEnd] = useState<number | null>(null);
  const [restLen, setRestLen] = useState(REST_DEFAULT);
  const buzzed = useRef(false);
  const restLeft = restEnd ? Math.ceil((restEnd - now) / 1000) : 0;
  useEffect(() => {
    if (restEnd && restLeft <= 0 && !buzzed.current) { buzzed.current = true; Vibration.vibrate(400); setRestEnd(null); }
  }, [restLeft, restEnd]);
  const startRest = (sec = restLen) => { buzzed.current = false; setRestEnd(Date.now() + sec * 1000); };

  if (!a) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <T mute>No workout in progress.</T>
        <Button title="Back" onPress={() => router.back()} />
      </View>
    );
  }

  const edit = (fn: (x: Session) => Session) => update(s => (s.active ? { ...s, active: fn(s.active) } : s));
  const setSet = (ei: number, si: number, patch: Partial<SessionSet>) =>
    edit(x => ({ ...x, entries: x.entries.map((e, i) => (i !== ei ? e : { ...e, sets: e.sets.map((st, j) => (j === si ? { ...st, ...patch } : st)) })) }));
  const tick = (ei: number, si: number) => {
    const st = a.entries[ei].sets[si];
    setSet(ei, si, { done: !st.done });
    if (!st.done) startRest();
  };
  const addSet = (ei: number) =>
    edit(x => ({ ...x, entries: x.entries.map((e, i) => {
      if (i !== ei) return e;
      const last = e.sets[e.sets.length - 1];
      const fresh = last ? { ...last, done: false } : targetSet(state.lifts[e.liftId]);
      return { ...e, sets: [...e.sets, fresh] };
    }) }));
  const removeSet = (ei: number) =>
    edit(x => ({ ...x, entries: x.entries.map((e, i) => (i === ei && e.sets.length > 1 ? { ...e, sets: e.sets.slice(0, -1) } : e)) }));

  const finish = () => {
    const open = a.entries.reduce((n, e) => n + e.sets.filter(s => !s.done).length, 0);
    const go = () => {
      const r = finishSession(state, Date.now());
      update(() => r.state);
      router.back();
      if (r.doneSets === 0) return;
      const lines = r.hits.length ? r.hits.map(h => `${h.name}: target hit. Next week ${h.next}.`).join('\n') : 'Saved to your history.';
      setTimeout(() => Alert.alert(r.hits.length ? 'Nice work' : 'Workout saved', lines), 300);
    };
    if (open) {
      Alert.alert('Finish workout?', `${open} set${open === 1 ? '' : 's'} not ticked. Only ticked sets are saved.`, [
        { text: 'Keep going', style: 'cancel' },
        { text: 'Finish', onPress: go },
      ]);
    } else go();
  };
  const cancel = () =>
    Alert.alert('Cancel workout?', 'Nothing from this workout will be saved.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Cancel workout', style: 'destructive', onPress: () => { update(s => ({ ...s, active: null })); router.back(); } },
    ]);

  const cell = { flex: 1, textAlign: 'center' as const };
  const input = { flex: 1, minHeight: 38, borderRadius: 8, backgroundColor: t.line, color: t.ink, fontSize: 16, fontWeight: '600' as const, textAlign: 'center' as const };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {/* header: name, running clock, finish */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: t.line }}>
        <View style={{ flex: 1 }}>
          <T size={20} weight="800" numberOfLines={1}>{a.name}</T>
          <T size={13} mute>{clock(Math.round((now - a.startedAt) / 1000))}</T>
        </View>
        <Button kind="accent" title="Finish" onPress={finish} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 22, paddingBottom: 140 }} keyboardShouldPersistTaps="handled">
        {a.entries.map((e, ei) => {
          const l = state.lifts[e.liftId];
          if (!l) return null;
          const prev = previousSets(state, l.id);
          return (
            <View key={e.liftId} style={{ gap: 8 }}>
              <View>
                <T size={18} weight="800" color={t.acc}>{l.name}</T>
                <T size={13} mute>This week: {targetText(l, u)}</T>
              </View>
              <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 4 }}>
                <T size={12} mute weight="700" style={{ width: 28, textAlign: 'center' }}>SET</T>
                <T size={12} mute weight="700" style={cell}>PREVIOUS</T>
                <T size={12} mute weight="700" style={cell}>{u.toUpperCase()}</T>
                <T size={12} mute weight="700" style={cell}>REPS</T>
                <View style={{ width: 40 }} />
              </View>
              {e.sets.map((st, si) => (
                <View key={si} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 4, borderRadius: 10, backgroundColor: st.done ? 'rgba(76,194,122,0.16)' : 'transparent' }}>
                  <T weight="700" style={{ width: 28, textAlign: 'center' }}>{si + 1}</T>
                  <T mute style={cell}>{prev[si] ? `${prev[si].weight} × ${prev[si].reps}` : '–'}</T>
                  <TextInput style={input} keyboardType="decimal-pad" value={String(st.weight)} accessibilityLabel={`Set ${si + 1} weight`}
                    onChangeText={v => { const n = toNum(v); setSet(ei, si, { weight: n >= 0 ? n : 0 }); }} selectTextOnFocus />
                  <TextInput style={input} keyboardType="number-pad" value={String(st.reps)} accessibilityLabel={`Set ${si + 1} reps`}
                    onChangeText={v => { const n = toNum(v); setSet(ei, si, { reps: n >= 0 ? Math.round(n) : 0 }); }} selectTextOnFocus />
                  <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: st.done }} accessibilityLabel={`Set ${si + 1} done`} onPress={() => tick(ei, si)}
                    style={{ width: 40, height: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: st.done ? t.ok : t.line }}>
                    <T weight="900" color={st.done ? '#fff' : t.mute}>✓</T>
                  </Pressable>
                </View>
              ))}
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Pressable onPress={() => addSet(ei)} style={{ flex: 1, minHeight: 40, borderRadius: 10, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}>
                  <T weight="700">+ Add set</T>
                </Pressable>
                {e.sets.length > 1 && (
                  <Pressable onPress={() => removeSet(ei)} style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 10, backgroundColor: t.card, alignItems: 'center', justifyContent: 'center' }}>
                    <T mute weight="700">− Set</T>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
        {a.entries.length === 0 && <T mute>This workout has no exercises yet. Add some from the Lifts tab.</T>}
        <Button kind="ghost" title="Cancel workout" onPress={cancel} />
      </ScrollView>

      {/* rest timer */}
      {restEnd && restLeft > 0 && (
        <View style={{ position: 'absolute', left: 12, right: 12, bottom: insets.bottom + 12, backgroundColor: t.card, borderRadius: 18, borderWidth: 1, borderColor: t.line, padding: 14, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <T mute>Rest</T>
            <T size={28} weight="900">{clock(restLeft)}</T>
          </View>
          <View style={{ height: 5, borderRadius: 3, backgroundColor: t.line, overflow: 'hidden' }}>
            <View style={{ width: `${Math.min(100, (restLeft / restLen) * 100)}%`, height: '100%', backgroundColor: t.acc }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button kind="ghost" title="−15s" onPress={() => { setRestLen(x => Math.max(15, x - 15)); setRestEnd(x => (x ? x - 15000 : x)); }} />
            <Button kind="ghost" title="+15s" onPress={() => { setRestLen(x => x + 15); setRestEnd(x => (x ? x + 15000 : x)); }} />
            <View style={{ flex: 1 }} />
            <Button title="Skip" onPress={() => setRestEnd(null)} />
          </View>
        </View>
      )}
    </View>
  );
}
