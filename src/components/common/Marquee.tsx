import React from 'react';

/** Tilted, endlessly scrolling ribbon of words. Decorative, hidden from assistive tech. */
export const Marquee: React.FC<{ items: string[]; tone?: 'lime' | 'violet' }> = ({ items, tone = 'lime' }) => {
  if (!items.length) return null;
  const row = [...items, ...items];
  return (
    <div className={`px-ribbon px-ribbon-${tone}`} aria-hidden="true">
      <div className="px-ribbon-track">
        {[0, 1].map((n) => (
          <div className="px-ribbon-row" key={n}>
            {row.map((t, i) => (
              <span key={`${n}-${i}`}>
                {t}
                <i>✦</i>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
