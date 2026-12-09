import { getDay, newId, type Food, type Meal, type State } from './logic';

/** Add a food to a day's log, and remember it in "my foods" when asked. */
export function addEntry(s: State, date: string, meal: Meal, food: Food, servings: number, remember: boolean): State {
  const day = getDay(s, date);
  const entry = { ...food, id: newId(), meal, servings };
  let myFoods = s.myFoods;
  if (remember && !myFoods.some(f => f.name === food.name && f.serving === food.serving)) {
    myFoods = [food, ...myFoods].slice(0, 300);
  }
  return { ...s, myFoods, days: { ...s.days, [date]: { ...day, log: [...day.log, entry] } } };
}
