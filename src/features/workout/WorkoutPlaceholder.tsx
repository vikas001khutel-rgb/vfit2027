import React from 'react';
import { Dumbbell } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useAppStore } from '../../context/AppStoreContext';

export const WorkoutPlaceholder: React.FC = () => {
  const { setActiveTab } = useAppStore();
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">Workout</h1>
          <p className="text-xs text-ink-muted sm:text-sm">
            Strength training log, routines, rest timers, and PR badges.
          </p>
        </div>
        <Badge tone="indigo">Ready for Slice 2</Badge>
      </div>

      <Card className="flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-indigo-soft)] text-[#6366F1]">
          <Dumbbell className="h-7 w-7" />
        </div>
        <h2 className="text-base font-semibold text-ink-primary">Workout Module Reserved</h2>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-ink-muted">
          The storage namespace <code className="rounded bg-muted px-1.5 py-0.5">state.workouts</code> is already wired in{' '}
          <code className="rounded bg-muted px-1.5 py-0.5">vfit2027_state_v1</code> so Slice 2 can drop in exercise templates, set tracking, and PR detection cleanly.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button variant="primary" size="sm" onClick={() => setActiveTab('home')}>
            Back to Home
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setActiveTab('diet')}>
            Open Diet
          </Button>
        </div>
      </Card>
    </div>
  );
};
