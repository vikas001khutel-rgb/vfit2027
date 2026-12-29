import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PAD_CLASS = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({ children, className = '', padding = 'md' }) => {
  return (
    <section
      className={`rounded-[14px] border border-line bg-surface shadow-[var(--shadow-card)] ${PAD_CLASS[padding]} ${className}`}
    >
      {children}
    </section>
  );
};
