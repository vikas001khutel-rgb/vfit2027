import React, { useState } from 'react';
import { Lock, Delete } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';

export const PinLockScreen: React.FC = () => {
  const { isLocked, unlockWithPin } = useAppStore();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  if (!isLocked) return null;

  const submitPin = (nextPin: string) => {
    const ok = unlockWithPin(nextPin);
    if (!ok) {
      setError(true);
      setPin('');
      window.setTimeout(() => setError(false), 1200);
    }
  };

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    const next = `${pin}${digit}`;
    setPin(next);
    setError(false);
    if (next.length === 4) {
      window.setTimeout(() => submitPin(next), 90);
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-canvas p-6">
      <div className="w-full max-w-xs rounded-[18px] border border-line bg-surface p-6 text-center shadow-[var(--shadow-popover)]">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-emerald-soft)] text-[#10B981]">
          <Lock className="h-5 w-5" />
        </div>
        <h1 className="text-lg font-semibold text-ink-primary">Vfit2027 Locked</h1>
        <p className="mt-1 text-xs text-ink-muted">Enter your 4-digit PIN to continue</p>

        <div className="my-5 flex items-center justify-center gap-3">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`h-3.5 w-3.5 rounded-full border transition-all ${
                error
                  ? 'border-[#EF4444] bg-[#EF4444]'
                  : idx < pin.length
                    ? 'border-[#10B981] bg-[#10B981]'
                    : 'border-line bg-muted'
              }`}
            />
          ))}
        </div>

        {error && <p className="mb-3 text-xs font-medium text-[#EF4444]">Incorrect PIN. Try again.</p>}

        <div className="grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="touch-target flex h-12 items-center justify-center rounded-[12px] border border-line bg-canvas text-base font-semibold text-ink-primary tabular-nums transition-colors hover:bg-muted active:scale-95"
            >
              {digit}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="touch-target flex h-12 items-center justify-center rounded-[12px] border border-line bg-canvas text-base font-semibold text-ink-primary tabular-nums transition-colors hover:bg-muted active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleDelete}
            aria-label="Backspace"
            className="touch-target flex h-12 items-center justify-center rounded-[12px] border border-line bg-canvas text-ink-secondary transition-colors hover:bg-muted hover:text-ink-primary active:scale-95"
          >
            <Delete className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
