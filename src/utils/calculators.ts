import type { ActivityLevel, DailyLog, Gender, GoalType, MealType } from '../types/schema';

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, { label: string; factor: number; desc: string }> = {
  sedentary: { label: 'Sedentary', factor: 1.2, desc: 'Desk job, little/no exercise' },
  light: { label: 'Lightly Active', factor: 1.375, desc: '1–3 light workouts / week' },
  moderate: { label: 'Moderately Active', factor: 1.55, desc: '3–5 workouts / week' },
  active: { label: 'Very Active', factor: 1.725, desc: '6–7 hard workouts / week' },
  athlete: { label: 'Athlete / Physical', factor: 1.9, desc: '2x daily or physical job' },
};

export interface BodyMetricsResult {
  bmi: number;
  bmiCategory: string;
  bmr: number;
  tdee: number;
  recommendedCalories: number;
  recommendedProtein: number;
  recommendedCarbs: number;
  recommendedFat: number;
  recommendedWaterMl: number;
}

export function calculateBodyMetrics(params: {
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goalType: GoalType;
  weeklyPaceKg: number;
}): BodyMetricsResult {
  const heightM = Math.max(1.0, params.heightCm / 100);
  const weightKg = Math.max(20, params.weightKg);
  const age = Math.max(12, Math.min(100, params.age));

  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));
  let bmiCategory = 'Normal';
  if (bmi < 18.5) bmiCategory = 'Underweight';
  else if (bmi < 25) bmiCategory = 'Healthy';
  else if (bmi < 30) bmiCategory = 'Overweight';
  else bmiCategory = 'Obese';

  // Mifflin-St Jeor equation
  const baseBmr = 10 * weightKg + 6.25 * params.heightCm - 5 * age;
  const bmr = Math.round(params.gender === 'male' ? baseBmr + 5 : baseBmr - 161);
  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIERS[params.activityLevel].factor);

  // 7700 kcal per kg of body mass per week => ~1100 kcal/day per 1 kg/week
  const paceOffset = Math.round(Math.max(0, Math.min(1.5, params.weeklyPaceKg)) * 1100);
  let recommendedCalories = tdee;
  if (params.goalType === 'Cut') {
    recommendedCalories = Math.max(1200, tdee - paceOffset);
  } else if (params.goalType === 'Bulk') {
    recommendedCalories = tdee + Math.max(200, paceOffset);
  } else {
    recommendedCalories = tdee;
  }

  // Protein: ~2.0 g/kg for Cut/Recomp, ~1.8 g/kg for Bulk
  const proteinPerKg = params.goalType === 'Bulk' ? 1.8 : 2.0;
  const recommendedProtein = Math.round(weightKg * proteinPerKg);
  // Fat: 25% of target calories (min 40g)
  const recommendedFat = Math.max(40, Math.round((recommendedCalories * 0.25) / 9));
  // Remaining calories to carbs
  const remainingKcal = Math.max(0, recommendedCalories - recommendedProtein * 4 - recommendedFat * 9);
  const recommendedCarbs = Math.round(remainingKcal / 4);

  // Water: ~35 ml per kg, rounded to nearest 250 ml
  const recommendedWaterMl = Math.max(2000, Math.round((weightKg * 35) / 250) * 250);

  return {
    bmi,
    bmiCategory,
    bmr,
    tdee,
    recommendedCalories,
    recommendedProtein,
    recommendedCarbs,
    recommendedFat,
    recommendedWaterMl,
  };
}

export function calculateDistanceKm(steps: number, strideLengthCm: number): number {
  if (!steps || steps <= 0 || !strideLengthCm || strideLengthCm <= 0) return 0;
  return Number(((steps * strideLengthCm) / 100000).toFixed(2));
}

export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export function sumMacrosForDay(log: DailyLog | undefined, mealFilter?: MealType): MacroTotals {
  if (!log || !log.meals.length) {
    return { calories: 0, protein: 0, carbs: 0, fat: 0 };
  }
  const totals = log.meals.reduce<MacroTotals>(
    (acc, entry) => {
      if (mealFilter && entry.meal !== mealFilter) return acc;
      acc.calories += Number(entry.calories) || 0;
      acc.protein += Number(entry.protein) || 0;
      acc.carbs += Number(entry.carbs) || 0;
      acc.fat += Number(entry.fat) || 0;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
  return {
    calories: Math.round(totals.calories),
    protein: Number(totals.protein.toFixed(1)),
    carbs: Number(totals.carbs.toFixed(1)),
    fat: Number(totals.fat.toFixed(1)),
  };
}

export function roundMacro(val: number): number {
  return Math.round(val * 10) / 10;
}

export function formatNumber(val: number, maxDecimals = 0): string {
  return val.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}

export function formatLiters(ml: number): string {
  return `${(ml / 1000).toFixed(2)} L`;
}
