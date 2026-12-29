import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AppState,
  ChecklistItemConfig,
  DailyLog,
  DailyTargets,
  MealLogEntry,
  MealType,
  MoodLabel,
  NavTab,
  PrivacyBlurSettings,
  ProfileState,
  RestorePoint,
  SavedFoodItem,
  TriggerTag,
} from '../types/schema';
import {
  createEmptyDailyLog,
  createInitialState,
  loadRawState,
  loadRestorePoint,
  saveRestorePoint,
  saveState,
} from '../utils/storage';
import { migrateState } from '../utils/migrations';
import { getTodayKey, shiftDateKey } from '../utils/date';
import { createId, hashPin } from '../utils/id';
import { exportDailyLogsAsCsv, exportStateAsJson } from '../utils/export';
import { buildSampleState } from '../utils/sampleData';
import { roundMacro } from '../utils/calculators';

export type ToastTone = 'success' | 'info' | 'warning' | 'danger';

export interface ToastMessage {
  id: string;
  message: string;
  tone: ToastTone;
  onUndo?: () => void;
}

interface AppStoreContextValue {
  state: AppState;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  selectedDate: string;
  setSelectedDate: (dateKey: string) => void;
  getDayLog: (dateKey?: string) => DailyLog;
  isLocked: boolean;
  unlockWithPin: (pin: string) => boolean;
  lockApp: () => void;
  restorePoint: RestorePoint | null;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (message: string, tone?: ToastTone, onUndo?: () => void) => void;

  // Quick modal triggers shared across shell & tabs
  openAddMealModal: (opts?: { meal?: MealType; date?: string }) => void;
  addMealModalState: { open: boolean; meal: MealType; date: string };
  closeAddMealModal: () => void;
  openAddWeightModal: (date?: string) => void;
  addWeightModalState: { open: boolean; date: string };
  closeAddWeightModal: () => void;

  // Core single-source-of-truth actions
  logWeight: (
    dateKey: string,
    weightKg: number
  ) => { duplicateWarning: boolean };
  addMealEntry: (
    dateKey: string,
    entry: Omit<MealLogEntry, 'id' | 'createdAt'>,
    saveToLibrary?: boolean
  ) => MealLogEntry;
  updateMealEntry: (
    dateKey: string,
    entryId: string,
    patch: Partial<Omit<MealLogEntry, 'id' | 'createdAt'>>
  ) => void;
  deleteMealEntry: (dateKey: string, entryId: string) => void;
  copyYesterdayMeals: (dateKey: string) => {
    copiedCount: number;
    duplicateDayWarning: boolean;
    emptyYesterday: boolean;
  };

