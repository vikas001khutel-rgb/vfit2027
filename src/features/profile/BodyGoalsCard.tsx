import React from 'react';
import { Target } from 'lucide-react';
import type { GoalType } from '../../types/schema';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';

export const BodyGoalsCard: React.FC = () => {
  const { state, updateProfile, pushToast } = useAppStore();
  const { profile } = state;

  const setGoal = (goalType: GoalType) => {
    updateProfile({ goalType });
    pushToast(`Goal switched to ${goalType}`, 'info');
  };

  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-emerald-soft)] text-[#10B981]">
          <Target className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-ink-primary">Body & Goals</h2>
          <p className="text-xs text-ink-muted">
            Current weight automatically stays synced with Home logs.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          label="Display Name"
          value={profile.name}
          onChange={(e) => updateProfile({ name: e.target.value })}
        />
        <Input
          label="Start Weight"
          type="text"
          inputMode="decimal"
          suffix="kg"
          value={String(profile.startWeightKg)}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (Number.isFinite(val) && val >= 0) updateProfile({ startWeightKg: val });
          }}
        />
        <Input
          label="Current Weight (auto-synced)"
          type="text"
          inputMode="decimal"
          suffix="kg"
          value={String(profile.currentWeightKg)}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (Number.isFinite(val) && val >= 0) updateProfile({ currentWeightKg: val });
          }}
        />
        <Input
          label="Target Weight"
          type="text"
          inputMode="decimal"
          suffix="kg"
          value={String(profile.targetWeightKg)}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (Number.isFinite(val) && val >= 0) updateProfile({ targetWeightKg: val });
          }}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-ink-secondary">Goal Type</span>
          <div className="grid grid-cols-3 gap-2">
            {(['Cut', 'Recomp', 'Bulk'] as GoalType[]).map((goal) => {
              const active = profile.goalType === goal;
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setGoal(goal)}
                  className={`min-h-[44px] rounded-[10px] border text-xs font-semibold transition-colors lg:min-h-[38px] ${
                    active
                      ? 'border-[#10B981] bg-[var(--accent-emerald-soft)] text-[#047857] dark:text-[#34D399]'
                      : 'border-line bg-canvas text-ink-secondary hover:bg-muted'
                  }`}
                >
                  {goal}
                </button>
              );
            })}
          </div>
        </div>

        <Input
          label="Weekly Pace"
          type="text"
          inputMode="decimal"
          suffix="kg/wk"
          value={String(profile.weeklyPaceKg)}
          onChange={(e) => {
            const val = Number(e.target.value);
            if (Number.isFinite(val) && val >= 0 && val <= 2) {
              updateProfile({ weeklyPaceKg: val });
            }
          }}
          hint="Used by the TDEE calculator below (e.g. 0.5 kg/wk ≈ 550 kcal/day)."
        />
      </div>
    </Card>
  );
};
