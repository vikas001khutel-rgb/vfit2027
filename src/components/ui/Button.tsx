import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'indigo' | 'amber';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#10B981] hover:bg-[#059669] text-white border border-transparent shadow-sm active:scale-[0.99]',
  secondary:
    'bg-muted hover:bg-line/70 text-ink-primary border border-line active:scale-[0.99]',
  ghost: 'bg-transparent hover:bg-muted text-ink-secondary hover:text-ink-primary border border-transparent',
  danger: 'bg-[#EF4444] hover:bg-[#DC2626] text-white border border-transparent active:scale-[0.99]',
  indigo: 'bg-[#6366F1] hover:bg-[#4F46E5] text-white border border-transparent active:scale-[0.99]',
  amber:
    'bg-[var(--accent-amber-soft)] hover:opacity-90 text-[#B45309] dark:text-[#FBBF24] border border-[#F59E0B]/30',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] lg:min-h-[34px] px-3 text-xs rounded-[9px] gap-1.5',
  md: 'min-h-[44px] lg:min-h-[38px] px-3.5 text-sm rounded-[10px] gap-2',
  lg: 'min-h-[46px] px-4 text-sm rounded-[11px] gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]/50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    />
  );
};
