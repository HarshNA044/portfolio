import React from 'react';

interface SectionHeadProps {
  kicker?: string;
  children: React.ReactNode;
  lead?: string;
  className?: string;
}

export const SectionHead: React.FC<SectionHeadProps> = ({
  kicker,
  children,
  lead,
  className = '',
}) => (
  <div className="mb-10 pb-5 border-b border-zinc-200/90 dark:border-zinc-800/90">
    {kicker && (
      <p className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
        {kicker}
      </p>
    )}
    <h2
      className={`font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance text-[#101218] dark:text-[#F4F5F8] ${className}`}
    >
      {children}
    </h2>
    {lead && (
      <p className="mt-2.5 text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
        {lead}
      </p>
    )}
  </div>
);
