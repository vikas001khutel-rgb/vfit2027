export const SCHEMA_VERSION = 1 as const;
export const STORAGE_KEY = 'vfit2027_state_v1' as const;
export const RESTORE_POINT_KEY = 'vfit2027_restore_point' as const;

export type NavTab =
  | 'home'
  | 'diet'
  | 'workout'
  | 'progress'
  | 'sobriety'
  | 'spend'
  | 'profile';

export type ThemeMode = 'light' | 'dark';
export type GoalType = 'Cut' | 'Recomp' | 'Bulk';
export type Gender = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';

export const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export type MoodLabel = 'Great' | 'Calm' | 'Tired' | 'Irritable' | 'Anxious/Craving';

export const MOOD_LABELS: MoodLabel[] = [
  'Great',
  'Calm',
  'Tired',
  'Irritable',
  'Anxious/Craving',
];

export type TriggerTag =
  | 'Smoke Craving'
  | 'Drink Craving'
  | 'Hunger'
  | 'Work Stress'
  | 'Low Sleep'
  | 'Post-Workout';

export const TRIGGER_TAGS: TriggerTag[] = [
  'Smoke Craving',
  'Drink Craving',
  'Hunger',
  'Work Stress',
  'Low Sleep',
  'Post-Workout',
];

export interface ChecklistItemConfig {
  id: string;
  label: string;
  period?: 'AM' | 'PM' | 'Both';
}

export interface PrivacyBlurSettings {
  sobriety: boolean;
  personalControl: boolean;
  mood: boolean;
  spend: boolean;
}

export interface SettingsState {
  theme: ThemeMode;
  privacyBlurActive: boolean;
  blurOnLaunch: PrivacyBlurSettings;
  pinEnabled: boolean;
  pinHash: string | null;
  units: {
    weight: 'kg';
    height: 'cm';
    volume: 'ml';
    distance: 'km';
    currency: '₹';
  };
  lastExportedAt: string | null;
  closeoutBannerDismissedDates: string[];
}

export interface DailyTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  waterMl: number;
  steps: number;
  strideLengthCm: number;
}

export interface ProfileState {
  name: string;
  startWeightKg: number;
  currentWeightKg: number;
  targetWeightKg: number;
  goalType: GoalType;
  weeklyPaceKg: number;
  age: number;
  gender: Gender;
  heightCm: number;
  activityLevel: ActivityLevel;
  targets: DailyTargets;
  groomingChecklist: ChecklistItemConfig[];
  supplementsChecklist: ChecklistItemConfig[];
}

/**
 * Immutable snapshot saved inside a daily log when logging any meal
 * (including items sourced from Saved Foods). Editing/deleting the SavedFood
 * item later NEVER alters historical MealLogEntry records.
 */
export interface MealLogEntry {
  id: string;
  meal: MealType;
  name: string;
  serving: string;
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  notes?: string;
  sourceSavedFoodId?: string;
  createdAt: string;
}

export interface SavedFoodItem {
  id: string;
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  defaultMeal?: MealType;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WaterEvent {
  id: string;
  amountMl: number;
  createdAt: string;
}

export interface MoodLogEntry {
  id: string;
  mood: MoodLabel;
  triggers: TriggerTag[];
  note: string;
  createdAt: string;
}

export interface DailyLog {
  /** Format: YYYY-MM-DD */
  date: string;
  weightKg: number | null;
  weightUpdatedAt?: string;
  meals: MealLogEntry[];
  waterMl: number;
  waterEvents: WaterEvent[];
  steps: number;
  sleepHours: number | null;
  moods: MoodLogEntry[];
  groomingDone: Record<string, boolean>;
  supplementsDone: Record<string, boolean>;
  copyYesterdayDatesUsed?: string[];
}

export interface AppState {
  schemaVersion: typeof SCHEMA_VERSION;
  updatedAt: string;
  profile: ProfileState;
  settings: SettingsState;
  savedFoods: SavedFoodItem[];
  dailyLogs: Record<string, DailyLog>;
  /** Placeholders reserved for Slice 2 / Slice 3 so future schema stays clean */
  workouts: Record<string, unknown>;
  sobriety: Record<string, unknown>;
  spend: Record<string, unknown>;
}

export interface RestorePoint {
  savedAt: string;
  reason: 'import' | 'reset' | 'archive';
  state: AppState;
}
