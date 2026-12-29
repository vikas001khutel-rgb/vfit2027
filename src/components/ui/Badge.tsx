import React from 'react';

type BadgeTone = 'neutral' | 'emerald' | 'indigo' | 'amber' | 'rose';

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-muted text-ink-secondary border-line',
  emerald: 'bg-[var(--accent-emerald-soft)] text-[#047857] dark:text-[#34D399] border-[#10B981]/25',
  indigo: 'bg-[var(--accent-indigo-soft)] text-[#4338CA] dark:text-[#818CF8] border-[#6366F1]/25',
  amber: 'bg-[var(--accent-amber-soft)] text-[#B45309] dark:text-[#FBBF24] border-[#F59E0B]/30',
  rose: 'bg-[var(--accent-rose-soft)] text-[#B91C1C] dark:text-[#F87171] border-[#EF4444]/30',
};

export const Badge: React.FC<BadgeProps> = ({ children, tone = 'neutral', className = '' }) => {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
};
