import type { AppState } from '../types/schema';
import { getTodayKey } from './date';
import { calculateDistanceKm, sumMacrosForDay } from './calculators';

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function getJsonBackupFilename(prefix = 'Vfit2027_backup'): string {
  return `${prefix}_${getTodayKey()}.json`;
}

export function exportStateAsJson(state: AppState, prefix = 'Vfit2027_backup'): string {
  const filename = getJsonBackupFilename(prefix);
  const payload = JSON.stringify(state, null, 2);
  downloadBlob(new Blob([payload], { type: 'application/json' }), filename);
  return filename;
}

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportDailyLogsAsCsv(state: AppState): string {
  const filename = `Vfit2027_daily_logs_${getTodayKey()}.csv`;
  const headers = [
    'date',
    'weight_kg',
    'calories',
    'protein_g',
    'carbs_g',
    'fat_g',
    'meals_count',
    'water_ml',
    'steps',
    'distance_km',
    'sleep_hours',
    'grooming_done',
    'supplements_done',
    'moods_count',
    'latest_mood',
  ];

  const rows = Object.keys(state.dailyLogs)
    .sort()
    .map((dateKey) => {
      const log = state.dailyLogs[dateKey];
      const macros = sumMacrosForDay(log);
      const distanceKm = calculateDistanceKm(log.steps, state.profile.targets.strideLengthCm);
      const groomingCount = Object.values(log.groomingDone).filter(Boolean).length;
      const suppCount = Object.values(log.supplementsDone).filter(Boolean).length;
      const latestMood = log.moods.length ? log.moods[log.moods.length - 1].mood : '';

      return [
        dateKey,
        log.weightKg ?? '',
        macros.calories,
        macros.protein,
        macros.carbs,
        macros.fat,
        log.meals.length,
        log.waterMl,
        log.steps,
        distanceKm,
        log.sleepHours ?? '',
        `${groomingCount}/${state.profile.groomingChecklist.length}`,
        `${suppCount}/${state.profile.supplementsChecklist.length}`,
        log.moods.length,
        latestMood,
      ]
        .map(escapeCsvCell)
        .join(',');
    });

  const csv = [headers.join(','), ...rows].join('\n');
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), filename);
  return filename;
}
