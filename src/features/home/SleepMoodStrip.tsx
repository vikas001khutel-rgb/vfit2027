import React, { useEffect, useState } from 'react';
import { MoonStar, Send, SmilePlus, Trash2 } from 'lucide-react';
import { useAppStore } from '../../context/AppStoreContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { MOOD_LABELS, TRIGGER_TAGS, type MoodLabel, type TriggerTag } from '../../types/schema';
import { formatTimeShort } from '../../utils/date';

const MOOD_TONES: Record<MoodLabel, string> = {
  Great: 'bg-[var(--accent-emerald-soft)] text-[#047857] dark:text-[#34D399] border-[#10B981]/35',
  Calm: 'bg-[var(--accent-indigo-soft)] text-[#4338CA] dark:text-[#818CF8] border-[#6366F1]/35',
  Tired: 'bg-muted text-ink-secondary border-line',
  Irritable: 'bg-[var(--accent-amber-soft)] text-[#B45309] dark:text-[#FBBF24] border-[#F59E0B]/35',
  'Anxious/Craving': 'bg-[var(--accent-rose-soft)] text-[#B91C1C] dark:text-[#F87171] border-[#EF4444]/35',
};

export const SleepMoodStrip: React.FC = () => {
  const { state, selectedDate, getDayLog, setSleepHours, addMoodLog, deleteMoodLog, pushToast } =
    useAppStore();
  const dayLog = getDayLog(selectedDate);
  const [sleepDraft, setSleepDraft] = useState(
    dayLog.sleepHours !== null ? String(dayLog.sleepHours) : ''
  );
  const [selectedMood, setSelectedMood] = useState<MoodLabel>('Calm');
  const [selectedTriggers, setSelectedTriggers] = useState<TriggerTag[]>([]);
  const [note, setNote] = useState('');

  useEffect(() => {
    setSleepDraft(dayLog.sleepHours !== null ? String(dayLog.sleepHours) : '');
  }, [dayLog.sleepHours, selectedDate]);

  const blurMood = state.settings.privacyBlurActive && state.settings.blurOnLaunch.mood;

  const commitSleep = () => {
    const trimmed = sleepDraft.trim();
    if (!trimmed) {
      setSleepHours(selectedDate, null);
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 24) return;
    setSleepHours(selectedDate, parsed);
    pushToast(`Sleep logged: ${parsed.toFixed(1)} hrs`, 'info');
  };

  const toggleTrigger = (tag: TriggerTag) => {
    setSelectedTriggers((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleLogMood = (e: React.FormEvent) => {
    e.preventDefault();
    addMoodLog(selectedDate, {
      mood: selectedMood,
      triggers: selectedTriggers,
      note,
    });
    setSelectedTriggers([]);
    setNote('');
  };

  return (
    <Card className="space-y-4">
      <div className="flex flex-col gap-4 border-b border-line pb-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-indigo-soft)] text-[#6366F1]">
            <MoonStar className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Sleep & Mood Strip</h2>
            <p className="text-xs text-ink-muted">Track rest hours and timestamped mood/trigger checks</p>
          </div>
        </div>

        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            commitSleep();
          }}
        >
          <label htmlFor="sleep-hours-input" className="text-xs font-medium text-ink-secondary whitespace-nowrap">
            Sleep (hrs)
          </label>
          <input
            id="sleep-hours-input"
            type="text"
            inputMode="decimal"
            placeholder="7.5"
            value={sleepDraft}
            onChange={(e) => setSleepDraft(e.target.value)}
            onBlur={commitSleep}
            className="min-h-[44px] w-24 rounded-[10px] border border-line bg-canvas px-3 text-center text-sm font-semibold text-ink-primary tabular-nums placeholder:text-ink-muted focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 lg:min-h-[36px]"
          />
          <Button type="submit" size="sm" variant="secondary">
            Save
          </Button>
        </form>
      </div>

      {/* Mood logger (respects Privacy Blur toggle when mood blur is enabled) */}
      <div className={blurMood ? 'privacy-blur' : 'privacy-reveal'}>
        <form onSubmit={handleLogMood} className="space-y-3">
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
              <SmilePlus className="h-3.5 w-3.5 text-[#10B981]" />
              Mood check-in
            </p>
            <div className="flex flex-wrap gap-2">
              {MOOD_LABELS.map((mood) => {
                const active = selectedMood === mood;
                return (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => setSelectedMood(mood)}
                    className={`min-h-[38px] rounded-full border px-3 py-1 text-xs font-medium transition-all lg:min-h-[32px] ${
                      active
                        ? MOOD_TONES[mood] + ' ring-1 ring-current/20'
                        : 'border-line bg-canvas text-ink-secondary hover:bg-muted hover:text-ink-primary'
                    }`}
                  >
                    {mood}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-ink-muted">Optional trigger tag</p>
            <div className="flex flex-wrap gap-1.5">
              {TRIGGER_TAGS.map((tag) => {
                const active = selectedTriggers.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTrigger(tag)}
                    className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-[#6366F1]/40 bg-[var(--accent-indigo-soft)] text-[#4338CA] dark:text-[#818CF8]'
                        : 'border-line bg-canvas text-ink-muted hover:bg-muted hover:text-ink-primary'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              placeholder="Optional 1-line note..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={140}
              className="min-h-[44px] flex-1 rounded-[10px] border border-line bg-canvas px-3 text-sm text-ink-primary placeholder:text-ink-muted focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 lg:min-h-[38px]"
            />
            <Button type="submit" variant="primary">
              <Send className="h-3.5 w-3.5" />
              Log Mood
            </Button>
          </div>
        </form>

        {dayLog.moods.length > 0 && (
          <div className="mt-4 space-y-2 border-t border-line pt-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Logged Check-ins ({dayLog.moods.length})
            </p>
            <div className="space-y-2">
              {dayLog.moods
                .slice()
                .reverse()
                .map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start justify-between gap-3 rounded-[10px] border border-line bg-canvas px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${MOOD_TONES[entry.mood]}`}>
                          {entry.mood}
                        </span>
                        <span className="text-[11px] text-ink-muted tabular-nums">
                          {formatTimeShort(entry.createdAt)}
                        </span>
                        {entry.triggers.map((t) => (
                          <span
                            key={t}
                            className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      {entry.note && <p className="text-ink-secondary">{entry.note}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteMoodLog(selectedDate, entry.id)}
                      aria-label="Delete mood log"
                      className="rounded-md p-1.5 text-ink-muted transition-colors hover:bg-[var(--accent-rose-soft)] hover:text-[#EF4444]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};
