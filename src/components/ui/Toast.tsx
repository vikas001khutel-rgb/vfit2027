import React from 'react';
import { AlertTriangle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useAppStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 lg:bottom-5 lg:right-5"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
          ) : toast.tone === 'warning' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#F59E0B]" />
          ) : toast.tone === 'danger' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#EF4444]" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-[#6366F1]" />
          );

        return (
          <div
            key={toast.id}
            className="animate-toast-in pointer-events-auto flex items-center gap-3 rounded-[12px] border border-line bg-surface px-3.5 py-2.5 shadow-[var(--shadow-popover)]"
          >
            {icon}
            <p className="min-w-0 flex-1 text-xs font-medium leading-snug text-ink-primary">
              {toast.message}
            </p>
            {toast.onUndo && (
              <button
                type="button"
                onClick={() => {
                  toast.onUndo?.();
                  dismissToast(toast.id);
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs font-semibold text-[#10B981] transition-colors hover:bg-line"
              >
                <RotateCcw className="h-3 w-3" />
                Undo
              </button>
            )}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 rounded-md p-1 text-ink-muted hover:bg-muted hover:text-ink-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
