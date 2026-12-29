import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Database,
  Download,
  FileSpreadsheet,
  FlaskConical,
  History,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { daysSinceIso } from '../../utils/date';
import { validateBackupJson } from '../../utils/validation';

export const BackupDataCard: React.FC = () => {
  const {
    state,
    restorePoint,
    exportJsonBackup,
    exportCsvLogs,
    importJsonState,
    restoreLastSnapshot,
    loadSampleData,
    resetAllData,
    archiveAndReset2027,
  } = useAppStore();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [pendingImportState, setPendingImportState] = useState<ReturnType<
    typeof validateBackupJson
  >['state'] | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmArchiveOpen, setConfirmArchiveOpen] = useState(false);
  const [confirmRestoreOpen, setConfirmRestoreOpen] = useState(false);
  const [confirmSampleOpen, setConfirmSampleOpen] = useState(false);

  const daysSinceExport = daysSinceIso(state.settings.lastExportedAt);
  const isStaleBackup = daysSinceExport === null || daysSinceExport > 14;
  const dailyLogCount = Object.keys(state.dailyLogs).length;

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const text = await file.text();
    const result = validateBackupJson(text);
    if (!result.valid || !result.state) {
      setImportErrors(result.errors);
      setPendingImportState(null);
      return;
    }

    setImportErrors([]);
    setPendingImportState(result.state);
  };

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-emerald-soft)] text-[#10B981]">
            <Database className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">System, Units & Backup</h2>
            <p className="text-xs text-ink-muted tabular-nums">
              Schema v{state.schemaVersion} · {dailyLogCount} daily logs · {state.savedFoods.length}{' '}
              saved foods
            </p>
          </div>
        </div>

        <Badge tone={isStaleBackup ? 'amber' : 'emerald'}>
          {isStaleBackup ? <AlertTriangle className="h-3 w-3" /> : null}
          {state.settings.lastExportedAt && daysSinceExport !== null
            ? `Last export: ${daysSinceExport}d ago${daysSinceExport > 14 ? ' (Stale)' : ''}`
            : 'Never exported — backup recommended'}
        </Badge>
      </div>

      {/* Units summary */}
      <div className="flex flex-wrap items-center gap-2 rounded-[10px] border border-line bg-canvas px-3 py-2 text-xs text-ink-secondary">
        <span className="font-medium text-ink-primary">Units:</span>
        {Object.values(state.settings.units).map((u) => (
          <span key={u} className="rounded-md bg-muted px-2 py-0.5 font-semibold text-ink-primary">
            {u}
          </span>
        ))}
        <span className="ml-auto text-[11px] text-ink-muted">Key: vfit2027_state_v1</span>
      </div>

      {/* Stale backup reminder */}
      {isStaleBackup && (
        <div className="flex items-start gap-2.5 rounded-[10px] border border-[#F59E0B]/30 bg-[var(--accent-amber-soft)] px-3.5 py-2.5 text-xs text-[#92400E] dark:text-[#FCD34D]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
          <span>
            Stale backup reminder: All data lives locally in your browser. Export a dated JSON
            backup regularly (every 14 days).
          </span>
        </div>
      )}

      {/* Primary Export / Import Actions */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <Button variant="primary" onClick={exportJsonBackup}>
          <Download className="h-4 w-4" />
          Export JSON
        </Button>

        <Button variant="secondary" onClick={exportCsvLogs}>
          <FileSpreadsheet className="h-4 w-4 text-[#6366F1]" />
          Export CSV
        </Button>

        <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
          <Upload className="h-4 w-4 text-[#10B981]" />
          Import JSON
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileSelected}
          className="hidden"
          aria-label="Import backup JSON file"
        />

        <Button
          variant="amber"
          onClick={() => setConfirmRestoreOpen(true)}
          disabled={!restorePoint}
        >
          <History className="h-4 w-4" />
          Restore Snapshot
        </Button>
      </div>

      {restorePoint && (
        <p className="text-[11px] text-ink-muted tabular-nums">
          Safety snapshot available from{' '}
          <strong className="text-ink-secondary">
            {new Date(restorePoint.savedAt).toLocaleString()}
          </strong>{' '}
          (before {restorePoint.reason}).
        </p>
      )}

      {/* Strict Import Validation Errors */}
      {importErrors.length > 0 && (
        <div className="space-y-1.5 rounded-[12px] border border-[#EF4444]/35 bg-[var(--accent-rose-soft)] p-3.5 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
          <p className="font-semibold">Import rejected — invalid backup file:</p>
          <ul className="list-disc space-y-0.5 pl-4">
            {importErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Testing, Archive & Danger Zone */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setConfirmSampleOpen(true)}>
            <FlaskConical className="h-3.5 w-3.5 text-[#6366F1]" />
            Load Sample Data
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setConfirmArchiveOpen(true)}>
            <Archive className="h-3.5 w-3.5 text-[#F59E0B]" />
            Archive 2027
          </Button>
        </div>

        <Button size="sm" variant="danger" onClick={() => setConfirmResetOpen(true)}>
          <Trash2 className="h-3.5 w-3.5" />
          Reset All Data
        </Button>
      </div>

      {/* Confirmation Modals */}
      <ConfirmModal
        open={Boolean(pendingImportState)}
        onClose={() => setPendingImportState(null)}
        onConfirm={() => {
          if (pendingImportState) importJsonState(pendingImportState);
          setPendingImportState(null);
        }}
        title="Import Validated Backup?"
        description="JSON validation passed. Your current state will automatically be saved to vfit2027_restore_point before overwriting."
        confirmLabel="Import Backup"
        tone="amber"
      />

      <ConfirmModal
        open={confirmRestoreOpen}
        onClose={() => setConfirmRestoreOpen(false)}
        onConfirm={restoreLastSnapshot}
        title="Restore Last Safety Snapshot?"
        description="This reverts Vfit2027 back to the state captured right before your last Import, Reset, Sample Load, or Archive action."
        confirmLabel="Restore Snapshot"
        tone="amber"
      />

      <ConfirmModal
        open={confirmSampleOpen}
        onClose={() => setConfirmSampleOpen(false)}
        onConfirm={loadSampleData}
        title="Load Sample Data?"
        description="Populates 3 days of sample logs and saved foods for quick testing. Your current state is saved to the Restore Point first."
        confirmLabel="Load Sample Data"
        tone="primary"
      />

      <ConfirmModal
        open={confirmArchiveOpen}
        onClose={() => setConfirmArchiveOpen(false)}
        onConfirm={archiveAndReset2027}
        title="Archive 2027 & Start Fresh?"
        description="Downloads a dated archive JSON export, saves a Restore Point, preserves your Profile & Saved Foods, and clears daily logs for a clean slate."
        confirmLabel="Archive & Reset Logs"
        tone="amber"
      />

      <ConfirmModal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={resetAllData}
        title="Reset All Vfit2027 Data?"
        description="Clears all logs, saved foods, checklists, and settings back to defaults. A safety snapshot will automatically be stored in vfit2027_restore_point."
        confirmLabel="Reset All Data"
        tone="danger"
      />
    </Card>
  );
};
