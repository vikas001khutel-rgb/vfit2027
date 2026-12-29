import React from 'react';
import { BodyGoalsCard } from './BodyGoalsCard';
import { CalculatorsCard } from './CalculatorsCard';
import { DailyTargetsCard } from './DailyTargetsCard';
import { ChecklistEditorCard } from './ChecklistEditorCard';
import { ThemePrivacyCard } from './ThemePrivacyCard';
import { BackupDataCard } from './BackupDataCard';

export const ProfileView: React.FC = () => {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-ink-primary sm:text-2xl">
          Profile & System
        </h1>
        <p className="text-xs text-ink-muted sm:text-sm">
          Manage body goals, calculators, daily targets, checklists, privacy, and local backups.
        </p>
      </div>

      <BodyGoalsCard />
      <CalculatorsCard />
      <DailyTargetsCard />
      <ChecklistEditorCard />
      <ThemePrivacyCard />
      <BackupDataCard />
    </div>
  );
};
