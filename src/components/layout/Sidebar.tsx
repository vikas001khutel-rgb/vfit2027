import React from 'react';
import { Eye, EyeOff, Lock, Moon, Sun } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { NAV_ITEMS } from './navItems';

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, state, toggleTheme, togglePrivacyBlur, lockApp } = useAppStore();
  const isDark = state.settings.theme === 'dark';
  const isBlurred = state.settings.privacyBlurActive;

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] flex-col border-r border-line bg-surface lg:flex">
      {/* Brand Wordmark */}
      <div className="flex h-16 items-center gap-2.5 border-b border-line px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#10B981]/12 text-[#10B981]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path
              d="M4.5 6.5L10.5 18.5L19.5 6.5"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="19" cy="17.5" r="2.2" fill="#6366F1" />
          </svg>
        </div>
        <div className="leading-tight">
          <p className="text-[15px] font-bold tracking-tight text-ink-primary">Vfit2027</p>
          <p className="text-[11px] font-medium text-ink-muted">Local-first Tracker</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-sm font-medium transition-all ${
                active
                  ? 'bg-[var(--accent-emerald-soft)] text-[#047857] dark:text-[#34D399]'
                  : 'text-ink-secondary hover:bg-muted hover:text-ink-primary'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <span className="flex items-center gap-2.5">
                <Icon className={`h-[18px] w-[18px] ${active ? 'text-[#10B981]' : 'text-ink-muted'}`} />
                <span>{item.label}</span>
              </span>
              {item.sliceTag && (
                <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                  {item.sliceTag === 'Slice 2' ? 'S2' : 'S3'}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Privacy & Theme Footer */}
      <div className="space-y-2 border-t border-line p-3">
        <button
          type="button"
          onClick={togglePrivacyBlur}
          className={`flex w-full items-center justify-between rounded-[10px] border px-3 py-2 text-xs font-medium transition-colors ${
            isBlurred
              ? 'border-[#F59E0B]/40 bg-[var(--accent-amber-soft)] text-[#B45309] dark:text-[#FBBF24]'
              : 'border-line bg-canvas text-ink-secondary hover:bg-muted hover:text-ink-primary'
          }`}
        >
          <span className="flex items-center gap-2">
            {isBlurred ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            <span>Privacy Blur</span>
          </span>
          <span className="tabular-nums text-[11px] font-semibold">{isBlurred ? 'ON' : 'OFF'}</span>
        </button>

        {state.settings.pinEnabled && (
          <button
            type="button"
            onClick={lockApp}
            className="flex w-full items-center justify-between rounded-[10px] border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-muted hover:text-ink-primary"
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
          className="flex w-full items-center justify-between rounded-[10px] border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-muted hover:text-ink-primary"
          aria-label="Toggle theme mode"
        >
          <span className="flex items-center gap-2">
            {isDark ? <Moon className="h-4 w-4 text-[#6366F1]" /> : <Sun className="h-4 w-4 text-[#F59E0B]" />}
            <span>{isDark ? 'Dark Mode' : 'Normal Mode'}</span>
          </span>
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
            Switch
          </span>
        </button>
      </div>
    </aside>
  );
};
