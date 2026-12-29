import type { AppState } from '../types/schema';
import { getTodayKey, shiftDateKey } from './date';
import { createId } from './id';

/**
 * Generates sample data ONLY when the user explicitly clicks "Load Sample Data" in Profile.
 * Fresh installs remain completely empty (zero presets, zero built-in food database).
 */
export function buildSampleState(current: AppState): AppState {
  const today = getTodayKey();
  const yesterday = shiftDateKey(today, -1);
  const twoDaysAgo = shiftDateKey(today, -2);
  const now = new Date().toISOString();

  const savedOats = {
    id: createId('food'),
    name: 'Rolled Oats + Whey Scoop',
    serving: '80g oats + 1 scoop',
    calories: 430,
    protein: 34,
    carbs: 54,
    fat: 7,
    defaultMeal: 'Breakfast' as const,
    notes: 'Prepared with water & cinnamon',
    createdAt: now,
    updatedAt: now,
  };

  const savedPaneerBowl = {
    id: createId('food'),
    name: 'Paneer & Dal Rice Bowl',
    serving: '1 bowl (380g)',
    calories: 640,
    protein: 38,
    carbs: 68,
    fat: 22,
    defaultMeal: 'Lunch' as const,
    createdAt: now,
    updatedAt: now,
  };

  const savedEggs = {
    id: createId('food'),
    name: 'Boiled Eggs',
    serving: '3 eggs',
    calories: 215,
    protein: 19,
    carbs: 2,
    fat: 14,
    defaultMeal: 'Snacks' as const,
    createdAt: now,
    updatedAt: now,
  };

  const grm = current.profile.groomingChecklist;
  const sup = current.profile.supplementsChecklist;

  const markAll = (items: { id: string }[], ratio = 1): Record<string, boolean> => {
    const out: Record<string, boolean> = {};
    items.forEach((item, idx) => {
      out[item.id] = idx < Math.ceil(items.length * ratio);
    });
    return out;
  };

  return {
    ...current,
    updatedAt: now,
    profile: {
      ...current.profile,
      name: current.profile.name === 'Athlete' ? 'Vikas' : current.profile.name,
      startWeightKg: 82.0,
      currentWeightKg: 80.8,
      targetWeightKg: 74.0,
      goalType: 'Cut',
      weeklyPaceKg: 0.5,
    },
    savedFoods: [savedOats, savedPaneerBowl, savedEggs],
    dailyLogs: {
      [twoDaysAgo]: {
        date: twoDaysAgo,
        weightKg: 81.4,
        weightUpdatedAt: now,
        meals: [
          {
            id: createId('meal'),
            meal: 'Breakfast',
            name: savedOats.name,
            serving: savedOats.serving,
            quantity: 1,
            calories: savedOats.calories,
            protein: savedOats.protein,
            carbs: savedOats.carbs,
            fat: savedOats.fat,
            sourceSavedFoodId: savedOats.id,
            createdAt: now,
          },
        ],
        waterMl: 2750,
        waterEvents: [{ id: createId('wtr'), amountMl: 2750, createdAt: now }],
        steps: 9400,
        sleepHours: 7.2,
        moods: [
          {
            id: createId('mood'),
            mood: 'Calm',
            triggers: ['Post-Workout'],
            note: 'Steady energy after morning session.',
            createdAt: now,
          },
        ],
        groomingDone: markAll(grm, 1),
        supplementsDone: markAll(sup, 1),
        copyYesterdayDatesUsed: [],
      },
      [yesterday]: {
        date: yesterday,
        weightKg: 81.1,
        weightUpdatedAt: now,
        meals: [
          {
            id: createId('meal'),
            meal: 'Breakfast',
            name: savedOats.name,
            serving: savedOats.serving,
            quantity: 1,
            calories: savedOats.calories,
            protein: savedOats.protein,
            carbs: savedOats.carbs,
            fat: savedOats.fat,
            sourceSavedFoodId: savedOats.id,
            createdAt: now,
          },
          {
            id: createId('meal'),
            meal: 'Lunch',
            name: savedPaneerBowl.name,
            serving: savedPaneerBowl.serving,
            quantity: 1,
            calories: savedPaneerBowl.calories,
            protein: savedPaneerBowl.protein,
            carbs: savedPaneerBowl.carbs,
            fat: savedPaneerBowl.fat,
            sourceSavedFoodId: savedPaneerBowl.id,
            createdAt: now,
          },
          {
            id: createId('meal'),
            meal: 'Snacks',
            name: savedEggs.name,
            serving: savedEggs.serving,
            quantity: 1,
            calories: savedEggs.calories,
            protein: savedEggs.protein,
            carbs: savedEggs.carbs,
            fat: savedEggs.fat,
            sourceSavedFoodId: savedEggs.id,
            createdAt: now,
          },
          {
            id: createId('meal'),
            meal: 'Dinner',
            name: 'Grilled Chicken & Veggies',
            serving: '250g plate',
            quantity: 1,
            calories: 510,
            protein: 48,
            carbs: 34,
            fat: 18,
            createdAt: now,
          },
        ],
        waterMl: 3000,
        waterEvents: [
          { id: createId('wtr'), amountMl: 500, createdAt: now },
          { id: createId('wtr'), amountMl: 2500, createdAt: now },
        ],
        steps: 10850,
        sleepHours: 7.5,
        moods: [
          {
            id: createId('mood'),
            mood: 'Great',
            triggers: ['Post-Workout'],
            note: 'Hit step and water goals cleanly.',
            createdAt: now,
          },
        ],
        groomingDone: markAll(grm, 1),
        supplementsDone: markAll(sup, 1),
        copyYesterdayDatesUsed: [],
      },
      [today]: {
        date: today,
        weightKg: 80.8,
        weightUpdatedAt: now,
        meals: [
          {
            id: createId('meal'),
            meal: 'Breakfast',
            name: savedOats.name,
            serving: savedOats.serving,
            quantity: 1,
            calories: savedOats.calories,
            protein: savedOats.protein,
            carbs: savedOats.carbs,
            fat: savedOats.fat,
            sourceSavedFoodId: savedOats.id,
            createdAt: now,
          },
          {
            id: createId('meal'),
            meal: 'Lunch',
            name: savedPaneerBowl.name,
            serving: savedPaneerBowl.serving,
            quantity: 1,
            calories: savedPaneerBowl.calories,
            protein: savedPaneerBowl.protein,
            carbs: savedPaneerBowl.carbs,
            fat: savedPaneerBowl.fat,
            sourceSavedFoodId: savedPaneerBowl.id,
            createdAt: now,
          },
        ],
        waterMl: 1750,
        waterEvents: [
          { id: createId('wtr'), amountMl: 500, createdAt: now },
          { id: createId('wtr'), amountMl: 500, createdAt: now },
          { id: createId('wtr'), amountMl: 500, createdAt: now },
          { id: createId('wtr'), amountMl: 250, createdAt: now },
        ],
        steps: 6420,
        sleepHours: 7.0,
        moods: [
          {
            id: createId('mood'),
            mood: 'Calm',
            triggers: ['Work Stress'],
            note: 'Focused morning; hydrated well.',
            createdAt: now,
          },
        ],
        groomingDone: markAll(grm, 0.5),
        supplementsDone: markAll(sup, 0.67),
        copyYesterdayDatesUsed: [],
      },
    },
  };
}
