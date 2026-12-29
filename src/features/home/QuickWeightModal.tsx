import React, { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export const QuickWeightModal: React.FC = () => {
  const { addWeightModalState, closeAddWeightModal, getDayLog, state, logWeight } = useAppStore();
  const [dateKey, setDateKey] = useState(addWeightModalState.date);
  const [weight, setWeight] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (addWeightModalState.open) {
      setDateKey(addWeightModalState.date);
      const existing = getDayLog(addWeightModalState.date).weightKg;
      setWeight(existing !== null ? String(existing) : String(state.profile.currentWeightKg));
      setError('');
    }
  }, [addWeightModalState.open, addWeightModalState.date, getDayLog, state.profile.currentWeightKg]);

  const existingWeight = getDayLog(dateKey).weightKg;
  const parsedWeight = Number(weight);
  const isDuplicate =
    existingWeight !== null &&
    weight.trim() !== '' &&
    Number.isFinite(parsedWeight) &&
    Math.abs(existingWeight - parsedWeight) < 0.01;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(weight);
    if (!Number.isFinite(val) || val < 20 || val > 350) {
      setError('Enter a valid weight between 20 and 350 kg.');
      return;
    }
    logWeight(dateKey, val);
    closeAddWeightModal();
  };

  return (
    <Modal
      open={addWeightModalState.open}
      onClose={closeAddWeightModal}
      title="Log Weight"
      subtitle="Updates both this day's log and Profile current weight automatically."
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Date"
          type="date"
          value={dateKey}
          onChange={(e) => setDateKey(e.target.value)}
          required
        />
        <Input
          label="Weight"
          type="text"
          inputMode="decimal"
          suffix="kg"
          placeholder="e.g. 80.5"
          value={weight}
          onChange={(e) => {
            setWeight(e.target.value);
            setError('');
          }}
          error={error}
          autoFocus
        />

        {isDuplicate && (
          <div className="flex items-start gap-2 rounded-[10px] border border-[#F59E0B]/30 bg-[var(--accent-amber-soft)] px-3 py-2 text-xs text-[#92400E] dark:text-[#FCD34D]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
            <span>
              Soft warning: <strong>{parsedWeight.toFixed(1)} kg</strong> is already logged for{' '}
              {dateKey}. You can still save to confirm.
            </span>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={closeAddWeightModal}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Save Weight
          </Button>
        </div>
      </form>
    </Modal>
  );
};
