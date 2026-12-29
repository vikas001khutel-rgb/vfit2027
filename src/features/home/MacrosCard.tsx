import React from 'react';
import { Flame, Plus } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { formatNumber, sumMacrosForDay } from '../../utils/calculators';

export const MacrosCard: React.FC = () => {
  const { state, selectedDate, getDayLog, openAddMealModal, setActiveTab } = useAppStore();
  const totals = sumMacrosForDay(getDayLog(selectedDate));
  const { targets } = state.profile;

  const calRemaining = targets.calories - totals.calories;
  const overCalories = calRemaining < 0;

  const macros = [
    {
      label: 'Protein',
      value: totals.protein,
      target: targets.protein,
      color: 'indigo' as const,
      unit: 'g',
    },
    {
      label: 'Carbs',
      value: totals.carbs,
      target: targets.carbs,
      color: 'amber' as const,
      unit: 'g',
    },
    {
      label: 'Fat',
      value: totals.fat,
      target: targets.fat,
      color: 'emerald' as const,
      unit: 'g',
    },
  ];

  return (
    <Card className="flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-[10px] ${
              overCalories
                ? 'bg-[var(--accent-rose-soft)] text-[#EF4444]'
                : 'bg-[var(--accent-indigo-soft)] text-[#6366F1]'
            }`}
          >
            <Flame className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Calories & Macros</h2>
            <button
              type="button"
              onClick={() => setActiveTab('diet')}
              className="text-xs text-ink-muted hover:text-[#10B981]"
            >
              View full diet log →
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => openAddMealModal({ date: selectedDate })}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-[9px] border border-line bg-canvas px-2.5 text-xs font-medium text-ink-primary transition-colors hover:bg-muted lg:min-h-[32px]"
        >
          <Plus className="h-3.5 w-3.5 text-[#10B981]" />
          Meal
        </button>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <div className="tabular-nums">
            <span className="text-2xl font-bold text-ink-primary">{formatNumber(totals.calories)}</span>
            <span className="ml-1 text-xs text-ink-muted">/ {formatNumber(targets.calories)} kcal</span>
          </div>
          <span
            className={`text-xs font-semibold tabular-nums ${
              overCalories ? 'text-[#EF4444]' : 'text-[#10B981]'
            }`}
          >
            {overCalories
              ? `${formatNumber(Math.abs(calRemaining))} over`
              : `${formatNumber(calRemaining)} left`}
          </span>
        </div>
        <ProgressBar
          value={totals.calories}
          max={targets.calories}
          color="emerald"
          overBudgetDanger
          label="Calories progress"
        />
      </div>

      <div className="grid grid-cols-3 gap-3 pt-1">
        {macros.map((m) => {
          const left = Math.round((m.target - m.value) * 10) / 10;
          return (
            <div key={m.label} className="space-y-1.5 min-w-0">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink-secondary">{m.label}</span>
                <span className="text-[11px] text-ink-muted tabular-nums">
                  {left >= 0 ? `${left}g` : `+${Math.abs(left)}g`}
                </span>
              </div>
              <ProgressBar
                value={m.value}
                max={m.target}
                color={m.color}
                height="sm"
                overBudgetDanger={m.label !== 'Protein'}
                label={`${m.label} progress`}
              />
              <p className="text-[11px] text-ink-muted tabular-nums">
                <strong className="font-semibold text-ink-primary">{m.value}</strong> / {m.target}
                {m.unit}
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
