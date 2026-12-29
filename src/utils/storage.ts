import type { AppState, DailyLog, RestorePoint } from '../types/schema';
import { RESTORE_POINT_KEY, SCHEMA_VERSION, STORAGE_KEY } from '../types/schema';
import { createId } from './id';

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Clean localStorage adapter so IndexedDB or another async/sync backend
 * can be swapped in cleanly in a future slice.
 */
const localStorageAdapter: StorageAdapter = {
  getItem(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    try {
      window.localStorage.setItem(key, value);
    } catch (err) {
      console.error('Failed to persist Vfit2027 state:', err);
    }
  },
  removeItem(key: string): void {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage removal errors
    }
  },
};

export const storage: StorageAdapter = localStorageAdapter;

export function createEmptyDailyLog(date: string): DailyLog {
  return {
    date,
    weightKg: null,
    meals: [],
    waterMl: 0,
    waterEvents: [],
    steps: 0,
    sleepHours: null,
    moods: [],
    groomingDone: {},
    supplementsDone: {},
    copyYesterdayDatesUsed: [],
  };
}

export function createInitialState(): AppState {
  const now = new Date().toISOString();
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: now,
    profile: {
      name: 'Athlete',
      startWeightKg: 82.0,
      currentWeightKg: 82.0,
      targetWeightKg: 74.0,
      goalType: 'Cut',
      weeklyPaceKg: 0.5,
      age: 28,
      gender: 'male',
      heightCm: 175,
      activityLevel: 'moderate',
      targets: {
        calories: 2100,
        protein: 160,
        carbs: 210,
        fat: 65,
        waterMl: 3000,
        steps: 10000,
        strideLengthCm: 74,
      },
      groomingChecklist: [
        { id: createId('grm'), label: 'Brush', period: 'Both' },
        { id: createId('grm'), label: 'Facewash', period: 'Both' },
        { id: createId('grm'), label: 'Face Moisturizer', period: 'Both' },
        { id: createId('grm'), label: 'Sunscreen', period: 'AM' },
        { id: createId('grm'), label: 'Body Moisturizer', period: 'PM' },
        { id: createId('grm'), label: 'Haircare', period: 'PM' },
      ],
      supplementsChecklist: [
        { id: createId('sup'), label: 'Creatine 5g', period: 'AM' },
        { id: createId('sup'), label: 'Vitamin D3', period: 'AM' },
        { id: createId('sup'), label: 'Omega-3', period: 'PM' },
      ],
    },
    settings: {
      theme: 'light',
      privacyBlurActive: false,
      blurOnLaunch: {
        sobriety: true,
        personalControl: true,
        mood: false,
        spend: false,
      },
      pinEnabled: false,
      pinHash: null,
      units: {
        weight: 'kg',
        height: 'cm',
        volume: 'ml',
        distance: 'km',
        currency: '₹',
      },
      lastExportedAt: null,
      closeoutBannerDismissedDates: [],
    },
    // Strict Slice 1 rule: ZERO presets, ZERO built-in food database
    savedFoods: [],
    dailyLogs: {},
    workouts: {},
    sobriety: {},
    spend: {},
  };
}

export function loadRawState(): unknown {
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveState(state: AppState): void {
  const payload: AppState = {
    ...state,
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
  };
  storage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function saveRestorePoint(state: AppState, reason: RestorePoint['reason']): RestorePoint {
  const snapshot: RestorePoint = {
    savedAt: new Date().toISOString(),
    reason,
    state: JSON.parse(JSON.stringify(state)) as AppState,
  };
  storage.setItem(RESTORE_POINT_KEY, JSON.stringify(snapshot));
  return snapshot;
}

export function loadRestorePoint(): RestorePoint | null {
  const raw = storage.getItem(RESTORE_POINT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as RestorePoint;
    if (!parsed || typeof parsed !== 'object' || !parsed.state || !parsed.savedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearRestorePoint(): void {
  storage.removeItem(RESTORE_POINT_KEY);
}
