import React, { useEffect, useState } from 'react';
import { MEAL_TYPES, type MealLogEntry, type MealType } from '../../types/schema';
import { useAppStore } from '../../context/AppStoreContext';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

interface AddFoodModalProps {
  editingEntry?: MealLogEntry | null;
  onClearEditing?: () => void;
}

export const AddFoodModal: React.FC<AddFoodModalProps> = ({ editingEntry, onClearEditing }) => {
  const { addMealModalState, closeAddMealModal, selectedDate, addMealEntry, updateMealEntry } =
    useAppStore();

  const isOpen = addMealModalState.open || Boolean(editingEntry);

  const [dateKey, setDateKey] = useState(selectedDate);
  const [meal, setMeal] = useState<MealType>('Breakfast');
  const [name, setName] = useState('');
  const [serving, setServing] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [notes, setNotes] = useState('');
  const [saveToLibrary, setSaveToLibrary] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingEntry) {
      setDateKey(selectedDate);
      setMeal(editingEntry.meal);
      setName(editingEntry.name);
      setServing(editingEntry.serving);
      setCalories(String(editingEntry.calories));
      setProtein(String(editingEntry.protein));
      setCarbs(String(editingEntry.carbs));
      setFat(String(editingEntry.fat));
      setNotes(editingEntry.notes ?? '');
      setSaveToLibrary(false);
      setError('');
    } else if (addMealModalState.open) {
      setDateKey(addMealModalState.date);
      setMeal(addMealModalState.meal);
      setName('');
      setServing('');
      setCalories('');
      setProtein('');
      setCarbs('');
      setFat('');
      setNotes('');
      setSaveToLibrary(false);
      setError('');
    }
  }, [editingEntry, addMealModalState.open, addMealModalState.date, addMealModalState.meal, selectedDate]);

  const handleClose = () => {
    if (editingEntry) {
      onClearEditing?.();
    } else {
      closeAddMealModal();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Food name is required.');
      return;
    }
    const calVal = Number(calories);
    const proVal = Number(protein);
    if (!Number.isFinite(calVal) || calVal < 0) {
      setError('Enter valid calories (0 or more).');
      return;
    }
    if (!Number.isFinite(proVal) || proVal < 0) {
      setError('Enter valid protein grams (0 or more).');
      return;
    }
    const carbVal = carbs.trim() === '' ? 0 : Math.max(0, Number(carbs) || 0);
    const fatVal = fat.trim() === '' ? 0 : Math.max(0, Number(fat) || 0);

    const payload = {
      meal,
      name: cleanName,
      serving: serving.trim() || '1 serving',
      quantity: 1,
      calories: calVal,
      protein: proVal,
      carbs: carbVal,
      fat: fatVal,
      notes: notes.trim() || undefined,
    };

    if (editingEntry) {
      updateMealEntry(dateKey, editingEntry.id, payload);
    } else {
      addMealEntry(dateKey, payload, saveToLibrary);
    }
    handleClose();
  };

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title={editingEntry ? 'Edit Logged Food' : 'Add Food Entry'}
      subtitle="Manual-only logging — zero presets, zero auto-estimated macros."
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Date"
            type="date"
            value={dateKey}
            onChange={(e) => setDateKey(e.target.value)}
            disabled={Boolean(editingEntry)}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="meal-select" className="text-xs font-medium text-ink-secondary">
              Meal
            </label>
            <select
              id="meal-select"
              value={meal}
              onChange={(e) => setMeal(e.target.value as MealType)}
              className="min-h-[44px] w-full rounded-[10px] border border-line bg-canvas px-3 text-sm text-ink-primary focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 lg:min-h-[38px]"
            >
              {MEAL_TYPES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              label="Food Name"
              placeholder="e.g. Homemade Dal Tadka"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              autoFocus
              required
            />
          </div>
          <Input
            label="Serving (g / qty)"
            placeholder="e.g. 250g"
            value={serving}
            onChange={(e) => setServing(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Input
            label="Calories"
            type="text"
            inputMode="numeric"
            suffix="kcal"
            placeholder="0"
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            required
          />
          <Input
            label="Protein"
            type="text"
            inputMode="decimal"
            suffix="g"
            placeholder="0"
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
            required
          />
          <Input
            label="Carbs (opt)"
            type="text"
            inputMode="decimal"
            suffix="g"
            placeholder="0"
            value={carbs}
            onChange={(e) => setCarbs(e.target.value)}
          />
          <Input
            label="Fat (opt)"
            type="text"
            inputMode="decimal"
            suffix="g"
            placeholder="0"
            value={fat}
            onChange={(e) => setFat(e.target.value)}
          />
        </div>

        <Input
          label="Notes (optional)"
          placeholder="Prep notes or restaurant details..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        {!editingEntry && (
          <label className="flex cursor-pointer items-center gap-2.5 rounded-[10px] border border-line bg-canvas px-3 py-2.5 text-xs font-medium text-ink-primary">
            <input
              type="checkbox"
              checked={saveToLibrary}
              onChange={(e) => setSaveToLibrary(e.target.checked)}
              className="h-4 w-4 rounded accent-[#10B981]"
            />
            <span>Save to Saved Foods Library for 1-tap reuse later</span>
          </label>
        )}

        {error && <p className="text-xs font-medium text-[#EF4444]">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {editingEntry ? 'Save Changes' : 'Add to Log'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
