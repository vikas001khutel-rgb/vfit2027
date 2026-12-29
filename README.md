# Vfit2027 (Slice 1: Core Architecture, Home, Diet & Profile)

A local-first, PWA-ready personal transformation and daily tracking web application built with **React + TypeScript + Vite + Tailwind CSS + Lucide Icons**. Zero backend, zero photo/image uploads, zero external food databases.

## Quick Start

```bash
npm install
npm run dev
```

Build for production (also enables PWA service worker registration):

```bash
npm run build
npm run preview
```

## Architecture Highlights

- **Single Versioned Storage Key:** `vfit2027_state_v1` (`schemaVersion: 1`) with automatic migration in `src/utils/migrations.ts` and clean `StorageAdapter` in `src/utils/storage.ts` (ready to swap to IndexedDB later).
- **Pre-Action Safety Snapshot:** Automatic backup written to `vfit2027_restore_point` right before `Import JSON`, `Load Sample Data`, `Archive 2027`, or `Reset All Data`, with 1-click **Restore Snapshot** in Profile.
- **Immutable History:** Logging a meal from `Saved Foods` writes a numeric snapshot into that day's log so editing or deleting saved items never changes historical records.
- **Single Source of Truth:** Weight logs update `profile.currentWeightKg` via `resolveLatestWeight`, and Profile's BMI/BMR/TDEE calculator applies targets directly to Home & Diet.
- **Strict Import Validation:** Validates `schemaVersion`, required root keys, and `YYYY-MM-DD` date keys before overwriting state.
- **Stale Backup Reminder:** Highlights an amber badge in Profile when the last JSON export was over 14 days ago (or never exported).
- **Zero Presets:** Fresh state starts with empty `savedFoods` and `dailyLogs`. Opt-in **Load Sample Data** is available in Profile for quick testing.

## Folder Structure

```text
src/
  components/
    layout/        # Sidebar, MobileDrawer, BottomNav, TopBar, DateSwitcherBar, navItems
    ui/            # Card, Button, Badge, Modal, ConfirmModal, Toast, ProgressBar, Input, EmptyState, PinLockScreen
  context/         # AppStoreContext (state, actions, persistence, undo)
  features/
    home/          # HomeView, WeightCard, MacrosCard, WaterCard, StepsCard, SleepMoodStrip, RoutineCards, CloseoutBanner, QuickWeightModal
    diet/          # DietView, MacroSummaryStrip, MealSection, AddFoodModal, SavedFoodsDrawer
    workout/       # WorkoutPlaceholder (Slice 2)
    progress/      # ProgressPlaceholder (Slice 2)
    sobriety/      # SobrietyPlaceholder (Slice 3)
    spend/         # SpendPlaceholder (Slice 3)
    profile/       # ProfileView, BodyGoalsCard, CalculatorsCard, DailyTargetsCard, ChecklistEditorCard, ThemePrivacyCard, BackupDataCard
  types/           # schema.ts (strict TypeScript interfaces + schemaVersion: 1)
  utils/           # storage.ts, migrations.ts, validation.ts, calculators.ts, date.ts, export.ts, sampleData.ts, id.ts
```
