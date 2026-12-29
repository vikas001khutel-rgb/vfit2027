import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';

export const DailyTargetsCard: React.FC = () => {
  const { state, updateTargets } = useAppStore();
  const { targets } = state.profile;

  const setNum = (key: keyof typeof targets, raw: string) => {
    const val = Number(raw);
    if (Number.isFinite(val) && val >= 0) {
      updateTargets({ [key]: val });
    }
  };

  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-emerald-soft)] text-[#10B981]">
          <SlidersHorizontal className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-ink-primary">Daily Targets</h2>
          <p className="text-xs text-ink-muted">
            Drives progress bars on Home and Diet immediately (single source of truth).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <Input
          label="Calories"
          type="text"
          inputMode="numeric"
          suffix="kcal"
          value={String(targets.calories)}
          onChange={(e) => setNum('calories', e.target.value)}
        />
        <Input
          label="Protein"
          type="text"
          inputMode="numeric"
          suffix="g"
          value={String(targets.protein)}
          onChange={(e) => setNum('protein', e.target.value)}
        />
        <Input
          label="Carbs"
          type="text"
          inputMode="numeric"
          suffix="g"
          value={String(targets.carbs)}
          onChange={(e) => setNum('carbs', e.target.value)}
        />
        <Input
          label="Fat"
          type="text"
          inputMode="numeric"
          suffix="g"
          value={String(targets.fat)}
          onChange={(e) => setNum('fat', e.target.value)}
        />
        <Input
          label="Water"
          type="text"
          inputMode="numeric"
          suffix="ml"
          value={String(targets.waterMl)}
          onChange={(e) => setNum('waterMl', e.target.value)}
        />
        <Input
          label="Steps"
          type="text"
          inputMode="numeric"
          suffix="steps"
          value={String(targets.steps)}
          onChange={(e) => setNum('steps', e.target.value)}
        />
        <Input
          label="Stride Length"
          type="text"
          inputMode="decimal"
          suffix="cm"
          value={String(targets.strideLengthCm)}
          onChange={(e) => setNum('strideLengthCm', e.target.value)}
          hint="Used for Home distance (km)."
        />
      </div>
    </Card>
  );
};
