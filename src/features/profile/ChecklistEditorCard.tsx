import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Edit2, ListChecks, Plus, Trash2, X } from 'lucide-react';
import type { ChecklistItemConfig } from '../../types/schema';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { createId } from '../../utils/id';

interface ChecklistListEditorProps {
  title: string;
  subtitle: string;
  kind: 'grooming' | 'supplements';
  items: ChecklistItemConfig[];
}

const ChecklistListEditor: React.FC<ChecklistListEditorProps> = ({
  title,
  subtitle,
  kind,
  items,
}) => {
  const { setChecklistItems, pushToast } = useAppStore();
  const [newLabel, setNewLabel] = useState('');
  const [period, setPeriod] = useState<'AM' | 'PM' | 'Both'>('AM');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editPeriod, setEditPeriod] = useState<'AM' | 'PM' | 'Both'>('Both');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newLabel.trim();
    if (!clean) {
      pushToast('Enter an item name first', 'warning');
      return;
    }
    setChecklistItems(kind, [
      ...items,
      { id: createId(kind === 'grooming' ? 'grm' : 'sup'), label: clean, period },
    ]);
    setNewLabel('');
    pushToast(`Added "${clean}" to ${title}`, 'success');
  };

  const startEdit = (item: ChecklistItemConfig) => {
    setEditingId(item.id);
    setEditLabel(item.label);
    setEditPeriod(item.period ?? 'Both');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = editLabel.trim();
    if (!clean || !editingId) {
      pushToast('Enter an item name', 'warning');
      return;
    }
    setChecklistItems(
      kind,
      items.map((i) => (i.id === editingId ? { ...i, label: clean, period: editPeriod } : i))
    );
    setEditingId(null);
    pushToast(`Updated "${clean}"`, 'success');
  };

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setChecklistItems(kind, copy);
  };

  const remove = (id: string) => {
    const idx = items.findIndex((i) => i.id === id);
    if (idx === -1) return;
    const removed = items[idx];
    const next = items.filter((i) => i.id !== id);
    setChecklistItems(kind, next);
    if (editingId === id) setEditingId(null);
    pushToast(`Removed "${removed.label}"`, 'danger', () => {
      const restored = [...next];
      restored.splice(Math.min(idx, restored.length), 0, removed);
      setChecklistItems(kind, restored);
    });
  };

  return (
    <div className="space-y-3 rounded-[12px] border border-line bg-canvas/60 p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-ink-primary">{title}</h3>
          <p className="text-xs text-ink-muted">{subtitle}</p>
        </div>
        <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-ink-secondary tabular-nums">
          {items.length}
        </span>
      </div>

      <ul className="space-y-1.5">
        {items.map((item, idx) =>
          editingId === item.id ? (
            <li
              key={item.id}
              className="rounded-[10px] border border-[#10B981]/50 bg-surface p-2.5"
            >
              <form onSubmit={handleSaveEdit} className="space-y-2">
                <input
                  type="text"
                  value={editLabel}
                  onChange={(e) => setEditLabel(e.target.value)}
                  className="min-h-[40px] w-full rounded-[8px] border border-line bg-canvas px-3 text-sm text-ink-primary focus:border-[#10B981] focus:outline-none"
                  autoFocus
                  required
                />
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={editPeriod}
                    onChange={(e) => setEditPeriod(e.target.value as 'AM' | 'PM' | 'Both')}
                    className="min-h-[38px] flex-1 rounded-[8px] border border-line bg-canvas px-2.5 text-xs text-ink-primary focus:border-[#10B981] focus:outline-none"
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                    <option value="Both">Both</option>
                  </select>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setEditingId(null)}
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" variant="primary">
                    <Check className="h-3.5 w-3.5" />
                    Save
                  </Button>
                </div>
              </form>
            </li>
          ) : (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-[9px] border border-line bg-surface px-3 py-2 text-xs"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                <span className="break-words font-medium text-ink-primary">{item.label}</span>
                {item.period && (
                  <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                    {item.period}
                  </span>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  aria-label={`Edit ${item.label}`}
                  className="touch-target flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-muted hover:text-ink-primary"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, -1)}
                  disabled={idx === 0}
                  aria-label={`Move ${item.label} up`}
                  className="touch-target flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-muted hover:text-ink-primary disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, 1)}
                  disabled={idx === items.length - 1}
                  aria-label={`Move ${item.label} down`}
                  className="touch-target flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-muted hover:text-ink-primary disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  aria-label={`Delete ${item.label}`}
                  className="touch-target flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-[var(--accent-rose-soft)] hover:text-[#EF4444]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          )
        )}
      </ul>

      <form onSubmit={handleAdd} className="space-y-2 pt-1">
        <input
          type="text"
          placeholder={`Add ${title.toLowerCase()} item...`}
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          className="min-h-[44px] w-full rounded-[9px] border border-line bg-surface px-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-[#10B981] focus:outline-none lg:min-h-[38px]"
        />
        <div className="flex items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as 'AM' | 'PM' | 'Both')}
            className="min-h-[44px] flex-1 rounded-[9px] border border-line bg-surface px-2.5 text-sm text-ink-primary focus:border-[#10B981] focus:outline-none lg:min-h-[38px]"
          >
            <option value="AM">AM</option>
            <option value="PM">PM</option>
            <option value="Both">Both</option>
          </select>
          <Button type="submit" variant="primary">
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
      </form>
    </div>
  );
};

export const ChecklistEditorCard: React.FC = () => {
  const { state } = useAppStore();

  return (
    <Card className="space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-indigo-soft)] text-[#6366F1]">
          <ListChecks className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-ink-primary">Editable Checklists</h2>
          <p className="text-xs text-ink-muted">
            Add, rename, reorder, change AM/PM, or remove items synced directly to Home daily routine cards.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ChecklistListEditor
          title="AM / PM Grooming"
          subtitle="Daily hygiene & skincare habits"
          kind="grooming"
          items={state.profile.groomingChecklist}
        />
        <ChecklistListEditor
          title="Supplements / Medicines"
          subtitle="1-tap daily adherence checklist"
          kind="supplements"
          items={state.profile.supplementsChecklist}
        />
      </div>
    </Card>
  );
};
