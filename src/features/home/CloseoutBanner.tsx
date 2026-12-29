import React from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';

export const CloseoutBanner: React.FC = () => {
  const { state, selectedDate, getDayLog, dismissCloseoutBanner } = useAppStore();
  const log = getDayLog(selectedDate);

  if (state.settings.closeoutBannerDismissedDates.includes(selectedDate)) {
    return null;
  }

  const totalGrooming = state.profile.groomingChecklist.length;
  const doneGrooming = state.profile.groomingChecklist.filter(
    (item) => log.groomingDone[item.id]
  ).length;
  const pendingGrooming = totalGrooming - doneGrooming;
  const missingSleep = log.sleepHours === null;

  if (pendingGrooming === 0 && !missingSleep) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#10B981]/25 bg-[var(--accent-emerald-soft)] px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-[#047857] dark:text-[#34D399]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span className="font-medium">
            Done for today — AM/PM grooming and sleep check-in are complete.
          </span>
        </div>
        <button
          type="button"
          onClick={() => dismissCloseoutBanner(selectedDate)}
          aria-label="Dismiss closeout notice"
          className="rounded-md p-1 text-[#047857]/70 hover:bg-black/5 dark:text-[#34D399]/80"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  const items: string[] = [];
  if (pendingGrooming > 0) {
    items.push(`${pendingGrooming} grooming item${pendingGrooming === 1 ? '' : 's'}`);
  }
  if (missingSleep) {
    items.push('sleep check-in');
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#F59E0B]/30 bg-[var(--accent-amber-soft)] px-4 py-2.5">
      <div className="flex items-center gap-2.5 text-xs text-[#92400E] dark:text-[#FCD34D]">
        <Sparkles className="h-4 w-4 shrink-0 text-[#F59E0B]" />
        <span>
          <strong className="font-semibold">Done for Today check:</strong> Still pending{' '}
          <span className="font-medium">{items.join(' and ')}</span>. Non-blocking — finish whenever ready.
        </span>
      </div>
      <button
        type="button"
        onClick={() => dismissCloseoutBanner(selectedDate)}
        className="rounded-md px-2 py-1 text-xs font-medium text-[#92400E] hover:bg-black/5 dark:text-[#FCD34D]"
      >
        Dismiss
      </button>
    </div>
  );
};
