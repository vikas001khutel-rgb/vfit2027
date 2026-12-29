import React from 'react';
import { Droplets, RotateCcw } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { Button } from '../../components/ui/Button';
import { formatLiters, formatNumber } from '../../utils/calculators';

export const WaterCard: React.FC = () => {
  const { state, selectedDate, getDayLog, addWater, undoLastWater } = useAppStore();
  const dayLog = getDayLog(selectedDate);
  const targetMl = state.profile.targets.waterMl;
  const remaining = Math.max(0, targetMl - dayLog.waterMl);
  const pct = Math.round((dayLog.waterMl / Math.max(1, targetMl)) * 100);

  return (
    <Card className="flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-indigo-soft)] text-[#6366F1]">
            <Droplets className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Water Tracker</h2>
            <p className="text-xs text-ink-muted tabular-nums">
              {remaining > 0 ? `${formatNumber(remaining)} ml remaining` : 'Daily hydration target hit'}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-ink-primary tabular-nums">
          {pct}%
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <div className="tabular-nums">
            <span className="text-2xl font-bold text-ink-primary">{formatNumber(dayLog.waterMl)}</span>
            <span className="ml-1 text-xs text-ink-muted">ml</span>
          </div>
          <span className="text-xs font-medium text-ink-muted tabular-nums">
            {formatLiters(dayLog.waterMl)} / {formatLiters(targetMl)}
          </span>
        </div>
        <ProgressBar
          value={dayLog.waterMl}
          max={targetMl}
          color={dayLog.waterMl >= targetMl ? 'emerald' : 'indigo'}
          label="Water intake progress"
        />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Button size="sm" variant="secondary" onClick={() => addWater(selectedDate, 250)}>
          <span className="tabular-nums">+250ml</span>
        </Button>
        <Button size="sm" variant="primary" onClick={() => addWater(selectedDate, 500)}>
          <span className="tabular-nums">+500ml</span>
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => undoLastWater(selectedDate)}
          disabled={dayLog.waterEvents.length === 0}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Undo
        </Button>
      </div>
    </Card>
  );
};
