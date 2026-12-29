import React, { useEffect } from 'react';
import { Eye, EyeOff, Lock, Moon, Sun, X } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { NAV_ITEMS } from './navItems';

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({ open, onClose }) => {
  const { activeTab, setActiveTab, state, toggleTheme, togglePrivacyBlur, lockApp } = useAppStore();
  const isDark = state.settings.theme === 'dark';
  const isBlurred = state.settings.privacyBlurActive;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation drawer"
    >
      <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px]" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-[272px] max-w-[82vw] flex-col border-r border-line bg-surface shadow-[var(--shadow-popover)]">
        <div className="flex h-14 items-center justify-between border-b border-line px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#10B981]/12 text-[#10B981]">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                <path
                  d="M4.5 6.5L10.5 18.5L19.5 6.5"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-[15px] font-bold tracking-tight text-ink-primary">Vfit2027</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation drawer"
            className="touch-target flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted hover:bg-muted hover:text-ink-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  onClose();
                }}
                className={`touch-target flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--accent-emerald-soft)] text-[#047857] dark:text-[#34D399]'
                    : 'text-ink-secondary hover:bg-muted hover:text-ink-primary'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`h-[18px] w-[18px] ${active ? 'text-[#10B981]' : 'text-ink-muted'}`} />
                  <span>{item.label}</span>
                </span>
                {item.sliceTag && (
                  <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                    {item.sliceTag}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-line p-3 pb-safe">
          <button
            type="button"
            onClick={togglePrivacyBlur}
            className={`touch-target flex w-full items-center justify-between rounded-[10px] border px-3 py-2 text-xs font-medium ${
              isBlurred
                ? 'border-[#F59E0B]/40 bg-[var(--accent-amber-soft)] text-[#B45309] dark:text-[#FBBF24]'
                : 'border-line bg-canvas text-ink-secondary'
            }`}
          >
            <span className="flex items-center gap-2">
              {isBlurred ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              <span>Privacy Blur</span>
            </span>
            <span className="font-semibold">{isBlurred ? 'ON' : 'OFF'}</span>
          </button>

          {state.settings.pinEnabled && (
            <button
              type="button"
              onClick={() => {
                onClose();
                lockApp();
              }}
              className="touch-target flex w-full items-center justify-between rounded-[10px] border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink-secondary"
            >
              <span className="flex items-center gap-2">
                <Lock className="h-4 w-4" />
                <span>Lock App</span>
              </span>
              <span className="text-[11px] text-ink-muted">PIN</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className="touch-target flex w-full items-center justify-between rounded-[10px] border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink-secondary"
          >
            <span className="flex items-center gap-2">
              {isDark ? <Moon className="h-4 w-4 text-[#6366F1]" /> : <Sun className="h-4 w-4 text-[#F59E0B]" />}
              <span>{isDark ? 'Dark Mode' : 'Normal Mode'}</span>
            </span>
            <span className="text-[11px] text-ink-muted">Switch</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
