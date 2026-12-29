import React from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import type { MealLogEntry, MealType } from '../../types/schema';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';
import { formatNumber } from '../../utils/calculators';

interface MealSectionProps {
  meal: MealType;
  entries: MealLogEntry[];
  onEditEntry: (entry: MealLogEntry) => void;
}

export const MealSection: React.FC<MealSectionProps> = ({ meal, entries, onEditEntry }) => {
  const { selectedDate, openAddMealModal, deleteMealEntry } = useAppStore();

  const subtotal = entries.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fat: acc.fat + item.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  return (
    <Card padding="none" className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas/40 px-4 py-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h2 className="text-sm font-semibold text-ink-primary">{meal}</h2>
          <p className="text-xs text-ink-muted tabular-nums">
            <span className="font-semibold text-ink-primary">{formatNumber(subtotal.calories)}</span> kcal
            <span className="mx-1.5 text-line">|</span>P {Math.round(subtotal.protein * 10) / 10}g
            <span className="mx-1.5 text-line">·</span>C {Math.round(subtotal.carbs * 10) / 10}g
            <span className="mx-1.5 text-line">·</span>F {Math.round(subtotal.fat * 10) / 10}g
          </p>
        </div>

        <button
          type="button"
          onClick={() => openAddMealModal({ meal, date: selectedDate })}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-[9px] border border-line bg-surface px-2.5 text-xs font-medium text-ink-primary transition-colors hover:bg-muted lg:min-h-[32px]"
        >
          <Plus className="h-3.5 w-3.5 text-[#10B981]" />
          Add
        </button>
      </div>

      {entries.length === 0 ? (
        <div className="px-4 py-5 text-center text-xs text-ink-muted">
          No items logged for {meal.toLowerCase()} yet.
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex flex-col gap-2 px-4 py-3 transition-colors hover:bg-canvas/50 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-ink-primary">{entry.name}</p>
                  <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-ink-secondary">
                    {entry.serving}
                  </span>
                </div>
                {entry.notes && (
                  <p className="mt-0.5 text-xs text-ink-muted">{entry.notes}</p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="flex items-center gap-3 text-xs tabular-nums">
                  <span className="font-semibold text-ink-primary">
                    {formatNumber(entry.calories)} kcal
                  </span>
                  <span className="text-[#6366F1]">P {entry.protein}g</span>
                  <span className="text-[#B45309] dark:text-[#FBBF24]">C {entry.carbs}g</span>
                  <span className="text-[#047857] dark:text-[#34D399]">F {entry.fat}g</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEditEntry(entry)}
                    aria-label={`Edit ${entry.name}`}
                    className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-muted hover:text-ink-primary"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMealEntry(selectedDate, entry.id)}
                    aria-label={`Delete ${entry.name}`}
                    className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-[var(--accent-rose-soft)] hover:text-[#EF4444]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};
