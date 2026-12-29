import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useAppStore } from '../../context/AppStoreContext';

export const SobrietyPlaceholder: React.FC = () => {
  const { setActiveTab, state } = useAppStore();
  const isBlurred = state.settings.privacyBlurActive && state.settings.blurOnLaunch.sobriety;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">Sobriety</h1>
          <p className="text-xs text-ink-muted sm:text-sm">
            Clean streak timers (D:H:M), urge logs, and relapse reset history.
          </p>
        </div>
        <Badge tone="amber">Ready for Slice 3</Badge>
      </div>

      <Card className="flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className={isBlurred ? 'privacy-blur flex flex-col items-center' : 'privacy-reveal flex flex-col items-center'}>
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-amber-soft)] text-[#F59E0B]">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h2 className="text-base font-semibold text-ink-primary">Sobriety Module Reserved</h2>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-ink-muted">
            Privacy Blur and <code className="rounded bg-muted px-1.5 py-0.5">state.sobriety</code> are already integrated. Timers will use <code className="rounded bg-muted px-1.5 py-0.5">tabular-nums</code> (D:H:M) with zero layout jitter.
          </p>
        </div>
        <div className="mt-5">
          <Button variant="primary" size="sm" onClick={() => setActiveTab('home')}>
            Back to Home
          </Button>
        </div>
      </Card>
    </div>
  );
};
