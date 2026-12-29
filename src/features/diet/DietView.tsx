import React, { useState } from 'react';
import { AlertTriangle, BookMarked, Copy, Plus } from 'lucide-react';
import { MEAL_TYPES, type MealLogEntry } from '../../types/schema';
import { useAppStore } from '../../context/AppStoreContext';
import { DateSwitcherBar } from '../../components/layout/DateSwitcherBar';
import { Button } from '../../components/ui/Button';
import { shiftDateKey } from '../../utils/date';
import { MacroSummaryStrip } from './MacroSummaryStrip';
import { MealSection } from './MealSection';
import { AddFoodModal } from './AddFoodModal';
import { SavedFoodsDrawer } from './SavedFoodsDrawer';

export const DietView: React.FC = () => {
  const { state, selectedDate, getDayLog, openAddMealModal, copyYesterdayMeals } = useAppStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MealLogEntry | null>(null);
  const [dupBanner, setDupBanner] = useState(false);

  const dayLog = getDayLog(selectedDate);
  const yesterdayKey = shiftDateKey(selectedDate, -1);
  const alreadyCopiedYesterday = Boolean(dayLog.copyYesterdayDatesUsed?.includes(yesterdayKey));

  const handleCopyYesterday = () => {
    const res = copyYesterdayMeals(selectedDate);
    if (res.duplicateDayWarning) {
      setDupBanner(true);
    } else {
      setDupBanner(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">
            Diet & Macros
          </h1>
          <p className="text-xs text-ink-muted sm:text-sm">
            Manual-only meal logs with your permanent Saved Foods Library. Zero presets, zero auto-estimates.
          </p>
        </div>

        <DateSwitcherBar
          rightSlot={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => openAddMealModal({ date: selectedDate })}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Food
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setDrawerOpen(true)}>
                <BookMarked className="h-3.5 w-3.5 text-[#6366F1]" />
                Saved Foods ({state.savedFoods.length})
              </Button>
              <Button variant="secondary" size="sm" onClick={handleCopyYesterday}>
                <Copy className="h-3.5 w-3.5 text-[#F59E0B]" />
                Copy Yesterday
              </Button>
            </div>
          }
        />
      </div>

      {/* Duplicate-day soft warning */}
      {(alreadyCopiedYesterday || dupBanner) && (
        <div className="flex items-start gap-2.5 rounded-[12px] border border-[#F59E0B]/30 bg-[var(--accent-amber-soft)] px-4 py-2.5 text-xs text-[#92400E] dark:text-[#FCD34D]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
          <span>
            Soft warning: You already ran <strong>Copy Yesterday</strong> from {yesterdayKey} into{' '}
            {selectedDate}. Running it again adds duplicate entries (you can Undo via toast or delete individually).
          </span>
        </div>
      )}

      {/* Daily Macro Summary Strip */}
      <MacroSummaryStrip />

      {/* 4 Meal Sections */}
      <div className="space-y-4">
        {MEAL_TYPES.map((meal) => (
          <MealSection
            key={meal}
            meal={meal}
            entries={dayLog.meals.filter((e) => e.meal === meal)}
            onEditEntry={(entry) => setEditingEntry(entry)}
          />
        ))}
      </div>

      {/* Add/Edit Food Modal (also used by Home + Meal quick action via App.tsx) */}
      {editingEntry && (
        <AddFoodModal editingEntry={editingEntry} onClearEditing={() => setEditingEntry(null)} />
      )}

      {/* Saved Foods Library Drawer */}
      <SavedFoodsDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
};
