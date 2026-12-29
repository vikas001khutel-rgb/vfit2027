import React from 'react';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { formatNumber, sumMacrosForDay } from '../../utils/calculators';

export const MacroSummaryStrip: React.FC = () => {
  const { state, selectedDate, getDayLog } = useAppStore();
  const totals = sumMacrosForDay(getDayLog(selectedDate));
  const { targets } = state.profile;

  const items = [
    {
      label: 'Calories',
      value: totals.calories,
      target: targets.calories,
      unit: 'kcal',
      color: 'emerald' as const,
      overDanger: true,
    },
    {
      label: 'Protein',
      value: totals.protein,
      target: targets.protein,
      unit: 'g',
      color: 'indigo' as const,
      overDanger: false,
    },
    {
      label: 'Carbs',
      value: totals.carbs,
      target: targets.carbs,
      unit: 'g',
      color: 'amber' as const,
      overDanger: true,
    },
    {
      label: 'Fat',
      value: totals.fat,
      target: targets.fat,
      unit: 'g',
      color: 'emerald' as const,
      overDanger: true,
    },
  ];

  return (
    <Card padding="sm">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map((item) => {
          const remaining = Math.round((item.target - item.value) * 10) / 10;
          const isOver = remaining < 0;
          return (
            <div key={item.label} className="space-y-1.5 min-w-0">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-ink-secondary">{item.label}</span>
                <span
                  className={`font-semibold tabular-nums ${
                    isOver && item.overDanger ? 'text-[#EF4444]' : 'text-[#10B981]'
                  }`}
                >
                  {isOver
                    ? `${formatNumber(Math.abs(remaining), 1)} over`
                    : `${formatNumber(remaining, 1)} left`}
                </span>
              </div>
              <div className="flex items-baseline gap-1 tabular-nums">
                <span className="text-lg font-bold text-ink-primary">
                  {formatNumber(item.value, item.unit === 'kcal' ? 0 : 1)}
                </span>
                <span className="text-xs text-ink-muted">
                  / {formatNumber(item.target)} {item.unit}
                </span>
              </div>
              <ProgressBar
                value={item.value}
                max={item.target}
                color={item.color}
                height="sm"
                overBudgetDanger={item.overDanger}
                label={`${item.label} summary`}
              />
            </div>
          );
        })}
      </div>
    </Card>
  );
};
