import React from 'react';
import { Check, Pill, Sparkles } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';

export const RoutineCards: React.FC = () => {
  const { state, selectedDate, getDayLog, toggleGrooming, toggleSupplement, setActiveTab } =
    useAppStore();
  const dayLog = getDayLog(selectedDate);
  const groomingItems = state.profile.groomingChecklist;
  const supplementItems = state.profile.supplementsChecklist;

  const groomingDoneCount = groomingItems.filter((i) => dayLog.groomingDone[i.id]).length;
  const suppDoneCount = supplementItems.filter((i) => dayLog.supplementsDone[i.id]).length;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* AM / PM Grooming Checklist */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-emerald-soft)] text-[#10B981]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">AM / PM Grooming</h2>
              <p className="text-xs text-ink-muted tabular-nums">
                {groomingDoneCount} / {groomingItems.length} completed
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="text-xs font-medium text-ink-muted hover:text-[#10B981]"
          >
            Edit list
          </button>
        </div>

        <div className="space-y-1.5">
          {groomingItems.length === 0 ? (
            <p className="text-xs text-ink-muted">No grooming items configured in Profile.</p>
          ) : (
            groomingItems.map((item) => {
              const checked = Boolean(dayLog.groomingDone[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleGrooming(selectedDate, item.id)}
                  className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-[10px] border px-3 py-2 text-left text-sm transition-colors lg:min-h-[38px] ${
                    checked
                      ? 'border-[#10B981]/30 bg-[var(--accent-emerald-soft)] text-ink-primary'
                      : 'border-line bg-canvas text-ink-secondary hover:bg-muted hover:text-ink-primary'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        checked
                          ? 'border-[#10B981] bg-[#10B981] text-white'
                          : 'border-line bg-surface'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span className={checked ? 'font-medium line-through opacity-80' : 'font-medium'}>
                      {item.label}
                    </span>
                  </span>
                  {item.period && (
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                      {item.period}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </Card>

      {/* Supplements / Medicines Checklist */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-indigo-soft)] text-[#6366F1]">
              <Pill className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-ink-primary">Supplements / Medicines</h2>
              <p className="text-xs text-ink-muted tabular-nums">
                {suppDoneCount} / {supplementItems.length} taken today
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className="text-xs font-medium text-ink-muted hover:text-[#10B981]"
          >
            Edit list
          </button>
        </div>

        <div className="space-y-1.5">
          {supplementItems.length === 0 ? (
            <p className="text-xs text-ink-muted">No supplements configured in Profile.</p>
          ) : (
            supplementItems.map((item) => {
              const checked = Boolean(dayLog.supplementsDone[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleSupplement(selectedDate, item.id)}
                  className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-[10px] border px-3 py-2 text-left text-sm transition-colors lg:min-h-[38px] ${
                    checked
                      ? 'border-[#10B981]/30 bg-[var(--accent-emerald-soft)] text-ink-primary'
                      : 'border-line bg-canvas text-ink-secondary hover:bg-muted hover:text-ink-primary'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        checked
                          ? 'border-[#10B981] bg-[#10B981] text-white'
                          : 'border-line bg-surface'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span className={checked ? 'font-medium line-through opacity-80' : 'font-medium'}>
                      {item.label}
                    </span>
                  </span>
                  {item.period && (
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                      {item.period}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
};
