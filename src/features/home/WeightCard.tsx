import React from 'react';
import { Plus, Scale } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';

export const WeightCard: React.FC = () => {
  const { state, selectedDate, getDayLog, openAddWeightModal } = useAppStore();
  const { startWeightKg, currentWeightKg, targetWeightKg, goalType } = state.profile;
  const dayLog = getDayLog(selectedDate);

  const displayWeight = dayLog.weightKg ?? currentWeightKg;
  const totalJourney = Math.abs(startWeightKg - targetWeightKg);
  const completed =
    goalType === 'Bulk'
      ? Math.max(0, currentWeightKg - startWeightKg)
      : Math.max(0, startWeightKg - currentWeightKg);
  const remainingDelta = Number((currentWeightKg - targetWeightKg).toFixed(1));
  const absRemaining = Math.abs(remainingDelta);

  return (
    <Card className="flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-emerald-soft)] text-[#10B981]">
            <Scale className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Weight</h2>
            <p className="text-xs text-ink-muted">
              {dayLog.weightKg !== null ? 'Logged on selected date' : 'Latest synced weight'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => openAddWeightModal(selectedDate)}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-[9px] border border-line bg-canvas px-2.5 text-xs font-medium text-ink-primary transition-colors hover:bg-muted lg:min-h-[32px]"
        >
          <Plus className="h-3.5 w-3.5 text-[#10B981]" />
          Log
        </button>
      </div>

      <div className="flex items-baseline justify-between gap-3">
        <div>
          <span className="text-3xl font-bold tracking-tight text-ink-primary tabular-nums">
            {displayWeight.toFixed(1)}
          </span>
          <span className="ml-1 text-sm font-medium text-ink-muted">kg</span>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums ${
            absRemaining < 0.2
              ? 'bg-[var(--accent-emerald-soft)] text-[#047857] dark:text-[#34D399]'
              : 'bg-muted text-ink-secondary'
          }`}
        >
          {absRemaining < 0.2
            ? 'At target'
            : `${absRemaining.toFixed(1)} kg ${remainingDelta > 0 ? 'to lose' : 'to gain'}`}
        </span>
      </div>

      <div className="space-y-2">
        <ProgressBar
          value={totalJourney > 0 ? completed : 1}
          max={totalJourney > 0 ? totalJourney : 1}
          color="emerald"
          height="sm"
          label="Weight goal progress"
        />
        <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
          <div>
            <p className="text-ink-muted">Start</p>
            <p className="font-semibold text-ink-primary tabular-nums">{startWeightKg.toFixed(1)} kg</p>
          </div>
          <div className="text-center">
            <p className="text-ink-muted">Current</p>
            <p className="font-semibold text-[#10B981] tabular-nums">{currentWeightKg.toFixed(1)} kg</p>
          </div>
          <div className="text-right">
            <p className="text-ink-muted">Target</p>
            <p className="font-semibold text-ink-primary tabular-nums">{targetWeightKg.toFixed(1)} kg</p>
          </div>
        </div>
      </div>
    </Card>
  );
};
