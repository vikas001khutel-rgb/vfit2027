import React from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import {
  formatDateDisplay,
  formatFullDate,
  getTodayKey,
  isFutureDate,
  isPastDate,
  shiftDateKey,
} from '../../utils/date';
import { Badge } from '../ui/Badge';

interface DateSwitcherBarProps {
  rightSlot?: React.ReactNode;
}

export const DateSwitcherBar: React.FC<DateSwitcherBarProps> = ({ rightSlot }) => {
  const { selectedDate, setSelectedDate } = useAppStore();
  const past = isPastDate(selectedDate);
  const future = isFutureDate(selectedDate);
  const isToday = !past && !future;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center rounded-[12px] border border-line bg-surface p-1 shadow-[var(--shadow-card)]">
          <button
            type="button"
            onClick={() => setSelectedDate(shiftDateKey(selectedDate, -1))}
            aria-label="Previous day"
            className="touch-target flex h-9 w-9 items-center justify-center rounded-[8px] text-ink-secondary transition-colors hover:bg-muted hover:text-ink-primary lg:h-8 lg:w-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <label className="relative flex cursor-pointer items-center gap-2 px-3 py-1 text-sm font-semibold text-ink-primary">
            <CalendarDays className="h-4 w-4 text-[#10B981]" />
            <span>{formatDateDisplay(selectedDate)}</span>
            <span className="hidden text-xs font-normal text-ink-muted tabular-nums sm:inline">
              · {formatFullDate(selectedDate)}
            </span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
              aria-label="Pick date"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>

          <button
            type="button"
            onClick={() => setSelectedDate(shiftDateKey(selectedDate, 1))}
            aria-label="Next day"
            className="touch-target flex h-9 w-9 items-center justify-center rounded-[8px] text-ink-secondary transition-colors hover:bg-muted hover:text-ink-primary lg:h-8 lg:w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {!isToday && (
          <button
            type="button"
            onClick={() => setSelectedDate(getTodayKey())}
            className="rounded-[9px] border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-muted hover:text-ink-primary"
          >
            Jump to Today
          </button>
        )}

        {past && (
          <Badge tone="amber">
            <Clock className="h-3 w-3" />
            Viewing Past Date
          </Badge>
        )}
        {future && (
          <Badge tone="indigo">
            <Clock className="h-3 w-3" />
            Future Date
          </Badge>
        )}
      </div>

      {rightSlot && <div className="flex items-center gap-2">{rightSlot}</div>}
    </div>
  );
};
