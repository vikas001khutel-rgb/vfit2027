import React from 'react';
import { Dumbbell, Home, Menu, Utensils } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';

interface BottomNavProps {
  onOpenDrawer: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ onOpenDrawer }) => {
  const { activeTab, setActiveTab } = useAppStore();

  const tabs = [
    { id: 'home' as const, label: 'Home', icon: Home },
    { id: 'diet' as const, label: 'Diet', icon: Utensils },
    { id: 'workout' as const, label: 'Workout', icon: Dumbbell },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur-md pb-safe lg:hidden"
    >
      <div className="grid grid-cols-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`touch-target flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
                active ? 'text-[#10B981]' : 'text-ink-muted hover:text-ink-primary'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={onOpenDrawer}
          className="touch-target flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium text-ink-muted transition-colors hover:text-ink-primary"
        >
          <Menu className="h-5 w-5" />
          <span>Menu</span>
        </button>
      </div>
    </nav>
  );
};
