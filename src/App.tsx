import React, { useState } from 'react';
import { AppStoreProvider, useAppStore } from './context/AppStoreContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { MobileDrawer } from './components/layout/MobileDrawer';
import { BottomNav } from './components/layout/BottomNav';
import { ToastContainer } from './components/ui/Toast';
import { PinLockScreen } from './components/ui/PinLockScreen';
import { HomeView } from './features/home/HomeView';
import { QuickWeightModal } from './features/home/QuickWeightModal';
import { DietView } from './features/diet/DietView';
import { AddFoodModal } from './features/diet/AddFoodModal';
import { WorkoutPlaceholder } from './features/workout/WorkoutPlaceholder';
import { ProgressPlaceholder } from './features/progress/ProgressPlaceholder';
import { SobrietyPlaceholder } from './features/sobriety/SobrietyPlaceholder';
import { SpendPlaceholder } from './features/spend/SpendPlaceholder';
import { ProfileView } from './features/profile/ProfileView';

const AppShell: React.FC = () => {
  const { activeTab } = useAppStore();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const renderTab = () => {
    switch (activeTab) {
      case 'home':
        return <HomeView />;
      case 'diet':
        return <DietView />;
      case 'workout':
        return <WorkoutPlaceholder />;
      case 'progress':
        return <ProgressPlaceholder />;
      case 'sobriety':
        return <SobrietyPlaceholder />;
      case 'spend':
        return <SpendPlaceholder />;
      case 'profile':
        return <ProfileView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink-primary">
      <Sidebar />
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-[240px]">
        <TopBar onOpenDrawer={() => setDrawerOpen(true)} />

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-5 sm:px-6 lg:pb-10 lg:pt-6">
          {renderTab()}
        </main>
      </div>

      <BottomNav onOpenDrawer={() => setDrawerOpen(true)} />

      {/* Global Quick-Add Modals */}
      <AddFoodModal />
      <QuickWeightModal />

      {/* Global Feedback & Lock Overlays */}
      <ToastContainer />
      <PinLockScreen />
    </div>
  );
};

export function App() {
  return (
    <AppStoreProvider>
      <AppShell />
    </AppStoreProvider>
  );
}

export default App;
