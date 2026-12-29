import React from 'react';
import { Eye, EyeOff, Menu } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { NAV_ITEMS } from './navItems';

interface TopBarProps {
  onOpenDrawer: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenDrawer }) => {
  const { activeTab, state, togglePrivacyBlur } = useAppStore();
  const activeItem = NAV_ITEMS.find((i) => i.id === activeTab);
  const isBlurred = state.settings.privacyBlurActive;

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-surface/95 px-3 backdrop-blur-md lg:hidden">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label="Open menu"
          className="touch-target flex h-10 w-10 items-center justify-center rounded-[10px] text-ink-primary transition-colors hover:bg-muted"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-bold tracking-tight text-ink-primary">Vfit2027</span>
          <span className="text-xs font-medium text-ink-muted">{activeItem?.label}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={togglePrivacyBlur}
        aria-label="Toggle privacy blur"
        className={`touch-target flex h-10 items-center gap-1.5 rounded-[10px] border px-2.5 text-xs font-medium transition-colors ${
          isBlurred
            ? 'border-[#F59E0B]/40 bg-[var(--accent-amber-soft)] text-[#B45309] dark:text-[#FBBF24]'
            : 'border-line bg-canvas text-ink-secondary hover:bg-muted'
        }`}
      >
        {isBlurred ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        <span>{isBlurred ? 'Blurred' : 'Blur'}</span>
      </button>
    </header>
  );
};
