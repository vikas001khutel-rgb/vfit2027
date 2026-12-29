import React from 'react';
import { LineChart } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useAppStore } from '../../context/AppStoreContext';

export const ProgressPlaceholder: React.FC = () => {
  const { setActiveTab, state } = useAppStore();
  const loggedDays = Object.keys(state.dailyLogs).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">Progress</h1>
          <p className="text-xs text-ink-muted sm:text-sm">
            Weight trend curves, weekly averages, calorie adherence, and strength analytics.
          </p>
        </div>
        <Badge tone="indigo">Ready for Slice 2</Badge>
      </div>

      <Card className="flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-indigo-soft)] text-[#6366F1]">
          <LineChart className="h-7 w-7" />
        </div>
        <h2 className="text-base font-semibold text-ink-primary">Analytics Ready for Slice 2</h2>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-ink-muted tabular-nums">
          You currently have <strong>{loggedDays}</strong> daily log{loggedDays === 1 ? '' : 's'} captured in Slice 1. Charts and trendlines will automatically read from{' '}
          <code className="rounded bg-muted px-1.5 py-0.5">state.dailyLogs</code>.
        </p>
        <div className="mt-5">
          <Button variant="primary" size="sm" onClick={() => setActiveTab('home')}>
            Back to Home
          </Button>
        </div>
      </Card>
    </div>
  );
};
