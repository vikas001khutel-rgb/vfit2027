import React from 'react';

type BarColor = 'emerald' | 'indigo' | 'amber' | 'rose';

interface ProgressBarProps {
  value: number;
  max: number;
  color?: BarColor;
  height?: 'sm' | 'md';
  overBudgetDanger?: boolean;
  label?: string;
}

const BAR_COLORS: Record<BarColor, string> = {
  emerald: 'bg-[#10B981]',
  indigo: 'bg-[#6366F1]',
  amber: 'bg-[#F59E0B]',
  rose: 'bg-[#EF4444]',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  color = 'emerald',
  height = 'md',
  overBudgetDanger = false,
  label,
}) => {
  const safeMax = Math.max(1, max);
  const rawPct = (Math.max(0, value) / safeMax) * 100;
  const clampedPct = Math.min(100, rawPct);
  const resolvedColor: BarColor = overBudgetDanger && rawPct > 100 ? 'rose' : color;

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-muted ${height === 'sm' ? 'h-1.5' : 'h-2.5'}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={Math.round(safeMax)}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ease-out ${BAR_COLORS[resolvedColor]}`}
        style={{ width: `${clampedPct}%` }}
      />
    </div>
  );
};
