import React, { useEffect, useState } from 'react';
import { Footprints } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { calculateDistanceKm, formatNumber } from '../../utils/calculators';

export const StepsCard: React.FC = () => {
  const { state, selectedDate, getDayLog, setSteps, pushToast } = useAppStore();
  const dayLog = getDayLog(selectedDate);
  const { steps: targetSteps, strideLengthCm } = state.profile.targets;
  const [draft, setDraft] = useState<string>(String(dayLog.steps || ''));

  useEffect(() => {
    setDraft(dayLog.steps > 0 ? String(dayLog.steps) : '');
  }, [dayLog.steps, selectedDate]);

  const distanceKm = calculateDistanceKm(dayLog.steps, strideLengthCm);
  const pct = Math.round((dayLog.steps / Math.max(1, targetSteps)) * 100);

  const commitSteps = () => {
    const parsed = Number(draft.replace(/,/g, '').trim());
    if (draft.trim() === '') {
      setSteps(selectedDate, 0);
      return;
    }
    if (!Number.isFinite(parsed) || parsed < 0) return;
    setSteps(selectedDate, parsed);
    pushToast(`Steps saved: ${formatNumber(Math.round(parsed))}`, 'info');
  };

  return (
    <Card className="flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-indigo-soft)] text-[#6366F1]">
            <Footprints className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Steps & Distance</h2>
            <p className="text-xs text-ink-muted tabular-nums">
              Stride: {strideLengthCm} cm (auto km)
            </p>
          </div>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-ink-primary tabular-nums">
          {pct}%
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <div className="tabular-nums">
            <span className="text-2xl font-bold text-ink-primary">{formatNumber(dayLog.steps)}</span>
            <span className="ml-1 text-xs text-ink-muted">/ {formatNumber(targetSteps)}</span>
          </div>
          <span className="text-sm font-semibold text-[#6366F1] tabular-nums">
            {distanceKm.toFixed(2)} km
          </span>
        </div>
        <ProgressBar
          value={dayLog.steps}
          max={targetSteps}
          color={dayLog.steps >= targetSteps ? 'emerald' : 'indigo'}
          label="Daily steps progress"
        />
      </div>

      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          commitSteps();
        }}
      >
        <input
          type="text"
          inputMode="numeric"
          placeholder="Enter today's steps"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitSteps}
          aria-label="Steps count"
          className="min-h-[44px] flex-1 rounded-[10px] border border-line bg-canvas px-3 text-sm text-ink-primary tabular-nums placeholder:text-ink-muted focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 lg:min-h-[36px]"
        />
        <button
          type="submit"
          className="min-h-[44px] rounded-[10px] border border-line bg-muted px-3.5 text-xs font-semibold text-ink-primary transition-colors hover:bg-line/80 lg:min-h-[36px]"
        >
          Save
        </button>
      </form>
    </Card>
  );
};