  // Saved Foods library (edits/deletes never alter historical logs)
  upsertSavedFood: (
    item: Omit<SavedFoodItem, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => SavedFoodItem;
  deleteSavedFood: (id: string) => void;
  logSavedFood: (
    savedFood: SavedFoodItem,
    opts: { dateKey: string; meal: MealType; quantity: number; overrides?: Partial<Pick<MealLogEntry, 'calories' | 'protein' | 'carbs' | 'fat' | 'serving' | 'notes'>> }
  ) => void;

  // Daily tracking
  addWater: (dateKey: string, amountMl: number) => void;
  undoLastWater: (dateKey: string) => void;
  setSteps: (dateKey: string, steps: number) => void;
  setSleepHours: (dateKey: string, hours: number | null) => void;
  addMoodLog: (
    dateKey: string,
    payload: { mood: MoodLabel; triggers: TriggerTag[]; note: string }
  ) => void;
  deleteMoodLog: (dateKey: string, moodId: string) => void;
  toggleGrooming: (dateKey: string, itemId: string) => void;
  toggleSupplement: (dateKey: string, itemId: string) => void;
  dismissCloseoutBanner: (dateKey: string) => void;

  // Profile & checklists
  updateProfile: (patch: Partial<ProfileState>) => void;
  updateTargets: (patch: Partial<DailyTargets>) => void;
  setChecklistItems: (
    kind: 'grooming' | 'supplements',
    items: ChecklistItemConfig[]
  ) => void;

  // Theme, Privacy & PIN
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  togglePrivacyBlur: () => void;
  updateBlurOnLaunch: (patch: Partial<PrivacyBlurSettings>) => void;
  enablePin: (pin: string) => void;
  disablePin: () => void;

  // System & Backup
  exportJsonBackup: () => string;
  exportCsvLogs: () => string;
  importJsonState: (nextState: AppState) => void;
  restoreLastSnapshot: () => boolean;
  loadSampleData: () => void;
  resetAllData: () => void;
  archiveAndReset2027: () => string;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

/**
 * Computes the authoritative current weight from the latest dated log entry
 * (falling back to profile.currentWeightKg if no dated weight entries exist).
 */
function resolveLatestWeight(state: AppState): number {
  const datedWeights = Object.values(state.dailyLogs)
    .filter((log) => typeof log.weightKg === 'number' && !Number.isNaN(log.weightKg))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  if (datedWeights.length > 0 && datedWeights[0].weightKg !== null) {
    return datedWeights[0].weightKg;
  }
  return state.profile.currentWeightKg;
}

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    const raw = loadRawState();
    const migrated = migrateState(raw);
    const anyLaunchBlur = Object.values(migrated.settings.blurOnLaunch).some(Boolean);
    if (raw && anyLaunchBlur) {
      migrated.settings.privacyBlurActive = true;
    }
    return migrated;
  });

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayKey());
  const [restorePoint, setRestorePoint] = useState<RestorePoint | null>(() => loadRestorePoint());
  const [isLocked, setIsLocked] = useState<boolean>(
    () => Boolean(state.settings.pinEnabled && state.settings.pinHash)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [addMealModalState, setAddMealModalState] = useState<{
    open: boolean;
    meal: MealType;
    date: string;
  }>({ open: false, meal: 'Breakfast', date: getTodayKey() });

  const [addWeightModalState, setAddWeightModalState] = useState<{
    open: boolean;
    date: string;
  }>({ open: false, date: getTodayKey() });

  // Persist immediately on every state mutation
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Apply Dark / Normal theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, tone: ToastTone = 'success', onUndo?: () => void) => {
      const id = createId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, message, tone, onUndo }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, onUndo ? 6000 : 3800);
    },
    []
  );

  const getDayLog = useCallback(
    (dateKey?: string): DailyLog => {
      const key = dateKey ?? selectedDate;
      return state.dailyLogs[key] ?? createEmptyDailyLog(key);
    },
    [state.dailyLogs, selectedDate]
  );

  const openAddMealModal = useCallback(
    (opts?: { meal?: MealType; date?: string }) => {
      setAddMealModalState({
        open: true,
        meal: opts?.meal ?? 'Breakfast',
        date: opts?.date ?? selectedDate,
      });
    },
    [selectedDate]
  );

  const closeAddMealModal = useCallback(() => {
    setAddMealModalState((prev) => ({ ...prev, open: false }));
  }, []);

  const openAddWeightModal = useCallback(
    (date?: string) => {
      setAddWeightModalState({
        open: true,
        date: date ?? selectedDate,
      });
    },
    [selectedDate]
  );

  const closeAddWeightModal = useCallback(() => {
    setAddWeightModalState((prev) => ({ ...prev, open: false }));
  }, []);

  const logWeight = useCallback(
    (dateKey: string, weightKg: number) => {
      const cleanWeight = Number(weightKg.toFixed(1));
      const existing = state.dailyLogs[dateKey]?.weightKg ?? null;
      const duplicateWarning = existing !== null && Math.abs(existing - cleanWeight) < 0.01;
      const prevWeight = existing;
      const prevCurrentWeight = state.profile.currentWeightKg;

      setState((prev) => {
        const day = prev.dailyLogs[dateKey] ?? createEmptyDailyLog(dateKey);
        const updatedLogs = {
          ...prev.dailyLogs,
          [dateKey]: {
            ...day,
            weightKg: cleanWeight,
            weightUpdatedAt: new Date().toISOString(),
          },
        };
        const nextState: AppState = {
          ...prev,
          dailyLogs: updatedLogs,
        };
        return {
          ...nextState,
          profile: {
            ...nextState.profile,
            currentWeightKg: resolveLatestWeight(nextState),
          },
        };
      });

      pushToast(
        duplicateWarning
          ? `Weight saved (${cleanWeight} kg) — same as previous entry on ${dateKey}`
          : `Logged ${cleanWeight} kg for ${dateKey}`,
        duplicateWarning ? 'warning' : 'success',
        () => {
          setState((prev) => {
            const day = prev.dailyLogs[dateKey] ?? createEmptyDailyLog(dateKey);
            return {
              ...prev,
              profile: { ...prev.profile, currentWeightKg: prevCurrentWeight },
              dailyLogs: {
                ...prev.dailyLogs,
                [dateKey]: { ...day, weightKg: prevWeight },
              },
            };
          });
        }
      );

      return { duplicateWarning };
    },
    [state.dailyLogs, state.profile.currentWeightKg, pushToast]
  );

  const addMealEntry = useCallback(
    (
      dateKey: string,
      entry: Omit<MealLogEntry, 'id' | 'createdAt'>,
      saveToLibrary = false
    ): MealLogEntry => {
      const now = new Date().toISOString();
      const savedId = saveToLibrary ? createId('food') : undefined;
      const newEntry: MealLogEntry = {
        ...entry,
        id: createId('meal'),
        calories: Math.round(Number(entry.calories) || 0),
        protein: roundMacro(Number(entry.protein) || 0),
        carbs: roundMacro(Number(entry.carbs) || 0),
        fat: roundMacro(Number(entry.fat) || 0),
        sourceSavedFoodId: entry.sourceSavedFoodId ?? savedId,
        createdAt: now,
      };

      setState((prev) => {
        const day = prev.dailyLogs[dateKey] ?? createEmptyDailyLog(dateKey);
        const nextSavedFoods = saveToLibrary
          ? [
              {
                id: savedId!,
                name: newEntry.name,
                serving: newEntry.serving,
                calories: newEntry.calories,
                protein: newEntry.protein,
                carbs: newEntry.carbs,
                fat: newEntry.fat,
                defaultMeal: newEntry.meal,
                notes: newEntry.notes,
                createdAt: now,
                updatedAt: now,
              },
              ...prev.savedFoods,
            ]
          : prev.savedFoods;

        return {
          ...prev,
          savedFoods: nextSavedFoods,
          dailyLogs: {
            ...prev.dailyLogs,
            [dateKey]: {
              ...day,
              meals: [...day.meals, newEntry],
            },
          },
        };
      });

      pushToast(
        saveToLibrary
          ? `Added "${newEntry.name}" & saved to library`
          : `Added "${newEntry.name}" to ${newEntry.meal}`,
        'success',
        () => {
          setState((prev) => {
            const day = prev.dailyLogs[dateKey];
            if (!day) return prev;
            return {
              ...prev,
              dailyLogs: {
                ...prev.dailyLogs,
                [dateKey]: {
                  ...day,
                  meals: day.meals.filter((m) => m.id !== newEntry.id),
                },
              },
            };
          });
        }
      );

      return newEntry;
    },
    [pushToast]
  );

  const updateMealEntry = useCallback(
    (
      dateKey: string,
      entryId: string,
      patch: Partial<Omit<MealLogEntry, 'id' | 'createdAt'>>
    ) => {
      setState((prev) => {
        const day = prev.dailyLogs[dateKey];
        if (!day) return prev;
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dateKey]: {
              ...day,
              meals: day.meals.map((m) => (m.id === entryId ? { ...m, ...patch } : m)),
            },
          },
        };
      });
      pushToast('Meal updated', 'success');
    },
    [pushToast]
  );

  const deleteMealEntry = useCallback(
    (dateKey: string, entryId: string) => {
      const removed = state.dailyLogs[dateKey]?.meals.find((m) => m.id === entryId);
      if (!removed) return;

      setState((prev) => {
        const day = prev.dailyLogs[dateKey];
        if (!day) return prev;
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dateKey]: {
              ...day,
              meals: day.meals.filter((m) => m.id !== entryId),
            },
          },
        };
      });

      pushToast(`Removed "${removed.name}"`, 'danger', () => {
        setState((prev) => {
          const day = prev.dailyLogs[dateKey] ?? createEmptyDailyLog(dateKey);
          return {
            ...prev,
            dailyLogs: {
              ...prev.dailyLogs,
              [dateKey]: {
                ...day,
                meals: [...day.meals, removed],
              },
            },
          };
        });
      });
    },
    [state.dailyLogs, pushToast]
  );

  const copyYesterdayMeals = useCallback(
    (dateKey: string) => {
      const yesterdayKey = shiftDateKey(dateKey, -1);
      const yesterdayLog = state.dailyLogs[yesterdayKey];
      const sourceMeals = yesterdayLog?.meals ?? [];

      if (sourceMeals.length === 0) {
        pushToast(`No meals found on ${yesterdayKey} to copy`, 'warning');
        return { copiedCount: 0, duplicateDayWarning: false, emptyYesterday: true };
      }

      const targetLog = state.dailyLogs[dateKey] ?? createEmptyDailyLog(dateKey);
      const duplicateDayWarning = Boolean(
        targetLog.copyYesterdayDatesUsed?.includes(yesterdayKey)
      );

      const now = new Date().toISOString();
      const clonedMeals: MealLogEntry[] = sourceMeals.map((m) => ({
        ...m,
        id: createId('meal'),
        createdAt: now,
      }));
      const clonedIds = new Set(clonedMeals.map((m) => m.id));

      setState((prev) => {
        const day = prev.dailyLogs[dateKey] ?? createEmptyDailyLog(dateKey);
        const used = day.copyYesterdayDatesUsed ?? [];
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dateKey]: {
              ...day,
              meals: [...day.meals, ...clonedMeals],
              copyYesterdayDatesUsed: used.includes(yesterdayKey) ? used : [...used, yesterdayKey],
            },
          },
        };
      });

      pushToast(
        duplicateDayWarning
          ? `Copied ${clonedMeals.length} meals again from ${yesterdayKey}`
          : `Copied ${clonedMeals.length} meals from ${yesterdayKey}`,
        duplicateDayWarning ? 'warning' : 'success',
        () => {
          setState((prev) => {
            const day = prev.dailyLogs[dateKey];
            if (!day) return prev;
            return {
              ...prev,
              dailyLogs: {
                ...prev.dailyLogs,
                [dateKey]: {
                  ...day,
                  meals: day.meals.filter((m) => !clonedIds.has(m.id)),
                  copyYesterdayDatesUsed: duplicateDayWarning
                    ? day.copyYesterdayDatesUsed
                    : (day.copyYesterdayDatesUsed ?? []).filter((d) => d !== yesterdayKey),
                },
              },
            };
          });
        }
      );

      return { copiedCount: clonedMeals.length, duplicateDayWarning, emptyYesterday: false };
    },
    [state.dailyLogs, pushToast]
  );

  const upsertSavedFood = useCallback(
    (
      item: Omit<SavedFoodItem, 'id' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ): SavedFoodItem => {
      const now = new Date().toISOString();
      const existing = existingId
        ? state.savedFoods.find((f) => f.id === existingId)
        : undefined;

      const record: SavedFoodItem = {
        ...item,
        id: existing?.id ?? createId('food'),
        calories: Math.round(Number(item.calories) || 0),
        protein: roundMacro(Number(item.protein) || 0),
        carbs: roundMacro(Number(item.carbs) || 0),
        fat: roundMacro(Number(item.fat) || 0),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };

      setState((prev) => ({
        ...prev,
        savedFoods: existing
          ? prev.savedFoods.map((f) => (f.id === existing.id ? record : f))
          : [record, ...prev.savedFoods],
      }));

      pushToast(
        existing
          ? `Updated "${record.name}" (past logs unchanged)`
          : `Saved "${record.name}" to library`,
        'success'
      );
      return record;
    },
    [state.savedFoods, pushToast]
  );

  const deleteSavedFood = useCallback(
    (id: string) => {
      const removed = state.savedFoods.find((f) => f.id === id);
      if (!removed) return;

      setState((prev) => ({
        ...prev,
        savedFoods: prev.savedFoods.filter((f) => f.id !== id),
      }));

      pushToast(`Deleted "${removed.name}" (past logs unchanged)`, 'danger', () => {
        setState((prev) => ({
          ...prev,
          savedFoods: [removed, ...prev.savedFoods],
        }));
      });
    },
    [state.savedFoods, pushToast]
  );

  const logSavedFood = useCallback(
    (
      savedFood: SavedFoodItem,
      opts: {
        dateKey: string;
        meal: MealType;
        quantity: number;
        overrides?: Partial<
          Pick<MealLogEntry, 'calories' | 'protein' | 'carbs' | 'fat' | 'serving' | 'notes'>
        >;
      }
    ) => {
      const qty = Math.max(0.1, Number(opts.quantity) || 1);
      addMealEntry(
        opts.dateKey,
        {
          meal: opts.meal,
          name: savedFood.name,
          serving: opts.overrides?.serving ?? (qty === 1 ? savedFood.serving : `${qty}× ${savedFood.serving}`),
          quantity: qty,
          calories: opts.overrides?.calories ?? Math.round(savedFood.calories * qty),
          protein: opts.overrides?.protein ?? roundMacro(savedFood.protein * qty),
          carbs: opts.overrides?.carbs ?? roundMacro(savedFood.carbs * qty),
          fat: opts.overrides?.fat ?? roundMacro(savedFood.fat * qty),
          notes: opts.overrides?.notes ?? savedFood.notes,
          sourceSavedFoodId: savedFood.id,
        },
        false
      );
    },
    [addMealEntry]
  );

  const addWater = useCallback(
    (dateKey: string, amountMl: number) => {
      const evt = { id: createId('wtr'), amountMl, createdAt: new Date().toISOString() };
      setState((prev) => {
        const day = prev.dailyLogs[dateKey] ?? createEmptyDailyLog(dateKey);
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dateKey]: {
              ...day,
              waterMl: Math.max(0, day.waterMl + amountMl),
              waterEvents: [...day.waterEvents, evt],
            },
          },
        };
      });
      pushToast(`+${amountMl} ml water logged`, 'info', () => {
        setState((prev) => {
          const day = prev.dailyLogs[dateKey];
          if (!day) return prev;
          return {
            ...prev,
            dailyLogs: {
              ...prev.dailyLogs,
              [dateKey]: {
                ...day,
                waterMl: Math.max(0, day.waterMl - amountMl),
                waterEvents: day.waterEvents.filter((e) => e.id !== evt.id),
              },
            },
          };
        });
      });
    },
    [pushToast]
  );

  const undoLastWater = useCallback(
    (dateKey: string) => {
      const events = state.dailyLogs[dateKey]?.waterEvents ?? [];
      if (events.length === 0) {
        pushToast('No water entries to undo', 'warning');
        return;
      }
      const last = events[events.length - 1];
      setState((prev) => {
        const day = prev.dailyLogs[dateKey];
        if (!day || day.waterEvents.length === 0) return prev;
        const popped = day.waterEvents[day.waterEvents.length - 1];
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dateKey]: {
              ...day,
              waterMl: Math.max(0, day.waterMl - popped.amountMl),
              waterEvents: day.waterEvents.slice(0, -1),
            },
          },
        };
      });
      pushToast(`Undid ${last.amountMl} ml water`, 'info');
    },
    [state.dailyLogs, pushToast]
  );

  const setSteps = useCallback((dateKey: string, steps: number) => {
    const clean = Math.max(0, Math.round(steps || 0));
    setState((prev) => {
      const day = prev.dailyLogs[dateKey] ?? createEmptyDailyLog(dateKey);
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [dateKey]: { ...day, steps: clean },
        },
      };
    });
  }, []);

  const setSleepHours = useCallback((dateKey: string, hours: number | null) => {
    const clean =
      hours === null || Number.isNaN(hours) ? null : Math.max(0, Math.min(24, Number(hours.toFixed(1))));
    setState((prev) => {
      const day = prev.dailyLogs[dateKey] ?? createEmptyDailyLog(dateKey);
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [dateKey]: { ...day, sleepHours: clean },
        },
      };
    });
  }, []);

  const addMoodLog = useCallback(
    (dateKey: string, payload: { mood: MoodLabel; triggers: TriggerTag[]; note: string }) => {
      const entry = {
        id: createId('mood'),
        mood: payload.mood,
        triggers: payload.triggers,
        note: payload.note.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => {
        const day = prev.dailyLogs[dateKey] ?? createEmptyDailyLog(dateKey);
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dateKey]: {
              ...day,
              moods: [...day.moods, entry],
            },
          },
        };
      });
      pushToast(`Mood logged: ${payload.mood}`, 'success', () => {
        setState((prev) => {
          const day = prev.dailyLogs[dateKey];
          if (!day) return prev;
          return {
            ...prev,
            dailyLogs: {
              ...prev.dailyLogs,
              [dateKey]: {
                ...day,
                moods: day.moods.filter((m) => m.id !== entry.id),
              },
            },
          };
        });
      });
    },
    [pushToast]
  );

  const deleteMoodLog = useCallback(
    (dateKey: string, moodId: string) => {
      const removed = state.dailyLogs[dateKey]?.moods.find((m) => m.id === moodId);
      if (!removed) return;
      setState((prev) => {
        const day = prev.dailyLogs[dateKey];
        if (!day) return prev;
        return {
          ...prev,
          dailyLogs: {
            ...prev.dailyLogs,
            [dateKey]: {
              ...day,
              moods: day.moods.filter((m) => m.id !== moodId),
            },
          },
        };
      });
      pushToast('Mood entry deleted', 'danger', () => {
        setState((prev) => {
          const day = prev.dailyLogs[dateKey] ?? createEmptyDailyLog(dateKey);
          return {
            ...prev,
            dailyLogs: {
              ...prev.dailyLogs,
              [dateKey]: { ...day, moods: [...day.moods, removed] },
            },
          };
        });
      });
    },
    [state.dailyLogs, pushToast]
  );

  const toggleGrooming = useCallback((dateKey: string, itemId: string) => {
    setState((prev) => {
      const day = prev.dailyLogs[dateKey] ?? createEmptyDailyLog(dateKey);
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [dateKey]: {
            ...day,
            groomingDone: {
              ...day.groomingDone,
              [itemId]: !day.groomingDone[itemId],
            },
          },
        },
      };
    });
  }, []);

  const toggleSupplement = useCallback((dateKey: string, itemId: string) => {
    setState((prev) => {
      const day = prev.dailyLogs[dateKey] ?? createEmptyDailyLog(dateKey);
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [dateKey]: {
            ...day,
            supplementsDone: {
              ...day.supplementsDone,
              [itemId]: !day.supplementsDone[itemId],
            },
          },
        },
      };
    });
  }, []);

  const dismissCloseoutBanner = useCallback((dateKey: string) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        closeoutBannerDismissedDates: prev.settings.closeoutBannerDismissedDates.includes(dateKey)
          ? prev.settings.closeoutBannerDismissedDates
          : [...prev.settings.closeoutBannerDismissedDates, dateKey],
      },
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<ProfileState>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
      },
    }));
  }, []);

  const updateTargets = useCallback((patch: Partial<DailyTargets>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        targets: {
          ...prev.profile.targets,
          ...patch,
        },
      },
    }));
  }, []);

  const setChecklistItems = useCallback(
    (kind: 'grooming' | 'supplements', items: ChecklistItemConfig[]) => {
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...(kind === 'grooming'
            ? { groomingChecklist: items }
            : { supplementsChecklist: items }),
        },
      }));
    },
    []
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const setTheme = useCallback((theme: 'light' | 'dark') => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme,
      },
    }));
  }, []);

  const togglePrivacyBlur = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        privacyBlurActive: !prev.settings.privacyBlurActive,
      },
    }));
  }, []);

  const updateBlurOnLaunch = useCallback((patch: Partial<PrivacyBlurSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        blurOnLaunch: {
          ...prev.settings.blurOnLaunch,
          ...patch,
        },
      },
    }));
  }, []);

  const enablePin = useCallback(
    (pin: string) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          pinEnabled: true,
          pinHash: hashPin(pin),
        },
      }));
      pushToast('4-digit PIN lock enabled', 'success');
    },
    [pushToast]
  );

  const disablePin = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        pinEnabled: false,
        pinHash: null,
      },
    }));
    setIsLocked(false);
    pushToast('PIN lock disabled', 'info');
  }, [pushToast]);

  const unlockWithPin = useCallback(
    (pin: string): boolean => {
      if (!state.settings.pinHash) {
        setIsLocked(false);
        return true;
      }
      if (hashPin(pin) === state.settings.pinHash) {
        setIsLocked(false);
        return true;
      }
      return false;
    },
    [state.settings.pinHash]
  );

  const lockApp = useCallback(() => {
    if (state.settings.pinEnabled && state.settings.pinHash) {
      setIsLocked(true);
    }
  }, [state.settings.pinEnabled, state.settings.pinHash]);

  const exportJsonBackup = useCallback(() => {
    const exportedAt = new Date().toISOString();
    const nextState: AppState = {
      ...state,
      settings: { ...state.settings, lastExportedAt: exportedAt },
    };
    const filename = exportStateAsJson(nextState, 'Vfit2027_backup');
    setState(nextState);
    pushToast(`Exported ${filename}`, 'success');
    return filename;
  }, [state, pushToast]);

  const exportCsvLogs = useCallback(() => {
    const filename = exportDailyLogsAsCsv(state);
    pushToast(`Exported ${filename}`, 'success');
    return filename;
  }, [state, pushToast]);

  const importJsonState = useCallback(
    (nextState: AppState) => {
      const snap = saveRestorePoint(state, 'import');
      setRestorePoint(snap);
      setState(nextState);
      pushToast('Backup imported (previous state saved to Restore Point)', 'success');
    },
    [state, pushToast]
  );

  const restoreLastSnapshot = useCallback((): boolean => {
    const snap = loadRestorePoint();
    if (!snap) {
      pushToast('No restore point available yet', 'warning');
      return false;
    }
    setState(migrateState(snap.state));
    setRestorePoint(snap);
    pushToast('Restored last safety snapshot', 'success');
    return true;
  }, [pushToast]);

  const loadSampleData = useCallback(() => {
    const snap = saveRestorePoint(state, 'import');
    setRestorePoint(snap);
    setState((prev) => buildSampleState(prev));
    pushToast('Loaded sample data for testing (Restore Point saved)', 'info');
  }, [state, pushToast]);

  const resetAllData = useCallback(() => {
    const snap = saveRestorePoint(state, 'reset');
    setRestorePoint(snap);
    const fresh = createInitialState();
    fresh.settings.theme = state.settings.theme;
    setState(fresh);
    setSelectedDate(getTodayKey());
    pushToast('All data reset (previous state saved to Restore Point)', 'warning');
  }, [state, pushToast]);

  const archiveAndReset2027 = useCallback(() => {
    const snap = saveRestorePoint(state, 'archive');
    setRestorePoint(snap);
    const filename = exportStateAsJson(state, 'Vfit2027_archive');
    const fresh = createInitialState();
    fresh.profile = {
      ...fresh.profile,
      name: state.profile.name,
      age: state.profile.age,
      gender: state.profile.gender,
      heightCm: state.profile.heightCm,
      startWeightKg: state.profile.currentWeightKg,
      currentWeightKg: state.profile.currentWeightKg,
      targetWeightKg: state.profile.targetWeightKg,
      targets: state.profile.targets,
      groomingChecklist: state.profile.groomingChecklist,
      supplementsChecklist: state.profile.supplementsChecklist,
    };
    fresh.savedFoods = state.savedFoods;
    fresh.settings = {
      ...state.settings,
      lastExportedAt: new Date().toISOString(),
    };
    setState(fresh);
    pushToast(`Archived to ${filename} & started clean log (Restore Point saved)`, 'success');
    return filename;
  }, [state, pushToast]);

  const value = useMemo<AppStoreContextValue>(
    () => ({
      state,
      activeTab,
      setActiveTab,
      selectedDate,
      setSelectedDate,
      getDayLog,
      isLocked,
      unlockWithPin,
      lockApp,
      restorePoint,
      toasts,
      dismissToast,
      pushToast,
      openAddMealModal,
      addMealModalState,
      closeAddMealModal,
      openAddWeightModal,
      addWeightModalState,
      closeAddWeightModal,
      logWeight,
      addMealEntry,
      updateMealEntry,
      deleteMealEntry,
      copyYesterdayMeals,
      upsertSavedFood,
      deleteSavedFood,
      logSavedFood,
      addWater,
      undoLastWater,
      setSteps,
      setSleepHours,
      addMoodLog,
      deleteMoodLog,
      toggleGrooming,
      toggleSupplement,
      dismissCloseoutBanner,
      updateProfile,
      updateTargets,
      setChecklistItems,
      toggleTheme,
      setTheme,
      togglePrivacyBlur,
      updateBlurOnLaunch,
      enablePin,
      disablePin,
      exportJsonBackup,
      exportCsvLogs,
      importJsonState,
      restoreLastSnapshot,
      loadSampleData,
      resetAllData,
      archiveAndReset2027,
    }),
    [
      state,
      activeTab,
      selectedDate,
      getDayLog,
      isLocked,
      unlockWithPin,
      lockApp,
      restorePoint,
      toasts,
      dismissToast,
      pushToast,
      openAddMealModal,
      addMealModalState,
      closeAddMealModal,
      openAddWeightModal,
      addWeightModalState,
      closeAddWeightModal,
      logWeight,
      addMealEntry,
      updateMealEntry,
      deleteMealEntry,
      copyYesterdayMeals,
      upsertSavedFood,
      deleteSavedFood,
      logSavedFood,
      addWater,
      undoLastWater,
      setSteps,
      setSleepHours,
      addMoodLog,
      deleteMoodLog,
      toggleGrooming,
      toggleSupplement,
      dismissCloseoutBanner,
      updateProfile,
      updateTargets,
      setChecklistItems,
      toggleTheme,
      setTheme,
      togglePrivacyBlur,
      updateBlurOnLaunch,
      enablePin,
      disablePin,
      exportJsonBackup,
      exportCsvLogs,
      importJsonState,
      restoreLastSnapshot,
      loadSampleData,
      resetAllData,
      archiveAndReset2027,
    ]
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
};

export function useAppStore(): AppStoreContextValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside <AppStoreProvider>');
  }
  return ctx;
}
