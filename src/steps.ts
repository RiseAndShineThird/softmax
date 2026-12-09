import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { Pedometer } from 'expo-sensors';
import { useStore } from './store';
import { getDay, today } from './logic';

export type StepStatus = 'checking' | 'live' | 'unavailable' | 'denied';

/**
 * Reads today's steps from the iPhone's motion chip (the same count the Health app uses)
 * and writes them into today's log, unless the user typed steps in by hand.
 * Works inside Expo Go; no Apple Developer account needed.
 */
export function usePhoneSteps(): StepStatus {
  const { update, ready } = useStore();
  const [status, setStatus] = useState<StepStatus>('checking');

  const refresh = useCallback(async () => {
    try {
      if (!(await Pedometer.isAvailableAsync())) return setStatus('unavailable');
      const perm = await Pedometer.requestPermissionsAsync();
      if (!perm.granted) return setStatus('denied');
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const { steps } = await Pedometer.getStepCountAsync(start, new Date());
      setStatus('live');
      const d = today();
      update(s => {
        const day = getDay(s, d);
        if (day.stepsManual || day.steps === steps) return s;
        return { ...s, days: { ...s.days, [d]: { ...day, steps } } };
      });
    } catch {
      setStatus('unavailable');
    }
  }, [update]);

  useEffect(() => {
    if (!ready) return;
    refresh();
    const timer = setInterval(refresh, 60_000);
    const sub = AppState.addEventListener('change', st => st === 'active' && refresh());
    return () => { clearInterval(timer); sub.remove(); };
  }, [ready, refresh]);

  return status;
}
