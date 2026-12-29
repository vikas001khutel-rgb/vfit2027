import type { AppState } from '../types/schema';
import { SCHEMA_VERSION } from '../types/schema';
import { isValidDateKey } from './date';
import { migrateState } from './migrations';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  state?: AppState;
}

const REQUIRED_ROOT_KEYS = ['schemaVersion', 'profile', 'settings', 'savedFoods', 'dailyLogs'] as const;

export function validateBackupJson(rawText: string): ValidationResult {
  const errors: string[] = [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      valid: false,
      errors: ['File is not valid JSON. Please select a Vfit2027 backup .json file.'],
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      valid: false,
      errors: ['Root JSON payload must be an object.'],
    };
  }

  const obj = parsed as Record<string, unknown>;

  for (const key of REQUIRED_ROOT_KEYS) {
    if (!(key in obj)) {
      errors.push(`Missing required root key: "${key}".`);
    }
  }

  if ('schemaVersion' in obj && obj.schemaVersion !== SCHEMA_VERSION) {
    errors.push(
      `Unsupported schemaVersion: expected ${SCHEMA_VERSION}, received ${String(obj.schemaVersion)}.`
    );
  }

  if ('profile' in obj && (!obj.profile || typeof obj.profile !== 'object')) {
    errors.push('"profile" must be an object.');
  }

  if ('settings' in obj && (!obj.settings || typeof obj.settings !== 'object')) {
    errors.push('"settings" must be an object.');
  }

  if ('savedFoods' in obj && !Array.isArray(obj.savedFoods)) {
    errors.push('"savedFoods" must be an array.');
  }

  if ('dailyLogs' in obj) {
    if (!obj.dailyLogs || typeof obj.dailyLogs !== 'object' || Array.isArray(obj.dailyLogs)) {
      errors.push('"dailyLogs" must be a date-keyed object.');
    } else {
      const logEntries = Object.entries(obj.dailyLogs as Record<string, unknown>);
      for (const [dateKey, entry] of logEntries) {
        if (!isValidDateKey(dateKey)) {
          errors.push(`Invalid date key in dailyLogs: "${dateKey}" (expected YYYY-MM-DD).`);
          continue;
        }
        if (!entry || typeof entry !== 'object') {
          errors.push(`dailyLogs["${dateKey}"] must be an object.`);
          continue;
        }
        const logObj = entry as Record<string, unknown>;
        if (typeof logObj.date === 'string' && !isValidDateKey(logObj.date)) {
          errors.push(`Invalid internal date field in dailyLogs["${dateKey}"]: "${logObj.date}".`);
        }
        if (logObj.meals !== undefined && !Array.isArray(logObj.meals)) {
          errors.push(`dailyLogs["${dateKey}"].meals must be an array.`);
        }
      }
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors: errors.slice(0, 6) };
  }

  return {
    valid: true,
    errors: [],
    state: migrateState(parsed),
  };
}
