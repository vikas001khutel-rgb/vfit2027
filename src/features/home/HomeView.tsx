import React from 'react';
import { Dumbbell, Plus, Scale, Target } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { DateSwitcherBar } from '../../components/layout/DateSwitcherBar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { CloseoutBanner } from './CloseoutBanner';
import { WeightCard } from './WeightCard';
import { MacrosCard } from './MacrosCard';
import { WaterCard } from './WaterCard';
import { StepsCard } from './StepsCard';
import { SleepMoodStrip } from './SleepMoodStrip';
import { RoutineCards } from './RoutineCards';

export const HomeView: React.FC = () => {
  const { state, selectedDate, openAddMealModal, openAddWeightModal, setActiveTab } = useAppStore();
  const goalTone =
    state.profile.goalType === 'Cut'
      ? 'emerald'
      : state.profile.goalType === 'Bulk'
        ? 'indigo'
        : 'amber';

  return (
    <div className="space-y-5">
      {/* Page Title & Top Date Strip */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">
              Daily Record
            </h1>
            <p className="text-xs text-ink-muted sm:text-sm">
              Track weight, nutrition, hydration, steps, sleep, mood, and daily routines.
            </p>
          </div>
          <Badge tone={goalTone}>
            <Target className="h-3.5 w-3.5" />
            Goal: {state.profile.goalType}
          </Badge>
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
                Meal
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => openAddWeightModal(selectedDate)}
              >
                <Scale className="h-3.5 w-3.5 text-[#10B981]" />
                + Weight
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setActiveTab('workout')}>
                <Dumbbell className="h-3.5 w-3.5 text-[#6366F1]" />
                + Workout
              </Button>
            </div>
          }
        />
      </div>

      {/* Non-blocking Done for Today Closeout Check */}
      <CloseoutBanner />

      {/* 2-Column Responsive Core Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <WeightCard />
        <MacrosCard />
        <WaterCard />
        <StepsCard />
      </div>

      {/* Sleep & Mood Strip */}
      <SleepMoodStrip />

      {/* Daily Care & Routine Grid */}
      <RoutineCards />
    </div>
  );
};
