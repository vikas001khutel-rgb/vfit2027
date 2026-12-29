import React from 'react';
import { Wallet } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useAppStore } from '../../context/AppStoreContext';

export const SpendPlaceholder: React.FC = () => {
  const { setActiveTab, state } = useAppStore();
  const isBlurred = state.settings.privacyBlurActive && state.settings.blurOnLaunch.spend;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">Spend</h1>
          <p className="text-xs text-ink-muted sm:text-sm">
            ₹ money saved, fitness expenses, and daily discipline budget tracking.
          </p>
        </div>
        <Badge tone="amber">Ready for Slice 3</Badge>
      </div>

      <Card className="flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className={isBlurred ? 'privacy-blur flex flex-col items-center' : 'privacy-reveal flex flex-col items-center'}>
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-emerald-soft)] text-[#10B981]">
            <Wallet className="h-7 w-7" />
          </div>
          <h2 className="text-base font-semibold text-ink-primary">Spend & Savings Reserved</h2>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-ink-muted">
            Privacy Blur, ₹ currency units, and <code className="rounded bg-muted px-1.5 py-0.5">state.spend</code> are ready for Slice 3. All ₹ figures will render with <code className="rounded bg-muted px-1.5 py-0.5">tabular-nums</code>.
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
