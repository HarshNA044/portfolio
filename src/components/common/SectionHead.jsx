import React from 'react';
export const SectionHead = ({ kicker, children, lead, className = '', }) => (<div className="mb-12 pb-6 border-b border-zinc-200 dark:border-zinc-800">
    {kicker && (<p className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400 mb-2">
        {kicker}
      </p>)}
    <h2 className={`font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111113] dark:text-[#F4F4F5] ${className}`}>
      {children}
    </h2>
    {lead && (<p className="mt-2.5 text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
        {lead}
      </p>)}
  </div>);
