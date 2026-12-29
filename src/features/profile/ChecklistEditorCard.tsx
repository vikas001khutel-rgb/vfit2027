import React, { useState } from 'react';
import { ArrowDown, ArrowUp, ListChecks, Plus, Trash2 } from 'lucide-react';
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

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newLabel.trim();
    if (!clean) return;
    setChecklistItems(kind, [
      ...items,
      { id: createId(kind === 'grooming' ? 'grm' : 'sup'), label: clean, period },
    ]);
    setNewLabel('');
    pushToast(`Added "${clean}" to ${title}`, 'success');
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
    setChecklistItems(
      kind,
      items.filter((i) => i.id !== id)
    );
  };

  return (
    <div className="space-y-3 rounded-[12px] border border-line bg-canvas/60 p-4">
      <div>
        <h3 className="text-sm font-semibold text-ink-primary">{title}</h3>
        <p className="text-xs text-ink-muted">{subtitle}</p>
      </div>

      <ul className="space-y-1.5">
        {items.map((item, idx) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2 rounded-[9px] border border-line bg-surface px-3 py-2 text-xs"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="truncate font-medium text-ink-primary">{item.label}</span>
              {item.period && (
                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                  {item.period}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => move(idx, -1)}
                disabled={idx === 0}
                aria-label={`Move ${item.label} up`}
                className="rounded p-1 text-ink-muted hover:bg-muted hover:text-ink-primary disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                disabled={idx === items.length - 1}
                aria-label={`Move ${item.label} down`}
                className="rounded p-1 text-ink-muted hover:bg-muted hover:text-ink-primary disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => remove(item.id)}
                aria-label={`Delete ${item.label}`}
                className="rounded p-1 text-ink-muted hover:bg-[var(--accent-rose-soft)] hover:text-[#EF4444]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={handleAdd} className="flex flex-col gap-2 pt-1 sm:flex-row">
        <input
          type="text"
          placeholder={`Add ${title.toLowerCase()} item...`}
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          className="min-h-[40px] flex-1 rounded-[9px] border border-line bg-surface px-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-[#10B981] focus:outline-none"
        />
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as 'AM' | 'PM' | 'Both')}
          className="min-h-[40px] rounded-[9px] border border-line bg-surface px-2.5 text-xs text-ink-primary focus:border-[#10B981] focus:outline-none"
        >
          <option value="AM">AM</option>
          <option value="PM">PM</option>
          <option value="Both">Both</option>
        </select>
        <Button type="submit" size="sm" variant="primary">
          <Plus className="h-3.5 w-3.5" />
          Add
        </Button>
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
            Add, reorder, or remove items synced directly to Home daily routine cards.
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
