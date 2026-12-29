import React, { useState } from 'react';
import { Eye, Lock, Moon, Shield, Sun } from 'lucide-react';
import type { PrivacyBlurSettings } from '../../types/schema';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';

export const ThemePrivacyCard: React.FC = () => {
  const {
    state,
    setTheme,
    togglePrivacyBlur,
    updateBlurOnLaunch,
    enablePin,
    disablePin,
    lockApp,
  } = useAppStore();

  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinDraft, setPinDraft] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinError, setPinError] = useState('');

  const blurItems: { key: keyof PrivacyBlurSettings; label: string; desc: string }[] = [
    { key: 'sobriety', label: 'Sobriety', desc: 'Blur sobriety timers & stats (Slice 3)' },
    {
      key: 'personalControl',
      label: 'Personal Control',
      desc: 'Blur sensitive habit metrics (Slice 3)',
    },
    { key: 'mood', label: 'Mood', desc: 'Blur mood & craving notes on Home' },
    { key: 'spend', label: 'Spend', desc: 'Blur ₹ saved & spending totals (Slice 3)' },
  ];

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pinDraft)) {
      setPinError('PIN must be exactly 4 digits.');
      return;
    }
    if (pinDraft !== pinConfirm) {
      setPinError('PIN confirmation does not match.');
      return;
    }
    enablePin(pinDraft);
    setPinDraft('');
    setPinConfirm('');
    setPinError('');
    setPinModalOpen(false);
  };

  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-indigo-soft)] text-[#6366F1]">
          <Shield className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-ink-primary">Theme & Privacy</h2>
          <p className="text-xs text-ink-muted">
            Appearance mode, 4-digit PIN lock, and sensitive card blur controls.
          </p>
        </div>
      </div>

      {/* Dark / Normal Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-line bg-canvas p-3.5">
        <div>
          <p className="text-sm font-medium text-ink-primary">Appearance Theme</p>
          <p className="text-xs text-ink-muted">Persisted locally across reloads</p>
        </div>
        <div className="inline-flex rounded-[10px] border border-line bg-surface p-1">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-xs font-semibold transition-colors ${
              state.settings.theme === 'light'
                ? 'bg-[var(--accent-emerald-soft)] text-[#047857]'
                : 'text-ink-muted hover:text-ink-primary'
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            Normal
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`inline-flex items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-xs font-semibold transition-colors ${
              state.settings.theme === 'dark'
                ? 'bg-[var(--accent-indigo-soft)] text-[#818CF8]'
                : 'text-ink-muted hover:text-ink-primary'
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            Dark
          </button>
        </div>
      </div>

      {/* 4-Digit PIN Lock */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-line bg-canvas p-3.5">
        <div className="flex items-start gap-2.5">
          <Lock className="mt-0.5 h-4 w-4 text-[#10B981]" />
          <div>
            <p className="text-sm font-medium text-ink-primary">4-Digit PIN Lock</p>
            <p className="text-xs text-ink-muted">
              {state.settings.pinEnabled
                ? 'Enabled — required when launching the app.'
                : 'Optional local PIN screen for extra privacy on shared devices.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {state.settings.pinEnabled ? (
            <>
              <Button size="sm" variant="secondary" onClick={lockApp}>
                Lock Now
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setPinModalOpen(true)}>
                Change PIN
              </Button>
              <Button size="sm" variant="danger" onClick={disablePin}>
                Disable
              </Button>
            </>
          ) : (
            <Button size="sm" variant="primary" onClick={() => setPinModalOpen(true)}>
              Enable PIN
            </Button>
          )}
        </div>
      </div>

      {/* Privacy Blur Controls */}
      <div className="space-y-3 rounded-[12px] border border-line bg-canvas p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-[#F59E0B]" />
            <div>
              <p className="text-sm font-medium text-ink-primary">
                Hide Sensitive Cards / Blur on Launch
              </p>
              <p className="text-xs text-ink-muted">
                Choose which sections blur when Privacy Blur is active or on launch.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant={state.settings.privacyBlurActive ? 'amber' : 'secondary'}
            onClick={togglePrivacyBlur}
          >
            Blur Now: {state.settings.privacyBlurActive ? 'ON' : 'OFF'}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {blurItems.map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-[10px] border border-line bg-surface px-3 py-2.5"
            >
              <div>
                <p className="text-xs font-semibold text-ink-primary">{item.label}</p>
                <p className="text-[11px] text-ink-muted">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={state.settings.blurOnLaunch[item.key]}
                onChange={(e) => updateBlurOnLaunch({ [item.key]: e.target.checked })}
                className="h-4 w-4 accent-[#10B981]"
              />
            </label>
          ))}
        </div>
      </div>

      <Modal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        title={state.settings.pinEnabled ? 'Change 4-Digit PIN' : 'Set 4-Digit PIN'}
        subtitle="Stored locally as a non-reversible hash inside vfit2027_state_v1."
        maxWidthClass="max-w-sm"
      >
        <form onSubmit={handleSavePin} className="space-y-3">
          <Input
            label="New 4-digit PIN"
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="••••"
            value={pinDraft}
            onChange={(e) => {
              setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4));
              setPinError('');
            }}
            autoFocus
          />
          <Input
            label="Confirm PIN"
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="••••"
            value={pinConfirm}
            onChange={(e) => {
              setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 4));
              setPinError('');
            }}
            error={pinError}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setPinModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save PIN
            </Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
};
