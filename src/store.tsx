import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { blankState, migrateGroup, rollLift, today, type State } from './logic';

const KEY = 'softmax-state-v1';

type Ctx = { state: State; ready: boolean; update: (fn: (s: State) => State) => void; reset: () => void };
const StoreContext = createContext<Ctx | null>(null);

/** Bring every lift into the current week (targets climb only if last week was hit). */
function rollAll(s: State): State {
  const t = today();
  let changed = false;
  const lifts = { ...s.lifts };
  for (const id of Object.keys(lifts)) {
    const next = rollLift(lifts[id], t);
    if (next !== lifts[id]) { lifts[id] = next; changed = true; }
  }
  return changed ? { ...s, lifts } : s;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(blankState);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load once.
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(raw => {
        if (raw) {
          const saved = JSON.parse(raw) as State;
          // "core" became "accessory".
          saved.schedule = (saved.schedule ?? []).map(d => d.map(migrateGroup)) as State['schedule'];
          for (const id of Object.keys(saved.lifts ?? {})) saved.lifts[id].group = migrateGroup(saved.lifts[id].group) as State['lifts'][string]['group'];
          // Fill in any settings added in later versions of the app.
          setState(rollAll({ ...blankState(), ...saved, goals: { ...blankState().goals, ...saved.goals } }));
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  // Save shortly after every change (only after the first load, so we never overwrite saved data with a blank state).
  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
    }, 300);
  }, [state, ready]);

  // A new week may have started while the app sat in the background.
  useEffect(() => {
    const sub = AppState.addEventListener('change', st => {
      if (st === 'active') setState(s => rollAll(s));
    });
    return () => sub.remove();
  }, []);

  const update = useCallback((fn: (s: State) => State) => setState(s => fn(s)), []);
  const reset = useCallback(() => setState(blankState()), []);

  return <StoreContext.Provider value={{ state, ready, update, reset }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
