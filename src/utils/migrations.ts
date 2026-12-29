import type { AppState, DailyLog } from '../types/schema';
import { SCHEMA_VERSION } from '../types/schema';
import { createEmptyDailyLog, createInitialState } from './storage';
import { isValidDateKey } from './date';

/**
 * Auto-migration helper to bring any loaded or imported state up to schemaVersion 1.
 * Defensively preserves existing user data while ensuring new optional keys exist.
 */
export function migrateState(raw: unknown): AppState {
  const fallback = createInitialState();
  if (!raw || typeof raw !== 'object') {
    return fallback;
  }

  const candidate = raw as Partial<AppState> & { schemaVersion?: number };

  const migratedLogs: Record<string, DailyLog> = {};
  if (candidate.dailyLogs && typeof candidate.dailyLogs === 'object') {
    for (const [dateKey, log] of Object.entries(candidate.dailyLogs)) {
      if (!isValidDateKey(dateKey) || !log || typeof log !== 'object') continue;
      const base = createEmptyDailyLog(dateKey);
      migratedLogs[dateKey] = {
        ...base,
        ...log,
        date: dateKey,
        meals: Array.isArray(log.meals) ? log.meals : [],
        waterEvents: Array.isArray(log.waterEvents) ? log.waterEvents : [],
        moods: Array.isArray(log.moods) ? log.moods : [],
        groomingDone:
          log.groomingDone && typeof log.groomingDone === 'object' ? log.groomingDone : {},
        supplementsDone:
          log.supplementsDone && typeof log.supplementsDone === 'object'
            ? log.supplementsDone
            : {},
        copyYesterdayDatesUsed: Array.isArray(log.copyYesterdayDatesUsed)
          ? log.copyYesterdayDatesUsed
          : [],
      };
    }
  }

  const mergedProfile = {
    ...fallback.profile,
    ...(candidate.profile ?? {}),
    targets: {
      ...fallback.profile.targets,
      ...(candidate.profile?.targets ?? {}),
    },
    groomingChecklist: Array.isArray(candidate.profile?.groomingChecklist)
      ? candidate.profile.groomingChecklist
      : fallback.profile.groomingChecklist,
    supplementsChecklist: Array.isArray(candidate.profile?.supplementsChecklist)
      ? candidate.profile.supplementsChecklist
      : fallback.profile.supplementsChecklist,
  };

  const mergedSettings = {
    ...fallback.settings,
    ...(candidate.settings ?? {}),
    blurOnLaunch: {
      ...fallback.settings.blurOnLaunch,
      ...(candidate.settings?.blurOnLaunch ?? {}),
    },
    units: {
      ...fallback.settings.units,
      ...(candidate.settings?.units ?? {}),
    },
    closeoutBannerDismissedDates: Array.isArray(
      candidate.settings?.closeoutBannerDismissedDates
    )
      ? candidate.settings.closeoutBannerDismissedDates
      : [],
  };

  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt:
      typeof candidate.updatedAt === 'string' ? candidate.updatedAt : new Date().toISOString(),
    profile: mergedProfile,
    settings: mergedSettings,
    savedFoods: Array.isArray(candidate.savedFoods) ? candidate.savedFoods : [],
    dailyLogs: migratedLogs,
    workouts:
      candidate.workouts && typeof candidate.workouts === 'object' ? candidate.workouts : {},
    sobriety:
      candidate.sobriety && typeof candidate.sobriety === 'object' ? candidate.sobriety : {},
    spend: candidate.spend && typeof candidate.spend === 'object' ? candidate.spend : {},
  };
}
