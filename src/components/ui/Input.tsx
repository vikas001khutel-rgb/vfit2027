import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  suffix?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, suffix, className = '', id, ...rest }, ref) => {
    const inputId = id ?? (label ? label.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined);

    return (
      <div className="flex flex-col gap-1.5 w-full min-w-0">
        {label && (
          <label htmlFor={inputId} className="text-xs font-medium text-ink-secondary">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          <input
            ref={ref}
            id={inputId}
            className={`w-full min-h-[44px] lg:min-h-[38px] rounded-[10px] border border-line bg-canvas px-3 text-sm text-ink-primary placeholder:text-ink-muted transition-colors focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 ${suffix ? 'pr-12' : ''} ${error ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/20' : ''} ${className}`}
            {...rest}
          />
          {suffix && (
            <span className="pointer-events-none absolute right-3 text-xs font-medium text-ink-muted tabular-nums">
              {suffix}
            </span>
          )}
        </div>
        {error ? (
          <p className="text-xs text-[#EF4444]">{error}</p>
        ) : hint ? (
          <p className="text-xs text-ink-muted">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
