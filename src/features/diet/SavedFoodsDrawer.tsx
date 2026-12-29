import React, { useEffect, useState } from 'react';
import { BookMarked, Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import { MEAL_TYPES, type MealType, type SavedFoodItem } from '../../types/schema';
import { useAppStore } from '../../context/AppStoreContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { roundMacro } from '../../utils/calculators';

interface SavedFoodsDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const SavedFoodsDrawer: React.FC<SavedFoodsDrawerProps> = ({ open, onClose }) => {
  const { state, selectedDate, logSavedFood, upsertSavedFood, deleteSavedFood } = useAppStore();
  const [query, setQuery] = useState('');
  const [selectedMeal, setSelectedMeal] = useState<MealType>('Lunch');

  // Scaling / logging preview state
  const [activeLogItem, setActiveLogItem] = useState<SavedFoodItem | null>(null);
  const [qty, setQty] = useState('1');
  const [overrideCal, setOverrideCal] = useState('');
  const [overridePro, setOverridePro] = useState('');
  const [overrideCarb, setOverrideCarb] = useState('');
  const [overrideFat, setOverrideFat] = useState('');
  const [manualOverride, setManualOverride] = useState(false);

  // Create / edit saved food state
  const [editingFood, setEditingFood] = useState<SavedFoodItem | 'new' | null>(null);
  const [formName, setFormName] = useState('');
  const [formServing, setFormServing] = useState('');
  const [formCal, setFormCal] = useState('');
  const [formPro, setFormPro] = useState('');
  const [formCarb, setFormCarb] = useState('');
  const [formFat, setFormFat] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<SavedFoodItem | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!activeLogItem || manualOverride) return;
    const factor = Math.max(0.1, Number(qty) || 1);
    setOverrideCal(String(Math.round(activeLogItem.calories * factor)));
    setOverridePro(String(roundMacro(activeLogItem.protein * factor)));
    setOverrideCarb(String(roundMacro(activeLogItem.carbs * factor)));
    setOverrideFat(String(roundMacro(activeLogItem.fat * factor)));
  }, [activeLogItem, qty, manualOverride]);

  if (!open) return null;

  const filtered = state.savedFoods.filter((f) =>
    f.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const startNewFood = () => {
    setEditingFood('new');
    setFormName('');
    setFormServing('');
    setFormCal('');
    setFormPro('');
    setFormCarb('');
    setFormFat('');
  };

  const startEditFood = (item: SavedFoodItem) => {
    setEditingFood(item);
    setFormName(item.name);
    setFormServing(item.serving);
    setFormCal(String(item.calories));
    setFormPro(String(item.protein));
    setFormCarb(String(item.carbs));
    setFormFat(String(item.fat));
  };

  const saveFoodForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    upsertSavedFood(
      {
        name: formName.trim(),
        serving: formServing.trim() || '1 serving',
        calories: Number(formCal) || 0,
        protein: Number(formPro) || 0,
        carbs: Number(formCarb) || 0,
        fat: Number(formFat) || 0,
      },
      editingFood && editingFood !== 'new' ? editingFood.id : undefined
    );
    setEditingFood(null);
  };

  const openQuickScaler = (item: SavedFoodItem) => {
    setActiveLogItem(item);
    setSelectedMeal(item.defaultMeal ?? selectedMeal);
    setQty('1');
    setManualOverride(false);
    setOverrideCal(String(item.calories));
    setOverridePro(String(item.protein));
    setOverrideCarb(String(item.carbs));
    setOverrideFat(String(item.fat));
  };

  const commitScaledLog = () => {
    if (!activeLogItem) return;
    const factor = Math.max(0.1, Number(qty) || 1);
    logSavedFood(activeLogItem, {
      dateKey: selectedDate,
      meal: selectedMeal,
      quantity: factor,
      overrides: manualOverride
        ? {
            calories: Math.round(Number(overrideCal) || 0),
            protein: roundMacro(Number(overridePro) || 0),
            carbs: roundMacro(Number(overrideCarb) || 0),
            fat: roundMacro(Number(overrideFat) || 0),
          }
        : undefined,
    });
    setActiveLogItem(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Foods Library"
    >
      <div className="fixed inset-0 bg-black/45 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-line bg-surface shadow-[var(--shadow-popover)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-emerald-soft)] text-[#10B981]">
              <BookMarked className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-ink-primary">Saved Foods Library</h2>
              <p className="text-xs text-ink-muted">
                Immutable snapshots — editing here never changes past logs.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Saved Foods"
            className="touch-target flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-muted hover:text-ink-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search + Target Meal */}
        <div className="space-y-3 border-b border-line px-5 py-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                placeholder="Search your saved foods..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="min-h-[40px] w-full rounded-[10px] border border-line bg-canvas pl-9 pr-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20"
              />
            </div>
            <Button variant="primary" size="sm" onClick={startNewFood}>
              <Plus className="h-3.5 w-3.5" />
              New
            </Button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {MEAL_TYPES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedMeal(m)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedMeal === m
                    ? 'border-[#10B981]/40 bg-[var(--accent-emerald-soft)] text-[#047857] dark:text-[#34D399]'
                    : 'border-line bg-canvas text-ink-secondary hover:bg-muted'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4 pb-safe">
          {/* Inline Create/Edit Form */}
          {editingFood && (
            <form
              onSubmit={saveFoodForm}
              className="space-y-3 rounded-[12px] border border-[#10B981]/35 bg-canvas p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-ink-primary">
                  {editingFood === 'new' ? 'Create Saved Food' : `Edit "${editingFood.name}"`}
                </p>
                <button
                  type="button"
                  onClick={() => setEditingFood(null)}
                  className="text-xs text-ink-muted hover:text-ink-primary"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Input
                  label="Name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                />
                <Input
                  label="Base Serving"
                  value={formServing}
                  onChange={(e) => setFormServing(e.target.value)}
                  placeholder="e.g. 100g"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <Input
                  label="Calories"
                  inputMode="numeric"
                  value={formCal}
                  onChange={(e) => setFormCal(e.target.value)}
                  required
                />
                <Input
                  label="P (g)"
                  inputMode="decimal"
                  value={formPro}
                  onChange={(e) => setFormPro(e.target.value)}
                  required
                />
                <Input
                  label="C (g)"
                  inputMode="decimal"
                  value={formCarb}
                  onChange={(e) => setFormCarb(e.target.value)}
                />
                <Input
                  label="F (g)"
                  inputMode="decimal"
                  value={formFat}
                  onChange={(e) => setFormFat(e.target.value)}
                />
              </div>
              <div className="flex justify-end">
                <Button type="submit" size="sm" variant="primary">
                  Save Item
                </Button>
              </div>
            </form>
          )}

          {/* Quantity Scaler & Manual Override Box */}
          {activeLogItem && (
            <div className="space-y-3 rounded-[12px] border border-[#6366F1]/40 bg-[var(--accent-indigo-soft)]/50 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-ink-primary">{activeLogItem.name}</p>
                  <p className="text-xs text-ink-muted">
                    Base: {activeLogItem.serving} · Logging to <strong>{selectedMeal}</strong> ({selectedDate})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveLogItem(null)}
                  className="text-xs text-ink-muted hover:text-ink-primary"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Input
                  label="Quantity multiplier"
                  type="text"
                  inputMode="decimal"
                  value={qty}
                  onChange={(e) => {
                    setQty(e.target.value);
                    setManualOverride(false);
                  }}
                  suffix="×"
                />
                <div className="flex flex-col justify-end">
                  <label className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[10px] border border-line bg-surface px-3 text-xs text-ink-secondary">
                    <input
                      type="checkbox"
                      checked={manualOverride}
                      onChange={(e) => setManualOverride(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#6366F1]"
                    />
                    Manual override
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <Input
                  label="Kcal"
                  inputMode="numeric"
                  value={overrideCal}
                  onChange={(e) => {
                    setManualOverride(true);
                    setOverrideCal(e.target.value);
                  }}
                />
                <Input
                  label="P (g)"
                  inputMode="decimal"
                  value={overridePro}
                  onChange={(e) => {
                    setManualOverride(true);
                    setOverridePro(e.target.value);
                  }}
                />
                <Input
                  label="C (g)"
                  inputMode="decimal"
                  value={overrideCarb}
                  onChange={(e) => {
                    setManualOverride(true);
                    setOverrideCarb(e.target.value);
                  }}
                />
                <Input
                  label="F (g)"
                  inputMode="decimal"
                  value={overrideFat}
                  onChange={(e) => {
                    setManualOverride(true);
                    setOverrideFat(e.target.value);
                  }}
                />
              </div>

              <Button variant="primary" fullWidth onClick={commitScaledLog}>
                Log to {selectedMeal}
              </Button>
            </div>
          )}

          {/* List */}
          {filtered.length === 0 ? (
            <div className="rounded-[12px] border border-dashed border-line bg-canvas/50 px-5 py-8 text-center">
              <p className="text-sm font-medium text-ink-primary">No saved foods yet</p>
              <p className="mt-1 text-xs text-ink-muted">
                Vfit2027 includes zero built-in food presets. Add your own meals here or tick &ldquo;Save to Saved Foods&rdquo; when logging.
              </p>
            </div>
          ) : (
            <ul className="space-y-2">
              {filtered.map((item) => (
                <li
                  key={item.id}
                  className="rounded-[12px] border border-line bg-canvas p-3 transition-colors hover:border-[#10B981]/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink-primary">{item.name}</p>
                      <p className="text-xs text-ink-muted tabular-nums">
                        {item.serving} · {item.calories} kcal · P {item.protein}g · C {item.carbs}g · F {item.fat}g
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEditFood(item)}
                        aria-label={`Edit ${item.name}`}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-muted hover:text-ink-primary"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-lg p-1.5 text-ink-muted hover:bg-[var(--accent-rose-soft)] hover:text-[#EF4444]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() =>
                        logSavedFood(item, {
                          dateKey: selectedDate,
                          meal: selectedMeal,
                          quantity: 1,
                        })
                      }
                    >
                      1-Tap Log → {selectedMeal}
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => openQuickScaler(item)}>
                      Scale Qty
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteSavedFood(deleteTarget.id);
        }}
        title="Delete Saved Food?"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.name}" from your Saved Foods Library? Past daily logs remain completely unchanged.`
            : ''
        }
        confirmLabel="Delete Item"
      />
    </div>
  );
};
