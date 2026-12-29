import React, { useMemo } from 'react';
import { Calculator, CheckCircle2 } from 'lucide-react';
import type { ActivityLevel, Gender } from '../../types/schema';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { ACTIVITY_MULTIPLIERS, calculateBodyMetrics, formatNumber } from '../../utils/calculators';

export const CalculatorsCard: React.FC = () => {
  const { state, updateProfile, updateTargets, pushToast } = useAppStore();
  const { profile } = state;

  const metrics = useMemo(
    () =>
      calculateBodyMetrics({
        age: profile.age,
        gender: profile.gender,
        heightCm: profile.heightCm,
        weightKg: profile.currentWeightKg,
        activityLevel: profile.activityLevel,
        goalType: profile.goalType,
        weeklyPaceKg: profile.weeklyPaceKg,
      }),
    [
      profile.age,
      profile.gender,
      profile.heightCm,
      profile.currentWeightKg,
      profile.activityLevel,
      profile.goalType,
      profile.weeklyPaceKg,
    ]
  );

  const handleApplyToTargets = () => {
    updateTargets({
      calories: metrics.recommendedCalories,
      protein: metrics.recommendedProtein,
      carbs: metrics.recommendedCarbs,
      fat: metrics.recommendedFat,
      waterMl: metrics.recommendedWaterMl,
    });
    pushToast(
      `Applied ${formatNumber(metrics.recommendedCalories)} kcal & macro targets to Home/Diet`,
      'success'
    );
  };

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-indigo-soft)] text-[#6366F1]">
            <Calculator className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">
              BMI, BMR & TDEE Calculators
            </h2>
            <p className="text-xs text-ink-muted">Mifflin-St Jeor formula with one-click target sync</p>
          </div>
        </div>
        <Button variant="primary" size="sm" onClick={handleApplyToTargets}>
          <CheckCircle2 className="h-3.5 w-3.5" />
          Apply to Targets
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Input
          label="Age"
          type="text"
          inputMode="numeric"
          suffix="yrs"
          value={String(profile.age)}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (Number.isFinite(val) && val > 0 && val < 120) updateProfile({ age: val });
          }}
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="calc-gender" className="text-xs font-medium text-ink-secondary">
            Gender
          </label>
          <select
            id="calc-gender"
            value={profile.gender}
            onChange={(e) => updateProfile({ gender: e.target.value as Gender })}
            className="min-h-[44px] w-full rounded-[10px] border border-line bg-canvas px-3 text-sm text-ink-primary focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 lg:min-h-[38px]"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <Input
          label="Height"
          type="text"
          inputMode="decimal"
          suffix="cm"
          value={String(profile.heightCm)}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (Number.isFinite(val) && val > 50 && val < 260) updateProfile({ heightCm: val });
          }}
        />
        <Input
          label="Weight"
          type="text"
          inputMode="decimal"
          suffix="kg"
          value={String(profile.currentWeightKg)}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (Number.isFinite(val) && val > 20 && val < 350) updateProfile({ currentWeightKg: val });
          }}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="calc-activity" className="text-xs font-medium text-ink-secondary">
          Activity Level
        </label>
        <select
          id="calc-activity"
          value={profile.activityLevel}
          onChange={(e) => updateProfile({ activityLevel: e.target.value as ActivityLevel })}
          className="min-h-[44px] w-full rounded-[10px] border border-line bg-canvas px-3 text-sm text-ink-primary focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 lg:min-h-[38px]"
        >
          {(Object.keys(ACTIVITY_MULTIPLIERS) as ActivityLevel[]).map((level) => (
            <option key={level} value={level}>
              {ACTIVITY_MULTIPLIERS[level].label} — {ACTIVITY_MULTIPLIERS[level].desc} (×
              {ACTIVITY_MULTIPLIERS[level].factor})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-[12px] border border-line bg-canvas p-3">
          <p className="text-[11px] font-medium text-ink-muted">BMI</p>
          <p className="mt-1 text-xl font-bold text-ink-primary tabular-nums">{metrics.bmi}</p>
          <p className="text-[11px] font-medium text-[#6366F1]">{metrics.bmiCategory}</p>
        </div>
        <div className="rounded-[12px] border border-line bg-canvas p-3">
          <p className="text-[11px] font-medium text-ink-muted">BMR</p>
          <p className="mt-1 text-xl font-bold text-ink-primary tabular-nums">
            {formatNumber(metrics.bmr)}
          </p>
          <p className="text-[11px] text-ink-muted">kcal / day rest</p>
        </div>
        <div className="rounded-[12px] border border-line bg-canvas p-3">
          <p className="text-[11px] font-medium text-ink-muted">TDEE</p>
          <p className="mt-1 text-xl font-bold text-ink-primary tabular-nums">
            {formatNumber(metrics.tdee)}
          </p>
          <p className="text-[11px] text-ink-muted">maintenance kcal</p>
        </div>
        <div className="rounded-[12px] border border-[#10B981]/30 bg-[var(--accent-emerald-soft)] p-3">
          <p className="text-[11px] font-medium text-[#047857] dark:text-[#34D399]">
            {profile.goalType} Target
          </p>
          <p className="mt-1 text-xl font-bold text-[#047857] dark:text-[#34D399] tabular-nums">
            {formatNumber(metrics.recommendedCalories)}
          </p>
          <p className="text-[11px] text-[#047857]/80 dark:text-[#34D399]/80 tabular-nums">
            P {metrics.recommendedProtein} · C {metrics.recommendedCarbs} · F {metrics.recommendedFat}
          </p>
        </div>
      </div>
    </Card>
  );
};
